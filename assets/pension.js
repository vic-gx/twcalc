"use strict";
const { fmt } = TW;
const { $, parse, setPressed } = UI;
const state = { year: TW.currentYear(), pct: 6, mar: 0 };
let last = null;

function render() {
  $("sp-f").hidden = !state.mar;
  const r = TW.pensionSelf({ year: state.year, salary: parse($("salary").value), bonus: parse($("bonus").value), pct: state.pct,
    married: !!state.mar, spouseSalary: parse($("spouse").value), dependents: parse($("deps").value) });
  $("slip-code").textContent = state.year + "・自提 " + state.pct + "%";
  $("o-month").textContent = fmt(r.cur.monthly);
  $("o-month-why").textContent = "提繳工資 " + fmt(r.wage) + " 元 × " + state.pct + "%";
  $("o-annual").textContent = fmt(r.cur.annual);
  $("o-annual-why").textContent = "這筆錢仍是你的，60 歲後請領";
  $("o-before").textContent = fmt(r.base.tax);
  $("o-before-why").textContent = "所得淨額 " + fmt(r.base.net) + " 元";
  $("o-after").textContent = fmt(r.cur.tax);
  $("o-after-why").textContent = "所得淨額 " + fmt(r.cur.net) + " 元";
  $("o-net").textContent = "NT$ " + fmt(r.cur.saving);
  $("cmp").innerHTML = r.rows.map(x => `<tr><td>${x.pct}%</td><td class="n">${fmt(x.monthly)}</td><td class="n">${fmt(x.annual)}</td><td class="n">${fmt(x.saving)}</td></tr>`).join("");
  if (last !== r.cur.saving) { UI.hit($("stamp")); last = r.cur.saving; }
  window.__r = r;
}

["salary", "bonus", "spouse"].forEach(id => UI.bindMoney($(id), render));
$("deps").addEventListener("input", render);
["year", "pct", "mar"].forEach(k => document.querySelectorAll("[data-" + k + "]").forEach(b => b.addEventListener("click", () => { state[k] = Number(b.dataset[k]); setPressed(k, state[k]); render(); })));
$("form").addEventListener("submit", e => e.preventDefault());
$("copy").addEventListener("click", () => {
  const r = window.__r;
  UI.copy(`【勞退自提節稅試算 ${state.year}】\n自提比例：${state.pct}%\n每月自提：${fmt(r.cur.monthly)} 元\n全年自提：${fmt(r.cur.annual)} 元\n一年省稅：${fmt(r.cur.saving)} 元`, $("toast"));
});
setPressed("year", state.year);
render();
