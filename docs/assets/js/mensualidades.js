import { $, $$, money, store, parseAmount, esc, downloadICS, toast, getCountry, onCountry } from "./core.js?v=2ebe7c99";
import { COUNTRY } from "./countries.js?v=2ebe7c99";
import { showResult, bindResultActions } from "./ui.js?v=2ebe7c99";
import { tuitionPlan } from "./calc.js?v=2ebe7c99";

const KEY = "mensualidades";
const SYMS = { PEN: "S/", MXN: "$", COP: "$", CLP: "$", ARS: "$", USD: "US$", BOB: "Bs" };
const tpl = $("#kid-tpl");
const kidsEl = $("#kids");
const defaults = () => ({ nombre: "", cuota: "", cuotasPorCiclo: "5", matricula: "", ciclos: "10", inicioYear: "2027", otrosAnual: "", dia: "5" });

let state = store.get(KEY) || { moneda: COUNTRY[getCountry()].cur, aumento: "5", kids: [defaults()] };

function addKid(data) {
  const node = tpl.content.firstElementChild.cloneNode(true);
  for (const el of node.querySelectorAll("[data-k]")) {
    el.value = data[el.dataset.k] ?? "";
    const lab = el.closest(".field")?.querySelector("label");
    el.setAttribute("aria-label", lab ? lab.textContent : "Nombre");
  }
  node.querySelector("[data-remove]").addEventListener("click", () => {
    if (kidsEl.children.length === 1) { for (const el of node.querySelectorAll("[data-k]")) el.value = defaults()[el.dataset.k]; }
    else node.remove();
    update();
  });
  kidsEl.appendChild(node);
}

function readState() {
  return {
    moneda: $("#moneda").value,
    aumento: $("#aumento").value,
    kids: $$(".kid", kidsEl).map((k) => Object.fromEntries($$("[data-k]", k).map((el) => [el.dataset.k, el.value]))),
  };
}

const num = (v, def = 0) => { const n = parseAmount(v); return Number.isFinite(n) ? n : def; };

function update() {
  state = readState();
  store.set(KEY, state);
  const cur = state.moneda;
  $$("[data-sym]").forEach((s) => (s.textContent = SYMS[cur]));
  const aumento = num(state.aumento, 0);
  const plans = state.kids.map((k, i) => ({
    name: k.nombre.trim() || `Hijo ${i + 1}`,
    dia: Math.min(28, Math.max(1, Math.round(num(k.dia, 5)))),
    p: { cuota: num(k.cuota), cuotasPorCiclo: Math.max(1, Math.round(num(k.cuotasPorCiclo, 5))), matricula: num(k.matricula), ciclosPorAnio: 2, ciclos: Math.max(1, Math.round(num(k.ciclos, 10))), aumento, otrosAnual: num(k.otrosAnual), inicioYear: Math.round(num(k.inicioYear, 2027)) },
  })).map((x) => ({ ...x, plan: tuitionPlan(x.p) }));
  const valid = plans.filter((x) => x.p.cuota > 0 || x.p.matricula > 0);
  if (!valid.length) {
    $("#bars").innerHTML = ""; $("#tbody").innerHTML = ""; $("#tfoot").innerHTML = "";
    return showResult({ label: "Costo total de la carrera", empty: "Escribe la pensión mensual para ver la proyección." });
  }
  // Por año calendario
  const byYear = new Map();
  for (const x of valid) for (const r of x.plan.rows) {
    const y = byYear.get(r.calYear) || { pensiones: 0, matriculas: 0, otros: 0, total: 0 };
    y.pensiones += r.pensiones; y.matriculas += r.matriculas; y.otros += r.otros; y.total += r.total;
    byYear.set(r.calYear, y);
  }
  const years = [...byYear.entries()].sort((a, b) => a[0] - b[0]);
  const total = valid.reduce((s, x) => s + x.plan.total, 0);
  const firstY = years[0][0], lastY = years[years.length - 1][0];
  const months = (lastY - firstY + 1) * 12;
  const maxY = Math.max(...years.map(([, v]) => v.total));
  $("#bars").innerHTML = years.map(([y, v]) => `<div class="bar"><span class="l">${y}</span><span class="track"><span class="fill" style="width:${(v.total / maxY * 100).toFixed(1)}%"></span></span><span class="v">${money(v.total, cur)}</span></div>`).join("");
  $("#tbody").innerHTML = years.map(([y, v]) => `<tr><td>${y}</td><td class="n">${money(v.pensiones, cur)}</td><td class="n">${money(v.matriculas, cur)}</td><td class="n">${money(v.otros, cur)}</td><td class="n"><strong>${money(v.total, cur)}</strong></td></tr>`).join("");
  $("#tfoot").innerHTML = `<tr><td>Total</td><td class="n">${money(years.reduce((s, [, v]) => s + v.pensiones, 0), cur)}</td><td class="n">${money(years.reduce((s, [, v]) => s + v.matriculas, 0), cur)}</td><td class="n">${money(years.reduce((s, [, v]) => s + v.otros, 0), cur)}</td><td class="n">${money(total, cur)}</td></tr>`;

  const rows = valid.map((x) => [esc(x.name), `${money(x.plan.total, cur)} · ${x.plan.years} años`]);
  rows.push([`Promedio mensual (${firstY}–${lastY})`, money(total / months, cur)]);
  rows.push([`Año más caro (${years.find(([, v]) => v.total === maxY)[0]})`, money(maxY, cur)]);
  rows.push(["Total de la carrera", money(total, cur), "total"]);
  showResult({
    label: valid.length > 1 ? `Costo total de ${valid.length} carreras` : "Costo total de la carrera",
    amount: total, cur,
    note: `Con un aumento de ${aumento}% al año. Equivale a separar ${money(total / months, cur)} al mes durante ${lastY - firstY + 1} años.`,
    rows,
    share: `La carrera universitaria costaría en total ${money(total, cur)} (${firstY}–${lastY}), unos ${money(total / months, cur)} al mes, con un aumento de ${aumento}% anual.`,
  });
}

function icsFirstYear() {
  const st = readState();
  const evs = [];
  st.kids.forEach((k, i) => {
    const cuota = num(k.cuota);
    if (!cuota) return;
    const name = k.nombre.trim() || `Hijo ${i + 1}`;
    const y = Math.round(num(k.inicioYear, 2027));
    const n = Math.max(1, Math.round(num(k.cuotasPorCiclo, 5)));
    const dia = Math.min(28, Math.max(1, Math.round(num(k.dia, 5))));
    // Ciclo 1 desde marzo, ciclo 2 desde agosto (calendario académico habitual)
    [3, 8].forEach((startM, ci) => {
      for (let j = 0; j < n; j++) {
        const m = startM + j;
        if (m > 12) break;
        evs.push({ date: `${y}-${String(m).padStart(2, "0")}-${String(dia).padStart(2, "0")}`, title: `Pensión de ${name} (${money(cuota, st.moneda)})`, description: `Cuota ${j + 1} de ${n} del ciclo ${ci + 1}. Recordatorio creado con Puntual.`, alarmDays: 3 });
      }
    });
  });
  if (!evs.length) return toast("Escribe primero la pensión mensual");
  downloadICS("pensiones-primer-anio.ics", evs);
}

$("#moneda").value = state.moneda || COUNTRY[getCountry()].cur;
$("#aumento").value = state.aumento ?? "5";
(state.kids?.length ? state.kids : [defaults()]).forEach(addKid);
document.addEventListener("input", (e) => { if (e.target.closest(".form-col")) update(); });
document.addEventListener("change", (e) => { if (e.target.closest(".form-col")) update(); });
$("#add-kid").addEventListener("click", () => { addKid(defaults()); update(); kidsEl.lastElementChild.querySelector("[data-k=nombre]").focus(); });
$("#go").addEventListener("click", () => $("#result").scrollIntoView({ behavior: "smooth" }));
$("#reset").addEventListener("click", () => { store.remove(KEY); kidsEl.innerHTML = ""; addKid(defaults()); $("#aumento").value = "5"; $("#moneda").value = COUNTRY[getCountry()].cur; update(); });
// Si la persona cambia de país, la moneda la sigue
onCountry((code, active) => { if (active) { $("#moneda").value = COUNTRY[code].cur; update(); } });
$("#ics").addEventListener("click", icsFirstYear);
bindResultActions();
update();
