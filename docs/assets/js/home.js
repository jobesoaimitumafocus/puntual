import { $, $$, today, daysBetween, longDate, MONTHS_SHORT, WEEKDAYS, MONTHS, capitalize, downloadICS, BASE, esc, getCountry, onCountry, parseISO } from "./core.js?v=2ebe7c99";
import { COUNTRIES, upcoming } from "./holidays.js?v=2ebe7c99";
import { COUNTRY } from "./countries.js?v=2ebe7c99";

function renderNext(country) {
  const card = $("#next-card");
  if (!card) return;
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

function whenText(p) {
  const dt = parseISO(p.date);
  return `${p.before ? "Antes del" : "Hasta el"} ${WEEKDAYS[dt.getDay()]} ${dt.getDate()} de ${MONTHS[dt.getMonth()]}`;
}

function renderPay(code) {
  const c = COUNTRY[code];
  const sec = $("#paysec");
  if (!sec) return;
  sec.classList.toggle("hide", !c.pay.length);
  if (!c.pay.length) return;
  const now = today();
  const nextIdx = c.pay.findIndex((p) => parseISO(p.date) >= now);
  $("#paydates").innerHTML = c.pay.map((p, i) =>
    `<a class="paydate${i === nextIdx ? " is-next" : ""}" href="${BASE}${p.path}" style="text-decoration:none">
      <div class="when">${esc(whenText(p))}</div><div class="what">${esc(p.what)}</div><div class="note">${esc(p.note)}</div></a>`).join("");
}

function renderHero(code) {
  const c = COUNTRY[code];
  const cta = $("#hero-cta");
  if (cta) { cta.href = BASE + c.cta.path; cta.querySelector("span").textContent = c.cta.label; }
  $$("main [data-cc]").forEach((el) => el.classList.toggle("hide", el.dataset.cc !== code));
}

function render(code) {
  renderHero(code);
  renderNext(code);
  renderPay(code);
}

render(getCountry());
onCountry((code) => render(code));

$("#paydates-ics")?.addEventListener("click", () => {
  const c = COUNTRY[getCountry()];
  const slug = c.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  downloadICS(`fechas-de-pago-${slug}-2027.ics`, c.pay.map((p) => ({
    date: p.date,
    title: `${p.what} (${p.before ? "antes de esta fecha" : "vence"})`,
    description: `${p.note}. Calcula tu monto en Puntual.`,
    alarmDays: 3,
  })));
});
