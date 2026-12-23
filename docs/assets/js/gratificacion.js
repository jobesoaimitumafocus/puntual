import { $, money, persistForm, readForm, longDate, plural } from "./core.js?v=2ebe7c99";
import { showResult, bindResultActions, readMoney, readDate } from "./ui.js?v=2ebe7c99";
import { peRemuneracion, peGratificacion, PE_REGIMES, VALUES } from "./calc.js?v=2ebe7c99";

const form = $("#form");
const YEAR = 2027;
const saved = persistForm(form, "grati");
const HINTS = {
  general: "El más común: empresas medianas y grandes, y cualquier empresa no inscrita en el REMYPE.",
  pequena: "Solo si tu empleador está inscrito en el REMYPE como pequeña empresa y entraste después de su inscripción.",
  micro: "Solo si tu empleador está inscrito en el REMYPE como microempresa.",
  hogar: "Ley 31047. La gratificación es igual que en el régimen general.",
  agrario: "Ley 31110. Por defecto la gratificación ya viene incluida en tu pago diario.",
};

$("[data-af]").textContent = `${money(VALUES.PE.rmv * 0.1)} al mes, si tienes hijos menores de 18 años o que estudian.`;

function calc() {
  const f = readForm(form);
  $("#regimen-hint").textContent = HINTS[f.regimen] || "";
  const sem = f.periodo === "julio" ? "enero a junio" : "julio a diciembre";
  const label = `Gratificación de ${f.periodo === "julio" ? "julio" : "diciembre"} ${YEAR}`;
  const basico = readMoney($("#basico"), { required: false });
  const variables = readMoney($("#variables"), { required: false });
  if (!basico) {
    return showResult({ label, empty: "Escribe tu sueldo básico para ver cuánto te toca.", stepsEmpty: "Cuando escribas tu sueldo, aquí verás cada paso del cálculo." });
  }
  if (Number.isNaN(variables)) return;
  const ingreso = readDate($("#ingreso"));
  const r = peRemuneracion({ basico, asignacion: f.asignacion, variables: variables || 0 });
  const g = peGratificacion({ rc: r.total, year: YEAR, periodo: f.periodo, ingreso, regimen: f.regimen, seguro: f.seguro });
  const reg = PE_REGIMES[f.regimen];

  if (f.regimen === "agrario") {
    return showResult({ label, empty: "En el régimen agrario la gratificación (16.66% de tu remuneración básica) viene incluida en tu pago diario, salvo que hayas pedido recibirla en julio y diciembre. En ese caso, elige «Régimen general».", stepsEmpty: "Ley 31110: la remuneración diaria incluye la gratificación y la CTS." });
  }
  if (!g.ok) {
    const msg = g.reason === "micro"
      ? "En una microempresa inscrita en el REMYPE no corresponde gratificación."
      : g.reason === "after"
        ? `Entraste después del semestre: esta gratificación no te corresponde.`
        : `Necesitas al menos un mes calendario completo trabajado de ${sem} para recibir gratificación.`;
    return showResult({ label, empty: msg, cur: "PEN", emptyAmount: true, stepsEmpty: msg });
  }

  const fullSem = g.months === 6;
  const rows = [
    ["Remuneración computable", money(r.total)],
    ["Meses computables", `${g.months} de 6`],
  ];
  if (reg.grati !== 1) rows.push(["Proporción de tu régimen", "50%"]);
  rows.push(["Gratificación", money(g.grati)]);
  rows.push([`Bonificación extraordinaria (${f.seguro === "eps" ? "6.75" : "9"}%)`, money(g.bonus)]);
  rows.push(["Total a recibir", money(g.total), "total"]);

  const steps = [];
  const parts = [`básico ${money(r.basico)}`];
  if (r.af) parts.push(`asignación familiar ${money(r.af)}`);
  if (r.variables) parts.push(`variables ${money(r.variables)}`);
  steps.push(["Remuneración computable", `${parts.join(" + ")} = ${money(r.total)}`, "Tu sueldo del mes de cierre del semestre, con los conceptos que recibes siempre."]);
  steps.push(["Meses trabajados en el semestre", plural(g.months, "mes completo", "meses completos"),
    fullSem ? `Trabajaste todo el semestre, de ${sem}.` : "Solo cuentan los meses calendario completos, del primer al último día."]);
  steps.push(["Gratificación", `${money(r.total)}${reg.grati !== 1 ? " × 50%" : ""} × ${g.months} ÷ 6 = ${money(g.grati)}`, ""]);
  steps.push(["Bonificación extraordinaria", `${money(g.grati)} × ${f.seguro === "eps" ? "6.75" : "9"}% = ${money(g.bonus)}`, "Ley 30334. No paga aportes de AFP, ONP ni EsSalud."]);
  steps.push(["Total bruto", `${money(g.grati)} + ${money(g.bonus)} = ${money(g.total)}`, "Puede tener retención de renta de quinta categoría, según tus ingresos del año."]);

  showResult({
    label, amount: g.total, cur: "PEN",
    note: fullSem ? "Semestre completo · monto bruto, sin descuentos de AFP ni ONP." : `Gratificación proporcional por ${plural(g.months, "mes", "meses")} · monto bruto.`,
    due: `Te la deben pagar hasta el <strong>${longDate(g.pay)}</strong>.`,
    rows, steps,
    share: `Mi gratificación de ${f.periodo} ${YEAR} sería de ${money(g.total)} (incluye ${money(g.bonus)} de bonificación extraordinaria). Se paga hasta el ${longDate(g.pay)}.`,
  });
}

form.addEventListener("input", calc);
form.addEventListener("change", calc);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  calc();
  if (!readMoney($("#basico"), { required: true, msg: "Escribe tu sueldo, por ejemplo 2500." })) { $("#basico").focus(); return; }
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#reset").addEventListener("click", () => { saved.clear(); form.reset(); calc(); });
bindResultActions();
calc();
