// lotscreen record summary page. The counting is in logic.js (LotScreen.summarise), so it can be tested on its own.
(function () {
  "use strict";
  var LS = window.LotScreen, KEY = "lotscreen.records.v1";
  function $(id) { return document.getElementById(id); }

  function fill(id, rows) {
    var body = $(id);
    body.textContent = "";
    rows.forEach(function (cells) {
      var tr = document.createElement("tr");
      cells.forEach(function (v) { var td = document.createElement("td"); td.textContent = v; tr.appendChild(td); });
      body.appendChild(tr);
    });
    if (!rows.length) { var tr = document.createElement("tr"), td = document.createElement("td"); td.colSpan = 5; td.textContent = "None."; tr.appendChild(td); body.appendChild(tr); }
  }

  function show(records) {
    var s = LS.summarise(records);
    $("error").textContent = "";
    $("report").hidden = false;
    $("total").textContent = s.total;
    $("count").textContent = "(" + s.total + (s.total === 1 ? " lot)" : " lots)");
    $("flagged").textContent = s.flagged + " (" + s.flaggedPercent + "%)";
    $("confirm").textContent = s.confirm;
    $("unreadable").textContent = s.unreadable ? s.unreadable + " (class not recognised)" : "0";
    fill("by-class", [LS.BELOW, LS.NEAR, LS.LIKELY, LS.UNVALIDATED].map(function (c) {
      return [c, s.classes[c], s.total ? (Math.round(1000 * s.classes[c] / s.total) / 10) + "%" : ""];
    }));
    function three(g) { return [g.name, g.total, g.flagged]; }
    fill("by-analyte", s.byAnalyte.map(three));
    fill("by-product", s.byProduct.map(three));
    fill("by-month", s.byMonth.map(three));
    fill("highest", s.highest.map(function (h) { return [h.lot_id, h.product, h.analyte, h.percent, h.cls]; }));
  }

  function fail(message) { $("report").hidden = true; $("error").textContent = message; }

  $("file").addEventListener("change", function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () { try { show(LS.parseRecords(reader.result)); } catch (e) { fail(e.message); } };
    reader.onerror = function () { fail("The file could not be read."); };
    reader.readAsText(f);
  });

  $("saved").addEventListener("click", function () {
    var records = [];
    try { records = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { records = []; }
    if (!records.length) { fail("No records are saved in this browser."); return; }
    show(records);
  });

  $("print").addEventListener("click", function () { window.print(); });
})();
