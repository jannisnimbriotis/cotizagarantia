// CotizaGarantía · lógica de la app
// Tarifas de EJEMPLO (no son de ninguna entidad financiera). Para cambiarlas, edita esta tabla.
const TARIFAS = {
  fiel:     { nombre: "Fiel cumplimiento",      tasa: 0.020, minimo: 50,  emision: 20, swift: 0,  info: "Respalda que cumplirás el contrato." },
  anticipo: { nombre: "Buen uso de anticipo",   tasa: 0.020, minimo: 50,  emision: 20, swift: 0,  info: "Respalda el anticipo que te entrega tu cliente." },
  oferta:   { nombre: "Seriedad de oferta",     tasa: 0.015, minimo: 40,  emision: 20, swift: 0,  info: "Exigida para participar en licitaciones." },
  aduanera: { nombre: "Garantía aduanera",      tasa: 0.018, minimo: 50,  emision: 20, swift: 0,  info: "Respalda obligaciones ante la aduana." },
  standby:  { nombre: "Standby internacional",  tasa: 0.025, minimo: 150, emision: 20, swift: 50, info: "Carta de crédito standby emitida vía SWIFT al exterior." }
};

const PLAZOS_COMPARAR = [90, 180, 360];
const CLAVE_GUARDADO = "cotizagarantia_ultima";

const $ = (id) => document.getElementById(id);
const dinero = new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
const fmt = (n) => dinero.format(n).replace("US$", "$");
const pct = (n) => (n * 100).toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " %";
const redondear = (n) => Math.round(n * 100) / 100;

// ---------- Cálculo ----------
function calcular(tipo, monto, dias) {
  const t = TARIFAS[tipo];
  const comisionCalculada = redondear(monto * t.tasa * dias / 360);
  const aplicaMinimo = comisionCalculada < t.minimo;
  const comision = aplicaMinimo ? t.minimo : comisionCalculada;
  const total = redondear(comision + t.emision + t.swift);
  return { tipo, monto, dias, tasa: t.tasa, comisionCalculada, aplicaMinimo, comision, emision: t.emision, swift: t.swift, total, costoEfectivo: total / monto };
}

// ---------- Validación ----------
function validar() {
  const tipo = $("tipo").value;
  const monto = Number($("monto").value);
  const dias = Number($("plazo").value);
  const errores = {};
  if (!tipo) errores.tipo = "Selecciona el tipo de garantía.";
  if (!$("monto").value) errores.monto = "Ingresa el monto a garantizar.";
  else if (monto < 1000) errores.monto = "El monto mínimo es $1.000.";
  else if (monto > 5000000) errores.monto = "Para montos sobre $5.000.000 consulta directamente con el banco.";
  if (!$("plazo").value) errores.plazo = "Ingresa el plazo en días.";
  else if (!Number.isInteger(dias) || dias < 30 || dias > 720) errores.plazo = "El plazo debe estar entre 30 y 720 días.";

  const correo = $("ejecutivo").value.trim();
  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) errores.ejecutivo = "Revisa el correo de tu ejecutivo (ej.: nombre@banco.com).";

  mostrarError("tipo", errores.tipo, "errTipo");
  mostrarError("ejecutivo", errores.ejecutivo, "errEjecutivo");
  mostrarError("monto", errores.monto, "errMonto");
  mostrarError("plazo", errores.plazo, "errPlazo");
  return Object.keys(errores).length ? null : { tipo, monto, dias };
}

function mostrarError(campo, mensaje, idError) {
  $(idError).textContent = mensaje || "";
  $(campo).closest(".field").classList.toggle("invalid", Boolean(mensaje));
}

// ---------- Pintar resultado ----------
let resultadoActual = null;

function mostrar(r) {
  resultadoActual = r;
  const t = TARIFAS[r.tipo];
  $("vacio").hidden = true;
  $("lleno").hidden = false;
  $("resTipo").textContent = t.nombre;
  $("resTotal").textContent = fmt(r.total);
  $("resTotal2").textContent = fmt(r.total);
  $("resSub").textContent = `por ${fmt(r.monto)} a ${r.dias} días · ${pct(r.costoEfectivo)} del monto`;

  const filas = [
    [`Comisión <small>${pct(r.tasa)} anual × ${r.dias} días / 360 = ${fmt(r.comisionCalculada)}</small>`,
      fmt(r.comision) + (r.aplicaMinimo ? '<span class="badge">mínimo</span>' : "")],
    ["Gasto de emisión", fmt(r.emision)]
  ];
  if (r.swift) filas.push(["Mensaje SWIFT", fmt(r.swift)]);
  $("desglose").innerHTML = filas.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("");

  $("comparar").innerHTML = PLAZOS_COMPARAR.map((d) => {
    const c = calcular(r.tipo, r.monto, d);
    return `<button type="button" class="opt${d === r.dias ? " current" : ""}" data-dias="${d}">
      <span class="opt__d">${d} días</span><span class="opt__v">${fmt(c.total)}</span><span class="opt__p">${pct(c.costoEfectivo)}</span>
    </button>`;
  }).join("");

  $("enviar").href = armarCorreo(r);
}

function armarCorreo(r) {
  const t = TARIFAS[r.tipo];
  const empresa = $("empresa").value.trim();
  const para = $("ejecutivo").value.trim();
  const asunto = `Solicitud de ${t.nombre} por ${fmt(r.monto)}`;
  const detalle = [`- Comisión (${pct(r.tasa)} anual × ${r.dias} días / 360): ${fmt(r.comision)}${r.aplicaMinimo ? " (mínimo)" : ""}`, `- Gasto de emisión: ${fmt(r.emision)}`];
  if (r.swift) detalle.push(`- Mensaje SWIFT: ${fmt(r.swift)}`);
  const cuerpo = [
    "Estimados:",
    "",
    `Solicito información para emitir la siguiente garantía${empresa ? " a nombre de " + empresa : ""}:`,
    "",
    "DATOS DE LA GARANTÍA",
    `- Tipo: ${t.nombre}`,
    `- Monto: ${fmt(r.monto)}`,
    `- Plazo: ${r.dias} días`,
    "",
    "COSTO ESTIMADO (CotizaGarantía, valores referenciales)",
    ...detalle,
    `- TOTAL: ${fmt(r.total)}`,
    "",
    "Quedo atento a los requisitos y a la cotización formal.",
    "",
    "Saludos cordiales."
  ].join("\n");
  return `mailto:${encodeURIComponent(para).replace("%40", "@")}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

// ---------- Memoria (reto extra) ----------
function guardar(r) {
  try {
    localStorage.setItem(CLAVE_GUARDADO, JSON.stringify({ tipo: r.tipo, monto: r.monto, dias: r.dias, empresa: $("empresa").value.trim(), ejecutivo: $("ejecutivo").value.trim(), fecha: new Date().toISOString() }));
  } catch (e) { /* el navegador no permite guardar: la app sigue funcionando */ }
}

function leer() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE_GUARDADO));
    return d && TARIFAS[d.tipo] ? d : null;
  } catch (e) { return null; }
}

function mostrarUltima() {
  const d = leer();
  if (!d) return;
  const fecha = new Date(d.fecha).toLocaleDateString("es-EC", { day: "numeric", month: "short" });
  $("ultimaTexto").textContent = `Tu última cotización (${fecha}): ${TARIFAS[d.tipo].nombre} por ${fmt(d.monto)} a ${d.dias} días.`;
  $("ultima").hidden = false;
}

function cargarUltima() {
  const d = leer();
  if (!d) return;
  $("tipo").value = d.tipo;
  $("monto").value = d.monto;
  $("plazo").value = d.dias;
  $("empresa").value = d.empresa || "";
  $("ejecutivo").value = d.ejecutivo || "";
  actualizarInfo();
  marcarChip();
  mostrar(calcular(d.tipo, d.monto, d.dias));
  $("resultado").scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------- Ayudas de interfaz ----------
function actualizarInfo() {
  const t = TARIFAS[$("tipo").value];
  $("tipoInfo").textContent = t ? `${t.info} Tasa de ejemplo: ${pct(t.tasa)} anual, mínimo ${fmt(t.minimo)}.` : "";
}

function marcarChip() {
  document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.dias === $("plazo").value));
}

// ---------- Inicio ----------
function iniciar() {
  $("tipo").insertAdjacentHTML("beforeend",
    Object.entries(TARIFAS).map(([k, t]) => `<option value="${k}">${t.nombre}</option>`).join(""));

  $("tipo").addEventListener("change", actualizarInfo);
  $("plazo").addEventListener("input", marcarChip);

  document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
    $("plazo").value = c.dataset.dias;
    marcarChip();
    mostrarError("plazo", "", "errPlazo");
  }));

  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const datos = validar();
    if (!datos) return;
    const r = calcular(datos.tipo, datos.monto, datos.dias);
    mostrar(r);
    guardar(r);
    if (window.innerWidth <= 760) $("resultado").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Tocar un plazo de la comparación recalcula con ese plazo
  $("comparar").addEventListener("click", (e) => {
    const opt = e.target.closest(".opt");
    if (!opt) return;
    $("plazo").value = opt.dataset.dias;
    marcarChip();
    $("form").requestSubmit();
  });

  // El correo se arma al momento de tocar el botón, con los datos que haya en ese instante
  $("enviar").addEventListener("click", (e) => {
    if (!resultadoActual) return e.preventDefault();
    const correo = $("ejecutivo").value.trim();
    if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) {
      e.preventDefault();
      mostrarError("ejecutivo", "Revisa el correo de tu ejecutivo (ej.: nombre@banco.com).", "errEjecutivo");
      $("ejecutivo").focus();
      return;
    }
    mostrarError("ejecutivo", "", "errEjecutivo");
    $("enviar").href = armarCorreo(resultadoActual);
  });

  $("verUltima").addEventListener("click", cargarUltima);
  mostrarUltima();
}

iniciar();
