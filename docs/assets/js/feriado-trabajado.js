import { $, money, persistForm, readForm, plural } from "./core.js?v=2ebe7c99";
import { showResult, bindResultActions, readMoney } from "./ui.js?v=2ebe7c99";
import { peFeriadoTrabajado } from "./calc.js?v=2ebe7c99";

const form = $("#form");
const saved = persistForm(form, "feriado");

function calc() {
  const f = readForm(form);
  const sueldo = readMoney($("#sueldo"), { required: false });
  const dias = Number(f.dias) || 1;
  const label = `Pago adicional por ${plural(dias, "feriado", "feriados")}`;
  if (!sueldo) return showResult({ label, empty: "Escribe tu sueldo mensual para ver cuánto te corresponde.", stepsEmpty: "Aquí verás el cálculo con tus números." });
  const r = peFeriadoTrabajado({ sueldo, dias, descanso: f.descanso });
  if (f.descanso) {
    return showResult({ label, amount: 0, cur: "PEN", note: "Con descanso sustitutorio no corresponde pago adicional: el día libre compensa el feriado.",
      rows: [["Valor de un día", money(r.diario)], ["Pago adicional", money(0), "total"]],
      steps: [["Descanso sustitutorio", "Sin pago adicional", "Tu empleador te dio otro día libre a cambio del feriado."]],
      share: "Trabajé un feriado con descanso sustitutorio: no corresponde pago adicional." });
  }
  showResult({
    label, amount: r.extra, cur: "PEN",
    note: `Además de tu sueldo. Ese mes recibirías ${money(r.totalMes)} en total, bruto.`,
    rows: [
      ["Valor de un día", money(r.diario)],
      ["Pago por el día trabajado", money(r.diario * dias)],
      ["Sobretasa del 100%", money(r.diario * dias)],
      ["Pago adicional", money(r.extra), "total"],
    ],
    steps: [
      ["Valor de un día", `${money(sueldo)} ÷ 30 = ${money(r.diario)}`, ""],
      ["Día trabajado + sobretasa del 100%", `${money(r.diario)} × 2 = ${money(r.porFeriado)} por feriado`, "El feriado ya está pagado dentro de tu sueldo mensual."],
      ["Por todos los feriados", `${money(r.porFeriado)} × ${dias} = ${money(r.extra)}`, ""],
    ],
    share: `Por trabajar ${plural(dias, "feriado", "feriados")} sin descanso a cambio me corresponden ${money(r.extra)} adicionales.`,
  });
}

form.addEventListener("input", calc);
form.addEventListener("change", calc);
form.addEventListener("submit", (e) => {
  e.preventDefault(); calc();
  if (!readMoney($("#sueldo"), { required: true, msg: "Escribe tu sueldo, por ejemplo 1800." })) { $("#sueldo").focus(); return; }
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#reset").addEventListener("click", () => { saved.clear(); form.reset(); calc(); });
bindResultActions();
calc();
