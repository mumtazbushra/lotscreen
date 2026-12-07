// lotscreen decision logic. No page access here, so it can be tested on its own (tests/tests.html).
(function (root) {
  "use strict";

  var BELOW = "below action level";
  var NEAR = "near action level";
  var LIKELY = "likely exceedance";
  var UNVALIDATED = "no validated cut-offs";

  function isNumber(x) { return typeof x === "number" && isFinite(x); }

  // Rows of {analyte, category, level_ppb, status, title, date, docket, scope, source_url}
  function flatten(data) {
    var docs = {};
    data.documents.forEach(function (d) { docs[d.id] = d; });
    return data.levels.map(function (lv) {
      var d = docs[lv.document];
      return {
        key: lv.document + "|" + lv.category, analyte: d.analyte, category: lv.category, level_ppb: lv.level_ppb,
        status: d.status, title: d.title, date: d.date, docket: d.docket || "", scope: d.scope, source_url: d.source_url
      };
    });
  }

  function analytes(rows) {
    var seen = {}, out = [];
    rows.forEach(function (r) { if (!seen[r.analyte]) { seen[r.analyte] = 1; out.push(r.analyte); } });
    return out;
  }

  function classify(result, lower, upper) {
    if (lower > upper) throw new Error("The lower cut-off cannot be above the upper cut-off.");
    if (result < lower) return BELOW;
    if (result < upper) return NEAR;
    return LIKELY;
  }

  // input: {result, level, lower, upper}  (lower/upper may be null when the laboratory has no validated cut-offs)
  function assess(input) {
    var result = input.result, level = input.level, lower = input.lower, upper = input.upper;
    if (!isNumber(result) || result < 0) throw new Error("Enter the screening result as a number of ppb, zero or above.");
    if (!isNumber(level) || level <= 0) throw new Error("Choose a food category.");
    var hasLower = isNumber(lower), hasUpper = isNumber(upper);
    if (hasLower !== hasUpper) throw new Error("Enter both cut-offs, or leave both empty.");
    var pct = Math.round(1000 * result / level) / 10;
    if (!hasLower) {
      var over = result >= level;
      return {
        validated: false, cls: UNVALIDATED, confirm: true, percent_of_level: pct, tone: over ? "red" : "grey",
        headline: over ? "Screening result is at or above the action level" : "Screening result is below the action level, but it cannot support release",
        action: over
          ? "Send this lot for confirmation by the reference method."
          : "No validated cut-offs were entered, so this result does not show how often the screen misses a true exceedance. Treat it as information only and confirm by the reference method as your plan requires."
      };
    }
    if (lower <= 0 || upper <= 0) throw new Error("Cut-offs must be above zero.");
    if (lower > level) throw new Error("The lower cut-off is above the action level. A lower cut-off from a validation study should not be above the action level; check the values.");
    var cls = classify(result, lower, upper);
    var res = { validated: true, cls: cls, percent_of_level: pct };
    if (cls === BELOW) {
      res.confirm = false; res.tone = "green";
      res.headline = "Below the action level by the screen";
      res.action = "This result does not trigger confirmation. Follow the confirmation frequency in your food safety plan and any legal testing requirement that applies to the product.";
    } else if (cls === NEAR) {
      res.confirm = true; res.tone = "amber";
      res.headline = "Near the action level";
      res.action = "Hold the lot and send it for confirmation by the reference method.";
    } else {
      res.confirm = true; res.tone = "red";
      res.headline = "Likely exceedance";
      res.action = "Hold the lot and send it for confirmation by the reference method. Review the ingredients used in this lot.";
    }
    return res;
  }

  function csvCell(v) {
    var s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s;            // keep spreadsheets from reading a cell as a formula
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  var COLUMNS = ["recorded_at", "lot_id", "product", "analyte", "category", "guidance_status", "action_level_ppb",
    "screening_result_ppb", "percent_of_action_level", "lower_cutoff_ppb", "upper_cutoff_ppb", "class",
    "confirmation_needed", "screening_method", "operator", "notes"];

  function toCsv(records) {
    var lines = [COLUMNS.join(",")];
    records.forEach(function (r) { lines.push(COLUMNS.map(function (c) { return csvCell(r[c]); }).join(",")); });
    return lines.join("\r\n") + "\r\n";
  }

  // ---- record summary (summary.html) ----

  // Reads CSV text (quoted cells, doubled quotes, commas and line breaks inside quotes) into rows of cells.
  function parseCsvRows(text) {
    var rows = [], row = [], cell = "", quoted = false, i = 0, c;
    text = String(text).replace(/^\uFEFF/, "");
    while (i < text.length) {
      c = text.charAt(i);
      if (quoted) {
        if (c === '"') {
          if (text.charAt(i + 1) === '"') { cell += '"'; i++; } else { quoted = false; }
        } else { cell += c; }
      } else if (c === '"') { quoted = true; }
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text.charAt(i + 1) === "\n") i++;
        row.push(cell); cell = "";
        if (row.length > 1 || row[0] !== "") rows.push(row);
        row = [];
      } else { cell += c; }
      i++;
    }
    if (quoted) throw new Error("The file ends inside a quoted cell.");
    row.push(cell);
    if (row.length > 1 || row[0] !== "") rows.push(row);
    return rows;
  }

  // Reads a record file exported by the worksheet into objects keyed by column name.
  function parseRecords(text) {
    var rows = parseCsvRows(text);
    if (!rows.length) throw new Error("The file is empty.");
    var head = rows[0].map(function (h) { return h.trim(); });
    ["lot_id", "analyte", "class", "confirmation_needed"].forEach(function (need) {
      if (head.indexOf(need) < 0) throw new Error("This is not a lotscreen record file: the column " + need + " is missing.");
    });
    return rows.slice(1).map(function (cells) {
      var r = {};
      head.forEach(function (h, k) {
        var v = cells[k] === undefined ? "" : cells[k];
        r[h] = v.charAt(0) === "'" && /^'[=+\-@]/.test(v) ? v.slice(1) : v;      // undo the formula guard of csvCell
      });
      return r;
    });
  }

  function summarise(records) {
    var classes = {}, byAnalyte = {}, byProduct = {}, byMonth = {}, confirm = 0, unreadable = 0, highest = [];
    [BELOW, NEAR, LIKELY, UNVALIDATED].forEach(function (c) { classes[c] = 0; });
    records.forEach(function (r) {
      var cls = r["class"], flagged = cls === NEAR || cls === LIKELY;
      if (!(cls in classes)) { unreadable++; return; }
      classes[cls]++;
      if (String(r.confirmation_needed).toLowerCase() === "yes") confirm++;
      var a = r.analyte || "(not stated)", p = r.product || "(not stated)", m = /^\d{4}-\d{2}/.test(r.recorded_at || "") ? r.recorded_at.slice(0, 7) : "(no date)";
      [[byAnalyte, a], [byProduct, p], [byMonth, m]].forEach(function (pair) {
        var g = pair[0][pair[1]] || (pair[0][pair[1]] = { name: pair[1], total: 0, flagged: 0 });
        g.total++; if (flagged) g.flagged++;
      });
      var pct = parseFloat(r.percent_of_action_level);
      if (isFinite(pct)) highest.push({ lot_id: r.lot_id, product: r.product, analyte: r.analyte, percent: pct, cls: cls });
    });
    function list(o, byName) {
      return Object.keys(o).map(function (k) { return o[k]; }).sort(function (x, y) {
        return byName ? (x.name < y.name ? -1 : x.name > y.name ? 1 : 0) : (y.flagged - x.flagged) || (y.total - x.total) || (x.name < y.name ? -1 : 1);
      });
    }
    highest.sort(function (x, y) { return y.percent - x.percent; });
    var total = records.length - unreadable, flaggedTotal = classes[NEAR] + classes[LIKELY];
    return {
      total: total, unreadable: unreadable, classes: classes, confirm: confirm, flagged: flaggedTotal,
      flaggedPercent: total ? Math.round(1000 * flaggedTotal / total) / 10 : 0,
      byAnalyte: list(byAnalyte, true), byProduct: list(byProduct, false), byMonth: list(byMonth, true), highest: highest.slice(0, 5)
    };
  }

  root.LotScreen = {
    BELOW: BELOW, NEAR: NEAR, LIKELY: LIKELY, UNVALIDATED: UNVALIDATED, COLUMNS: COLUMNS,
    flatten: flatten, analytes: analytes, classify: classify, assess: assess, toCsv: toCsv, csvCell: csvCell,
    parseCsvRows: parseCsvRows, parseRecords: parseRecords, summarise: summarise
  };
})(typeof window !== "undefined" ? window : globalThis);
