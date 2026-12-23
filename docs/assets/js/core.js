// Puntual — utilidades comunes (formato, fechas, compartir, guardado local, interfaz).

import { COUNTRY, ORDER } from "./countries.js?v=2ebe7c99";

export const BASE = (typeof document !== "undefined" && document.body?.dataset.base) || "/";

/* ---------- Monedas ---------- */

const MONEY = {
  PEN: { sym: "S/", th: ",", dec: ".", d: 2 },
  MXN: { sym: "$", th: ",", dec: ".", d: 2 },
  COP: { sym: "$", th: ".", dec: ",", d: 0 },
  ARS: { sym: "$", th: ".", dec: ",", d: 2 },
  USD: { sym: "US$", th: ",", dec: ".", d: 2 },
  BOB: { sym: "Bs", th: ".", dec: ",", d: 2 },
  CLP: { sym: "$", th: ".", dec: ",", d: 0 },
};

/** Símbolo de la moneda: S/, $, US$, Bs. */
export function symbol(cur = "PEN") { return (MONEY[cur] || MONEY.PEN).sym; }

export function formatNumber(value, cur = "PEN", decimals) {
  const c = MONEY[cur] || MONEY.PEN;
  const d = decimals ?? c.d;
  const v = Number.isFinite(value) ? value : 0;
  const neg = v < 0;
  const fixed = Math.abs(roundTo(v, d)).toFixed(d);
  let [int, frac] = fixed.split(".");
  int = int.replace(/\B(?=(\d{3})+(?!\d))/g, c.th);
  return (neg ? "−" : "") + int + (d ? c.dec + frac : "");
}

/** «S/ 1,234.50» con espacio fijo entre símbolo y número. */
export function money(value, cur = "PEN", decimals) {
  const c = MONEY[cur] || MONEY.PEN;
  const n = formatNumber(value, cur, decimals);
  return n.startsWith("−") ? "−" + c.sym + "\u00a0" + n.slice(1) : c.sym + "\u00a0" + n;
}

/** Devuelve [símbolo, número] para pintar el símbolo más pequeño. */
export function moneyParts(value, cur = "PEN", decimals) {
  const c = MONEY[cur] || MONEY.PEN;
  return [c.sym, formatNumber(value, cur, decimals)];
}

export function roundTo(v, d = 2) {
  const f = 10 ** d;
  return Math.round((v + Number.EPSILON) * f) / f;
}

/** Lee lo que la persona escribió: «1,130.50», «1.130,50», «1130», «S/ 2 500». */
export function parseAmount(raw) {
  if (raw == null) return NaN;
  let s = String(raw).trim().replace(/[^\d.,-]/g, "");
  if (!s) return NaN;
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  if (lastDot > -1 && lastComma > -1) {
    const decSep = lastDot > lastComma ? "." : ",";
    const thSep = decSep === "." ? "," : ".";
    s = s.split(thSep).join("").replace(decSep, ".");
  } else if (lastComma > -1) {
    const parts = s.split(",");
    const tail = parts[parts.length - 1];
    s = parts.length === 2 && tail.length !== 3 ? parts.join(".") : parts.join("");
  } else if (lastDot > -1) {
    const parts = s.split(".");
    const tail = parts[parts.length - 1];
    if (parts.length > 2 || (tail.length === 3 && parts[0].length <= 3 && parts[0] !== "0")) {
      // «1.130» o «1.130.000» → separador de miles (salvo «0.500»)
      s = parts.length > 2 || tail.length === 3 ? parts.join("") : s;
    }
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

/* ---------- Fechas ---------- */

export const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const MONTHS_SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
export const WEEKDAYS_SHORT = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

/** «2027-03-25» → Date local a medianoche (sin saltos de zona horaria). */
export function parseISO(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getMonth() === m - 1 ? dt : null;
}

export function toISO(dt) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function today() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

export function addDays(dt, n) {
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n);
}

export function daysBetween(a, b) {
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
}

/** «jueves 25 de marzo de 2027» */
export function longDate(dt, { weekday = true, year = true } = {}) {
  const s = `${dt.getDate()} de ${MONTHS[dt.getMonth()]}` + (year ? ` de ${dt.getFullYear()}` : "");
  return weekday ? `${WEEKDAYS[dt.getDay()]} ${s}` : s;
}

/** «25/03/2027» */
export function shortDate(dt) {
  return `${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")}/${dt.getFullYear()}`;
}

export function capitalize(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/** «Hoy», «Mañana», «Faltan 12 días», «Hace 3 días» */
export function relativeDays(n) {
  if (n === 0) return "Hoy";
  if (n === 1) return "Mañana";
  if (n === -1) return "Ayer";
  if (n > 1) return `Faltan ${n} días`;
  return `Hace ${-n} días`;
}

export function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

/* ---------- Guardado local (solo en este dispositivo) ---------- */

const PREFIX = "puntual:";

export const store = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(PREFIX + key);
      return v == null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* modo privado */ }
  },
  remove(key) {
    try { localStorage.removeItem(PREFIX + key); } catch { /* nada */ }
  },
};

/** Guarda y restaura todos los campos con [name] de un formulario. */
export function persistForm(form, key) {
  const saved = store.get(key);
  if (saved) {
    for (const el of form.elements) {
      if (!el.name || !(el.name in saved)) continue;
      if (el.type === "radio") el.checked = saved[el.name] === el.value;
      else if (el.type === "checkbox") el.checked = !!saved[el.name];
      else el.value = saved[el.name];
    }
  }
  const save = () => store.set(key, readForm(form));
  form.addEventListener("input", save);
  form.addEventListener("change", save);
  return { clear: () => store.remove(key) };
}

export function readForm(form) {
  const data = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === "radio") { if (el.checked) data[el.name] = el.value; }
    else if (el.type === "checkbox") data[el.name] = el.checked;
    else data[el.name] = el.value;
  }
  return data;
}

/* ---------- Compartir ---------- */

export function shareWhatsApp(text) {
  const url = "https://wa.me/?text=" + encodeURIComponent(text);
  window.open(url, "_blank", "noopener");
}

export async function copyText(text, okMsg = "Copiado") {
  try {
    await navigator.clipboard.writeText(text);
    toast(okMsg);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast(okMsg); } catch { toast("No se pudo copiar"); }
    ta.remove();
  }
}

export function pageUrl() {
  return location.origin + location.pathname;
}

/* ---------- Interfaz ---------- */

let toastTimer;
export function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-on"), 2200);
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Pinta «S/ 1,234.50» con el símbolo en tamaño menor. */
export function amountHTML(value, cur) {
  const [sym, num] = moneyParts(value, cur);
  return `<span class="cur">${esc(sym)}</span>${esc(num)}`;
}

/** Marca un campo con error y su mensaje; devuelve false si hay error. */
export function validate(input, ok, msg) {
  const field = input.closest(".field");
  input.setAttribute("aria-invalid", ok ? "false" : "true");
  if (field) {
    field.classList.toggle("has-error", !ok);
    const em = field.querySelector(".error-msg");
    if (em && msg) em.textContent = msg;
  }
  return ok;
}

/** Descarga un archivo .ics con eventos de día completo. */
export function downloadICS(filename, events) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const fold = (line) => {
    const out = [];
    let s = line;
    while (s.length > 74) { out.push(s.slice(0, 74)); s = " " + s.slice(74); }
    out.push(s);
    return out.join("\r\n");
  };
  const escI = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Puntual//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  events.forEach((e, i) => {
    const d = e.date.replace(/-/g, "");
    const next = toISO(addDays(parseISO(e.date), 1)).replace(/-/g, "");
    lines.push("BEGIN:VEVENT", `UID:${d}-${i}-${Math.random().toString(36).slice(2, 10)}@puntual`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`, fold(`SUMMARY:${escI(e.title)}`));
    if (e.description) lines.push(fold(`DESCRIPTION:${escI(e.description)}`));
    if (e.alarmDays) {
      lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escI(e.title)}`, `TRIGGER:-P${e.alarmDays}D`, "END:VALARM");
    }
    lines.push("TRANSP:TRANSPARENT", "END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/* ---------- País elegido (uno solo para todo el sitio) ---------- */

/** País preferido: el elegido, el del idioma del navegador (es-MX…) o Perú. */
export function guessCountry() {
  const saved = store.get("country");
  if (ORDER.includes(saved)) return saved;
  const lang = (typeof navigator !== "undefined" ? (navigator.languages || [navigator.language || ""]) : []).join(",");
  const m = lang.match(/es-(PE|MX|CO|CL|AR|EC|BO)/i);
  return m ? m[1].toUpperCase() : "PE";
}
export const getCountry = guessCountry;

/** Cambia el país en todo el sitio. active = lo eligió la persona (no una carga de página). */
export function setCountry(code, { active = true } = {}) {
  if (!ORDER.includes(code)) return;
  store.set("country", code);
  applyCountry(code, active);
  window.dispatchEvent(new CustomEvent("puntual:country", { detail: { code, active } }));
}

export function onCountry(fn) {
  window.addEventListener("puntual:country", (e) => fn(e.detail.code, e.detail.active));
}

function applyCountry(code, active) {
  const c = COUNTRY[code];
  document.body.dataset.cc = code;
  document.querySelectorAll("[data-cc-name]").forEach((el) => (el.textContent = c.name));
  document.querySelectorAll("[data-cc-code]").forEach((el) => (el.textContent = code));
  document.querySelectorAll("#picker [data-pick]").forEach((b) => b.setAttribute("aria-current", b.dataset.pick === code ? "true" : "false"));
  // Navegación: el enlace de beneficios apunta al beneficio del país
  const navB = document.querySelector('.nav [data-nav="beneficios"]');
  if (navB) { navB.textContent = c.nav.label; navB.href = BASE + c.nav.path; }
  // Menú: los beneficios del país primero
  const g = document.querySelector("[data-menu-benefits]");
  if (g) {
    const rows = c.tools.map((t) => `<a href="${BASE}${t.path}">${esc(t.title)}</a>`).join("")
      || `<a href="${BASE}beneficios/">Beneficios en ${esc(c.name)}<span>Pronto</span></a>`;
    g.innerHTML = `<p class="sheet-label">Beneficios en ${esc(c.name)}</p>${rows}<a href="${BASE}beneficios/">Otros países<span>${ORDER.length - 1}</span></a>`;
  }
  // Páginas de un solo país
  const pageCC = document.body.dataset.ccPage;
  const banner = document.getElementById("cc-banner");
  if (pageCC && banner) {
    if (pageCC === code) { banner.classList.add("hide"); return; }
    const target = c.tools[0];
    if (active && target) { location.href = BASE + target.path; return; }
    banner.innerHTML = `<div class="wrap"><p>Esta calculadora es para <strong>${esc(COUNTRY[pageCC].name)}</strong>.${target ? ` En ${esc(c.name)}, el beneficio es otro.` : ` Para ${esc(c.name)} todavía no tenemos esta calculadora.`}</p>
      ${target ? `<a class="btn btn-sm btn-primary" href="${BASE}${target.path}">Ir a ${esc(target.title)}</a>` : `<a class="btn btn-sm" href="${BASE}beneficios/">Ver beneficios por país</a>`}</div>`;
    banner.classList.remove("hide");
  }
}

function initPicker() {
  const picker = document.getElementById("picker");
  if (!picker) return;
  let opener = null;
  const open = (e) => {
    opener = e?.currentTarget || null;
    picker.hidden = false;
    document.querySelectorAll("[data-picker-open]").forEach((b) => b.setAttribute("aria-expanded", "true"));
    (picker.querySelector('[aria-current="true"]') || picker.querySelector("[data-pick]"))?.focus();
  };
  const close = () => {
    picker.hidden = true;
    document.querySelectorAll("[data-picker-open]").forEach((b) => b.setAttribute("aria-expanded", "false"));
    opener?.focus();
  };
  document.querySelectorAll("[data-picker-open]").forEach((b) => b.addEventListener("click", (e) => {
    // Si el menú está abierto, lo cerramos antes
    document.getElementById("menu")?.classList.remove("is-open");
    document.documentElement.style.overflow = "";
    picker.hidden ? open(e) : close();
  }));
  picker.querySelectorAll("[data-picker-close]").forEach((el) => el.addEventListener("click", close));
  picker.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => {
    const code = b.dataset.pick;
    close();
    if (code !== getCountry()) { setCountry(code); toast(`Ahora ves ${COUNTRY[code].name}`); }
  }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !picker.hidden) close(); });
}

/* ---------- Arranque común ---------- */

function initHeader() {
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  const sheet = document.getElementById("menu");
  const openBtn = document.querySelector("[data-menu-open]");
  if (!sheet || !openBtn) return;
  const open = () => {
    sheet.classList.add("is-open");
    openBtn.setAttribute("aria-expanded", "true");
    document.documentElement.style.overflow = "hidden";
    sheet.querySelector(".sheet-panel button")?.focus();
  };
  const close = () => {
    sheet.classList.remove("is-open");
    openBtn.setAttribute("aria-expanded", "false");
    document.documentElement.style.overflow = "";
    openBtn.focus();
  };
  openBtn.addEventListener("click", open);
  sheet.querySelectorAll("[data-menu-close]").forEach((el) => el.addEventListener("click", close));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet.classList.contains("is-open")) close(); });
}

function initPrint() {
  document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => window.print()));
}

if (typeof document !== "undefined" && document.body) {
  initHeader();
  initPrint();
  initPicker();
  applyCountry(getCountry(), false);
}
