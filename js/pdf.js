// =========================================================
// PDF membretado de la dieta y de la rutina.
// Se genera en el navegador (no necesita nada en el servidor).
// Lo usan "Mi plan" (asesorado) y el panel del coach.
// =========================================================
import { fmtFecha } from "./plan-render.js";

// ---------- Datos del membrete (cámbialos si lo necesitas) ----------
const MARCA = {
  nombre: "ISMAEL",
  apellido: "ESTRADA",
  subtitulo: "IFBB PRO  ·  COACH",
  redes: "Instagram @ismaelestrada1   ·   TikTok @ifbbproismaelestrada   ·   Facebook IFBBPRO Ismael Estrada Mendoza",
  leyenda: "Plan personal e intransferible. Elaborado por Ismael Estrada, IFBB PRO.",
};

const ROJO = [227, 18, 27];
const NEGRO = [12, 12, 14];
const GRIS = [105, 105, 115];
const GRIS_CLARO = [244, 244, 246];
const LINEA = [222, 222, 228];
const M = 16;        // margen lateral (mm)
const TOP = 38;      // donde empieza el contenido (debajo del membrete)
const BOTTOM = 24;   // espacio reservado para el pie

// ---------- Carga de la librería (solo cuando se pide un PDF) ----------
const VENDOR = new URL("./vendor/", import.meta.url).href;
let cargando = null;

function script(src) {
  return new Promise((ok, mal) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = ok;
    s.onerror = () => mal(new Error("No se pudo cargar el generador de PDF. Revisa que exista la carpeta js/vendor."));
    document.head.appendChild(s);
  });
}

async function jsPDF() {
  if (window.jspdf?.jsPDF?.API?.autoTable) return window.jspdf.jsPDF;
  cargando ??= (async () => {
    await script(VENDOR + "jspdf.umd.min.js");
    await script(VENDOR + "jspdf.plugin.autotable.min.js");
  })().catch((e) => {
    cargando = null;
    throw e;
  });
  await cargando;
  return window.jspdf.jsPDF;
}

// Las fuentes del PDF usan el alfabeto latino: cambiamos símbolos que no existen en él
const t = (s) =>
  String(s ?? "")
    .replace(/[–—−]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, "...")
    .replace(/[→➔➡]/g, "->")
    .replace(/•/g, "-")
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, "")
    .trim();

// ---------- Piezas comunes ----------
function membrete(doc, titulo, nombre, pagina, total) {
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  // Banda superior
  doc.setFillColor(...NEGRO);
  doc.rect(0, 0, W, 28, "F");
  doc.setFillColor(...ROJO);
  doc.rect(0, 28, W, 1.4, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(21);
  doc.setTextColor(255, 255, 255);
  doc.text(MARCA.nombre, M, 14.5);
  doc.setTextColor(...ROJO);
  doc.text(MARCA.apellido, M + doc.getTextWidth(MARCA.nombre + " "), 14.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(175, 175, 182);
  doc.setCharSpace(1.1);
  doc.text(MARCA.subtitulo, M, 21.5);
  doc.setCharSpace(0);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(255, 255, 255);
  doc.text(titulo, W - M, 13.5, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(175, 175, 182);
  doc.text(t(nombre), W - M, 20.5, { align: "right" });

  // Pie de página
  doc.setDrawColor(...ROJO);
  doc.setLineWidth(0.6);
  doc.line(M, H - 16, W - M, H - 16);
  doc.setFontSize(7.5);
  doc.setTextColor(...GRIS);
  doc.text(MARCA.redes, M, H - 10.8);
  doc.text(`Página ${pagina} de ${total}`, W - M, H - 10.8, { align: "right" });
  doc.setFontSize(6.5);
  doc.setTextColor(150, 150, 158);
  doc.text(MARCA.leyenda, M, H - 6.8);
}

function crearPagina(doc) {
  doc.addPage();
  return TOP;
}

function asegurar(doc, y, alto) {
  const H = doc.internal.pageSize.getHeight();
  return y + alto > H - BOTTOM ? crearPagina(doc) : y;
}

function tituloSeccion(doc, texto, y, extra = 22) {
  y = asegurar(doc, y, 10 + extra);
  doc.setFillColor(...ROJO);
  doc.rect(M, y - 4.2, 1.6, 5.6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.5);
  doc.setTextColor(...NEGRO);
  doc.text(t(texto).toUpperCase(), M + 4.5, y);
  return y + 5;
}

const finY = (doc) => doc.lastAutoTable.finalY;
const base = { margin: { left: M, right: M, top: TOP, bottom: BOTTOM }, rowPageBreak: "avoid" };

function bloqueDatos(doc, p, y) {
  const campos = [
    ["Asesorado", p.nombre],
    ["Objetivo", p.objetivo],
    ["Fase", p.fase],
    ["Peso inicial", p.pesoInicial],
    ["Inicio", fmtFecha(p.inicio)],
    ["Próxima revisión", fmtFecha(p.revision)],
  ].filter(([, v]) => v);
  if (!campos.length) return y;

  doc.autoTable({
    ...base,
    startY: y,
    theme: "plain",
    head: [campos.map(([k]) => t(k).toUpperCase())],
    body: [campos.map(([, v]) => t(v))],
    headStyles: { fontSize: 6.8, textColor: GRIS, fontStyle: "bold", fillColor: GRIS_CLARO, cellPadding: { top: 3, right: 3, bottom: 0.5, left: 3 } },
    bodyStyles: { fontSize: 10, textColor: NEGRO, fontStyle: "bold", fillColor: GRIS_CLARO, cellPadding: { top: 0.5, right: 3, bottom: 3, left: 3 } },
  });
  y = finY(doc) + 4;

  if (p.nota) {
    doc.autoTable({
      ...base,
      startY: y,
      theme: "plain",
      body: [[{ content: "Nota de tu coach: " + t(p.nota) }]],
      bodyStyles: {
        fontSize: 9, textColor: [60, 60, 66], fillColor: [253, 240, 240], cellPadding: 3.5,
        lineColor: ROJO, lineWidth: { left: 1.2, top: 0, right: 0, bottom: 0 },
      },
    });
    y = finY(doc) + 4;
  }
  return y + 4;
}

function bloqueIndicaciones(doc, p, y) {
  const ind = (p.indicaciones || []).filter((i) => i.titulo || i.texto);
  if (!ind.length) return y;
  y = tituloSeccion(doc, "Indicaciones generales", y + 2);
  doc.autoTable({
    ...base,
    startY: y,
    theme: "plain",
    body: ind.map((i) => [t(i.titulo), t(i.texto)]),
    styles: { fontSize: 9.5, cellPadding: 2.6, textColor: [55, 55, 62], lineColor: LINEA, lineWidth: { bottom: 0.2 } },
    columnStyles: { 0: { cellWidth: 42, fontStyle: "bold", textColor: NEGRO } },
  });
  return finY(doc) + 6;
}

async function nuevoDoc() {
  const PDF = await jsPDF();
  const doc = new PDF({ unit: "mm", format: "letter" });
  doc.setProperties({ author: "Ismael Estrada IFBB PRO", creator: "ismaelestrada" });
  return doc;
}

function terminar(doc, titulo, p, archivo) {
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    membrete(doc, titulo, p.nombre || "", i, total);
  }
  doc.setProperties({ title: `${titulo} - ${t(p.nombre)}` });
  const limpio = t(p.nombre || "asesorado").replace(/[\\/:*?"<>|]/g, "").trim() || "asesorado";
  doc.save(`${archivo} - ${limpio}.pdf`);
}

// =========================================================
// PDF DE LA DIETA
// =========================================================
export async function pdfDieta(p) {
  const doc = await nuevoDoc();
  const W = doc.internal.pageSize.getWidth();
  let y = bloqueDatos(doc, p, TOP);

  // Totales del día
  const tt = p.totales || {};
  const totales = [
    [tt.kcal, "kcal / día"],
    [tt.prot, "Proteína"],
    [tt.carb, "Carbohidratos"],
    [tt.grasa, "Grasa"],
  ].filter(([v]) => v);

  y = tituloSeccion(doc, "Plan de alimentación", y, 30);
  if (totales.length) {
    y = asegurar(doc, y, 20);
    const gap = 3;
    const ancho = (W - 2 * M - gap * (totales.length - 1)) / totales.length;
    totales.forEach(([valor, etiqueta], i) => {
      const x = M + i * (ancho + gap);
      if (i === 0) doc.setFillColor(...ROJO);
      else doc.setFillColor(...GRIS_CLARO);
      doc.roundedRect(x, y, ancho, 16, 1.5, 1.5, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(...(i === 0 ? [255, 255, 255] : NEGRO));
      doc.text(t(valor), x + ancho / 2, y + 8, { align: "center" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(...(i === 0 ? [255, 230, 230] : GRIS));
      doc.text(t(etiqueta).toUpperCase(), x + ancho / 2, y + 12.6, { align: "center" });
    });
    y += 22;
  }

  const comidas = p.comidas || [];
  if (!comidas.length) {
    doc.setFontSize(10);
    doc.setTextColor(...GRIS);
    doc.text("Tu coach todavía no ha cargado tu plan de alimentación.", M, y + 4);
    y += 12;
  }

  comidas.forEach((m) => {
    y = asegurar(doc, y, 26);
    const filas = (m.alimentos || []).filter((a) => a.nombre).map((a) => [t(a.nombre), t(a.cantidad)]);
    if (!filas.length) filas.push([{ content: "Sin alimentos", styles: { textColor: GRIS } }, ""]);
    if (m.idea) {
      filas.push([{ content: "Idea de receta: " + t(m.idea), colSpan: 2, styles: { fontStyle: "italic", textColor: GRIS, fontSize: 8.5 } }]);
    }
    const color = m.destacada ? ROJO : NEGRO;
    doc.autoTable({
      ...base,
      startY: y,
      theme: "plain",
      head: [[
        { content: t(m.titulo || "Comida").toUpperCase(), styles: { halign: "left" } },
        { content: [t(m.etiqueta), t(m.hora)].filter(Boolean).join("  ·  "), styles: { halign: "right", fontStyle: "normal", fontSize: 8.5 } },
      ]],
      body: filas,
      headStyles: { fillColor: color, textColor: [255, 255, 255], fontStyle: "bold", fontSize: 10, cellPadding: { top: 2.6, bottom: 2.6, left: 3.5, right: 3.5 } },
      styles: { fontSize: 9.8, cellPadding: { top: 2.3, bottom: 2.3, left: 3.5, right: 3.5 }, textColor: [45, 45, 52], lineColor: LINEA, lineWidth: { bottom: 0.2 } },
      columnStyles: { 1: { halign: "right", fontStyle: "bold", textColor: NEGRO, cellWidth: 48 } },
      alternateRowStyles: { fillColor: [250, 250, 251] },
    });
    y = finY(doc) + 5;
  });

  bloqueIndicaciones(doc, p, y);
  terminar(doc, "PLAN DE ALIMENTACIÓN", p, "Dieta");
}

// =========================================================
// PDF DE LA RUTINA
// =========================================================
export async function pdfRutina(p) {
  const doc = await nuevoDoc();
  let y = bloqueDatos(doc, p, TOP);

  y = tituloSeccion(doc, "Rutina de entrenamiento" + (p.rutinaTitulo ? "  ·  " + p.rutinaTitulo : ""), y, 30);
  if (p.rutinaNota) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...GRIS);
    const lineas = doc.splitTextToSize(t(p.rutinaNota), doc.internal.pageSize.getWidth() - 2 * M);
    doc.text(lineas, M, y + 1);
    y += lineas.length * 4.4 + 2;
  }
  doc.setFontSize(7.8);
  doc.setTextColor(...GRIS);
  doc.text("RIR = repeticiones en reserva (cuántas te faltan para el fallo)   ·   Descanso = entre series", M, y + 1.5);
  y += 7;

  const dias = p.dias || [];
  if (!dias.length) {
    doc.setFontSize(10);
    doc.text("Tu coach todavía no ha cargado tu rutina.", M, y + 4);
  }

  dias.forEach((d) => {
    y = asegurar(doc, y, 32);
    const filas = (d.ejercicios || []).filter((e) => e.nombre).map((e) => [t(e.nombre), t(e.series), t(e.rir), t(e.desc)]);
    if (!filas.length) filas.push([{ content: "Sin ejercicios", colSpan: 4, styles: { textColor: GRIS } }]);
    doc.autoTable({
      ...base,
      startY: y,
      theme: "plain",
      head: [
        [{ content: [t(d.dia).toUpperCase(), t(d.grupo)].filter(Boolean).join("   ·   "), colSpan: 4,
           styles: { fillColor: NEGRO, textColor: [255, 255, 255], fontSize: 10.5, fontStyle: "bold", cellPadding: { top: 2.8, bottom: 2.8, left: 3.5, right: 3.5 } } }],
        [
          { content: "EJERCICIO" },
          { content: "SERIES × REPS", styles: { halign: "center" } },
          { content: "RIR", styles: { halign: "center" } },
          { content: "DESCANSO", styles: { halign: "center" } },
        ],
      ],
      body: filas,
      headStyles: { fillColor: GRIS_CLARO, textColor: GRIS, fontSize: 7.2, fontStyle: "bold", cellPadding: { top: 2, bottom: 2, left: 3.5, right: 3.5 } },
      styles: { fontSize: 9.8, cellPadding: { top: 2.5, bottom: 2.5, left: 3.5, right: 3.5 }, textColor: [45, 45, 52], lineColor: LINEA, lineWidth: { bottom: 0.2 } },
      columnStyles: {
        0: { fontStyle: "bold", textColor: NEGRO },
        1: { halign: "center", cellWidth: 34, fontStyle: "bold", textColor: NEGRO },
        2: { halign: "center", cellWidth: 18 },
        3: { halign: "center", cellWidth: 26 },
      },
      alternateRowStyles: { fillColor: [250, 250, 251] },
    });
    y = finY(doc) + 6;
  });

  bloqueIndicaciones(doc, p, y);
  terminar(doc, "RUTINA DE ENTRENAMIENTO", p, "Rutina");
}

// Atajo para los botones: genera y muestra "Generando…" mientras tanto
export async function generarPdf(tipo, plan, boton) {
  const texto = boton?.innerHTML;
  if (boton) {
    boton.disabled = true;
    boton.textContent = "Generando PDF…";
  }
  try {
    await (tipo === "rutina" ? pdfRutina(plan) : pdfDieta(plan));
  } finally {
    if (boton) {
      boton.disabled = false;
      boton.innerHTML = texto;
    }
  }
}
