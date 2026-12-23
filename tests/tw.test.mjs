import { createRequire } from "module";
import assert from "assert/strict";
const require = createRequire(import.meta.url);
const TW = require("../assets/tw.js");
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok", name); };

t("9A 30,000", () => { const r = TW.calc(30000, "9A", 2026); assert.equal(r.tax, 3000); assert.equal(r.premium, 633); assert.equal(r.net, 26367); });
t("9A 20,000 only premium", () => { const r = TW.calc(20000, "9A", 2026); assert.equal(r.tax, 0); assert.equal(r.premium, 422); });
t("9A 19,999 nothing", () => assert.equal(TW.calc(19999, "9A", 2026).net, 19999));
t("50 at min wage 2026", () => assert.equal(TW.calc(29500, "50", 2026).premium, 622));
t("50 under min wage 2027", () => assert.equal(TW.calc(30000, "50", 2027).premium, 0));
t("50 tax start", () => assert.equal(TW.calc(90501, "50", 2026).tax, 4525));
t("reverse 27,000", () => assert.equal(TW.reverse(27000, "9A", 2026).gross, 30719));
t("trap 20,500", () => assert.equal(TW.trap(20500, "9A", 2026).breakEven, 22755));

// 勞健保：29,500 元勞工自付勞健保合計 1,196 元（104 人力銀行 2026 試算）
t("payroll 29,500", () => { const r = TW.payroll(29500); assert.equal(r.laborEmp, 738); assert.equal(r.healthEmp, 458); assert.equal(r.laborEmp + r.healthEmp, 1196); });
t("payroll grade lookup", () => { const r = TW.payroll(29501); assert.equal(r.laborIns, 30300); assert.equal(r.healthIns, 30300); assert.equal(r.pensionWage, 30300); });
t("payroll caps", () => { const r = TW.payroll(500000); assert.equal(r.laborIns, 45800); assert.equal(r.healthIns, 313000); assert.equal(r.pensionWage, 150000); });
t("payroll dependents cap 3", () => { const a = TW.payroll(40000, { dependents: 5 }); assert.equal(a.healthEmp, a.healthPer * 4); });
t("payroll self pension", () => assert.equal(TW.payroll(40000, { selfPct: 6 }).selfPension, Math.round(40100 * 0.06)));
t("payroll part-time grade", () => assert.equal(TW.payroll(15000, { partTime: true }).laborIns, 15840));
t("payroll full-time floor", () => assert.equal(TW.payroll(15000).laborIns, 29500));

t("bonus under cap", () => assert.equal(TW.bonus(40100, 0, 100000).premium, 0));
t("bonus over cap", () => { const r = TW.bonus(40100, 0, 200000); assert.equal(r.over, 200000 - 160400); assert.equal(r.premium, Math.round(39600 * 0.0211)); });
t("bonus cumulative", () => { const r = TW.bonus(40100, 150000, 50000); assert.equal(r.over, 39600); });
t("bonus already over", () => assert.equal(TW.bonus(40100, 200000, 10000).over, 10000));
t("bonus tax start", () => { const r = TW.bonus(40100, 0, 90501); assert.equal(r.tax, 4525); assert.equal(TW.bonus(40100, 0, 90500).tax, 0); });
t("bonus default net", () => { const r = TW.bonus(40100, 40000, 150000); assert.equal(r.premium, 625); assert.equal(r.tax, 7500); assert.equal(r.afterPremium, 149375); assert.equal(r.net, 141875); });

t("rent corp 25,000", () => { const r = TW.rent(25000, { corporateTenant: true }); assert.equal(r.tax, 2500); assert.equal(r.premium, 528); assert.equal(r.net, 21972); assert.equal(r.taxableIncome, Math.round(300000 * 0.57)); });
t("rent corp 20,000", () => { const r = TW.rent(20000, { corporateTenant: true }); assert.equal(r.tax, 0); assert.equal(r.premium, 422); });
t("income tax brackets 115", () => { assert.equal(TW.incomeTax(610000), 30500); assert.equal(TW.incomeTax(1380000), 122900); assert.equal(TW.incomeTax(0), 0); });
t("div premium threshold", () => { assert.equal(TW.divPremium(19999), 0); assert.equal(TW.divPremium(20000), 422); });
t("dividend default", () => { const r = TW.dividend({ perPayment: 25000, times: 4, salary: 600000 }); assert.equal(r.annualPremium, 2112); assert.equal(r.combined, 3300); assert.equal(r.separate, 34800); assert.equal(r.best, "combined"); });
t("dividend credit refund", () => assert.equal(TW.dividend({ perPayment: 15000, times: 4 }).combined, -5100));
t("dividend credit cap, high earner separate", () => { const r = TW.dividend({ perPayment: 300000, times: 4, salary: 6000000 }); assert.equal(r.credit, 80000); assert.equal(r.best, "separate"); });
t("rent individual", () => { const r = TW.rent(30000); assert.equal(r.tax + r.premium, 0); });

// 勞保局「普通事故及就業保險合計分擔金額表」116 年 1 月 1 日起適用，30 日欄
const EMP27 = [288,326,351,412,429,450,465,495,520,546,572,600,624,657,687,717,743,767,804,827,866,905,944,993,1042,1092,1142,1191];
const BOSS27 = [1010,1141,1229,1442,1502,1573,1627,1733,1821,1912,2002,2102,2184,2298,2403,2511,2602,2685,2812,2894,3030,3167,3303,3476,3649,3822,3995,4168];
t("2027 labor premiums match BLI table", () => {
  const all = TW.TABLES[2027].pt.concat(TW.TABLES[2027].ft); assert.equal(all.length, 28);
  all.forEach((g, i) => { const r = TW.payroll(g, { year: 2027, partTime: true }); assert.equal(r.laborIns, g); assert.equal(r.laborEmp, EMP27[i], "emp " + g); assert.equal(r.laborBoss, BOSS27[i], "boss " + g); });
});
t("pension grade numbers", () => { assert.equal(TW.TABLES[2026].pension[25], 30300); assert.equal(TW.TABLES[2027].pension[25], 30900); assert.equal(TW.TABLES[2027].pension[23], 28590); assert.equal(TW.TABLES[2027].pension.length, 62); });
t("2026 pension 28,000", () => assert.equal(TW.payroll(28000, { partTime: true }).pensionWage, 28590));
t("2027 floors", () => { const r = TW.payroll(30000, { year: 2027 }); assert.equal(r.laborIns, 30900); assert.equal(r.healthIns, 30900); assert.equal(r.pensionWage, 30900); });
t("2027 health table", () => { const h = TW.TABLES[2027].health; assert.equal(h.length, 57); assert.equal(h[0], 30900); assert.equal(h[1], 31800); });
t("current year switch", () => { assert.equal(TW.currentYear(new Date(2026, 11, 31)), 2026); assert.equal(TW.currentYear(new Date(2027, 0, 1)), 2027); });
t("overtime", () => {
  const r = TW.overtime(36000, { first: 2, next: 2, restDays: 1, restHours: 12, holidays: 1 });   // 時薪 150
  assert.equal(r.weekday, 900); assert.equal(r.rest, 400 + 1500 + 1600); assert.equal(r.holiday, 1200); assert.equal(r.total, 5600);
  assert.equal(TW.overtime(40000, { restDays: 1, restHours: 8 }).total, 2111);
  assert.ok(TW.overtime(30000, { year: 2027 }).belowMin); assert.ok(!TW.overtime(30000).belowMin); assert.ok(TW.overtime(40000, { first: 47 }).over46);
});
t("pension self", () => {
  const r = TW.pensionSelf({ salary: 60000, bonus: 120000, pct: 6 });   // 提繳 60,800；淨額 840,000 − 227,000 − 237,000 = 376,000 × 5%
  assert.equal(r.base.net, 376000); assert.equal(r.base.tax, 18800); assert.equal(r.cur.annual, 43776); assert.equal(r.cur.saving, 2189);
  assert.equal(TW.pensionSelf({ salary: 30000, pct: 6 }).cur.saving, 0);
});

console.log(n, "tests passed");
