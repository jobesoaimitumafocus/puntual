import { $, money, persistForm, readForm, longDate, plural, MONTHS } from "./core.js?v=2ebe7c99";
import { showResult, bindResultActions, readMoney, readDate } from "./ui.js?v=2ebe7c99";
import { peRemuneracion, peCTS, peGratiForCts, peCtsPeriod, PE_REGIMES, VALUES } from "./calc.js?v=2ebe7c99";

const form = $("#form");
const YEAR = 2027;
const saved = persistForm(form, "cts");
$("[data-af]").textContent = `${money(VALUES.PE.rmv * 0.1)} al mes, si tienes hijos menores de 18 años o que estudian.`;

const fmtRange = (a, b) => `${a.getDate()} de ${MONTHS[a.getMonth()]} de ${a.getFullYear()} al ${b.getDate()} de ${MONTHS[b.getMonth()]} de ${b.getFullYear()}`;

function calc() {
  const f = readForm(form);
  const per = peCtsPeriod(YEAR, f.deposito);
  const gLabel = per.gratiOf === "diciembre" ? `diciembre ${per.gratiYear}` : `julio ${per.gratiYear}`;
  $("[data-grati-label]").textContent = `Gratificación de ${gLabel}`;
  $("#saturday").classList.toggle("hide", f.deposito !== "mayo");
  const label = `CTS de ${f.deposito} ${YEAR}`;

  const basico = readMoney($("#basico"), { required: false });
  const variables = readMoney($("#variables"), { required: false });
  const gratiIn = readMoney($("#grati"), { required: false });
  if (!basico) return showResult({ label, empty: "Escribe tu sueldo básico para ver tu depósito.", stepsEmpty: "Cuando escribas tu sueldo, aquí verás cada paso del cálculo." });
  if (Number.isNaN(variables) || Number.isNaN(gratiIn)) return;

  if (f.regimen === "agrario") {
    return showResult({ label, empty: "En el régimen agrario la CTS (9.72% de tu remuneración básica) viene incluida en tu pago diario, salvo que hayas pedido que te la depositen. En ese caso, elige «Régimen general».", stepsEmpty: "Ley 31110." });
  }
  const ingreso = readDate($("#ingreso"));
  const r = peRemuneracion({ basico, asignacion: f.asignacion, variables: variables || 0 });
  const gAuto = peGratiForCts({ rc: r.total, year: YEAR, deposito: f.deposito, ingreso, regimen: f.regimen });
  $("#grati").placeholder = gAuto ? `${money(gAuto)} (calculada)` : "S/ 0.00 (no corresponde)";
  const grati = $("#grati").value.trim() ? gratiIn : gAuto;
  const c = peCTS({ rc: r.total, gratiRecibida: grati, year: YEAR, deposito: f.deposito, ingreso, regimen: f.regimen });

  if (!c.ok) {
    const msg = c.reason === "micro" ? "En una microempresa inscrita en el REMYPE no corresponde CTS."
      : c.reason === "after" ? "Entraste después de este periodo: este depósito no te corresponde todavía."
        : "Necesitas al menos un mes de trabajo en el periodo para recibir CTS.";
    return showResult({ label, empty: msg, cur: "PEN", emptyAmount: true, stepsEmpty: msg });
  }
  const half = PE_REGIMES[f.regimen].cts !== 1;
  const rows = [
    ["Remuneración computable", money(r.total)],
    [`1/6 de la gratificación`, money(c.sexto)],
    ["Base de cálculo", money(c.base)],
    ["Tiempo computable", `${plural(c.months, "mes", "meses")}${c.days ? ` y ${plural(c.days, "día", "días")}` : ""}`],
  ];
  if (half) rows.push(["Proporción de tu régimen", "50%"]);
  rows.push(["Por los meses", money(c.monthly)]);
  if (c.days) rows.push(["Por los días", money(c.daily)]);
  rows.push(["Depósito de CTS", money(c.total), "total"]);

  const parts = [`básico ${money(r.basico)}`];
  if (r.af) parts.push(`asignación ${money(r.af)}`);
  if (r.variables) parts.push(`variables ${money(r.variables)}`);
  const steps = [
    ["Remuneración computable", `${parts.join(" + ")} = ${money(r.total)}`, ""],
    ["Un sexto de la gratificación", `${money(grati)} ÷ 6 = ${money(c.sexto)}`, `Se usa la gratificación de ${gLabel}, sin la bonificación extraordinaria.`],
    ["Base de cálculo", `${money(r.total)} + ${money(c.sexto)} = ${money(c.base)}`, ""],
    ["Tiempo trabajado en el periodo", `${plural(c.months, "mes", "meses")} y ${plural(c.days, "día", "días")}`, `Periodo del ${fmtRange(ingreso && ingreso > per.start ? ingreso : per.start, per.end)}.`],
    ["Por los meses", `${money(c.base)} ÷ 12 × ${c.months}${half ? " × 50%" : ""} = ${money(c.monthly)}`, ""],
  ];
  if (c.days) steps.push(["Por los días", `${money(c.base)} ÷ 360 × ${c.days}${half ? " × 50%" : ""} = ${money(c.daily)}`, ""]);
  steps.push(["Total", money(c.total), "Se deposita en tu cuenta CTS, no en tu cuenta de sueldo."]);

  showResult({
    label, amount: c.total, cur: "PEN",
    note: c.months === 6 && !c.days ? "Periodo completo de seis meses." : "Depósito proporcional al tiempo trabajado.",
    due: `Tu empleador debe depositarla hasta el <strong>${longDate(c.pay)}</strong>.`,
    rows, steps,
    share: `Mi CTS de ${f.deposito} ${YEAR} sería de ${money(c.total)}. Se deposita hasta el ${longDate(c.pay)}.`,
  });
}

form.addEventListener("input", calc);
form.addEventListener("change", calc);
form.addEventListener("submit", (e) => {
  e.preventDefault(); calc();
  if (!readMoney($("#basico"), { required: true, msg: "Escribe tu sueldo, por ejemplo 2500." })) { $("#basico").focus(); return; }
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#reset").addEventListener("click", () => { saved.clear(); form.reset(); calc(); });
bindResultActions();
calc();
