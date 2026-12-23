import { $, $$, today, daysBetween, longDate, MONTHS_SHORT, capitalize, store, downloadICS, BASE, esc, guessCountry } from "./core.js";
import { COUNTRIES, upcoming } from "./holidays.js";

function renderNext(country) {
  const card = $("#next-card");
  const k = (name) => card.querySelector(`[data-k="${name}"]`);
  const now = today();
  const next = upcoming(country, now, 4);
  if (!next.length) { k("name").textContent = "Sin datos por ahora"; return; }
  const h = next[0];
  const n = daysBetween(now, h.dt);
  k("m").textContent = MONTHS_SHORT[h.dt.getMonth()];
  k("d").textContent = h.dt.getDate();
  k("name").textContent = h.name;
  k("sub").textContent = capitalize(longDate(h.dt));
  if (n === 0) { k("n").textContent = "Hoy"; k("u").textContent = "es feriado"; }
  else if (n === 1) { k("n").textContent = "Mañana"; k("u").textContent = "es feriado"; }
  else { k("n").textContent = n; k("u").textContent = "días para el próximo feriado"; }
  k("more").innerHTML = next.slice(1, 4).map((x) =>
    `<div class="next-more-row"><span>${esc(x.name)}</span><span>${x.dt.getDate()} ${MONTHS_SHORT[x.dt.getMonth()]} · ${daysBetween(now, x.dt)} días</span></div>`).join("");
  k("link").href = `${BASE}feriados/?pais=${country.toLowerCase()}`;
  k("link").textContent = `Ver todos los feriados de ${COUNTRIES[country].name}`;
}

const sel = $("#home-country");
if (sel) {
  sel.value = guessCountry();
  renderNext(sel.value);
  sel.addEventListener("change", () => { store.set("country", sel.value); renderNext(sel.value); });
}

// Resalta la próxima fecha de pago
const now = today();
const cards = $$("#paydates [data-date]");
const nextPay = cards.find((c) => {
  const [y, m, d] = c.dataset.date.split("-").map(Number);
  return new Date(y, m - 1, d) >= now;
});
nextPay?.classList.add("is-next");

$("#paydates-ics")?.addEventListener("click", () => {
  downloadICS("fechas-de-pago-peru-2027.ics", [
    { date: "2027-05-15", title: "Depósito de CTS (vence)", description: "Periodo noviembre 2026 – abril 2027. Calcula tu monto en Puntual.", alarmDays: 3 },
    { date: "2027-07-15", title: "Gratificación de Fiestas Patrias (vence)", description: "Periodo enero – junio 2027, con bonificación extraordinaria.", alarmDays: 3 },
    { date: "2027-11-15", title: "Depósito de CTS (vence)", description: "Periodo mayo – octubre 2027.", alarmDays: 3 },
    { date: "2027-12-15", title: "Gratificación de Navidad (vence)", description: "Periodo julio – diciembre 2027, con bonificación extraordinaria.", alarmDays: 3 },
  ]);
});

