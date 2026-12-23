// Puntual — feriados por país, 2026 y 2027. Revisado el 23/12/2026.
// Categorías: n = feriado nacional (descanso obligatorio) · p = día no laborable (sector público u opcional para el privado)
//             o = no obligatorio / solo referencia (bancos, sector público) · x = día de descanso extra por decreto
// Estado (s): c = confirmado (por defecto) · r = proyectado según la ley, falta decreto · e = en evaluación
// from = fecha original cuando el feriado se traslada.

export const COUNTRIES = {
  PE: {
    name: "Perú", cur: "PEN",
    rule: "Los feriados no se trasladan: se descansan en su fecha, aunque caigan en fin de semana.",
    base: "Decreto Legislativo 713 y leyes 31381, 31530, 31788 y 31822.",
    publicNote: "Los días no laborables son obligatorios para el sector público y opcionales para el privado, por acuerdo con el empleador. Las horas se recuperan.",
    sources: [["Diario Oficial El Peruano", "https://elperuano.pe"], ["Plataforma del Estado Peruano", "https://www.gob.pe/feriados"]],
    pending: "El Gobierno envió al Congreso (11/12/2026) un proyecto para trasladar al lunes los feriados que caen de martes a viernes desde 2027. Aún no es ley: si se aprueba, actualizaremos este calendario.",
  },
  MX: {
    name: "México", cur: "MXN",
    rule: "Tres días de descanso se pasan siempre a lunes: 5 de febrero, 21 de marzo y 20 de noviembre. Los demás no se mueven.",
    base: "Ley Federal del Trabajo, artículo 74.",
    publicNote: "Jueves y Viernes Santo, el 2 de noviembre y el 12 de diciembre no son de descanso obligatorio, pero suelen descansar los bancos y el sector público.",
    sources: [["Ley Federal del Trabajo (Cámara de Diputados)", "https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf"]],
  },
  CO: {
    name: "Colombia", cur: "COP",
    rule: "Con la Ley Emiliani, la mayoría de festivos se pasan al lunes siguiente. Navidad, Año Nuevo, Semana Santa, 1 de mayo, 20 de julio, 7 de agosto y 8 de diciembre no se mueven.",
    base: "Ley 51 de 1983 (Ley Emiliani) y Ley 2578 de 2026.",
    publicNote: "Los festivos aplican por igual al sector público y al privado.",
    sources: [["Ministerio del Interior", "https://www.mininterior.gov.co"]],
  },
  CL: {
    name: "Chile", cur: "CLP",
    rule: "San Pedro y San Pablo y el 12 de octubre se pasan al lunes cercano. Cinco feriados son irrenunciables para el comercio: 1 de enero, 1 de mayo, 18 y 19 de septiembre y 25 de diciembre.",
    base: "Leyes 19.668, 19.973, 20.299, 20.983 y 21.357.",
    publicNote: "El 31 de diciembre es feriado bancario: los bancos no atienden, pero es un día laboral normal.",
    sources: [["Biblioteca del Congreso Nacional", "https://www.bcn.cl/leychile"]],
  },
  AR: {
    name: "Argentina", cur: "ARS",
    rule: "Hay feriados inamovibles y trasladables. Los trasladables que caen martes o miércoles pasan al lunes anterior; si caen jueves o viernes, al lunes siguiente.",
    base: "Ley 27.399 y Decreto 614/2025.",
    publicNote: "Los días no laborables con fines turísticos y el Jueves Santo son opcionales para el sector privado: decide el empleador.",
    sources: [["Boletín Oficial / Argentina.gob.ar", "https://www.argentina.gob.ar/interior/feriados"]],
    pending: "Para 2027 todavía no se publicaron los días no laborables con fines turísticos ni el traslado del 20 de noviembre.",
  },
  EC: {
    name: "Ecuador", cur: "USD",
    rule: "Si un feriado cae martes, se pasa al lunes; miércoles o jueves, al viernes; sábado, al viernes anterior; domingo, al lunes siguiente.",
    base: "Código del Trabajo, art. 65, y Ley Orgánica de Servicio Público (reforma de 2016).",
    publicNote: "Desde 2016 los feriados y traslados son iguales para el sector público y el privado.",
    sources: [["Ministerio de Turismo / Ministerio del Trabajo", "https://www.trabajo.gob.ec"]],
    pending: "El decreto de feriados 2027 aún no se publica. Las fechas siguen la regla de traslados de la ley.",
  },
  BO: {
    name: "Bolivia", cur: "BOB",
    rule: "Si un feriado nacional cae domingo, se descansa el lunes siguiente. Cada año un decreto puede trasladar o sumar días.",
    base: "Decretos Supremos 2750, 1210, 5019 y 5521.",
    publicNote: "Los feriados nacionales rigen para el sector público y el privado. Cada departamento tiene además su propio feriado.",
    sources: [["Gaceta Oficial de Bolivia", "http://www.gacetaoficialdebolivia.gob.bo"]],
    pending: "El decreto de feriados 2027 aún no se publica: solo el 1 de enero está confirmado.",
  },
};

// [fecha, nombre, categoría, opciones]
export const HOLIDAYS = {
  PE: {
    2026: [
      ["2026-01-01", "Año Nuevo", "n"],
      ["2026-01-02", "Día no laborable", "p", { note: "D. S. 042-2025-PCM" }],
      ["2026-04-02", "Jueves Santo", "n"],
      ["2026-04-03", "Viernes Santo", "n"],
      ["2026-05-01", "Día del Trabajo", "n"],
      ["2026-06-07", "Batalla de Arica y Día de la Bandera", "n"],
      ["2026-06-29", "San Pedro y San Pablo", "n"],
      ["2026-07-23", "Día de la Fuerza Aérea del Perú", "n"],
      ["2026-07-27", "Día no laborable", "p", { note: "D. S. 075-2026-PCM" }],
      ["2026-07-28", "Fiestas Patrias", "n"],
      ["2026-07-29", "Fiestas Patrias", "n"],
      ["2026-08-06", "Batalla de Junín", "n"],
      ["2026-08-30", "Santa Rosa de Lima", "n"],
      ["2026-10-08", "Combate de Angamos", "n"],
      ["2026-11-01", "Todos los Santos", "n"],
      ["2026-12-08", "Inmaculada Concepción", "n"],
      ["2026-12-09", "Batalla de Ayacucho", "n"],
      ["2026-12-25", "Navidad", "n"],
    ],
    2027: [
      ["2027-01-01", "Año Nuevo", "n"],
      ["2027-03-25", "Jueves Santo", "n"],
      ["2027-03-26", "Viernes Santo", "n"],
      ["2027-05-01", "Día del Trabajo", "n"],
      ["2027-06-07", "Batalla de Arica y Día de la Bandera", "n"],
      ["2027-06-29", "San Pedro y San Pablo", "n", { s: "e", note: "Podría pasar al lunes 5 de julio si se aprueba el proyecto de ley." }],
      ["2027-07-23", "Día de la Fuerza Aérea del Perú", "n", { s: "e", note: "Podría pasar al lunes 26 de julio si se aprueba el proyecto de ley." }],
      ["2027-07-28", "Fiestas Patrias", "n"],
      ["2027-07-29", "Fiestas Patrias", "n"],
      ["2027-08-06", "Batalla de Junín", "n", { s: "e", note: "Podría pasar al lunes 9 de agosto si se aprueba el proyecto de ley." }],
      ["2027-08-30", "Santa Rosa de Lima", "n"],
      ["2027-10-08", "Combate de Angamos", "n", { s: "e", note: "Podría pasar al lunes 11 de octubre si se aprueba el proyecto de ley." }],
      ["2027-11-01", "Todos los Santos", "n"],
      ["2027-12-08", "Inmaculada Concepción", "n", { s: "e", note: "Podría pasar al lunes 13 de diciembre si se aprueba el proyecto de ley." }],
      ["2027-12-09", "Batalla de Ayacucho", "n", { s: "e", note: "Podría pasar al martes 14 de diciembre si se aprueba el proyecto de ley." }],
      ["2027-12-25", "Navidad", "n"],
    ],
  },
  MX: {
    2026: [
      ["2026-01-01", "Año Nuevo", "n"],
      ["2026-02-02", "Día de la Constitución", "n", { from: "2026-02-05" }],
      ["2026-03-16", "Natalicio de Benito Juárez", "n", { from: "2026-03-21" }],
      ["2026-04-02", "Jueves Santo", "o"],
      ["2026-04-03", "Viernes Santo", "o"],
      ["2026-05-01", "Día del Trabajo", "n"],
      ["2026-09-16", "Día de la Independencia", "n"],
      ["2026-11-02", "Día de Muertos", "o"],
      ["2026-11-16", "Revolución Mexicana", "n", { from: "2026-11-20" }],
      ["2026-12-12", "Día de la Virgen de Guadalupe", "o"],
      ["2026-12-25", "Navidad", "n"],
    ],
    2027: [
      ["2027-01-01", "Año Nuevo", "n"],
      ["2027-02-01", "Día de la Constitución", "n", { from: "2027-02-05" }],
      ["2027-03-15", "Natalicio de Benito Juárez", "n", { from: "2027-03-21" }],
      ["2027-03-25", "Jueves Santo", "o"],
      ["2027-03-26", "Viernes Santo", "o"],
      ["2027-05-01", "Día del Trabajo", "n"],
      ["2027-06-06", "Jornada electoral federal", "n", { note: "Elecciones intermedias. Descanso obligatorio por ser jornada electoral." }],
      ["2027-09-16", "Día de la Independencia", "n"],
      ["2027-11-02", "Día de Muertos", "o"],
      ["2027-11-15", "Revolución Mexicana", "n", { from: "2027-11-20" }],
      ["2027-12-12", "Día de la Virgen de Guadalupe", "o"],
      ["2027-12-25", "Navidad", "n"],
    ],
  },
  CO: {
    2026: [
      ["2026-01-01", "Año Nuevo", "n"],
      ["2026-01-12", "Día de los Reyes Magos", "n", { from: "2026-01-06" }],
      ["2026-03-23", "Día de San José", "n", { from: "2026-03-19" }],
      ["2026-04-02", "Jueves Santo", "n"],
      ["2026-04-03", "Viernes Santo", "n"],
      ["2026-05-01", "Día del Trabajo", "n"],
      ["2026-05-18", "Ascensión del Señor", "n"],
      ["2026-06-08", "Corpus Christi", "n"],
      ["2026-06-15", "Sagrado Corazón", "n"],
      ["2026-06-29", "San Pedro y San Pablo", "n"],
      ["2026-07-13", "Virgen de Chiquinquirá", "n", { from: "2026-07-09", note: "Nuevo festivo desde 2026 (Ley 2578)." }],
      ["2026-07-20", "Día de la Independencia", "n"],
      ["2026-08-07", "Batalla de Boyacá", "n"],
      ["2026-08-17", "Asunción de la Virgen", "n", { from: "2026-08-15" }],
      ["2026-10-12", "Día de la Diversidad Étnica y Cultural", "n"],
      ["2026-11-02", "Todos los Santos", "n", { from: "2026-11-01" }],
      ["2026-11-16", "Independencia de Cartagena", "n", { from: "2026-11-11" }],
      ["2026-12-08", "Inmaculada Concepción", "n"],
      ["2026-12-25", "Navidad", "n"],
    ],
    2027: [
      ["2027-01-01", "Año Nuevo", "n"],
      ["2027-01-11", "Día de los Reyes Magos", "n", { from: "2027-01-06" }],
      ["2027-03-22", "Día de San José", "n", { from: "2027-03-19" }],
      ["2027-03-25", "Jueves Santo", "n"],
      ["2027-03-26", "Viernes Santo", "n"],
      ["2027-05-01", "Día del Trabajo", "n"],
      ["2027-05-10", "Ascensión del Señor", "n"],
      ["2027-05-31", "Corpus Christi", "n"],
      ["2027-06-07", "Sagrado Corazón", "n"],
      ["2027-07-05", "San Pedro y San Pablo", "n", { from: "2027-06-29" }],
      ["2027-07-12", "Virgen de Chiquinquirá", "n", { from: "2027-07-09", s: "e", note: "La ley que lo creó está demandada ante la Corte Constitucional." }],
      ["2027-07-20", "Día de la Independencia", "n"],
      ["2027-08-07", "Batalla de Boyacá", "n"],
      ["2027-08-16", "Asunción de la Virgen", "n", { from: "2027-08-15" }],
      ["2027-10-18", "Día de la Diversidad Étnica y Cultural", "n", { from: "2027-10-12" }],
      ["2027-11-01", "Todos los Santos", "n"],
      ["2027-11-15", "Independencia de Cartagena", "n", { from: "2027-11-11" }],
      ["2027-12-08", "Inmaculada Concepción", "n"],
      ["2027-12-25", "Navidad", "n"],
    ],
  },
  CL: {
    2026: [
      ["2026-01-01", "Año Nuevo", "n", { tag: "Irrenunciable" }],
      ["2026-04-03", "Viernes Santo", "n"],
      ["2026-04-04", "Sábado Santo", "n"],
      ["2026-05-01", "Día del Trabajo", "n", { tag: "Irrenunciable" }],
      ["2026-05-21", "Día de las Glorias Navales", "n"],
      ["2026-06-21", "Día Nacional de los Pueblos Indígenas", "n"],
      ["2026-06-29", "San Pedro y San Pablo", "n"],
      ["2026-07-16", "Virgen del Carmen", "n"],
      ["2026-08-15", "Asunción de la Virgen", "n"],
      ["2026-09-18", "Independencia Nacional", "n", { tag: "Irrenunciable" }],
      ["2026-09-19", "Día de las Glorias del Ejército", "n", { tag: "Irrenunciable" }],
      ["2026-10-12", "Encuentro de Dos Mundos", "n"],
      ["2026-10-31", "Día de las Iglesias Evangélicas y Protestantes", "n"],
      ["2026-11-01", "Día de Todos los Santos", "n"],
      ["2026-12-08", "Inmaculada Concepción", "n"],
      ["2026-12-25", "Navidad", "n", { tag: "Irrenunciable" }],
      ["2026-12-31", "Feriado bancario", "o", { note: "Solo bancos. Es un día laboral normal." }],
    ],
    2027: [
      ["2027-01-01", "Año Nuevo", "n", { tag: "Irrenunciable" }],
      ["2027-03-26", "Viernes Santo", "n"],
      ["2027-03-27", "Sábado Santo", "n"],
      ["2027-05-01", "Día del Trabajo", "n", { tag: "Irrenunciable" }],
      ["2027-05-21", "Día de las Glorias Navales", "n"],
      ["2027-06-21", "Día Nacional de los Pueblos Indígenas", "n"],
      ["2027-06-28", "San Pedro y San Pablo", "n", { from: "2027-06-29" }],
      ["2027-07-16", "Virgen del Carmen", "n"],
      ["2027-08-15", "Asunción de la Virgen", "n"],
      ["2027-09-17", "Feriado adicional de Fiestas Patrias", "n", { note: "Ley 20.983: el 18 y 19 caen en fin de semana." }],
      ["2027-09-18", "Independencia Nacional", "n", { tag: "Irrenunciable" }],
      ["2027-09-19", "Día de las Glorias del Ejército", "n", { tag: "Irrenunciable" }],
      ["2027-10-11", "Encuentro de Dos Mundos", "n", { from: "2027-10-12" }],
      ["2027-10-31", "Día de las Iglesias Evangélicas y Protestantes", "n"],
      ["2027-11-01", "Día de Todos los Santos", "n"],
      ["2027-12-08", "Inmaculada Concepción", "n"],
      ["2027-12-25", "Navidad", "n", { tag: "Irrenunciable" }],
      ["2027-12-31", "Feriado bancario", "o", { note: "Solo bancos. Es un día laboral normal." }],
    ],
  },
  AR: {
    2026: [
      ["2026-01-01", "Año Nuevo", "n"],
      ["2026-02-16", "Carnaval", "n"],
      ["2026-02-17", "Carnaval", "n"],
      ["2026-03-23", "Día no laborable con fines turísticos", "p"],
      ["2026-03-24", "Día Nacional de la Memoria por la Verdad y la Justicia", "n"],
      ["2026-04-02", "Día del Veterano y de los Caídos en la Guerra de Malvinas", "n", { note: "Coincide con el Jueves Santo." }],
      ["2026-04-03", "Viernes Santo", "n"],
      ["2026-05-01", "Día del Trabajador", "n"],
      ["2026-05-25", "Día de la Revolución de Mayo", "n"],
      ["2026-06-15", "Paso a la Inmortalidad del Gral. Martín Miguel de Güemes", "n", { from: "2026-06-17" }],
      ["2026-06-20", "Paso a la Inmortalidad del Gral. Manuel Belgrano", "n"],
      ["2026-07-09", "Día de la Independencia", "n"],
      ["2026-07-10", "Día no laborable con fines turísticos", "p"],
      ["2026-08-17", "Paso a la Inmortalidad del Gral. José de San Martín", "n"],
      ["2026-10-12", "Día del Respeto a la Diversidad Cultural", "n"],
      ["2026-11-09", "Feriado por la visita del papa León XIV", "x", { note: "DNU 1103/2026." }],
      ["2026-11-23", "Día de la Soberanía Nacional", "n", { from: "2026-11-20" }],
      ["2026-12-07", "Día no laborable con fines turísticos", "p"],
      ["2026-12-08", "Inmaculada Concepción de María", "n"],
      ["2026-12-25", "Navidad", "n"],
    ],
    2027: [
      ["2027-01-01", "Año Nuevo", "n"],
      ["2027-02-08", "Carnaval", "n"],
      ["2027-02-09", "Carnaval", "n"],
      ["2027-03-24", "Día Nacional de la Memoria por la Verdad y la Justicia", "n"],
      ["2027-03-25", "Jueves Santo", "p"],
      ["2027-03-26", "Viernes Santo", "n"],
      ["2027-04-02", "Día del Veterano y de los Caídos en la Guerra de Malvinas", "n"],
      ["2027-05-01", "Día del Trabajador", "n"],
      ["2027-05-25", "Día de la Revolución de Mayo", "n"],
      ["2027-06-20", "Paso a la Inmortalidad del Gral. Manuel Belgrano", "n"],
      ["2027-06-21", "Paso a la Inmortalidad del Gral. Martín Miguel de Güemes", "n", { from: "2027-06-17" }],
      ["2027-07-09", "Día de la Independencia", "n"],
      ["2027-08-16", "Paso a la Inmortalidad del Gral. José de San Martín", "n", { from: "2027-08-17" }],
      ["2027-10-11", "Día del Respeto a la Diversidad Cultural", "n", { from: "2027-10-12" }],
      ["2027-11-20", "Día de la Soberanía Nacional", "n", { s: "r", note: "Cae sábado: el Gobierno puede pasarlo al viernes 19 o al lunes 22." }],
      ["2027-12-08", "Inmaculada Concepción de María", "n"],
      ["2027-12-25", "Navidad", "n"],
    ],
  },
  EC: {
    2026: [
      ["2026-01-01", "Año Nuevo", "n"],
      ["2026-01-02", "Descanso por decreto", "x", { note: "Decreto Ejecutivo 249. No recuperable." }],
      ["2026-02-16", "Carnaval", "n"],
      ["2026-02-17", "Carnaval", "n"],
      ["2026-04-03", "Viernes Santo", "n"],
      ["2026-04-30", "Descanso por decreto", "x", { note: "Decreto Ejecutivo 354. No recuperable." }],
      ["2026-05-01", "Día del Trabajo", "n"],
      ["2026-05-25", "Batalla de Pichincha", "n", { from: "2026-05-24" }],
      ["2026-08-10", "Primer Grito de Independencia", "n"],
      ["2026-10-09", "Independencia de Guayaquil", "n"],
      ["2026-11-02", "Día de los Difuntos", "n"],
      ["2026-11-03", "Independencia de Cuenca", "n"],
      ["2026-11-20", "Jornada suspendida", "x", { note: "Decreto Ejecutivo 507. No recuperable." }],
      ["2026-12-25", "Navidad", "n"],
    ],
    2027: [
      ["2027-01-01", "Año Nuevo", "n"],
      ["2027-02-08", "Carnaval", "n"],
      ["2027-02-09", "Carnaval", "n"],
      ["2027-03-26", "Viernes Santo", "n"],
      ["2027-04-30", "Día del Trabajo", "n", { from: "2027-05-01", s: "r" }],
      ["2027-05-24", "Batalla de Pichincha", "n"],
      ["2027-08-09", "Primer Grito de Independencia", "n", { from: "2027-08-10", s: "r" }],
      ["2027-10-08", "Independencia de Guayaquil", "n", { from: "2027-10-09", s: "r" }],
      ["2027-11-01", "Independencia de Cuenca", "n", { from: "2027-11-03", s: "r", note: "Se une al Día de los Difuntos." }],
      ["2027-11-02", "Día de los Difuntos", "n"],
      ["2027-12-25", "Navidad", "n", { s: "r", note: "Cae sábado. Está por confirmar si se pasa al viernes 24." }],
    ],
  },
  BO: {
    2026: [
      ["2026-01-01", "Año Nuevo", "n"],
      ["2026-01-23", "Día de la Creación del Estado Plurinacional", "n", { from: "2026-01-22", note: "D. S. 5521." }],
      ["2026-02-16", "Carnaval", "n"],
      ["2026-02-17", "Carnaval", "n"],
      ["2026-04-03", "Viernes Santo", "n"],
      ["2026-05-01", "Día del Trabajo", "n"],
      ["2026-06-04", "Corpus Christi", "n"],
      ["2026-06-05", "Descanso por decreto", "x", { note: "D. S. 5521." }],
      ["2026-06-22", "Año Nuevo Andino Amazónico y Chaqueño", "n", { from: "2026-06-21" }],
      ["2026-08-06", "Día de la Independencia", "n"],
      ["2026-08-07", "Descanso por decreto", "x", { note: "D. S. 5521." }],
      ["2026-11-02", "Día de Todos los Difuntos", "n"],
      ["2026-12-25", "Navidad", "n"],
    ],
    2027: [
      ["2027-01-01", "Año Nuevo", "n"],
      ["2027-01-22", "Día de la Creación del Estado Plurinacional", "n", { s: "r" }],
      ["2027-02-08", "Carnaval", "n", { s: "r" }],
      ["2027-02-09", "Carnaval", "n", { s: "r" }],
      ["2027-03-26", "Viernes Santo", "n", { s: "r" }],
      ["2027-05-01", "Día del Trabajo", "n", { s: "r" }],
      ["2027-05-27", "Corpus Christi", "n", { s: "r" }],
      ["2027-06-21", "Año Nuevo Andino Amazónico y Chaqueño", "n", { s: "r" }],
      ["2027-08-06", "Día de la Independencia", "n", { s: "r" }],
      ["2027-11-02", "Día de Todos los Difuntos", "n", { s: "r" }],
      ["2027-12-25", "Navidad", "n", { s: "r" }],
    ],
  },
};

export const YEARS = [2026, 2027];

export const CAT = {
  n: { label: "Feriado nacional", cls: "t-n" },
  p: { label: "Día no laborable", cls: "t-p" },
  o: { label: "No obligatorio", cls: "t-o" },
  x: { label: "Descanso por decreto", cls: "t-t" },
};

export const STATUS = {
  r: { label: "Falta decreto", cls: "t-o" },
  e: { label: "En evaluación", cls: "t-o" },
};

function parse(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function iso(dt) {
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

/** Lista normalizada de feriados de un país y año. */
export function list(country, year) {
  const rows = HOLIDAYS[country]?.[year] || [];
  return rows.map(([date, name, cat, opt = {}]) => ({ date, dt: parse(date), name, cat, ...opt, s: opt.s || "c" }))
    .sort((a, b) => a.dt - b.dt);
}

/** Todos los años disponibles, ordenados. */
export function all(country) {
  return YEARS.flatMap((y) => list(country, y));
}

/** Días de descanso: feriados nacionales y descansos por decreto (y, si se pide, días no laborables). */
export function isRestCat(cat, includePublic = false) {
  return cat === "n" || cat === "x" || (includePublic && cat === "p");
}

/** Próximos feriados desde una fecha (incluida). */
export function upcoming(country, from, n = 3, includePublic = false) {
  const t = from.getTime();
  return all(country).filter((h) => h.dt.getTime() >= t && isRestCat(h.cat, includePublic)).slice(0, n);
}

/**
 * Bloques de descanso de 3 o más días seguidos (fin de semana + feriados).
 * Devuelve también los «puentes»: un feriado en martes o jueves que, con un día libre, arma 4 días.
 */
export function longWeekends(country, year, includePublic = false) {
  const off = new Map();
  for (const h of list(country, year).concat(list(country, year + 1).filter((x) => x.dt.getMonth() === 0)).concat(list(country, year - 1).filter((x) => x.dt.getMonth() === 11))) {
    if (isRestCat(h.cat, true)) off.set(h.date, h);
  }
  const isOff = (dt, pub) => {
    const wd = dt.getDay();
    if (wd === 0 || wd === 6) return true;
    const h = off.get(iso(dt));
    return !!h && isRestCat(h.cat, pub);
  };
  const blocks = [];
  const start = new Date(year, 0, 1), end = new Date(year, 11, 31);
  for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
    const h = off.get(iso(dt));
    if (!h || !isRestCat(h.cat, includePublic) || dt.getDay() === 0 || dt.getDay() === 6) continue;
    // expandir desde este feriado
    let a = new Date(dt), b = new Date(dt);
    while (isOff(new Date(a.getFullYear(), a.getMonth(), a.getDate() - 1), includePublic)) a.setDate(a.getDate() - 1);
    while (isOff(new Date(b.getFullYear(), b.getMonth(), b.getDate() + 1), includePublic)) b.setDate(b.getDate() + 1);
    const len = Math.round((b - a) / 864e5) + 1;
    const key = iso(a);
    if (len >= 3 && !blocks.some((x) => x.key === key)) {
      const names = [];
      const days = [];
      for (let x = new Date(a); x <= b; x.setDate(x.getDate() + 1)) {
        const hh = off.get(iso(x));
        if (hh && isRestCat(hh.cat, includePublic) && !names.includes(hh.name)) names.push(hh.name);
        days.push({ dt: new Date(x), off: true });
      }
      const pub = [...Array(len)].some((_, i) => { const hh = off.get(iso(new Date(a.getFullYear(), a.getMonth(), a.getDate() + i))); return hh && hh.cat === "p"; });
      blocks.push({ key, start: new Date(a), end: new Date(b), len, names, days, type: "long", publicOnly: pub });
    }
  }
  // Puentes: feriado en martes (lunes libre) o jueves (viernes libre) que no esté ya en un bloque
  for (const h of list(country, year)) {
    if (!isRestCat(h.cat, includePublic)) continue;
    const wd = h.dt.getDay();
    if (wd !== 2 && wd !== 4) continue;
    const bridge = wd === 2 ? new Date(h.dt.getFullYear(), h.dt.getMonth(), h.dt.getDate() - 1) : new Date(h.dt.getFullYear(), h.dt.getMonth(), h.dt.getDate() + 1);
    if (isOff(bridge, includePublic)) continue; // ya es descanso
    const a = wd === 2 ? new Date(h.dt.getFullYear(), h.dt.getMonth(), h.dt.getDate() - 3) : new Date(h.dt);
    let b = wd === 2 ? new Date(h.dt) : new Date(h.dt.getFullYear(), h.dt.getMonth(), h.dt.getDate() + 3);
    while (isOff(new Date(b.getFullYear(), b.getMonth(), b.getDate() + 1), includePublic)) b.setDate(b.getDate() + 1);
    let a2 = new Date(a);
    while (isOff(new Date(a2.getFullYear(), a2.getMonth(), a2.getDate() - 1), includePublic)) a2.setDate(a2.getDate() - 1);
    const days = [];
    for (let x = new Date(a2); x <= b; x.setDate(x.getDate() + 1)) days.push({ dt: new Date(x), off: iso(x) !== iso(bridge), bridge: iso(x) === iso(bridge) });
    blocks.push({ key: "b" + h.date, start: a2, end: b, len: days.length, names: [h.name], days, type: "bridge", bridge });
  }
  return blocks.sort((x, y) => x.start - y.start);
}

/** Resumen numérico para comparar países. */
export function stats(country, year) {
  const l = list(country, year);
  const rest = l.filter((h) => isRestCat(h.cat));
  const weekday = rest.filter((h) => h.dt.getDay() !== 0 && h.dt.getDay() !== 6);
  const lw = longWeekends(country, year);
  return {
    total: rest.length,
    weekday: weekday.length,
    longs: lw.filter((b) => b.type === "long" && !b.publicOnly).length,
    bridges: lw.filter((b) => b.type === "bridge").length,
    other: l.filter((h) => h.cat === "p" || h.cat === "o").length,
  };
}
