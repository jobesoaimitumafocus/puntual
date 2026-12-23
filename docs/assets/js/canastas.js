import { $, $$, money as fmt, symbol, store, parseAmount, esc, today, longDate, getCountry, onCountry } from "./core.js?v=2ebe7c99";
import { COUNTRY } from "./countries.js?v=2ebe7c99";
import { showResult, bindResultActions } from "./ui.js?v=2ebe7c99";
import { basketQuote } from "./calc.js?v=2ebe7c99";

const KEY = "canastas";
const PRESETS = {
  clasica: { items: [["Panetón de 900 g", 1, 22], ["Chocolate para taza", 1, 7.5], ["Leche evaporada", 3, 4.2], ["Mermelada", 1, 6], ["Galletas surtidas", 1, 5.5]], empaque: 8, manoObra: 3 },
  familiar: { items: [["Panetón de 900 g", 1, 22], ["Chocolate para taza", 2, 7.5], ["Leche evaporada", 6, 4.2], ["Arroz de 5 kg", 1, 22], ["Azúcar de 1 kg", 2, 4.5], ["Aceite de 1 L", 1, 9.5], ["Fideos", 2, 3.8], ["Atún en conserva", 3, 6.5], ["Durazno en almíbar", 1, 8]], empaque: 12, manoObra: 4 },
  premium: { items: [["Panetón artesanal", 1, 45], ["Vino tinto", 1, 35], ["Chocolates finos", 1, 25], ["Frutos secos", 1, 18], ["Queso madurado", 1, 22], ["Embutidos", 1, 20], ["Taza decorada", 1, 12]], empaque: 25, manoObra: 6 },
  vacia: { items: [["", 1, ""]], empaque: "", manoObra: "" },
};
// Moneda, impuesto y redondeo según el país elegido
let cc = COUNTRY[getCountry()];
const money = (v) => fmt(v, cc.cur);
function applyCountry() {
  $$("[data-sym]").forEach((el) => (el.textContent = symbol(cc.cur)));
  $("#tax-label").textContent = `Incluir ${cc.tax.name} (${Math.round(cc.tax.rate * 100)}%)`;
  $("#tax-hint").textContent = `Solo si emites comprobantes con ${cc.tax.name}.`;
}
// Los costos de ejemplo son precios de Lima: en otros países se dejan en blanco
const presetFor = (name) => {
  const p = PRESETS[name];
  if (cc === COUNTRY.PE || name === "vacia") return p;
  return { items: p.items.map(([n, q]) => [n, q, ""]), empaque: "", manoObra: "" };
};

const tpl = $("#item-tpl");
const itemsEl = $("#items");
const num = (v, def = 0) => { const n = parseAmount(v); return Number.isFinite(n) ? n : def; };

function addItem([nombre, cant, costo]) {
  const node = tpl.content.firstElementChild.cloneNode(true);
  node.querySelector("[data-i=nombre]").value = nombre;
  node.querySelector("[data-i=cant]").value = cant;
  node.querySelector("[data-i=costo]").value = costo;
  node.querySelectorAll("[data-sym]").forEach((el) => (el.textContent = symbol(cc.cur)));
  node.querySelector("[data-del]").addEventListener("click", () => { node.remove(); if (!itemsEl.children.length) addItem(["", 1, ""]); update(); });
  itemsEl.appendChild(node);
}

function loadPreset(name) {
  const p = presetFor(name);
  itemsEl.innerHTML = "";
  p.items.forEach(addItem);
  $("#empaque").value = p.empaque;
  $("#manoObra").value = p.manoObra;
  $$("#presets [data-preset]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.preset === name ? "true" : "false"));
  update();
}

function readState() {
  const s = { items: $$(".item-row", itemsEl).map((r) => [r.querySelector("[data-i=nombre]").value, r.querySelector("[data-i=cant]").value, r.querySelector("[data-i=costo]").value]) };
  $$("[data-f]").forEach((el) => (s[el.id] = el.value));
  s.modo = $("input[name=modo]:checked").value;
  s.redondeo = $("#redondeo").checked;
  s.igv = $("#igv").checked;
  return s;
}

let last = null;
function update() {
  const s = readState();
  store.set(KEY, s);
  $$("[data-modo]").forEach((el) => el.classList.toggle("hide", el.dataset.modo !== s.modo));
  const items = s.items.map(([n, c, k]) => ({ nombre: n.trim(), cant: num(c, 0), costo: num(k, 0) }));
  const unidades = Math.max(1, Math.round(num(s.unidades, 1)));
  $$("[data-u]").forEach((el) => (el.textContent = unidades));
  const q = basketQuote({ items, empaque: num(s.empaque), manoObra: num(s.manoObra), transporte: num(s.transporte), unidades, margen: num(s.margen, 30), modo: s.modo, precio: num(s.precio), redondeo: s.redondeo, igv: s.igv, taxRate: cc.tax.rate, escala: cc.round || 1 });
  last = { s, q, items, unidades };
  $("#items-sub").textContent = q.productos ? `Productos por canasta: ${money(q.productos)}` : "";
  if (!q.costoUnit) {
    $("#totals").innerHTML = "";
    return showResult({ label: "Precio por canasta", empty: "Agrega los productos y sus costos para ver tu precio." });
  }
  if (s.modo === "precio" && !q.precioUnit) {
    $("#totals").innerHTML = "";
    return showResult({ label: "Ganancia por canasta", empty: `Tu costo por canasta es ${money(q.costoUnit)}. Escribe tu precio de venta.` });
  }
  const loss = q.ganUnit < 0;
  const rows = [
    ["Costo por canasta", money(q.costoUnit)],
    [s.igv ? `Precio sin ${cc.tax.name}` : "Precio de venta", money(q.precioSinIgv)],
  ];
  if (s.igv) rows.push([`${cc.tax.name} (${Math.round(cc.tax.rate * 100)}%)`, money(q.igvUnit)]);
  rows.push(["Ganancia por canasta", money(q.ganUnit), loss ? "minus" : ""]);
  rows.push(["Margen real", `${q.margenReal}%`]);
  rows.push(["Recargo sobre el costo", `${q.recargo}%`]);
  showResult({
    label: s.modo === "precio" ? "Tu precio por canasta" : "Precio sugerido por canasta",
    amount: q.precioUnit, cur: cc.cur,
    note: loss ? "<strong>Con este precio pierdes dinero.</strong> Sube el precio o baja tus costos." : `Ganas ${money(q.ganUnit)} por canasta${s.igv ? `, sin contar el ${cc.tax.name}` : ""}.`,
    rows,
    share: `Canasta navideña: costo ${money(q.costoUnit)}, precio ${money(q.precioUnit)}, ganancia ${money(q.ganUnit)} por canasta (${q.margenReal}% de margen).`,
  });
  $("#totals").innerHTML = [
    ["Inversión total", money(q.costoTotal)], ["Ventas totales", money(q.ventaTotal)], ["Ganancia total", money(q.ganTotal), "total"],
  ].map(([a, b, c]) => `<li${c ? ` class="${c}"` : ""}><span>${a}</span><span>${b}</span></li>`).join("");
}

function printQuote() {
  if (!last || !last.q.precioUnit) return;
  const { s, q, items, unidades } = last;
  const lines = items.filter((i) => i.nombre).map((i) => `<li>${i.cant !== 1 ? `${i.cant} × ` : ""}${esc(i.nombre)}</li>`).join("");
  $("#quote").innerHTML = `
    <div style="font-family:var(--font);max-width:680px;margin:0 auto;padding:24px 0">
      <h1 style="font-size:28pt;margin-bottom:4px">${esc(s.negocio || "Cotización")}</h1>
      <p style="color:#5b6577">${s.negocio ? "Cotización de canastas navideñas" : ""} · ${longDate(today())}</p>
      ${s.cliente ? `<p><strong>Cliente:</strong> ${esc(s.cliente)}</p>` : ""}
      <h2 style="font-size:14pt;margin-top:24px">Contenido de cada canasta</h2>
      <ul>${lines}</ul>
      <table style="margin-top:20px"><tbody>
        <tr><td>Precio por canasta${s.igv ? ` (incluye ${cc.tax.name})` : ""}</td><td class="n">${money(q.precioUnit)}</td></tr>
        <tr><td>Cantidad</td><td class="n">${unidades}</td></tr>
      </tbody><tfoot><tr><td>Total</td><td class="n">${money(q.ventaTotal)}</td></tr></tfoot></table>
      ${s.contacto ? `<p style="margin-top:24px">Pedidos y consultas: <strong>${esc(s.contacto)}</strong></p>` : ""}
      <p style="color:#8a93a3;font-size:9pt;margin-top:32px">Precios válidos por 15 días.</p>
    </div>`;
  document.body.classList.add("printing-quote");
  window.print();
  setTimeout(() => document.body.classList.remove("printing-quote"), 500);
}

applyCountry();
onCountry((code) => { cc = COUNTRY[code]; applyCountry(); update(); });

const saved = store.get(KEY);
if (saved?.items?.length) {
  saved.items.forEach(addItem);
  $$("[data-f]").forEach((el) => { if (saved[el.id] != null) el.value = saved[el.id]; });
  if (saved.modo) $(`input[name=modo][value=${saved.modo}]`).checked = true;
  $("#redondeo").checked = saved.redondeo !== false;
  $("#igv").checked = !!saved.igv;
  update();
} else loadPreset("clasica");

$("#form").addEventListener("input", update);
$("#form").addEventListener("change", update);
$$("#presets [data-preset]").forEach((b) => b.addEventListener("click", () => loadPreset(b.dataset.preset)));
$("#add").addEventListener("click", () => { addItem(["", 1, ""]); itemsEl.lastElementChild.querySelector("input").focus(); });
$("#go").addEventListener("click", () => $("#result").scrollIntoView({ behavior: "smooth" }));
$("#quote-btn").addEventListener("click", printQuote);
$("#reset").addEventListener("click", () => { store.remove(KEY); $$("[data-f]").forEach((el) => (el.value = el.id === "unidades" ? "20" : el.id === "margen" ? "30" : "")); loadPreset("clasica"); });
bindResultActions();
