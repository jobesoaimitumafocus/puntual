import { $, money, persistForm, readForm, longDate } from "./core.js?v=2ebe7c99";
import { showResult, bindResultActions, readMoney, readDate } from "./ui.js?v=2ebe7c99";
import { arSAC } from "./calc.js?v=2ebe7c99";

const form = $("#form");
const saved = persistForm(form, "ag-ar");
const YEAR = 2027;
const M = (v) => money(v, "ARS");

function calc() {
  const f = readForm(form);
  const sem = Number(f.sem) || 1;
  const mejor = readMoney($("#mejor"), { required: false });
  const label = `Aguinaldo de ${sem === 1 ? "junio" : "diciembre"} ${YEAR}`;
  if (!mejor) return showResult({ label, empty: "Escribe tu mejor sueldo del semestre para ver tu aguinaldo.", stepsEmpty: "Aquí verás el cálculo con tus números." });
  const r = arSAC({ mejor, year: YEAR, semestre: sem, ingreso: readDate($("#ingreso")) });
  if (!r.worked) return showResult({ label, empty: "No trabajaste en este semestre.", cur: "ARS", emptyAmount: true });
  const full = r.worked === r.semDays;
  showResult({
    label, amount: r.bruto, cur: "ARS",
    note: `Bruto · ${full ? "semestre completo" : `proporcional a ${r.worked} de ${r.semDays} días`}. Neto aproximado: ${M(r.neto)}.`,
    due: `Te lo deben pagar hasta el <strong>${longDate(r.pay)}</strong>, con 4 días hábiles de gracia.`,
    rows: [
      ["Mejor sueldo del semestre", M(mejor)],
      ["Días trabajados", `${r.worked} de ${r.semDays}`],
      ["Aguinaldo bruto", M(r.bruto)],
      ["Aportes (17%)", "−" + M(r.aportes), "minus"],
      ["Aguinaldo neto aproximado", M(r.neto), "total"],
    ],
    steps: [
      ["Mitad del mejor sueldo", `${M(mejor)} × 50% = ${M(mejor / 2)}`, ""],
      ...(full ? [] : [["Proporción", `${M(mejor / 2)} × ${r.worked} ÷ ${r.semDays} = ${M(r.bruto)}`, "Según los días trabajados en el semestre."]]),
      ["Aportes", `${M(r.bruto)} × 17% = ${M(r.aportes)}`, "Jubilación 11%, PAMI 3% y obra social 3%."],
    ],
    share: `Mi aguinaldo de ${sem === 1 ? "junio" : "diciembre"} ${YEAR} sería de ${M(r.bruto)} bruto, unos ${M(r.neto)} en mano.`,
  });
}
form.addEventListener("input", calc);
form.addEventListener("change", calc);
form.addEventListener("submit", (e) => { e.preventDefault(); calc(); if (!readMoney($("#mejor"))) { $("#mejor").focus(); return; } $("#result").scrollIntoView({ behavior: "smooth" }); });
$("#reset").addEventListener("click", () => { saved.clear(); form.reset(); calc(); });
bindResultActions();
calc();
