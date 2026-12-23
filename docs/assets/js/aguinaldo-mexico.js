import { $, money, persistForm, readForm, longDate, validate } from "./core.js?v=2ebe7c99";
import { showResult, bindResultActions, readMoney, readDate } from "./ui.js?v=2ebe7c99";
import { mxAguinaldo, VALUES, d } from "./calc.js?v=2ebe7c99";

const form = $("#form");
const saved = persistForm(form, "ag-mx");
const YEAR = 2027;
const M = (v) => money(v, "MXN");

function calc() {
  const f = readForm(form);
  $("[data-sal-label]").textContent = f.tipo === "mensual" ? "Salario mensual" : "Salario diario";
  const salario = readMoney($("#salario"), { required: false });
  const dias = Number($("#dias").value || 15);
  const diasOk = validate($("#dias"), Number.isFinite(dias) && dias >= 15 && dias <= 90);
  const label = `Aguinaldo ${YEAR}`;
  if (!salario || !diasOk) return showResult({ label, empty: "Escribe tu salario para ver tu aguinaldo.", stepsEmpty: "Aquí verás el cálculo con tus números." });
  const ingreso = readDate($("#ingreso"));
  const r = mxAguinaldo({ salario, tipo: f.tipo, dias, year: YEAR, ingreso });
  const mw = $("#minwage");
  if (r.diario < VALUES.MX.smg2027) {
    mw.querySelector("p").innerHTML = `Tu salario diario (${M(r.diario)}) es menor que el salario mínimo 2027 de ${M(VALUES.MX.smg2027)}. Desde el 1 de enero de 2027 ningún salario puede ser menor.`;
    mw.classList.remove("hide");
  } else mw.classList.add("hide");
  if (!r.worked) return showResult({ label, empty: "Tu fecha de ingreso es posterior a 2027.", stepsEmpty: "" });
  showResult({
    label, amount: r.total, cur: "MXN",
    note: r.full ? `Año completo · ${dias} días de salario.` : `Proporcional a ${r.worked} días trabajados en ${YEAR}.`,
    due: `Te lo deben pagar antes del <strong>${longDate(d(YEAR, 12, 20))}</strong>.`,
    rows: [
      ["Salario diario", M(r.diario)],
      ["Días trabajados en el año", `${r.worked} de ${r.daysInYear}`],
      ["Días de aguinaldo", `${dias}`],
      ["Parte exenta de ISR (30 UMA)", M(Math.min(r.total, r.exento))],
      ["Parte gravada", M(r.gravado)],
      ["Aguinaldo bruto", M(r.total), "total"],
    ],
    steps: [
      ...(f.tipo === "mensual" ? [["Salario diario", `${M(salario)} ÷ 30 = ${M(r.diario)}`, "Artículo 89 de la LFT."]] : []),
      ["Aguinaldo", `${M(r.diario)} × ${dias} días${r.full ? "" : ` × ${r.worked} ÷ ${r.daysInYear}`} = ${M(r.total)}`, r.full ? "" : "Proporcional a los días trabajados en el año."],
      ["Exención de ISR", `30 × UMA ${M(VALUES.MX.uma)} = ${M(r.exento)}`, "Lo que pase de este monto paga ISR. La UMA 2027 se publica en enero."],
    ],
    share: `Mi aguinaldo ${YEAR} sería de ${M(r.total)} (bruto). Se paga antes del 20 de diciembre.`,
  });
}
form.addEventListener("input", calc);
form.addEventListener("change", calc);
form.addEventListener("submit", (e) => { e.preventDefault(); calc(); if (!readMoney($("#salario"))) { $("#salario").focus(); return; } $("#result").scrollIntoView({ behavior: "smooth" }); });
$("#reset").addEventListener("click", () => { saved.clear(); form.reset(); calc(); });
bindResultActions();
calc();
