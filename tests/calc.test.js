// Ejecutar: jsc -m tests/calc.test.js   (JavaScriptCore de macOS)
import * as C from "../src/assets/js/calc.js";
import * as H from "../src/assets/js/holidays.js";

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = typeof want === "number" ? Math.abs(got - want) < 0.005 : JSON.stringify(got) === JSON.stringify(want);
  if (ok) pass++; else { fail++; print(`✗ ${name}: obtuvo ${JSON.stringify(got)}, esperaba ${JSON.stringify(want)}`); }
}
const D = C.d;

// --- meses y días
eq("6 meses exactos", C.monthsAndDays(D(2026, 11, 1), D(2027, 4, 30)), { months: 6, days: 0 });
eq("1 mes 16 días", C.monthsAndDays(D(2027, 3, 15), D(2027, 4, 30)), { months: 1, days: 16 });
eq("meses calendario completos (ingreso 15/3)", C.fullCalendarMonths(D(2027, 3, 15), D(2027, 6, 30)), 3);
eq("meses calendario (ingreso 1/3)", C.fullCalendarMonths(D(2027, 3, 1), D(2027, 6, 30)), 4);
eq("cese 20/5 → ene–abr", C.fullCalendarMonths(D(2027, 1, 1), D(2027, 5, 20)), 4);

// --- Perú: remuneración
const rc = C.peRemuneracion({ basico: 1230, asignacion: true });
eq("asignación familiar 10% RMV", rc.af, 123);
eq("RC", rc.total, 1353);

// --- Perú: gratificación (ejemplo El Peruano: S/ 1,230 → bonificación 110.70 / 83.03)
let g = C.peGratificacion({ rc: 1230, year: 2027, periodo: "julio" });
eq("grati completa", g.grati, 1230);
eq("bonificación 9%", g.bonus, 110.7);
eq("total grati", g.total, 1340.7);
g = C.peGratificacion({ rc: 1230, year: 2027, periodo: "julio", seguro: "eps" });
eq("bonificación EPS 6.75%", g.bonus, 83.03);
g = C.peGratificacion({ rc: 3000, year: 2027, periodo: "diciembre", ingreso: D(2027, 9, 10) });
eq("grati proporcional oct–dic = 3 meses", g.months, 3);
eq("grati proporcional monto", g.grati, 1500);
g = C.peGratificacion({ rc: 3000, year: 2027, periodo: "julio", regimen: "pequena" });
eq("pequeña empresa 50%", g.grati, 1500);
g = C.peGratificacion({ rc: 3000, year: 2027, periodo: "julio", regimen: "micro" });
eq("micro no corresponde", g.ok, false);
g = C.peGratificacion({ rc: 3000, year: 2027, periodo: "julio", ingreso: D(2027, 6, 5) });
eq("menos de un mes completo", g.reason, "min");

// --- Perú: CTS
let c = C.peCTS({ rc: 2000, gratiRecibida: 2000, year: 2027, deposito: "mayo" });
eq("CTS semestre completo = (RC + 1/6 grati)/2", c.total, 1166.67);
c = C.peCTS({ rc: 2000, gratiRecibida: 0, year: 2027, deposito: "noviembre", ingreso: D(2027, 8, 16) });
eq("CTS proporcional meses", c.months, 2);
eq("CTS proporcional días", c.days, 16);
eq("CTS proporcional monto", c.total, 2000 / 12 * 2 + 2000 / 360 * 16);
c = C.peCTS({ rc: 2000, gratiRecibida: 2000, year: 2027, deposito: "mayo", regimen: "pequena" });
eq("CTS pequeña empresa mitad", c.total, 583.33);
eq("CTS 2500 sin redondeo intermedio", C.peCTS({ rc: 2500, gratiRecibida: 2500, year: 2027, deposito: "mayo" }).total, 1458.33);
eq("sexto de grati", C.peGratiForCts({ rc: 2000, year: 2027, deposito: "noviembre", regimen: "general" }), 2000);

// --- Perú: feriado trabajado
const f = C.peFeriadoTrabajado({ sueldo: 1500, dias: 1 });
eq("feriado: diario", f.diario, 50);
eq("feriado: extra 2 diarios", f.extra, 100);
eq("feriado con descanso sustitutorio", C.peFeriadoTrabajado({ sueldo: 1500, descanso: true }).extra, 0);

// --- Perú: liquidación (ingreso 1/3/2025, cese 31/8/2027, RC 3000, general)
const L = C.peLiquidacion({ rc: 3000, ingreso: D(2025, 3, 1), cese: D(2027, 8, 31) });
const item = (k) => L.items.find((i) => i.key === k);
eq("liq: grati trunca jul–ago = 2 meses", item("grati").calc.months, 2);
eq("liq: grati trunca", item("grati").amount, 1000);
eq("liq: CTS trunca may–ago = 4 meses", item("cts").calc.months, 4);
eq("liq: CTS incluye 1/6 de grati de julio", item("cts").calc.sexto, 500);
eq("liq: CTS trunca monto", item("cts").amount, 3500 / 12 * 4);
eq("liq: vacaciones truncas 6 meses", item("vac").amount, 1500);

// --- México
const mx = C.mxAguinaldo({ salario: 9000, year: 2027 });
eq("MX diario = mensual/30", mx.diario, 300);
eq("MX aguinaldo 15 días", mx.total, 4500);
eq("MX exento 30 UMA", mx.exento, 3519.3);
const mx2 = C.mxAguinaldo({ salario: 300, tipo: "diario", year: 2027, ingreso: D(2027, 7, 1) });
eq("MX proporcional 184 días", mx2.worked, 184);
eq("MX proporcional monto", mx2.total, 300 * 15 * 184 / 365);

// --- Colombia
const co = C.coPrima({ salario: 1927746, dias: 180 });
eq("CO prima con auxilio", co.total, Math.round((1927746 + 294254) / 2));
eq("CO sin auxilio > 2 SMMLV", C.coPrima({ salario: 5000000, dias: 180 }).conAux, false);
const ces = C.coCesantias({ salario: 1927746, dias: 360 });
eq("CO cesantías año", ces.cesantias, 2222000);
eq("CO intereses 12%", ces.intereses, 266640);
eq("CO días comerciales semestre completo", C.commercialDays(D(2027, 1, 1), D(2027, 6, 30)), 180);
eq("CO días comerciales desde 16/3", C.commercialDays(D(2027, 3, 16), D(2027, 6, 30)), 105);

// --- Argentina
const ar = C.arSAC({ mejor: 1000000, year: 2027, semestre: 2 });
eq("AR SAC completo", ar.bruto, 500000);
eq("AR neto 83%", ar.neto, 415000);
eq("AR días semestre 1 de 2027", C.arSAC({ mejor: 1, year: 2027, semestre: 1 }).semDays, 181);

// --- Ecuador
eq("EC décimo cuarto completo", C.ecDecimoCuarto({ dias: 360 }).total, 500);
eq("EC décimo tercero", C.ecDecimoTercero({ mensual: 1200, meses: 12 }).total, 1200);

// --- Bolivia
eq("BO aguinaldo año completo", C.boAguinaldo({ promedio: 4000, year: 2027 }).total, 4000);
eq("BO menos de 3 meses", C.boAguinaldo({ promedio: 4000, year: 2027, ingreso: D(2027, 10, 15) }).ok, false);
const bo = C.boAguinaldo({ promedio: 3600, year: 2027, ingreso: D(2027, 6, 16) });
eq("BO duodécimas meses", bo.months, 6);
eq("BO duodécimas días", bo.days, 16);
eq("BO duodécimas monto", bo.total, 3600 / 12 * 6 + 3600 / 360 * 16);

// --- Mensualidades
const t = C.tuitionPlan({ cuota: 1000, cuotasPorCiclo: 5, matricula: 300, ciclosPorAnio: 2, ciclos: 10, aumento: 0, otrosAnual: 0 });
eq("carrera sin aumento", t.total, (1000 * 5 + 300) * 10);
eq("carrera años", t.years, 5);
const t2 = C.tuitionPlan({ cuota: 1000, cuotasPorCiclo: 5, matricula: 0, ciclosPorAnio: 2, ciclos: 4, aumento: 10 });
eq("carrera con 10% anual", t2.total, 10000 + 11000);

// --- Canastas
const q = C.basketQuote({ items: [{ costo: 30, cant: 1 }, { costo: 5, cant: 2 }], empaque: 8, manoObra: 2, unidades: 10, transporte: 50, margen: 30 });
eq("canasta costo unitario", q.costoUnit, 55);
eq("canasta precio redondeado", q.precioUnit, 78.9);
eq("niceUp 132 → 132.90", C.niceUp(132), 132.9);
eq("niceUp 132.95 → 133.90", C.niceUp(132.95), 133.9);
eq("niceUp pesos 87 300 → 87 900", C.niceUp(87300, 1000), 87900);
eq("niceUp pesos 12 340 → 12 400", C.niceUp(12340, 1000), 12400);
const qmx = C.basketQuote({ items: [{ costo: 70, cant: 1 }], margen: 30, redondeo: false, igv: true, taxRate: 0.16 });
eq("canasta IVA 16% precio", qmx.precioUnit, 116);
eq("canasta IVA 16% sin IVA", qmx.precioSinIgv, 100);
eq("canasta IVA 16% impuesto", qmx.igvUnit, 16);
const qco = C.basketQuote({ items: [{ costo: 61000, cant: 1 }], margen: 30, escala: 1000 });
eq("canasta COP redondeo", qco.precioUnit, 87900);

// --- Feriados
eq("Perú 2027 = 16 feriados", H.list("PE", 2027).filter((h) => h.cat === "n").length, 16);
eq("Perú 2026 = 16 feriados", H.list("PE", 2026).filter((h) => h.cat === "n").length, 16);
eq("Colombia 2027 = 19 festivos", H.list("CO", 2027).length, 19);
eq("Colombia 2026 = 19 festivos", H.list("CO", 2026).length, 19);
const up = H.upcoming("PE", D(2026, 12, 23), 2);
eq("próximo feriado Perú desde 23/12/2026", up.map((h) => h.date), ["2026-12-25", "2027-01-01"]);
const lw = H.longWeekends("PE", 2027).filter((b) => b.type === "long");
eq("Perú 2027: Semana Santa 4 días", lw.some((b) => b.len === 4 && b.start.getMonth() === 2), true);
// Comprobar que cada fecha esté bien escrita y no haya duplicados
for (const cc of Object.keys(H.HOLIDAYS)) for (const y of H.YEARS) {
  const l = H.list(cc, y);
  const seen = new Set();
  for (const h of l) {
    const back = `${h.dt.getFullYear()}-${String(h.dt.getMonth() + 1).padStart(2, "0")}-${String(h.dt.getDate()).padStart(2, "0")}`;
    if (back !== h.date || h.dt.getFullYear() !== y) { fail++; print(`✗ fecha inválida ${cc} ${h.date}`); }
    if (seen.has(h.date + h.cat)) { fail++; print(`✗ duplicado ${cc} ${h.date}`); }
    seen.add(h.date + h.cat);
    if (!H.CAT[h.cat]) { fail++; print(`✗ categoría ${cc} ${h.date}`); }
  }
}
// Traslados de lunes en México deben caer lunes
for (const h of H.list("MX", 2027).filter((x) => x.from)) eq(`MX lunes ${h.name}`, h.dt.getDay(), 1);
for (const h of H.list("CO", 2027).filter((x) => x.from)) eq(`CO lunes ${h.name}`, h.dt.getDay(), 1);

print(`\n${pass} pruebas correctas, ${fail} fallidas`);
if (fail) throw new Error("Hay pruebas fallidas");
