import { $, $$, today, daysBetween, longDate, MONTHS, WEEKDAYS_SHORT, MONTHS_SHORT, capitalize, downloadICS, shareWhatsApp, esc, pageUrl, getCountry, setCountry, onCountry } from "./core.js?v=2ebe7c99";
import { COUNTRIES, YEARS, list, longWeekends, stats, CAT, STATUS, upcoming } from "./holidays.js?v=2ebe7c99";

const params = new URLSearchParams(location.search);
let country = (params.get("pais") || "").toUpperCase();
if (COUNTRIES[country]) { if (country !== getCountry()) setCountry(country, { active: false }); }
else country = getCountry();
let year = Number(params.get("anio"));
if (!YEARS.includes(year)) year = today().getFullYear() >= 2027 || today().getMonth() === 11 ? 2027 : 2026;

$(`#y${year}`).checked = true;

function render() {
  const c = COUNTRIES[country];
  const now = today();
  $$("[data-v=country]").forEach((el) => (el.textContent = c.name));
  $$("[data-v=year]").forEach((el) => (el.textContent = year));
  document.title = `Feriados ${year} en ${c.name}: calendario oficial · Puntual`;
  const url = new URL(location.href);
  url.searchParams.set("pais", country.toLowerCase());
  url.searchParams.set("anio", year);
  history.replaceState(null, "", url);

  // Aviso de normas pendientes
  const pend = $("#pending");
  if (c.pending && year === 2027) { pend.querySelector("p").textContent = c.pending; pend.classList.remove("hide"); }
  else pend.classList.add("hide");

  // Resumen
  const st = stats(country, year);
  const items = list(country, year);
  const next = upcoming(country, now, 1)[0];
  const nextInYear = next && next.dt.getFullYear() === year;
  $("#stats").innerHTML = [
    ["Feriados", st.total, "días de descanso obligatorio"],
    ["En días de semana", st.weekday, "de lunes a viernes"],
    ["Fines de semana largos", st.longs, "de 3 días o más"],
    nextInYear ? ["Próximo feriado", daysBetween(now, next.dt) === 0 ? "Hoy" : daysBetween(now, next.dt), daysBetween(now, next.dt) === 0 ? esc(next.name) : `días · ${esc(next.name)}`]
      : ["Puentes posibles", st.bridges, "con un día libre"],
  ].map(([k, v, s]) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${s}</div></div>`).join("");

  // Fines de semana largos
  const blocks = longWeekends(country, year, true);
  $("#longs").innerHTML = blocks.length ? blocks.map((b) => {
    const title = b.type === "bridge"
      ? `Puente de ${b.len} días`
      : `${b.len} días de descanso`;
    const range = `${b.start.getDate()} ${MONTHS_SHORT[b.start.getMonth()]} – ${b.end.getDate()} ${MONTHS_SHORT[b.end.getMonth()]}`;
    const note = b.type === "bridge"
      ? `Si tienes libre el ${WEEKDAYS_SHORT[b.bridge.getDay()]} ${b.bridge.getDate()} de ${MONTHS[b.bridge.getMonth()]}.`
      : b.publicOnly ? "Incluye un día no laborable: completo solo si tu empleador lo da." : "";
    const past = b.end < now ? " style=\"opacity:.55\"" : "";
    return `<div class="long"${past}>
      <div class="r">${title} <span class="muted" style="font-weight:500">· ${range}</span></div>
      <div class="n">${esc(b.names.join(" y "))}</div>
      ${note ? `<div class="n" style="margin-top:4px">${esc(note)}</div>` : ""}
      <div class="days" aria-hidden="true">${b.days.map((d) => `<span class="${d.bridge ? "bridge" : "off"}">${WEEKDAYS_SHORT[d.dt.getDay()]} ${d.dt.getDate()}</span>`).join("")}</div>
    </div>`;
  }).join("") : `<p class="muted">No hay fines de semana largos este año.</p>`;

  // Mes a mes
  const byMonth = new Map();
  for (const h of items) {
    const m = h.dt.getMonth();
    if (!byMonth.has(m)) byMonth.set(m, []);
    byMonth.get(m).push(h);
  }
  const nextDate = next?.date;
  $("#months").innerHTML = [...byMonth.entries()].map(([m, hs]) => `
    <div class="month"><h3>${capitalize(MONTHS[m])}</h3><ul class="hlist">
      ${hs.map((h) => {
        const n = daysBetween(now, h.dt);
        const cls = n < 0 ? " is-past" : h.date === nextDate ? " is-next" : "";
        const tags = [`<span class="tag ${CAT[h.cat].cls}">${CAT[h.cat].label}</span>`];
        if (h.tag) tags.push(`<span class="tag t-l">${esc(h.tag)}</span>`);
        if (h.s !== "c" && STATUS[h.s]) tags.push(`<span class="tag ${STATUS[h.s].cls}">${STATUS[h.s].label}</span>`);
        const notes = [];
        if (h.from) { const f = h.from.split("-").map(Number); notes.push(`Se traslada del ${WEEKDAYS_SHORT[new Date(f[0], f[1] - 1, f[2]).getDay()]} ${f[2]} de ${MONTHS[f[1] - 1]}.`); }
        if (h.note) notes.push(h.note);
        const when = n === 0 ? "Hoy" : n === 1 ? "Mañana" : n > 0 && n < 400 ? `En ${n} días` : "";
        return `<li class="hitem${cls}">
          <div class="hday"><span class="d">${h.dt.getDate()}</span><span class="w">${WEEKDAYS_SHORT[h.dt.getDay()]}</span></div>
          <div><div class="hname">${esc(h.name)}</div>${notes.length ? `<div class="hnote">${esc(notes.join(" "))}</div>` : ""}<div class="htags">${tags.join("")}</div></div>
          <div class="hwhen">${when}</div></li>`;
      }).join("")}
    </ul></div>`).join("");

  // Texto legal
  $("#rule").textContent = c.rule;
  $("#public-note").textContent = c.publicNote;
  $("#base").textContent = c.base;
  $("#sources").innerHTML = c.sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")
    + `<li>Revisión de Puntual: ${esc("23 de diciembre de 2026")}.</li>`;
}

onCountry((code) => { country = code; render(); });
$$("input[name=year]").forEach((r) => r.addEventListener("change", () => { year = Number(r.value); render(); }));

$("#ics").addEventListener("click", () => {
  const c = COUNTRIES[country];
  const evs = list(country, year).map((h) => ({
    date: h.date,
    title: `${h.name}${h.cat === "n" ? "" : ` (${CAT[h.cat].label.toLowerCase()})`}`,
    description: `${CAT[h.cat].label} en ${c.name}.${h.note ? " " + h.note : ""} Fuente: Puntual.`,
  }));
  downloadICS(`feriados-${year}-${c.name.toLowerCase().replace(/[^a-z]/g, "")}.ics`, evs);
});

$("#share").addEventListener("click", () => {
  const c = COUNTRIES[country];
  const now = today();
  const rest = list(country, year).filter((h) => h.cat === "n" && h.dt >= now).slice(0, 6);
  const lines = rest.map((h) => `• ${capitalize(longDate(h.dt, { year: false }))}: ${h.name}`);
  const text = `Feriados ${year} en ${c.name}${rest.length ? " (próximos)" : ""}:\n${lines.join("\n")}\n\nCalendario completo: ${pageUrl()}?pais=${country.toLowerCase()}&anio=${year}`;
  shareWhatsApp(text);
});

render();
