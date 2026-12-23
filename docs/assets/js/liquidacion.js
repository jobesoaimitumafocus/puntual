import { $, money, persistForm, readForm, plural, validate, MONTHS } from "./core.js?v=2ebe7c99";
import { showResult, bindResultActions, readMoney, readDate } from "./ui.js?v=2ebe7c99";
import { peRemuneracion, peLiquidacion, VALUES } from "./calc.js?v=2ebe7c99";

const form = $("#form");
const saved = persistForm(form, "liquidacion");
$("[data-af]").textContent = `${money(VALUES.PE.rmv * 0.1)} al mes, si tienes hijos menores de 18 años o que estudian.`;
const dmy = (dt) => `${dt.getDate()} de ${MONTHS[dt.getMonth()]} de ${dt.getFullYear()}`;

function calc(strict = false) {
  const f = readForm(form);
  const label = "Tu liquidación estimada";
  const ingreso = readDate($("#ingreso"));
  const cese = readDate($("#cese"));
  const basico = readMoney($("#basico"), { required: strict });
  const variables = readMoney($("#variables"), { required: false });
  const vacRaw = $("#vacp").value.trim();
  const vacp = vacRaw ? Number(vacRaw) : 0;
  const vacOk = validate($("#vacp"), !vacRaw || (Number.isInteger(vacp) && vacp >= 0 && vacp <= 120));
  if (strict) validate($("#ingreso"), !!ingreso);
  const datesOk = !(ingreso && cese) || cese >= ingreso;
  validate($("#cese"), datesOk && (!strict || !!cese));
  if (!ingreso || !cese || !basico || !datesOk || !vacOk || Number.isNaN(variables)) {
    return showResult({ label, empty: !datesOk ? "Tu último día debe ser posterior a tu fecha de ingreso." : "Escribe tus fechas y tu sueldo para ver tu liquidación.", stepsEmpty: "Aquí verás el cálculo de cada concepto." });
  }
  const r = peRemuneracion({ basico, asignacion: f.asignacion, variables: variables || 0 });
  const L = peLiquidacion({ rc: r.total, ingreso, cese, regimen: f.regimen, seguro: f.seguro, vacPendientes: vacp });
  const get = (k) => L.items.find((i) => i.key === k);
  const cts = get("cts"), g = get("grati"), b = get("bonus"), v = get("vac");

  const rows = [["Remuneración computable", money(r.total)]];
  for (const it of L.items) rows.push([it.label, it.ok ? money(it.amount) : "No corresponde"]);
  rows.push(["Total de la liquidación", money(L.total), "total"]);

  const steps = [];
  if (cts.ok) {
    const c = cts.calc;
    steps.push(["CTS trunca", `(${money(c.rc)} + ${money(c.sexto)}) ÷ 12 × ${c.months}${c.days ? ` + ÷ 360 × ${c.days}` : ""}${c.factor !== 1 ? " × 50%" : ""} = ${money(c.total)}`,
      `Desde el ${dmy(c.perStart > ingreso ? c.perStart : ingreso)}: ${plural(c.months, "mes", "meses")} y ${plural(c.days, "día", "días")}.${c.sexto ? " Incluye un sexto de la gratificación que cobraste en el periodo." : ""}`]);
  } else steps.push(["CTS trunca", "No corresponde", f.regimen === "micro" ? "En microempresa no hay CTS." : "Necesitas al menos un mes en el periodo."]);
  if (g.ok) {
    const gc = g.calc;
    steps.push(["Gratificación trunca", `${money(r.total)}${gc.factor !== 1 ? " × 50%" : ""} ÷ 6 × ${gc.months} = ${money(gc.grati)}`, `${plural(gc.months, "mes calendario completo", "meses calendario completos")} en el semestre.`]);
    steps.push(["Bonificación extraordinaria", `${money(gc.grati)} × ${f.seguro === "eps" ? "6.75" : "9"}% = ${money(b.amount)}`, ""]);
  } else steps.push(["Gratificación trunca", "No corresponde", f.regimen === "micro" ? "En microempresa no hay gratificación." : "No completaste un mes calendario en el semestre."]);
  steps.push(["Vacaciones truncas", v.ok ? `${money(r.total)} ÷ 12 × ${v.months} + ÷ 360 × ${v.days}${f.regimen === "pequena" || f.regimen === "micro" ? " × 50%" : ""} = ${money(v.amount)}` : "No corresponde",
    "Desde tu último aniversario de ingreso. Paga aportes de AFP u ONP."]);
  if (vacp) steps.push(["Vacaciones pendientes", `${money(r.total)} ÷ 30 × ${vacp} = ${money(get("vacp").amount)}`, "Días ganados y no gozados."]);

  showResult({
    label, amount: L.total, cur: "PEN",
    note: `Tiempo de servicio: ${plural(L.service.months, "mes", "meses")} y ${plural(L.service.days, "día", "días")} · montos brutos.`,
    due: "Te la deben pagar dentro de las <strong>48 horas</strong> siguientes a tu cese.",
    rows, steps,
    share: `Mi liquidación estimada es de ${money(L.total)}: CTS trunca ${money(cts.amount)}, gratificación trunca ${money(g.amount + b.amount)} y vacaciones ${money(v.amount + (get("vacp")?.amount || 0))}.`,
  });
}

form.addEventListener("input", () => calc());
form.addEventListener("change", () => calc());
form.addEventListener("submit", (e) => {
  e.preventDefault(); calc(true);
  const bad = form.querySelector('[aria-invalid="true"]');
  if (bad) { bad.focus(); return; }
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#reset").addEventListener("click", () => { saved.clear(); form.reset(); calc(); });
bindResultActions();
calc();
