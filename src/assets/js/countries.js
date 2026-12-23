// Puntual — lo que cambia según el país elegido. Una sola fuente para todo el sitio.

export const ORDER = ["PE", "MX", "CO", "CL", "AR", "EC", "BO"];

export const COUNTRY = {
  PE: {
    name: "Perú", cur: "PEN", tax: { name: "IGV", rate: 0.18 },
    nav: { label: "Gratificación y CTS", path: "gratificacion/" },
    cta: { label: "Calcular mi gratificación", path: "gratificacion/" },
    tools: [
      { path: "gratificacion/", icon: "gift", title: "Gratificación", desc: "Cuánto te toca en julio y diciembre, con la bonificación del 9%." },
      { path: "cts/", icon: "vault", title: "CTS", desc: "Tu depósito de mayo o noviembre, completo o proporcional." },
      { path: "liquidacion/", icon: "briefcase", title: "Liquidación", desc: "Lo que te deben pagar al dejar un trabajo: CTS, gratificación y vacaciones truncas." },
      { path: "feriado-trabajado/", icon: "clock", title: "Feriado trabajado", desc: "Cuánto te deben pagar si trabajas un feriado sin descanso a cambio." },
    ],
    pay: [
      { date: "2027-05-15", what: "Depósito de CTS", note: "Periodo noviembre 2026 – abril 2027", path: "cts/" },
      { date: "2027-07-15", what: "Gratificación de Fiestas Patrias", note: "Periodo enero – junio 2027", path: "gratificacion/" },
      { date: "2027-11-15", what: "Depósito de CTS", note: "Periodo mayo – octubre 2027", path: "cts/" },
      { date: "2027-12-15", what: "Gratificación de Navidad", note: "Periodo julio – diciembre 2027", path: "gratificacion/" },
    ],
  },
  MX: {
    name: "México", cur: "MXN", tax: { name: "IVA", rate: 0.16 },
    nav: { label: "Aguinaldo", path: "aguinaldo-mexico/" },
    cta: { label: "Calcular mi aguinaldo", path: "aguinaldo-mexico/" },
    tools: [{ path: "aguinaldo-mexico/", icon: "gift", title: "Aguinaldo", desc: "Al menos 15 días de salario, completo o proporcional, con la parte exenta de ISR." }],
    pay: [{ date: "2027-12-20", what: "Aguinaldo", note: "Al menos 15 días de salario", path: "aguinaldo-mexico/", before: true }],
  },
  CO: {
    round: 1000,
    name: "Colombia", cur: "COP", tax: { name: "IVA", rate: 0.19 },
    nav: { label: "Prima", path: "prima-colombia/" },
    cta: { label: "Calcular mi prima", path: "prima-colombia/" },
    tools: [{ path: "prima-colombia/", icon: "gift", title: "Prima de servicios", desc: "Tu prima de junio o diciembre, y tus cesantías e intereses del año." }],
    pay: [
      { date: "2027-01-31", what: "Intereses sobre cesantías", note: "12% sobre las cesantías de 2026", path: "prima-colombia/" },
      { date: "2027-02-14", what: "Consignación de cesantías", note: "Al fondo de cesantías, por 2026", path: "prima-colombia/" },
      { date: "2027-06-30", what: "Prima de servicios", note: "Primer semestre 2027", path: "prima-colombia/" },
      { date: "2027-12-20", what: "Prima de servicios", note: "Segundo semestre 2027", path: "prima-colombia/" },
    ],
  },
  CL: {
    round: 1000,
    name: "Chile", cur: "CLP", tax: { name: "IVA", rate: 0.19 },
    nav: { label: "Beneficios", path: "beneficios/" },
    cta: { label: "Ver feriados 2027", path: "feriados/" },
    tools: [],
    note: "En Chile no hay aguinaldo obligatorio por ley en el sector privado: solo si está en tu contrato o convenio. La gratificación legal llegará pronto a Puntual.",
    pay: [],
  },
  AR: {
    round: 1000,
    name: "Argentina", cur: "ARS", tax: { name: "IVA", rate: 0.21 },
    nav: { label: "Aguinaldo", path: "aguinaldo-argentina/" },
    cta: { label: "Calcular mi aguinaldo", path: "aguinaldo-argentina/" },
    tools: [{ path: "aguinaldo-argentina/", icon: "gift", title: "Aguinaldo (SAC)", desc: "La mitad del mejor sueldo de cada semestre, bruto y neto." }],
    pay: [
      { date: "2027-06-30", what: "Aguinaldo, primera cuota", note: "Con 4 días hábiles de gracia", path: "aguinaldo-argentina/" },
      { date: "2027-12-18", what: "Aguinaldo, segunda cuota", note: "Con 4 días hábiles de gracia", path: "aguinaldo-argentina/" },
    ],
  },
  EC: {
    name: "Ecuador", cur: "USD", tax: { name: "IVA", rate: 0.15 },
    nav: { label: "Décimos", path: "decimos-ecuador/" },
    cta: { label: "Calcular mis décimos", path: "decimos-ecuador/" },
    tools: [{ path: "decimos-ecuador/", icon: "gift", title: "Décimo tercero y cuarto", desc: "Tus décimos completos o proporcionales, con el salario básico de USD 500." }],
    pay: [
      { date: "2027-03-15", what: "Décimo cuarto (Costa y Galápagos)", note: "Un salario básico: USD 500", path: "decimos-ecuador/" },
      { date: "2027-08-15", what: "Décimo cuarto (Sierra y Amazonía)", note: "Un salario básico: USD 500", path: "decimos-ecuador/" },
      { date: "2027-12-24", what: "Décimo tercero", note: "Lo ganado en el año ÷ 12", path: "decimos-ecuador/" },
    ],
  },
  BO: {
    name: "Bolivia", cur: "BOB", tax: { name: "IVA", rate: 0.13 },
    nav: { label: "Aguinaldo", path: "aguinaldo-bolivia/" },
    cta: { label: "Calcular mi aguinaldo", path: "aguinaldo-bolivia/" },
    tools: [{ path: "aguinaldo-bolivia/", icon: "gift", title: "Aguinaldo de Navidad", desc: "Un sueldo con el promedio de septiembre a noviembre, sin descuentos." }],
    pay: [{ date: "2027-12-20", what: "Aguinaldo de Navidad", note: "Un sueldo promedio", path: "aguinaldo-bolivia/" }],
  },
};
