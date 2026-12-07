// Page behaviour for lotscreen. All decisions come from logic.js; all levels from data/action_levels.js.
(function () {
  "use strict";
  var LS = window.LotScreen, DATA = window.ACTION_LEVELS;
  var rows = LS.flatten(DATA);
  var KEY = "lotscreen.records.v1";
  var $ = function (id) { return document.getElementById(id); };
  var records = load();
  var last = null;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(records)); } catch (e) { /* storage unavailable: records last for this visit only */ }
  }
  function num(id) {
    var v = $(id).value.trim();
    if (v === "") return null;
    var n = Number(v);
    return isFinite(n) ? n : NaN;
  }
  function text(el, s) { el.textContent = s; }
  function localStamp() {           // local date and time, as the person at the bench reads the clock
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  function fillAnalytes() {
    LS.analytes(rows).forEach(function (a) {
      var o = document.createElement("option"); o.value = a; o.textContent = a; $("analyte").appendChild(o);
    });
    fillCategories();
  }
  function fillCategories() {
    var sel = $("category"); sel.innerHTML = "";
    var groups = {};
    rows.filter(function (r) { return r.analyte === $("analyte").value; }).forEach(function (r) {
      var label = (r.status === "draft" ? "DRAFT: " : "FINAL: ") + r.title;
      if (!groups[label]) { groups[label] = document.createElement("optgroup"); groups[label].label = label; sel.appendChild(groups[label]); }
      var o = document.createElement("option"); o.value = r.key; o.textContent = r.category + " (" + r.level_ppb + " ppb)";
      groups[label].appendChild(o);
    });
    showLevel();
  }
  function current() {
    var k = $("category").value;
    return rows.filter(function (r) { return r.key === k; })[0] || null;
  }
  function showLevel() {
    var r = current(); if (!r) return;
    text($("level"), r.level_ppb + " ppb");
    var b = $("status"); text(b, r.status === "draft" ? "DRAFT (proposed, not in effect)" : "FINAL"); b.className = "badge " + r.status;
    text($("guidance"), r.title + " (" + r.date + (r.docket ? ", docket " + r.docket : "") + ")");
    text($("scope"), r.scope);
    var a = $("source"); a.href = r.source_url; text(a, r.source_url);
    $("result-panel").hidden = true; last = null;
  }

  function assess() {
    var r = current(), panel = $("result-panel"), err = $("error");
    text(err, ""); panel.hidden = true; last = null;
    try {
      var input = { result: num("result"), level: r.level_ppb, lower: num("lower"), upper: num("upper") };
      if (input.result === null) throw new Error("Enter the screening result.");
      var res = LS.assess(input);
      panel.className = "panel " + res.tone; panel.hidden = false;
      text($("headline"), res.headline);
      text($("detail"), input.result + " ppb is " + res.percent_of_level + "% of the " + r.level_ppb + " ppb action level" +
        (r.status === "draft" ? " (a DRAFT level)." : "."));
      text($("action"), res.action);
      last = {
        recorded_at: localStamp(), lot_id: $("lot").value.trim(), product: $("product").value.trim(),
        analyte: r.analyte, category: r.category, guidance_status: r.status, action_level_ppb: r.level_ppb,
        screening_result_ppb: input.result, percent_of_action_level: res.percent_of_level,
        lower_cutoff_ppb: input.lower === null ? "" : input.lower, upper_cutoff_ppb: input.upper === null ? "" : input.upper,
        "class": res.cls, confirmation_needed: res.confirm ? "yes" : "no",
        screening_method: $("method").value.trim(), operator: $("operator").value.trim(), notes: $("notes").value.trim()
      };
    } catch (e) { text(err, e.message); }
  }

  function addRecord() {
    if (!last) { text($("error"), "Assess a result first."); return; }
    if (!last.lot_id) { text($("error"), "Enter a lot ID before adding to the record."); return; }
    records.push(last); last = null; save(); draw(); $("result-panel").hidden = true;
  }
  function draw() {
    var body = $("records"); body.innerHTML = "";
    records.forEach(function (r, i) {
      var tr = document.createElement("tr");
      [r.recorded_at, r.lot_id, r.product, r.analyte, r.category, r.action_level_ppb, r.screening_result_ppb, r["class"], r.confirmation_needed].forEach(function (v) {
        var td = document.createElement("td"); td.textContent = v; tr.appendChild(td);
      });
      var td = document.createElement("td"), b = document.createElement("button");
      b.textContent = "Remove"; b.className = "link"; b.onclick = function () { records.splice(i, 1); save(); draw(); };
      td.appendChild(b); tr.appendChild(td); body.appendChild(tr);
    });
    text($("count"), records.length + (records.length === 1 ? " record" : " records"));
    $("export").disabled = $("clear").disabled = records.length === 0;
  }
  function exportCsv() {
    var blob = new Blob([LS.toCsv(records)], { type: "text/csv" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "lot_screening_record_" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
  }
  function clearAll() {
    if (window.confirm("Remove all " + records.length + " records from this browser? Export first if you need them.")) { records = []; save(); draw(); }
  }

  text($("compiled"), DATA.compiled_on);
  $("analyte").onchange = fillCategories;
  $("category").onchange = showLevel;
  $("assess").onclick = assess;
  $("add").onclick = addRecord;
  $("export").onclick = exportCsv;
  $("clear").onclick = clearAll;
  fillAnalytes(); draw();
})();
