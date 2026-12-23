import { $, $$, today, daysBetween, MONTHS, MONTHS_SHORT, WEEKDAYS_SHORT, capitalize, esc, BASE, getCountry, onCountry } from "./core.js?v=2ebe7c99";
import { COUNTRIES, list, stats, upcoming, isRestCat } from "./holidays.js?v=2ebe7c99";

let year = 2027;

function render() {
  $$("[data-v=year]").forEach((el) => (el.textContent = year));
  const now = today();
  const rows = Object.entries(COUNTRIES).map(([code, c]) => ({ code, c, st: stats(code, year), next: upcoming(code, now, 1)[0] }));
  const maxT = Math.max(...rows.map((r) => r.st.total));
  const mine = getCountry();
  $("#tbody").innerHTML = rows.map(({ code, c, st, next }) => `<tr${code === mine ? ' class="is-mine"' : ""}>
    <td><a href="${BASE}feriados/?pais=${code.toLowerCase()}&anio=${year}">${c.name}</a>${code === mine ? ' <span class="tag t-n">Tu país</span>' : ""}</td>
    <td class="n${st.total === maxT ? " yes" : ""}">${st.total}</td><td class="n">${st.weekday}</td><td class="n">${st.longs}</td>
    <td>${next ? `${esc(next.name)} <span class="muted">· ${next.dt.getDate()} ${MONTHS_SHORT[next.dt.getMonth()]} ${next.dt.getFullYear() !== year ? next.dt.getFullYear() : ""}</span>` : "—"}</td></tr>`).join("");

  const byDate = new Map();
  for (const code of Object.keys(COUNTRIES)) for (const h of list(code, year)) {
    if (!isRestCat(h.cat)) continue;
    if (!byDate.has(h.date)) byDate.set(h.date, { dt: h.dt, items: [] });
    byDate.get(h.date).items.push({ code, name: h.name });
  }
  const dates = [...byDate.values()].sort((a, b) => a.dt - b.dt);
  const months = new Map();
  for (const x of dates) { const m = x.dt.getMonth(); if (!months.has(m)) months.set(m, []); months.get(m).push(x); }
  $("#months").innerHTML = [...months.entries()].map(([m, xs]) => `<div class="month"><h3>${capitalize(MONTHS[m])}</h3><ul class="hlist">${xs.map((x) => {
    const names = [...new Set(x.items.map((i) => i.name))];
    const past = daysBetween(now, x.dt) < 0 ? " is-past" : "";
    return `<li class="hitem${past}"><div class="hday"><span class="d">${x.dt.getDate()}</span><span class="w">${WEEKDAYS_SHORT[x.dt.getDay()]}</span></div>
      <div><div class="hname">${esc(names.join(" · "))}</div><div class="htags">${x.items.map((i) => `<span class="tag ${x.items.length > 1 ? "t-n" : "t-l"}">${COUNTRIES[i.code].name}</span>`).join("")}</div></div><div class="hwhen">${x.items.length > 1 ? `${x.items.length} países` : ""}</div></li>`;
  }).join("")}</ul></div>`).join("");
}
$$("input[name=year]").forEach((r) => r.addEventListener("change", () => { year = Number(r.value); render(); }));
onCountry(() => render());
render();
