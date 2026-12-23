// Puntual — resultado estándar de las calculadoras.
import { $, amountHTML, money, esc, shareWhatsApp, copyText, pageUrl, parseAmount, validate } from "./core.js?v=2ebe7c99";

let shareText = "";

/**
 * Pinta el resultado.
 * data = { label, amount, cur, note, due, rows: [[etiqueta, valor, clase?]], steps: [[título, fórmula, texto?]], share }
 * Si data.empty es texto, muestra un estado vacío con ese mensaje.
 */
export function showResult(data) {
  const root = $("#result");
  const q = (k) => root.querySelector(`[data-r="${k}"]`);
  q("label").textContent = data.label || "Tu resultado";
  if (data.empty) {
    q("amount").innerHTML = data.emptyAmount ? amountHTML(0, data.cur) : "—";
    q("note").textContent = data.empty;
    q("rows").innerHTML = "";
    q("due").classList.add("hide");
    root.querySelector(".result-actions").classList.add("hide");
    shareText = "";
    const st = $("#steps [data-r=steps]");
    if (st) st.innerHTML = data.stepsEmpty ? `<li><div><p>${esc(data.stepsEmpty)}</p></div></li>` : "";
    return;
  }
  root.querySelector(".result-actions").classList.remove("hide");
  q("amount").innerHTML = amountHTML(data.amount, data.cur);
  q("note").innerHTML = data.note || "";
  const due = q("due");
  if (data.due) { due.querySelector("span").innerHTML = data.due; due.classList.remove("hide"); } else due.classList.add("hide");
  q("rows").innerHTML = (data.rows || []).map(([l, v, cls]) => `<li${cls ? ` class="${cls}"` : ""}><span>${l}</span><span>${v}</span></li>`).join("");
  const st = $("#steps [data-r=steps]");
  if (st) st.innerHTML = (data.steps || []).map(([t, f, p]) => `<li><div><strong>${t}</strong>${f ? `<span class="f">${f}</span>` : ""}${p ? `<p>${p}</p>` : ""}</div></li>`).join("");
  shareText = data.share ? `${data.share}\n\nCalcúlalo tú también: ${pageUrl()}` : "";
}

export function bindResultActions() {
  const root = $("#result");
  root.querySelector('[data-act="wa"]').addEventListener("click", () => shareText && shareWhatsApp(shareText));
  root.querySelector('[data-act="copy"]').addEventListener("click", () => shareText && copyText(shareText, "Resultado copiado"));
}

/** Lee un importe de un input; marca error si está vacío o es inválido. */
export function readMoney(input, { required = true, min = 0, max = 1e10, msg = "Escribe un monto válido." } = {}) {
  const raw = input.value.trim();
  if (!raw) {
    validate(input, !required, msg);
    return required ? NaN : 0;
  }
  const n = parseAmount(raw);
  const ok = Number.isFinite(n) && n >= min && n <= max;
  validate(input, ok, msg);
  return ok ? n : NaN;
}

export function readDate(input) {
  const v = input.value;
  if (!v) return null;
  const [y, m, d] = v.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export const m = money;
