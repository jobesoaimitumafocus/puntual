import { $, money, persistForm, longDate, plural } from "./core.js?v=2ebe7c99";
import { showResult, bindResultActions, readMoney, readDate } from "./ui.js?v=2ebe7c99";
import { boAguinaldo, d } from "./calc.js?v=2ebe7c99";

const form = $("#form");
const saved = persistForm(form, "ag-bo");
const YEAR = 2027;
const M = (v) => money(v, "BOB");

function calc() {
  const promedio = readMoney($("#promedio"), { required: false });
  const label = `Aguinaldo de Navidad ${YEAR}`;
  if (!promedio) return showResult({ label, empty: "Escribe tu sueldo promedio para ver tu aguinaldo.", stepsEmpty: "Aquí verás el cálculo con tus números." });
  const r = boAguinaldo({ promedio, year: YEAR, ingreso: readDate($("#ingreso")) });
  if (!r.ok) return showResult({ label, empty: "Necesitas al menos tres meses de trabajo para recibir aguinaldo.", cur: "BOB", emptyAmount: true, stepsEmpty: "Con menos de tres meses no corresponde aguinaldo." });
  const full = r.months === 12 && !r.days;
  showResult({
    label, amount: r.total, cur: "BOB",
    note: full ? "Año completo: un sueldo, sin descuentos." : `Proporcional a ${plural(r.months, "mes", "meses")} y ${plural(r.days, "día", "días")} · sin descuentos.`,
    due: `Te lo deben pagar hasta el <strong>${longDate(d(YEAR, 12, 20))}</strong>.`,
    rows: [["Sueldo promedio", M(promedio)], ["Tiempo trabajado en el año", full ? "12 meses" : `${r.months} meses y ${r.days} días`], ["Aguinaldo", M(r.total), "total"]],
    steps: full ? [["Aguinaldo", M(r.total), "Igual a tu sueldo promedio de septiembre a noviembre."]]
      : [["Por los meses", `${M(promedio)} ÷ 12 × ${r.months} = ${M(promedio / 12 * r.months)}`, ""], ["Por los días", `${M(promedio)} ÷ 360 × ${r.days} = ${M(promedio / 360 * r.days)}`, ""], ["Total", M(r.total), ""]],
    share: `Mi aguinaldo de Navidad ${YEAR} sería de ${M(r.total)}. Se paga hasta el 20 de diciembre.`,
  });
}
form.addEventListener("input", calc);
form.addEventListener("change", calc);
form.addEventListener("submit", (e) => { e.preventDefault(); calc(); if (!readMoney($("#promedio"))) { $("#promedio").focus(); return; } $("#result").scrollIntoView({ behavior: "smooth" }); });
$("#reset").addEventListener("click", () => { saved.clear(); form.reset(); calc(); });
bindResultActions();
calc();
