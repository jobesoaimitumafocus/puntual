// Puntual — motor de cálculo. Funciones puras, sin interfaz, probadas en tests/calc.test.js.
// Revisado el 23/12/2026. Cada valor anual lleva su fuente en VALUES.

/* ---------- Valores oficiales por país ---------- */

export const VALUES = {
  PE: {
    rmv: 1230, // DS 015-2026-TR, desde 1/10/2026. Segundo tramo a S/ 1,300 en el 1.er semestre 2027 (sin fecha aún)
    rmvNext: 1300,
    uit: 5500, // UIT 2026 (DS 301-2025-EF). UIT 2027 aún no publicada
    bonusEsSalud: 0.09, // Ley 30334
    bonusEPS: 0.0675,
  },
  MX: {
    uma: 117.31, // UMA diaria vigente 1/2/2026 – 31/1/2027 (INEGI)
    smg2027: 348.12, // Salario mínimo general 2027 (DOF 21/12/2026)
    smFront2027: 462.91, // Zona Libre de la Frontera Norte 2027
  },
  CO: {
    smmlv2027: 1927746, // Acuerdo tripartito 15/12/2026
    aux2027: 294254,
    smmlv2026: 1750905, // Decreto 1469 de 2025
    aux2026: 249095,
  },
  EC: { sbu2027: 500, sbu2026: 482 }, // Decreto Ejecutivo 538 (23/11/2026)
  BO: { smn2026: 3300 }, // DS 5516
};

/* ---------- Utilidades de fecha (sin zona horaria) ---------- */

export function d(y, m, day) { return new Date(y, m - 1, day); }
export function iso(s) {
  if (!s) return null;
  const [y, m, dd] = s.split("-").map(Number);
  return new Date(y, m - 1, dd);
}
const DAY = 864e5;
export function diffDays(a, b) {
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);
}
export function addDays(dt, n) { return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n); }
function addMonths(dt, n) {
  const y = dt.getFullYear(), m = dt.getMonth() + n, day = dt.getDate();
  const last = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(day, last));
}
function maxDate(a, b) { return a > b ? a : b; }
function minDate(a, b) { return a < b ? a : b; }

/**
 * Meses y días completos entre «desde» y «hasta» (ambos incluidos).
 * 1/11 al 30/4 → 6 meses 0 días. 15/3 al 30/4 → 1 mes 16 días.
 */
export function monthsAndDays(from, to) {
  if (!from || !to || to < from) return { months: 0, days: 0 };
  const endExcl = addDays(to, 1);
  let months = 0, cursor = from;
  while (true) {
    const next = addMonths(from, months + 1);
    if (next <= endExcl) { months++; cursor = next; } else break;
  }
  return { months, days: diffDays(cursor, endExcl) };
}

/** Meses calendario completos (1.º al último día) dentro de [from, to]. Regla de la gratificación peruana. */
export function fullCalendarMonths(from, to) {
  if (!from || !to || to < from) return 0;
  let n = 0;
  for (let y = from.getFullYear(), m = from.getMonth(); new Date(y, m, 1) <= to; m++) {
    const first = new Date(y, m, 1), last = new Date(y, m + 1, 0);
    if (first >= from && last <= to) n++;
  }
  return n;
}

const r2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;

/* ---------- PERÚ ---------- */

export const PE_REGIMES = {
  general: { grati: 1, cts: 1, vac: 30, label: "Régimen general" },
  pequena: { grati: 0.5, cts: 0.5, vac: 15, label: "Pequeña empresa (REMYPE)" },
  micro: { grati: 0, cts: 0, vac: 15, label: "Microempresa (REMYPE)" },
  hogar: { grati: 1, cts: 1, vac: 30, label: "Trabajadora o trabajador del hogar" },
  agrario: { grati: 1, cts: 1, vac: 30, label: "Régimen agrario (Ley 31110)" },
};

/** Remuneración computable: básico + asignación familiar + promedio de variables habituales. */
export function peRemuneracion({ basico = 0, asignacion = false, variables = 0, rmv = VALUES.PE.rmv }) {
  const af = asignacion ? r2(rmv * 0.1) : 0;
  return { basico, af, variables, total: r2(basico + af + variables) };
}

/** Semestre de la gratificación. periodo: "julio" | "diciembre". */
export function peGratiSemester(year, periodo) {
  return periodo === "julio"
    ? { start: d(year, 1, 1), end: d(year, 6, 30), pay: d(year, 7, 15) }
    : { start: d(year, 7, 1), end: d(year, 12, 31), pay: d(year, 12, 15) };
}

/**
 * Gratificación (Ley 27735). Proporcional por meses calendario completos.
 * @returns {{ok, reason?, months, rc, grati, bonus, bonusRate, total, pay, factor}}
 */
export function peGratificacion({ rc, year, periodo, ingreso = null, cese = null, regimen = "general", seguro = "essalud" }) {
  const reg = PE_REGIMES[regimen] || PE_REGIMES.general;
  const sem = peGratiSemester(year, periodo);
  const from = ingreso ? maxDate(sem.start, ingreso) : sem.start;
  const to = cese ? minDate(sem.end, cese) : sem.end;
  const months = Math.min(6, fullCalendarMonths(from, to));
  const bonusRate = seguro === "eps" ? VALUES.PE.bonusEPS : VALUES.PE.bonusEsSalud;
  const base = { months, rc, pay: sem.pay, bonusRate, factor: reg.grati, grati: 0, bonus: 0, total: 0 };
  if (regimen === "micro") return { ...base, ok: false, reason: "micro" };
  if (ingreso && ingreso > sem.end) return { ...base, ok: false, reason: "after" };
  if (months < 1) return { ...base, ok: false, reason: "min" };
  const grati = r2(rc * reg.grati * months / 6);
  const bonus = r2(grati * bonusRate);
  return { ...base, ok: true, grati, bonus, total: r2(grati + bonus) };
}

/** Periodo de la CTS. deposito: "mayo" (nov–abr) | "noviembre" (may–oct). year = año del depósito. */
export function peCtsPeriod(year, deposito) {
  return deposito === "mayo"
    ? { start: d(year - 1, 11, 1), end: d(year, 4, 30), pay: d(year, 5, 15), gratiOf: "diciembre", gratiYear: year - 1 }
    : { start: d(year, 5, 1), end: d(year, 10, 31), pay: d(year, 11, 15), gratiOf: "julio", gratiYear: year };
}

/**
 * CTS (TUO DL 650): remuneración computable + 1/6 de la gratificación del periodo.
 * monto = RC/12 × meses + RC/360 × días.
 */
export function peCTS({ rc, gratiRecibida, year, deposito, ingreso = null, cese = null, regimen = "general" }) {
  const reg = PE_REGIMES[regimen] || PE_REGIMES.general;
  const per = peCtsPeriod(year, deposito);
  const from = ingreso ? maxDate(per.start, ingreso) : per.start;
  const to = cese ? minDate(per.end, cese) : per.end;
  const { months, days } = monthsAndDays(from, to);
  const sextoExact = (gratiRecibida || 0) / 6;
  const sexto = r2(sextoExact);
  const baseExact = rc + sextoExact;
  const base = r2(baseExact);
  const out = { months, days, rc, sexto, base, pay: per.pay, factor: reg.cts, perStart: per.start, perEnd: per.end, monthly: 0, daily: 0, total: 0 };
  if (regimen === "micro") return { ...out, ok: false, reason: "micro" };
  if (ingreso && ingreso > per.end) return { ...out, ok: false, reason: "after" };
  if (months < 1 && !(ingreso && ingreso <= per.start)) {
    // Se necesita al menos un mes de servicio
    const worked = ingreso ? diffDays(ingreso, to) + 1 : 0;
    if (worked < 28 && months < 1) return { ...out, ok: false, reason: "min" };
  }
  const monthly = r2(baseExact / 12 * months * reg.cts);
  const daily = r2(baseExact / 360 * days * reg.cts);
  return { ...out, ok: true, monthly, daily, total: r2(baseExact / 12 * months * reg.cts + baseExact / 360 * days * reg.cts) };
}

/** Gratificación «completa» esperada para usar su sexto en la CTS. */
export function peGratiForCts({ rc, year, deposito, ingreso, regimen }) {
  const per = peCtsPeriod(year, deposito);
  const g = peGratificacion({ rc, year: per.gratiYear, periodo: per.gratiOf, ingreso, regimen });
  return g.ok ? g.grati : 0;
}

/**
 * Feriado trabajado sin descanso sustitutorio (DL 713 art. 9): se paga el día trabajado + 100% de sobretasa.
 * En la práctica, por cada feriado trabajado recibes 2 remuneraciones diarias adicionales a tu sueldo.
 */
export function peFeriadoTrabajado({ sueldo, dias = 1, descanso = false }) {
  const diario = r2(sueldo / 30);
  const extra = descanso ? 0 : r2(diario * 2 * dias);
  return { diario, extra, porFeriado: descanso ? 0 : r2(diario * 2), totalMes: r2(sueldo + extra) };
}

/**
 * Liquidación (beneficios sociales truncos) al cese. Montos brutos.
 * Incluye CTS trunca, gratificación trunca + bonificación, vacaciones truncas y vacaciones pendientes.
 */
export function peLiquidacion({ rc, ingreso, cese, regimen = "general", seguro = "essalud", vacPendientes = 0 }) {
  const reg = PE_REGIMES[regimen] || PE_REGIMES.general;
  const out = { items: [], total: 0, notes: [] };
  if (!ingreso || !cese || cese < ingreso) return { ...out, ok: false, reason: "dates" };

  // Gratificación trunca: semestre en curso hasta el cese
  const y = cese.getFullYear();
  const periodo = cese.getMonth() < 6 ? "julio" : "diciembre";
  const g = peGratificacion({ rc, year: y, periodo, ingreso, cese, regimen, seguro });

  // CTS trunca: desde el inicio del periodo CTS en curso hasta el cese
  const m = cese.getMonth() + 1;
  let ctsYear, deposito;
  if (m >= 11) { ctsYear = y + 1; deposito = "mayo"; }
  else if (m <= 4) { ctsYear = y; deposito = "mayo"; }
  else { ctsYear = y; deposito = "noviembre"; }
  const per = peCtsPeriod(ctsYear, deposito);
  // Sexto de la gratificación percibida dentro del periodo CTS (julio o diciembre), si se cobró antes del cese
  const gratiDate = per.gratiOf === "julio" ? d(per.gratiYear, 7, 15) : d(per.gratiYear, 12, 15);
  let gratiPeriodo = 0;
  if (cese >= gratiDate && gratiDate >= per.start) {
    const gp = peGratificacion({ rc, year: per.gratiYear, periodo: per.gratiOf, ingreso, regimen, seguro });
    gratiPeriodo = gp.ok ? gp.grati : 0;
  }
  const c = peCTS({ rc, gratiRecibida: gratiPeriodo, year: ctsYear, deposito, ingreso, cese, regimen });

  // Vacaciones truncas: desde el último aniversario de ingreso hasta el cese
  let anniv = new Date(cese.getFullYear(), ingreso.getMonth(), ingreso.getDate());
  if (anniv > cese) anniv = new Date(cese.getFullYear() - 1, ingreso.getMonth(), ingreso.getDate());
  if (anniv < ingreso) anniv = ingreso;
  const vt = monthsAndDays(anniv, cese);
  const vacFactor = reg.vac / 30; // MYPE: 15 días al año = mitad
  let vacTrunca = 0;
  const totalServ = monthsAndDays(ingreso, cese);
  if (totalServ.months >= 1) vacTrunca = r2((rc / 12 * vt.months + rc / 360 * vt.days) * vacFactor);
  const vacPend = r2(rc / 30 * (vacPendientes || 0));

  out.items.push({ key: "cts", label: "CTS trunca", amount: c.ok ? c.total : 0, detail: c.ok ? `${c.months} meses y ${c.days} días · base ${r2(c.base)}` : "No corresponde", ok: c.ok, calc: c });
  out.items.push({ key: "grati", label: "Gratificación trunca", amount: g.ok ? g.grati : 0, detail: g.ok ? `${g.months} de 6 meses` : "No corresponde", ok: g.ok, calc: g });
  out.items.push({ key: "bonus", label: `Bonificación extraordinaria (${seguro === "eps" ? "6.75" : "9"}%)`, amount: g.ok ? g.bonus : 0, ok: g.ok });
  out.items.push({ key: "vac", label: "Vacaciones truncas", amount: vacTrunca, detail: `${vt.months} meses y ${vt.days} días`, ok: vacTrunca > 0, months: vt.months, days: vt.days });
  if (vacPendientes > 0) out.items.push({ key: "vacp", label: "Vacaciones pendientes", amount: vacPend, detail: `${vacPendientes} días no gozados`, ok: true });
  out.total = r2(out.items.reduce((s, i) => s + i.amount, 0));
  out.service = totalServ;
  return { ...out, ok: true };
}

/* ---------- MÉXICO ---------- */

/** Aguinaldo (LFT art. 87). salarioDiario = mensual ÷ 30. Proporcional por días del año. */
export function mxAguinaldo({ salario, tipo = "mensual", dias = 15, year, ingreso = null, uma = VALUES.MX.uma }) {
  const diario = tipo === "mensual" ? r2(salario / 30) : salario;
  const yStart = d(year, 1, 1), yEnd = d(year, 12, 31);
  const daysInYear = diffDays(yStart, yEnd) + 1;
  const from = ingreso ? maxDate(yStart, ingreso) : yStart;
  const worked = from > yEnd ? 0 : diffDays(from, yEnd) + 1;
  const total = r2(diario * dias * worked / daysInYear);
  const exento = r2(30 * uma);
  return { diario, worked, daysInYear, total, exento, gravado: r2(Math.max(0, total - exento)), full: worked === daysInYear };
}

/* ---------- COLOMBIA ---------- */

export function coBase({ salario, smmlv, aux }) {
  const conAux = salario <= 2 * smmlv;
  return { conAux, base: salario + (conAux ? aux : 0) };
}

/** Prima de servicios (CST art. 306): base × días / 360, máximo 180 días por semestre. */
export function coPrima({ salario, dias, smmlv = VALUES.CO.smmlv2027, aux = VALUES.CO.aux2027 }) {
  const dd = Math.max(0, Math.min(180, Math.round(dias)));
  const { conAux, base } = coBase({ salario, smmlv, aux });
  return { dias: dd, conAux, base, total: Math.round(base * dd / 360) };
}

/** Cesantías e intereses (12% anual). dias del año, máximo 360. */
export function coCesantias({ salario, dias, smmlv = VALUES.CO.smmlv2027, aux = VALUES.CO.aux2027 }) {
  const dd = Math.max(0, Math.min(360, Math.round(dias)));
  const { conAux, base } = coBase({ salario, smmlv, aux });
  const ces = Math.round(base * dd / 360);
  const int = Math.round(ces * dd * 0.12 / 360);
  return { dias: dd, conAux, base, cesantias: ces, intereses: int, total: ces + int };
}

/** Días trabajados en un semestre (calendario comercial de 30 días por mes). */
export function commercialDays(from, to) {
  if (!from || !to || to < from) return 0;
  // Convención 30/360: cada mes cuenta 30 días
  const d1 = Math.min(from.getDate(), 30), d2 = to.getDate() === new Date(to.getFullYear(), to.getMonth() + 1, 0).getDate() ? 30 : Math.min(to.getDate(), 30);
  return (to.getFullYear() - from.getFullYear()) * 360 + (to.getMonth() - from.getMonth()) * 30 + (d2 - d1) + 1;
}

/* ---------- ARGENTINA ---------- */

/** SAC (Ley 23.041): 50% de la mejor remuneración del semestre, proporcional a los días trabajados. */
export function arSAC({ mejor, year, semestre, ingreso = null }) {
  const start = semestre === 1 ? d(year, 1, 1) : d(year, 7, 1);
  const end = semestre === 1 ? d(year, 6, 30) : d(year, 12, 31);
  const semDays = diffDays(start, end) + 1;
  const from = ingreso ? maxDate(start, ingreso) : start;
  const worked = from > end ? 0 : diffDays(from, end) + 1;
  const bruto = r2(mejor * 0.5 * worked / semDays);
  const aportes = r2(bruto * 0.17);
  return { semDays, worked, bruto, aportes, neto: r2(bruto - aportes), pay: semestre === 1 ? d(year, 6, 30) : d(year, 12, 18) };
}

/* ---------- ECUADOR ---------- */

/** Décimo tercero: suma de lo ganado del 1/12 al 30/11 ÷ 12. */
export function ecDecimoTercero({ mensual, meses = 12 }) {
  const total = r2(mensual * Math.max(0, Math.min(12, meses)) / 12);
  return { total, mensualizado: r2(mensual / 12) };
}

/** Décimo cuarto: un SBU por año, proporcional a los días del periodo (÷ 360). */
export function ecDecimoCuarto({ sbu = VALUES.EC.sbu2027, dias = 360 }) {
  const dd = Math.max(0, Math.min(360, Math.round(dias)));
  return { dias: dd, total: r2(sbu * dd / 360), mensualizado: r2(sbu / 12) };
}

/* ---------- BOLIVIA ---------- */

/** Aguinaldo de Navidad: promedio de sep–oct–nov; duodécimas por mes y día; mínimo 3 meses. */
export function boAguinaldo({ promedio, year, ingreso = null }) {
  const yStart = d(year, 1, 1), yEnd = d(year, 12, 31);
  const from = ingreso ? maxDate(yStart, ingreso) : yStart;
  const { months, days } = from > yEnd ? { months: 0, days: 0 } : monthsAndDays(from, yEnd);
  const full = !ingreso || ingreso <= yStart;
  if (!full && months < 3) return { ok: false, reason: "min", months, days, total: 0 };
  const total = full ? r2(promedio) : r2(promedio / 12 * months + promedio / 360 * days);
  return { ok: true, months: full ? 12 : months, days: full ? 0 : days, total };
}

/* ---------- MENSUALIDADES UNIVERSITARIAS ---------- */

/**
 * Proyección del costo de una carrera.
 * @param p {cuota, cuotasPorCiclo, matricula, ciclosPorAnio, ciclos, aumento (%/año), otrosAnual, inicio (Date)}
 */
export function tuitionPlan(p) {
  const ciclosPorAnio = Math.max(1, p.ciclosPorAnio || 2);
  const ciclos = Math.max(1, Math.round(p.ciclos || 10));
  const years = Math.ceil(ciclos / ciclosPorAnio);
  const rows = [];
  let total = 0;
  for (let y = 0; y < years; y++) {
    const f = (1 + (p.aumento || 0) / 100) ** y;
    const ciclosAnio = Math.min(ciclosPorAnio, ciclos - y * ciclosPorAnio);
    const pensiones = (p.cuota || 0) * f * (p.cuotasPorCiclo || 5) * ciclosAnio;
    const matriculas = (p.matricula || 0) * f * ciclosAnio;
    const otros = (p.otrosAnual || 0) * f * (ciclosAnio / ciclosPorAnio);
    const sum = pensiones + matriculas + otros;
    total += sum;
    rows.push({ year: y + 1, calYear: (p.inicioYear || 2027) + y, ciclos: ciclosAnio, cuota: r2((p.cuota || 0) * f), pensiones: r2(pensiones), matriculas: r2(matriculas), otros: r2(otros), total: r2(sum) });
  }
  const months = years * 12;
  return { rows, years, total: r2(total), promedioMensual: r2(total / months), primerAnio: rows[0]?.total || 0 };
}

/** Ahorro mensual necesario para juntar «meta» en «meses» (sin intereses). */
export function savingPerMonth(meta, meses) {
  return meses > 0 ? r2(meta / meses) : 0;
}

/* ---------- CANASTAS ---------- */

/**
 * Cotización de canastas.
 * modo "margen": precio = costo / (1 − margen). modo "precio": la persona fija el precio.
 */
export function basketQuote({ items = [], empaque = 0, manoObra = 0, transporte = 0, unidades = 1, margen = 30, modo = "margen", precio = 0, redondeo = true, igv = false, taxRate = 0.18, escala = 1 }) {
  const productos = r2(items.reduce((s, it) => s + (Number(it.costo) || 0) * (Number(it.cant) || 0), 0));
  const fijosPorUnidad = unidades > 0 ? (transporte || 0) / unidades : 0;
  const costoUnit = r2(productos + (empaque || 0) + (manoObra || 0) + fijosPorUnidad);
  let precioUnit;
  if (modo === "precio") precioUnit = precio || 0;
  else {
    const m = Math.min(95, Math.max(0, margen)) / 100;
    precioUnit = costoUnit / (1 - m);
    if (igv) precioUnit *= 1 + taxRate;
    if (redondeo) precioUnit = niceUp(precioUnit, escala);
  }
  precioUnit = r2(precioUnit);
  const precioSinIgv = igv ? r2(precioUnit / (1 + taxRate)) : precioUnit;
  const ganUnit = r2(precioSinIgv - costoUnit);
  const margenReal = precioSinIgv > 0 ? r2(ganUnit / precioSinIgv * 100) : 0;
  const recargo = costoUnit > 0 ? r2(ganUnit / costoUnit * 100) : 0;
  return {
    productos, costoUnit, precioUnit, precioSinIgv, ganUnit, margenReal, recargo,
    unidades, costoTotal: r2(costoUnit * unidades), ventaTotal: r2(precioUnit * unidades), ganTotal: r2(ganUnit * unidades),
    igvUnit: igv ? r2(precioUnit - precioSinIgv) : 0,
  };
}

/** Redondea hacia arriba a un precio «de vitrina»: 87.30 → 87.90; 132 → 132.90 (termina en .90).
 *  Con escala 1000 (pesos colombianos, chilenos, argentinos): 87 300 → 87 900. */
export function niceUp(v, escala = 1) {
  if (v <= 0) return 0;
  if (escala !== 1) return Math.round(niceUp(v / escala) * escala);
  if (v < 20) return Math.ceil(v * 10 - 0.0001) / 10;
  const base = Math.floor(v);
  const cand = base + 0.9;
  return cand >= v ? cand : base + 1.9;
}
