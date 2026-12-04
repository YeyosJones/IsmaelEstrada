import { api, mensajeError } from "./api.js";
import { renderPlan, planBase, esc } from "./plan-render.js";
import { initRecetas, recetasSinGuardar, guardarAtajo } from "./admin-recetas.js";
import { initVideos, videosSinGuardar, guardarAtajoVideos } from "./admin-videos.js";
import { generarPdf } from "./pdf.js";

const root = document.getElementById("admin");
const toastEl = document.getElementById("toast");

let planes = []; // [{ id, ...datos }]
let actual = null; // id del asesorado abierto
let sinGuardar = false;
let vista = "asesorados";

// ---------------------------------------------------------
// Utilidades
// ---------------------------------------------------------
function toast(texto, tipo = "ok") {
  toastEl.textContent = texto;
  toastEl.className = `toast toast--${tipo} is-visible`;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => toastEl.classList.remove("is-visible"), 3200);
}

function generarPassword() {
  const c = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const r = crypto.getRandomValues(new Uint32Array(10));
  return Array.from(r, (n) => c[n % c.length]).join("");
}

const v = (s) => esc(s ?? "");


// ---------------------------------------------------------
// Piezas del editor
// ---------------------------------------------------------
const fabricas = {
  food: (a = {}) => `
    <div class="ed-row ed-food">
      <input data-k="nombre" placeholder="Alimento" value="${v(a.nombre)}">
      <input data-k="cantidad" placeholder="Cantidad" value="${v(a.cantidad)}" class="ed-sm">
      <button type="button" class="ed-x" data-remove title="Quitar">×</button>
    </div>`,

  meal: (m = { alimentos: [{}] }) => `
    <div class="ed-block ed-meal">
      <div class="ed-row ed-row--head">
        <input data-k="etiqueta" placeholder="Comida 1" value="${v(m.etiqueta)}" class="ed-sm">
        <input data-k="hora" placeholder="7:00 am" value="${v(m.hora)}" class="ed-sm">
        <input data-k="titulo" placeholder="Desayuno" value="${v(m.titulo)}">
        <label class="ed-check"><input type="checkbox" data-k="destacada" ${m.destacada ? "checked" : ""}> Destacar</label>
        <button type="button" class="ed-x" data-remove title="Quitar comida">×</button>
      </div>
      <div class="ed-list" data-list="food">${(m.alimentos || []).map((a) => fabricas.food(a)).join("")}</div>
      <div class="ed-row">
        <button type="button" class="ed-add" data-add="food">+ Alimento</button>
        <input data-k="idea" placeholder="Idea de receta (opcional), ej. hot cakes de avena" value="${v(m.idea)}">
      </div>
    </div>`,

  ex: (e = {}) => `
    <div class="ed-row ed-ex">
      <input data-k="nombre" placeholder="Ejercicio" value="${v(e.nombre)}">
      <input data-k="series" placeholder="4 × 8–10" value="${v(e.series)}" class="ed-sm">
      <input data-k="rir" placeholder="RIR" value="${v(e.rir)}" class="ed-xs">
      <input data-k="desc" placeholder="2 min" value="${v(e.desc)}" class="ed-xs">
      <button type="button" class="ed-x" data-remove title="Quitar">×</button>
    </div>`,

  day: (d = { ejercicios: [{}] }) => `
    <div class="ed-block ed-day">
      <div class="ed-row ed-row--head">
        <input data-k="dia" placeholder="Lunes" value="${v(d.dia)}" class="ed-sm">
        <input data-k="grupo" placeholder="Pecho y tríceps" value="${v(d.grupo)}">
        <button type="button" class="ed-x" data-remove title="Quitar día">×</button>
      </div>
      <div class="ed-cols"><span>Ejercicio</span><span>Series × reps</span><span>RIR</span><span>Desc.</span></div>
      <div class="ed-list" data-list="ex">${(d.ejercicios || []).map((e) => fabricas.ex(e)).join("")}</div>
      <button type="button" class="ed-add" data-add="ex">+ Ejercicio</button>
    </div>`,

  ind: (i = {}) => `
    <div class="ed-row ed-ind">
      <input data-k="titulo" placeholder="Título" value="${v(i.titulo)}" class="ed-sm">
      <input data-k="texto" placeholder="Indicación" value="${v(i.texto)}">
      <button type="button" class="ed-x" data-remove title="Quitar">×</button>
    </div>`,

  seg: (s = {}) => `
    <div class="ed-row ed-seg">
      <input type="date" data-k="fecha" value="${v(s.fecha)}" class="ed-sm">
      <input data-k="peso" placeholder="Peso" value="${v(s.peso)}" class="ed-xs">
      <input data-k="cintura" placeholder="Cintura" value="${v(s.cintura)}" class="ed-xs">
      <input data-k="comentario" placeholder="Comentario" value="${v(s.comentario)}">
      <button type="button" class="ed-x" data-remove title="Quitar">×</button>
    </div>`,
};

const campo = (id, label, valor, tipo = "text", extra = "") => `
  <label>${label}<input type="${tipo}" id="f-${id}" value="${v(valor)}" ${extra}></label>`;

function htmlEditor(p) {
  const t = p.totales || {};
  const otros = planes.filter((x) => x.id !== actual);
  return `
  <div class="ed-toolbar">
    <div>
      <p class="eyebrow">Editando</p>
      <h2 class="ed-name">${v(p.nombre || "Sin nombre")}</h2>
      <small class="muted">${v(p.email)}</small>
    </div>
    <div class="ed-actions">
      <button type="button" class="btn btn--small btn--ghost" data-action="pdf-dieta">PDF dieta</button>
      <button type="button" class="btn btn--small btn--ghost" data-action="pdf-rutina">PDF rutina</button>
      <button type="button" class="btn btn--small btn--ghost" data-action="preview">Vista previa</button>
      <button type="button" class="btn btn--small" data-action="guardar">Guardar cambios</button>
    </div>
  </div>

  <form id="editor" class="form ed" autocomplete="off" onsubmit="return false">

    <section class="ed-section">
      <h3>Datos del asesorado</h3>
      <div class="ed-grid">
        ${campo("nombre", "Nombre completo", p.nombre)}
        ${campo("objetivo", "Objetivo", p.objetivo, "text", 'placeholder="Volumen limpio"')}
        ${campo("fase", "Fase", p.fase, "text", 'placeholder="Semana 1 de 12"')}
        ${campo("pesoInicial", "Peso inicial", p.pesoInicial, "text", 'placeholder="78 kg"')}
        ${campo("inicio", "Inicio", p.inicio, "date")}
        ${campo("revision", "Próxima revisión", p.revision, "date")}
      </div>
      <label>Nota para el asesorado
        <textarea id="f-nota" rows="3" placeholder="Mensaje que verá arriba de su plan">${v(p.nota)}</textarea>
      </label>
    </section>

    <section class="ed-section">
      <h3>Alimentación</h3>
      <div class="ed-grid ed-grid--4">
        ${campo("kcal", "Calorías / día", t.kcal, "text", 'placeholder="2,850"')}
        ${campo("prot", "Proteína", t.prot, "text", 'placeholder="190 g"')}
        ${campo("carb", "Carbohidratos", t.carb, "text", 'placeholder="360 g"')}
        ${campo("grasa", "Grasa", t.grasa, "text", 'placeholder="70 g"')}
      </div>
      <div class="ed-list" data-list="meal">${(p.comidas || []).map((m) => fabricas.meal(m)).join("")}</div>
      <button type="button" class="ed-add ed-add--big" data-add="meal">+ Agregar comida</button>
    </section>

    <section class="ed-section">
      <h3>Rutina</h3>
      <div class="ed-grid">
        ${campo("rutinaTitulo", "Título de la rutina", p.rutinaTitulo, "text", 'placeholder="Semana 1–4"')}
        ${campo("rutinaNota", "Nota de la rutina", p.rutinaNota, "text", 'placeholder="Lunes a viernes…"')}
      </div>
      <div class="ed-list" data-list="day">${(p.dias || []).map((d) => fabricas.day(d)).join("")}</div>
      <button type="button" class="ed-add ed-add--big" data-add="day">+ Agregar día</button>
    </section>

    <section class="ed-section">
      <h3>Indicaciones</h3>
      <div class="ed-list" data-list="ind">${(p.indicaciones || []).map((i) => fabricas.ind(i)).join("")}</div>
      <button type="button" class="ed-add" data-add="ind">+ Indicación</button>
    </section>

    <section class="ed-section">
      <h3>Seguimiento</h3>
      <div class="ed-list" data-list="seg">${(p.seguimiento || []).map((s) => fabricas.seg(s)).join("")}</div>
      <button type="button" class="ed-add" data-add="seg">+ Revisión</button>
    </section>

    <section class="ed-section ed-section--tools">
      <h3>Herramientas</h3>
      <div class="ed-tools">
        <div class="ed-tool">
          <p><strong>Copiar plan de otro asesorado</strong><br><small class="muted">Reemplaza alimentación, rutina e indicaciones. No toca datos ni seguimiento.</small></p>
          <div class="ed-row">
            <select id="copiar-de">
              <option value="">Elige un asesorado…</option>
              ${otros.map((o) => `<option value="${v(o.id)}">${v(o.nombre || o.email)}</option>`).join("")}
            </select>
            <button type="button" class="btn btn--small btn--ghost" data-action="copiar">Copiar</button>
          </div>
        </div>
        <div class="ed-tool">
          <p><strong>Contraseña</strong><br><small class="muted">Genera una contraseña nueva para mandársela por WhatsApp.</small></p>
          <button type="button" class="btn btn--small btn--ghost" data-action="reset">Nueva contraseña</button>
        </div>
        <div class="ed-tool">
          <p><strong>Eliminar asesorado</strong><br><small class="muted">Borra su cuenta y su plan. Ya no podrá iniciar sesión.</small></p>
          <button type="button" class="btn btn--small btn--danger" data-action="eliminar">Eliminar asesorado</button>
        </div>
      </div>
    </section>
  </form>`;
}

// ---------------------------------------------------------
// Leer el editor → objeto plan
// ---------------------------------------------------------
function leerEditor() {
  const ed = document.getElementById("editor");
  const f = (k) => (document.getElementById("f-" + k)?.value ?? "").trim();
  const g = (el, k) => {
    const i = el.querySelector(`[data-k="${k}"]`);
    if (!i) return "";
    return i.type === "checkbox" ? i.checked : i.value.trim();
  };
  const todos = (sel, el = ed) => [...el.querySelectorAll(sel)];

  return {
    nombre: f("nombre"),
    objetivo: f("objetivo"),
    fase: f("fase"),
    pesoInicial: f("pesoInicial"),
    inicio: f("inicio"),
    revision: f("revision"),
    nota: f("nota"),
    totales: { kcal: f("kcal"), prot: f("prot"), carb: f("carb"), grasa: f("grasa") },
    comidas: todos(".ed-meal").map((m) => ({
      etiqueta: g(m, "etiqueta"),
      hora: g(m, "hora"),
      titulo: g(m, "titulo"),
      idea: g(m, "idea"),
      destacada: g(m, "destacada"),
      alimentos: todos(".ed-food", m)
        .map((r) => ({ nombre: g(r, "nombre"), cantidad: g(r, "cantidad") }))
        .filter((a) => a.nombre),
    })),
    rutinaTitulo: f("rutinaTitulo"),
    rutinaNota: f("rutinaNota"),
    dias: todos(".ed-day").map((d) => ({
      dia: g(d, "dia"),
      grupo: g(d, "grupo"),
      ejercicios: todos(".ed-ex", d)
        .map((r) => ({ nombre: g(r, "nombre"), series: g(r, "series"), rir: g(r, "rir"), desc: g(r, "desc") }))
        .filter((e) => e.nombre),
    })),
    indicaciones: todos(".ed-ind")
      .map((r) => ({ titulo: g(r, "titulo"), texto: g(r, "texto") }))
      .filter((i) => i.titulo || i.texto),
    seguimiento: todos(".ed-seg")
      .map((r) => ({ fecha: g(r, "fecha"), peso: g(r, "peso"), cintura: g(r, "cintura"), comentario: g(r, "comentario") }))
      .filter((s) => s.fecha || s.peso || s.comentario),
  };
}

// ---------------------------------------------------------
// Pantalla principal
// ---------------------------------------------------------
function htmlLista() {
  if (!planes.length) return `<p class="muted ad-empty">Aún no tienes asesorados.</p>`;
  return planes
    .slice()
    .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es"))
    .map(
      (p) => `
      <button type="button" class="ad-client${p.id === actual ? " is-active" : ""}" data-open="${v(p.id)}">
        <strong>${v(p.nombre || "Sin nombre")}</strong>
        <small>${v(p.email)}</small>
      </button>`
    )
    .join("");
}

function pintarShell() {
  root.innerHTML = `
  <div class="ad-tabs" role="tablist">
    <button type="button" data-view="asesorados" class="is-active">Asesorados</button>
    <button type="button" data-view="recetas">Recetario</button>
    <button type="button" data-view="videos">Rutinas</button>
    <a href="recetario.html" target="_blank" rel="noopener" class="ad-tabs__link" id="ver-publico" hidden>Ver página pública ↗</a>
  </div>
  <div id="view"></div>`;
}

// ¿Hay cambios sin guardar en la sección abierta?
function algoSinGuardar() {
  if (vista === "recetas") return recetasSinGuardar();
  if (vista === "videos") return videosSinGuardar();
  return sinGuardar;
}

async function cambiarVista(nueva) {
  if (nueva === vista) return;
  if (algoSinGuardar() && !confirm("Tienes cambios sin guardar. ¿Cambiar de sección sin guardar?")) return;
  sinGuardar = false;
  vista = nueva;
  actual = null;
  root.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("is-active", b.dataset.view === nueva));
  const ver = document.getElementById("ver-publico");
  ver.hidden = nueva === "asesorados";
  ver.href = nueva === "videos" ? "rutinas.html" : "recetario.html";
  if (nueva === "recetas") {
    await initRecetas(document.getElementById("view"), toast);
  } else if (nueva === "videos") {
    await initVideos(document.getElementById("view"), toast);
  } else {
    await cargarPlanes();
    pintar();
  }
}

function pintar() {
  document.getElementById("view").innerHTML = `
  <div class="ad-layout">
  <aside class="ad-side">
    <form class="form ad-new" id="form-nuevo" autocomplete="off">
      <h3>Nuevo asesorado</h3>
      <label>Nombre<input id="n-nombre" placeholder="Juan Pérez" required></label>
      <label>Correo<input id="n-email" type="email" placeholder="correo@ejemplo.com" required></label>
      <label>Contraseña temporal
        <div class="ed-row">
          <input id="n-pass" value="${generarPassword()}" required minlength="6">
          <button type="button" class="ed-add" id="btn-gen" title="Generar otra">↻</button>
        </div>
      </label>
      <button class="btn btn--full btn--small" id="btn-crear">Crear cuenta</button>
      <div id="credenciales"></div>
    </form>

    <div class="ad-list-head">
      <h3>Asesorados <span>${planes.length}</span></h3>
      <input id="buscar" placeholder="Buscar…">
    </div>
    <div class="ad-list" id="lista">${htmlLista()}</div>
  </aside>

  <section class="ad-main" id="main">
    <div class="ad-placeholder">
      <p class="eyebrow">Panel del coach</p>
      <h2 class="title">Selecciona un <span>asesorado</span></h2>
      <p class="muted">O crea uno nuevo a la izquierda. Cada asesorado nuevo empieza con un plan de ejemplo que puedes editar.</p>
    </div>
  </section>
  </div>`;
}

function abrir(id) {
  if (sinGuardar && !confirm("Tienes cambios sin guardar. ¿Salir sin guardar?")) return;
  actual = id;
  sinGuardar = false;
  const p = planes.find((x) => x.id === id);
  document.getElementById("main").innerHTML = htmlEditor(p);
  document.getElementById("lista").innerHTML = htmlLista();
  if (window.innerWidth < 980) document.getElementById("main").scrollIntoView({ behavior: "smooth" });
}

async function cargarPlanes() {
  ({ asesorados: planes } = await api.asesorados());
}

// ---------------------------------------------------------
// Acciones
// ---------------------------------------------------------
async function crearAsesorado(e) {
  e.preventDefault();
  const nombre = document.getElementById("n-nombre").value.trim();
  const email = document.getElementById("n-email").value.trim().toLowerCase();
  const pass = document.getElementById("n-pass").value;
  const btn = document.getElementById("btn-crear");
  if (!nombre || !email || pass.length < 6) return toast("Completa nombre, correo y una contraseña de 6+ caracteres.", "error");

  btn.disabled = true;
  btn.textContent = "Creando…";
  try {
    const plan = planBase();
    const { id } = await api.crearAsesorado(nombre, email, pass, plan);
    planes.push({ ...plan, id, nombre, email });

    const sitio = location.href.replace(/admin\.html.*$/, "login.html");
    const texto = `Hola ${nombre.split(" ")[0]}, ya está listo tu plan 💪\n\nEntra aquí: ${sitio}\nCorreo: ${email}\nContraseña: ${pass}`;

    actual = null;
    sinGuardar = false;
    pintar();
    document.getElementById("credenciales").innerHTML = `
      <div class="ad-cred">
        <strong>✔ Cuenta creada</strong>
        <p>Envíale estos datos por WhatsApp:</p>
        <textarea readonly rows="7">${esc(texto)}</textarea>
        <button type="button" class="ed-add" id="btn-copiar-cred">Copiar mensaje</button>
      </div>`;
    document.getElementById("btn-copiar-cred").onclick = async () => {
      try { await navigator.clipboard.writeText(texto); toast("Mensaje copiado"); }
      catch { toast("Selecciona el texto y cópialo manualmente", "error"); }
    };
    abrir(id);
    toast("Asesorado creado");
  } catch (err) {
    toast(mensajeError(err), "error");
    btn.disabled = false;
    btn.textContent = "Crear cuenta";
  }
}

async function guardar() {
  const datos = leerEditor();
  const p = planes.find((x) => x.id === actual);
  const final = { ...datos, email: p.email };
  try {
    await api.guardarPlan(actual, final);
    Object.assign(p, final);
    sinGuardar = false;
    document.querySelector(".ed-name").textContent = final.nombre || "Sin nombre";
    document.getElementById("lista").innerHTML = htmlLista();
    toast("Cambios guardados ✔");
  } catch (err) {
    toast(mensajeError(err), "error");
  }
}

function copiarDe() {
  const origenId = document.getElementById("copiar-de").value;
  if (!origenId) return toast("Elige de quién copiar", "error");
  const o = planes.find((x) => x.id === origenId);
  if (!confirm(`¿Reemplazar alimentación, rutina e indicaciones con las de ${o.nombre}?`)) return;
  const actualDatos = leerEditor();
  const mezcla = {
    ...actualDatos,
    email: planes.find((x) => x.id === actual).email,
    totales: structuredClone(o.totales || {}),
    comidas: structuredClone(o.comidas || []),
    rutinaTitulo: o.rutinaTitulo || "",
    rutinaNota: o.rutinaNota || "",
    dias: structuredClone(o.dias || []),
    indicaciones: structuredClone(o.indicaciones || []),
  };
  document.getElementById("main").innerHTML = htmlEditor(mezcla);
  sinGuardar = true;
  toast("Plan copiado. Revisa y guarda los cambios.");
}

async function enviarReset() {
  const p = planes.find((x) => x.id === actual);
  const nueva = prompt(`Nueva contraseña para ${p.nombre}.\nCópiala para mandársela por WhatsApp:`, generarPassword());
  if (nueva === null) return;
  if (nueva.trim().length < 6) return toast("La contraseña debe tener al menos 6 caracteres.", "error");
  try {
    await api.cambiarPassword(actual, nueva.trim());
    toast(`Contraseña de ${p.nombre} actualizada`);
  } catch (err) {
    toast(mensajeError(err), "error");
  }
}

async function eliminar() {
  const p = planes.find((x) => x.id === actual);
  if (!confirm(`¿Eliminar a ${p.nombre}? Se borran su cuenta y su plan. Esta acción no se puede deshacer.`)) return;
  try {
    await api.eliminarAsesorado(actual);
    planes = planes.filter((x) => x.id !== actual);
    actual = null;
    sinGuardar = false;
    pintar();
    toast("Asesorado eliminado");
  } catch (err) {
    toast(mensajeError(err), "error");
  }
}

// PDF con lo que está en el editor (incluye cambios aún sin guardar)
async function pdfDesdeEditor(tipo, boton) {
  const p = planes.find((x) => x.id === actual);
  const datos = leerEditor();
  if (!datos.nombre) datos.nombre = p.nombre;
  try {
    await generarPdf(tipo, datos, boton);
  } catch (err) {
    toast(mensajeError(err), "error");
  }
}

function abrirPreview() {
  const p = planes.find((x) => x.id === actual);
  document.getElementById("preview-body").innerHTML = renderPlan({ ...leerEditor(), email: p.email });
  document.getElementById("preview").hidden = false;
  document.body.style.overflow = "hidden";
}
function cerrarPreview() {
  document.getElementById("preview").hidden = true;
  document.body.style.overflow = "";
}

// ---------------------------------------------------------
// Eventos (delegados)
// ---------------------------------------------------------
root.addEventListener("click", (e) => {
  const t = e.target;
  const vb = t.closest("[data-view]");
  if (vb) return cambiarVista(vb.dataset.view);
  if (vista !== "asesorados") return;
  const abrirBtn = t.closest("[data-open]");
  if (abrirBtn) return abrir(abrirBtn.dataset.open);

  const add = t.closest("[data-add]");
  if (add) {
    const tipo = add.dataset.add;
    const anidado = tipo === "food" || tipo === "ex";
    const scope = anidado ? add.closest(".ed-block") : document.getElementById("editor");
    const lista = scope.querySelector(`[data-list="${tipo}"]`);
    lista.insertAdjacentHTML("beforeend", fabricas[tipo]());
    lista.lastElementChild.querySelector("input")?.focus();
    sinGuardar = true;
    return;
  }

  const rem = t.closest("[data-remove]");
  if (rem) {
    rem.closest(".ed-row:not(.ed-row--head), .ed-block").remove();
    sinGuardar = true;
    return;
  }

  const acc = t.closest("[data-action]");
  if (acc) {
    const a = acc.dataset.action;
    if (a === "guardar") guardar();
    if (a === "preview") abrirPreview();
    if (a === "copiar") copiarDe();
    if (a === "reset") enviarReset();
    if (a === "eliminar") eliminar();
    if (a === "pdf-dieta") pdfDesdeEditor("dieta", acc);
    if (a === "pdf-rutina") pdfDesdeEditor("rutina", acc);
    return;
  }

  if (t.id === "btn-gen") document.getElementById("n-pass").value = generarPassword();
});

root.addEventListener("input", (e) => {
  if (vista !== "asesorados") return;
  if (e.target.closest("#editor")) sinGuardar = true;
  if (e.target.id === "buscar") {
    const q = e.target.value.toLowerCase();
    document.querySelectorAll(".ad-client").forEach((b) => {
      b.hidden = !b.textContent.toLowerCase().includes(q);
    });
  }
});

root.addEventListener("submit", (e) => {
  if (e.target.id === "form-nuevo") crearAsesorado(e);
});

// Ctrl/Cmd + S para guardar
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
    e.preventDefault();
    if (vista === "recetas") guardarAtajo();
    else if (vista === "videos") guardarAtajoVideos();
    else if (actual) guardar();
  }
  if (e.key === "Escape") cerrarPreview();
});

window.addEventListener("beforeunload", (e) => {
  if (algoSinGuardar()) { e.preventDefault(); e.returnValue = ""; }
});

document.getElementById("btn-cerrar-preview").addEventListener("click", cerrarPreview);
document.getElementById("preview-body").addEventListener("click", (e) => {
  const b = e.target.closest("[data-pdf]");
  if (b) pdfDesdeEditor(b.dataset.pdf, b);
});

// ---------------------------------------------------------
// Arranque
// ---------------------------------------------------------
async function iniciar() {
  try {
    const { usuario } = await api.sesion();
    if (!usuario) return location.replace("login.html");
    if (usuario.rol !== "coach") return location.replace("mi-plan.html");
    await cargarPlanes();
    pintarShell();
    pintar();
  } catch (err) {
    if (err.status === 401) return location.replace("login.html");
    root.innerHTML = `<div class="ad-placeholder"><div class="empty-box diag">${esc(mensajeError(err))}</div></div>`;
  }
}

document.getElementById("btn-salir").addEventListener("click", async () => {
  if (algoSinGuardar() && !confirm("Tienes cambios sin guardar. ¿Salir de todos modos?")) return;
  sinGuardar = false;
  try { await api.logout(); } catch {}
  location.replace("login.html");
});

iniciar();
