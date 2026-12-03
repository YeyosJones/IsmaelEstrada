// =========================================================
// Dibuja el plan de un asesorado (dieta, rutina, indicaciones)
// y contiene la plantilla base para asesorados nuevos.
// =========================================================

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

export function fmtFecha(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T12:00:00");
  if (isNaN(d)) return iso;
  return d.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

function nombreHtml(nombre = "") {
  const partes = String(nombre).trim().split(/\s+/);
  if (partes.length < 2) return esc(nombre);
  const ultimo = partes.pop();
  return `${esc(partes.join(" "))} <span>${esc(ultimo)}</span>`;
}

const vacio = (texto) => `<div class="empty-box">${esc(texto)}</div>`;

function renderComidas(comidas = []) {
  if (!comidas.length) return vacio("Tu coach está preparando tu plan de alimentación.");
  return `<div class="meals">${comidas
    .map(
      (m) => `
    <article class="meal${m.destacada ? " meal--accent" : ""}">
      <div class="meal__time"><span>${esc(m.etiqueta)}</span>${esc(m.hora)}</div>
      <div class="meal__body">
        <h3>${esc(m.titulo)}</h3>
        <ul>${(m.alimentos || [])
          .map((a) => `<li><span>${esc(a.nombre)}</span><b>${esc(a.cantidad)}</b></li>`)
          .join("")}</ul>
        ${m.idea ? `<a href="recetario.html" class="meal__link">Idea: ${esc(m.idea)} →</a>` : ""}
      </div>
    </article>`
    )
    .join("")}</div>`;
}

function renderDias(dias = []) {
  if (!dias.length) return vacio("Tu coach está preparando tu rutina.");
  return `<div class="days">${dias
    .map(
      (d, i) => `
    <details class="day"${i === 0 ? " open" : ""}>
      <summary><span class="day__num">${esc(d.dia)}</span> ${esc(d.grupo)}</summary>
      <div class="table-wrap">
        <table class="routine">
          <thead><tr><th>Ejercicio</th><th>Series × reps</th><th>RIR</th><th>Desc.</th></tr></thead>
          <tbody>${(d.ejercicios || [])
            .map(
              (e) =>
                `<tr><td>${esc(e.nombre)}</td><td data-label="Series">${esc(e.series)}</td><td data-label="RIR">${esc(e.rir)}</td><td data-label="Descanso">${esc(e.desc)}</td></tr>`
            )
            .join("")}</tbody>
        </table>
      </div>
    </details>`
    )
    .join("")}</div>`;
}

export function renderPlan(p = {}) {
  const t = p.totales || {};
  const datos = [
    ["Objetivo", p.objetivo],
    ["Inicio", fmtFecha(p.inicio)],
    ["Próxima revisión", fmtFecha(p.revision)],
    ["Peso inicial", p.pesoInicial],
    ["Fase", p.fase],
  ].filter(([, v]) => v);

  const totales = [
    [t.kcal, "kcal / día"],
    [t.prot, "Proteína"],
    [t.carb, "Carbohidratos"],
    [t.grasa, "Grasa"],
  ].filter(([v]) => v);

  const indicaciones = p.indicaciones || [];
  const seguimiento = p.seguimiento || [];

  return `
  <section class="page-hero page-hero--plan">
    <div class="hero__lines"></div>
    <div class="container">
      <p class="eyebrow">Plan personal</p>
      <h1 class="title page-hero__title">${nombreHtml(p.nombre || "Mi plan")}</h1>
      ${datos.length ? `<div class="client">${datos
        .map(([k, v]) => `<div class="client__item"><small>${k}</small><strong>${esc(v)}</strong></div>`)
        .join("")}</div>` : ""}
      ${p.nota ? `<div class="coach-note"><strong>Nota de tu coach:</strong> ${esc(p.nota)}</div>` : ""}
      <div class="pdf-actions">
        <button type="button" class="btn btn--small" data-pdf="dieta"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0-4-4m4 4 4-4M5 17v3h14v-3"/></svg> PDF de mi dieta</button>
        <button type="button" class="btn btn--small btn--ghost" data-pdf="rutina"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0-4-4m4 4 4-4M5 17v3h14v-3"/></svg> PDF de mi rutina</button>
      </div>
    </div>
  </section>

  <section class="section section--tight">
    <div class="container tabs">
      <input type="radio" name="tab" id="tab-dieta" class="tabs__input" checked>
      <input type="radio" name="tab" id="tab-rutina" class="tabs__input">
      <input type="radio" name="tab" id="tab-indicaciones" class="tabs__input">

      <div class="tabs__bar">
        <label for="tab-dieta">Alimentación</label>
        <label for="tab-rutina">Rutina</label>
        <label for="tab-indicaciones">Indicaciones</label>
      </div>

      <div class="panel panel--dieta">
        ${totales.length ? `<ul class="totals">${totales
          .map(([v, k]) => `<li><strong>${esc(v)}</strong><span>${k}</span></li>`)
          .join("")}</ul>` : ""}
        ${renderComidas(p.comidas)}
      </div>

      <div class="panel panel--rutina">
        <div class="routine-head">
          <div>
            <h2 class="title title--sm">Tu rutina${p.rutinaTitulo ? ` · <span>${esc(p.rutinaTitulo)}</span>` : ""}</h2>
            ${p.rutinaNota ? `<p class="muted">${esc(p.rutinaNota)}</p>` : ""}
          </div>
          <ul class="legend">
            <li><strong>RIR</strong> repeticiones en reserva</li>
            <li><strong>Desc.</strong> descanso entre series</li>
          </ul>
        </div>
        ${renderDias(p.dias)}
      </div>

      <div class="panel panel--indicaciones">
        ${indicaciones.length ? `<div class="guide">${indicaciones
          .map(
            (it, i) => `
          <article class="guide__item">
            <span class="guide__num">${String(i + 1).padStart(2, "0")}</span>
            <h3>${esc(it.titulo)}</h3>
            <p>${esc(it.texto)}</p>
          </article>`
          )
          .join("")}</div>` : vacio("Sin indicaciones por ahora.")}

        <h2 class="title title--sm" style="margin-top:50px">Seguimiento</h2>
        ${seguimiento.length ? `<div class="table-wrap">
          <table class="routine routine--seg">
            <thead><tr><th>Fecha</th><th>Peso</th><th>Cintura</th><th>Comentario del coach</th></tr></thead>
            <tbody>${seguimiento
              .map(
                (s) =>
                  `<tr><td>${esc(fmtFecha(s.fecha))}</td><td data-label="Peso">${esc(s.peso)}</td><td data-label="Cintura">${esc(s.cintura)}</td><td data-label="Comentario del coach">${esc(s.comentario)}</td></tr>`
              )
              .join("")}</tbody>
          </table>
        </div>` : vacio("Aún no hay revisiones registradas.")}
      </div>
    </div>
  </section>`;
}

// ---------- Plantilla con la que empieza cada asesorado nuevo ----------
export function planBase() {
  return {
    objetivo: "",
    inicio: new Date().toISOString().slice(0, 10),
    revision: "",
    pesoInicial: "",
    fase: "Semana 1",
    nota: "",
    totales: { kcal: "", prot: "", carb: "", grasa: "" },
    comidas: [
      { etiqueta: "Comida 1", hora: "7:00 am", titulo: "Desayuno", idea: "", destacada: false,
        alimentos: [{ nombre: "Avena en hojuelas", cantidad: "80 g" }, { nombre: "Claras de huevo", cantidad: "250 ml" }] },
      { etiqueta: "Comida 2", hora: "10:30 am", titulo: "Colación", idea: "", destacada: false,
        alimentos: [{ nombre: "Yogur griego natural", cantidad: "200 g" }] },
      { etiqueta: "Comida 3", hora: "2:00 pm", titulo: "Comida", idea: "", destacada: false,
        alimentos: [{ nombre: "Pechuga de pollo (crudo)", cantidad: "200 g" }, { nombre: "Arroz (crudo)", cantidad: "100 g" }] },
      { etiqueta: "Pre-entreno", hora: "5:30 pm", titulo: "Antes de entrenar", idea: "", destacada: true,
        alimentos: [{ nombre: "Pan integral", cantidad: "2 rebanadas" }] },
      { etiqueta: "Comida 5", hora: "9:00 pm", titulo: "Cena", idea: "", destacada: false,
        alimentos: [{ nombre: "Salmón o carne magra", cantidad: "170 g" }] },
    ],
    rutinaTitulo: "Semana 1–4",
    rutinaNota: "Lunes a viernes. Fin de semana: descanso activo.",
    dias: [
      { dia: "Lunes", grupo: "Pecho y tríceps", ejercicios: [{ nombre: "Press inclinado con mancuernas", series: "4 × 8–10", rir: "2", desc: "2 min" }] },
      { dia: "Martes", grupo: "Espalda y bíceps", ejercicios: [{ nombre: "Jalón al pecho", series: "4 × 8–10", rir: "2", desc: "2 min" }] },
      { dia: "Miércoles", grupo: "Pierna completa", ejercicios: [{ nombre: "Sentadilla hack", series: "4 × 8–10", rir: "2", desc: "2–3 min" }] },
      { dia: "Jueves", grupo: "Hombro", ejercicios: [{ nombre: "Press militar con mancuernas", series: "4 × 8–10", rir: "2", desc: "2 min" }] },
      { dia: "Viernes", grupo: "Torso y brazos", ejercicios: [{ nombre: "Press inclinado en máquina", series: "3 × 10", rir: "1", desc: "2 min" }] },
    ],
    indicaciones: [
      { titulo: "Agua", texto: "3 a 4 litros al día, repartidos." },
      { titulo: "Descanso", texto: "Mínimo 7 horas de sueño." },
      { titulo: "Reporte semanal", texto: "Cada lunes: peso en ayunas y fotos de frente, perfil y espalda." },
    ],
    seguimiento: [],
  };
}

// ---------- Tarjeta de receta (recetario público y vista previa del panel) ----------
export function renderReceta(r = {}, categorias = {}) {
  const lista = (arr) => (arr || []).filter(Boolean);
  const macros = [
    [r.kcal, "kcal"],
    [r.prot && r.prot + "g", "prot"],
    [r.carb && r.carb + "g", "carb"],
    [r.grasa && r.grasa + "g", "grasa"],
  ];
  const tieneMacros = macros.some(([x]) => x);
  return `
  <article class="recipe" data-cat="${esc(r.categoria)}">
    <div class="recipe__img foto-ph"${r.imagen ? ` style="--img: url('${esc(String(r.imagen).replace(/'/g, "%27"))}')"` : ""}>
      <span class="recipe__tag">${esc(r.etiqueta || categorias[r.categoria] || "Receta")}</span>
      ${r.tiempo ? `<span class="recipe__time">${esc(r.tiempo)}</span>` : ""}
    </div>
    <div class="recipe__body">
      <h3>${esc(r.nombre || "Receta sin nombre")}</h3>
      ${tieneMacros ? `<ul class="macros">${macros
        .map(([val, k]) => `<li><strong>${esc(val || "–")}</strong> ${k}</li>`)
        .join("")}</ul>` : ""}
      <details>
        <summary>Ver receta</summary>
        ${lista(r.ingredientes).length ? `<h4>Ingredientes</h4><ul>${lista(r.ingredientes).map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
        ${lista(r.pasos).length ? `<h4>Preparación</h4><ol>${lista(r.pasos).map((p) => `<li>${esc(p)}</li>`).join("")}</ol>` : ""}
      </details>
    </div>
  </article>`;
}
