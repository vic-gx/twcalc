"use strict";
const { fmt } = TW;
const { $, parse, setPressed } = UI;
const state = { year: TW.currentYear() };
let last = null;
const dec = id => Number($(id).value.replace(/[^\d.]/g, "")) || 0;

function render() {
  const r = TW.overtime(parse($("salary").value), { year: state.year, first: dec("first"), next: dec("next"), restDays: dec("restDays"), restHours: dec("restHours"), holidays: dec("holidays") });
  $("slip-code").textContent = state.year + "・加班 " + r.hours + " 小時";
  $("o-hour").textContent = r.hourly.toFixed(1);
  $("o-hour-why").textContent = "月薪 " + fmt(r.monthly) + " 元 ÷ 240 小時";
  $("o-week").textContent = fmt(r.weekday);
  $("o-week-why").textContent = "前 2 小時 × 4/3，第 3～4 小時 × 5/3";
  $("o-rest").textContent = fmt(r.rest);
  $("o-rest-why").textContent = "前 2 小時 × 4/3，第 3～8 小時 × 5/3，之後 × 8/3";
  $("o-hol").textContent = fmt(r.holiday);
  $("o-hol-why").textContent = "每天加發一日工資（月薪 ÷ 30）";
  $("o-net").textContent = "NT$ " + fmt(r.total);
  const tips = [];
  if (r.belowMin) tips.push("<strong>月薪低於基本工資</strong>" + state.year + " 年全時工作者月薪不得低於 " + fmt(r.minMonth) + " 元。");
  if (r.over46) tips.push("<strong>超過每月 46 小時</strong>原則上每月加班上限是 46 小時，經工會或勞資會議同意才能放寬到 54 小時。");
  $("tip").hidden = !tips.length; $("tip").innerHTML = tips.join("<br>");
  if (last !== r.total) { UI.hit($("stamp")); last = r.total; }
  window.__r = r;
}

UI.bindMoney($("salary"), render);
["first", "next", "restDays", "restHours", "holidays"].forEach(id => $(id).addEventListener("input", render));
document.querySelectorAll("[data-year]").forEach(b => b.addEventListener("click", () => { state.year = Number(b.dataset.year); setPressed("year", state.year); render(); }));
$("form").addEventListener("submit", e => e.preventDefault());
$("copy").addEventListener("click", () => {
  const r = window.__r;
  UI.copy(`【加班費試算 ${state.year}】\n每月薪資：${fmt(r.monthly)} 元\n平日加班費：${fmt(r.weekday)} 元\n休息日加班費：${fmt(r.rest)} 元\n國定假日加發：${fmt(r.holiday)} 元\n加班費合計：${fmt(r.total)} 元`, $("toast"));
});
setPressed("year", state.year);
render();
