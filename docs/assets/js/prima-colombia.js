import { $, money, persistForm, readForm, longDate } from "./core.js?v=2ebe7c99";
import { showResult, bindResultActions, readMoney, readDate } from "./ui.js?v=2ebe7c99";
import { coPrima, coCesantias, commercialDays, VALUES, d } from "./calc.js?v=2ebe7c99";

const form = $("#form");
const saved = persistForm(form, "prima-co");
const YEAR = 2027;
const M = (v) => money(v, "COP");

function calc() {
  const f = readForm(form);
  const sem = Number(f.sem) || 1;
  const salario = readMoney($("#salario"), { required: false });
  const label = `Prima de ${sem === 1 ? "junio" : "diciembre"} ${YEAR}`;
  if (!salario) {
    $("#ces-rows").innerHTML = `<li><span>Escribe tu salario</span><span>—</span></li>`;
    return showResult({ label, empty: "Escribe tu salario para ver tu prima.", stepsEmpty: "Aquí verás el cálculo con tus números." });
  }
  const ingreso = readDate($("#ingreso"));
  const sStart = sem === 1 ? d(YEAR, 1, 1) : d(YEAR, 7, 1);
  const sEnd = sem === 1 ? d(YEAR, 6, 30) : d(YEAR, 12, 31);
  const from = ingreso && ingreso > sStart ? ingreso : sStart;
  const dias = ingreso && ingreso > sEnd ? 0 : commercialDays(from, sEnd);
  const p = coPrima({ salario, dias });
  $("#aux-hint").textContent = p.conAux ? `Incluimos el auxilio de transporte: ${M(VALUES.CO.aux2027)}.` : "Ganas más de dos mínimos: no se incluye el auxilio de transporte.";

  const yFrom = ingreso && ingreso > d(YEAR, 1, 1) ? ingreso : d(YEAR, 1, 1);
  const c = coCesantias({ salario, dias: ingreso && ingreso.getFullYear() > YEAR ? 0 : commercialDays(yFrom, d(YEAR, 12, 31)) });
  $("#ces-rows").innerHTML = [
    ["Días del año", `${c.dias} de 360`], ["Cesantías (al fondo, hasta el 14/02/2028)", M(c.cesantias)], ["Intereses del 12% (a ti, hasta el 31/01/2028)", M(c.intereses)],
  ].map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join("");

  if (!p.dias) return showResult({ label, empty: "No trabajaste en este semestre.", cur: "COP", emptyAmount: true });
  showResult({
    label, amount: p.total, cur: "COP",
    note: p.dias === 180 ? "Semestre completo: 15 días de salario." : `Proporcional a ${p.dias} días trabajados.`,
    due: `Te la deben pagar hasta el <strong>${longDate(sem === 1 ? d(YEAR, 6, 30) : d(YEAR, 12, 20))}</strong>.`,
    rows: [
      ["Salario", M(salario)],
      ["Auxilio de transporte", p.conAux ? M(VALUES.CO.aux2027) : "No aplica"],
      ["Base de cálculo", M(p.base)],
      ["Días trabajados", `${p.dias} de 180`],
      ["Prima de servicios", M(p.total), "total"],
    ],
    steps: [
      ["Base", p.conAux ? `${M(salario)} + ${M(VALUES.CO.aux2027)} = ${M(p.base)}` : M(p.base), p.conAux ? "Ganas hasta dos salarios mínimos, así que suma el auxilio de transporte." : ""],
      ["Días del semestre", `${p.dias} días`, "Cada mes cuenta como 30 días."],
      ["Prima", `${M(p.base)} × ${p.dias} ÷ 360 = ${M(p.total)}`, ""],
    ],
    share: `Mi prima de ${sem === 1 ? "junio" : "diciembre"} ${YEAR} sería de ${M(p.total)}.`,
  });
}
form.addEventListener("input", calc);
form.addEventListener("change", calc);
form.addEventListener("submit", (e) => { e.preventDefault(); calc(); if (!readMoney($("#salario"))) { $("#salario").focus(); return; } $("#result").scrollIntoView({ behavior: "smooth" }); });
$("#reset").addEventListener("click", () => { saved.clear(); form.reset(); calc(); });
bindResultActions();
calc();
