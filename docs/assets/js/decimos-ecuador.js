import { $, $$, money, persistForm, readForm, longDate } from "./core.js?v=2ebe7c99";
import { showResult, bindResultActions, readMoney, readDate } from "./ui.js?v=2ebe7c99";
import { ecDecimoTercero, ecDecimoCuarto, commercialDays, VALUES, d } from "./calc.js?v=2ebe7c99";

const form = $("#form");
const saved = persistForm(form, "dec-ec");
const M = (v) => money(v, "USD");

function calc() {
  const f = readForm(form);
  $$("[data-only]").forEach((el) => el.classList.toggle("hide", el.dataset.only !== f.tipo));
  const ingreso = readDate($("#ingreso"));
  if (f.tipo === "13") {
    const label = "Décimo tercer sueldo 2027";
    const mensual = readMoney($("#mensual"), { required: false });
    if (!mensual) return showResult({ label, empty: "Escribe tu ingreso mensual para ver tu décimo tercero.", stepsEmpty: "Aquí verás el cálculo con tus números." });
    const start = d(2026, 12, 1), end = d(2027, 11, 30);
    const from = ingreso && ingreso > start ? ingreso : start;
    const dias = ingreso && ingreso > end ? 0 : commercialDays(from, end);
    const meses = dias / 30;
    const r = ecDecimoTercero({ mensual, meses });
    return showResult({
      label, amount: r.total, cur: "USD",
      note: dias >= 360 ? "Periodo completo, de diciembre 2026 a noviembre 2027." : `Proporcional a ${dias} días trabajados.`,
      due: `Te lo deben pagar hasta el <strong>${longDate(d(2027, 12, 24))}</strong>.`,
      rows: [["Ingreso mensual", M(mensual)], ["Días en el periodo", `${dias} de 360`], ["Total ganado en el periodo", M(mensual * meses)], ["Décimo tercero", M(r.total), "total"]],
      steps: [
        ["Total ganado", `${M(mensual)} × ${dias} ÷ 30 = ${M(mensual * meses)}`, "Del 1 de diciembre de 2026 al 30 de noviembre de 2027."],
        ["Décimo tercero", `${M(mensual * meses)} ÷ 12 = ${M(r.total)}`, `Si lo recibes mensualizado: ${M(r.mensualizado)} al mes.`],
      ],
      share: `Mi décimo tercer sueldo 2027 sería de ${M(r.total)}. Se paga hasta el 24 de diciembre.`,
    });
  }
  const costa = f.region === "costa";
  const label = `Décimo cuarto sueldo ${costa ? "(Costa)" : "(Sierra)"}`;
  const start = costa ? d(2026, 3, 1) : d(2026, 8, 1);
  const end = costa ? d(2027, 2, 28) : d(2027, 7, 31);
  const pay = costa ? d(2027, 3, 15) : d(2027, 8, 15);
  const from = ingreso && ingreso > start ? ingreso : start;
  const dias = ingreso && ingreso > end ? 0 : commercialDays(from, end);
  const r = ecDecimoCuarto({ dias });
  if (!r.dias) return showResult({ label, empty: "Tu ingreso es posterior a este periodo.", cur: "USD", emptyAmount: true });
  showResult({
    label, amount: r.total, cur: "USD",
    note: r.dias >= 360 ? "Periodo completo: un salario básico unificado." : `Proporcional a ${r.dias} días trabajados.`,
    due: `Te lo deben pagar hasta el <strong>${longDate(pay)}</strong>.`,
    rows: [["Salario básico unificado 2027", M(VALUES.EC.sbu2027)], ["Días en el periodo", `${r.dias} de 360`], ["Décimo cuarto", M(r.total), "total"]],
    steps: [["Décimo cuarto", `${M(VALUES.EC.sbu2027)} × ${r.dias} ÷ 360 = ${M(r.total)}`, `Si lo recibes mensualizado: ${M(r.mensualizado)} al mes.`]],
    share: `Mi décimo cuarto sueldo sería de ${M(r.total)}. Se paga hasta el ${longDate(pay)}.`,
  });
}
form.addEventListener("input", calc);
form.addEventListener("change", calc);
form.addEventListener("submit", (e) => { e.preventDefault(); calc(); $("#result").scrollIntoView({ behavior: "smooth" }); });
$("#reset").addEventListener("click", () => { saved.clear(); form.reset(); calc(); });
bindResultActions();
calc();
