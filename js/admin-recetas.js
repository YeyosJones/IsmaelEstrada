// Sección "Recetario" del panel del coach: agregar, editar y eliminar recetas.
import { api, mensajeError } from "./api.js";
import { renderReceta, esc } from "./plan-render.js";
import { CATEGORIAS, RECETAS_BASE } from "./recetas-base.js";

let recetas = [];
let actual = null; // id de la receta abierta, "__nueva" o null
let dirty = false;
let raiz = null;
let toast = () => {};

export const recetasSinGuardar = () => dirty;

const v = (s) => esc(s ?? "");
const NUEVA = "__nueva";
const orden = Object.keys(CATEGORIAS);


// ---------------------------------------------------------
// HTML
// ---------------------------------------------------------
const fila = (tipo, valor = "", ph = "") => `
  <div class="ed-row" data-fila="${tipo}">
    <input value="${v(valor)}" placeholder="${ph}">
    <button type="button" class="ed-x" data-quitar title="Quitar">×</button>
  </div>`;

function htmlLista() {
  if (!recetas.length) return `<p class="muted ad-empty">El recetario está vacío.</p>`;
  return orden
    .map((cat) => {
      const de = recetas.filter((r) => r.categoria === cat);
      if (!de.length) return "";
      return `<p class="ad-group">${CATEGORIAS[cat]} <span>${de.length}</span></p>` +
        de.map((r) => `
          <button type="button" class="ad-client${r.id === actual ? " is-active" : ""}" data-receta="${v(r.id)}">
            <strong>${v(r.nombre)}</strong>
            <small>${v([r.kcal && r.kcal + " kcal", r.prot && r.prot + "g prot"].filter(Boolean).join(" · "))}</small>
          </button>`).join("");
    })
    .join("");
}

function htmlEditor(r) {
  const esNueva = actual === NUEVA;
  return `
  <div class="ed-toolbar">
    <div>
      <p class="eyebrow">${esNueva ? "Nueva receta" : "Editando receta"}</p>
      <h2 class="ed-name">${v(r.nombre || "Sin nombre")}</h2>
    </div>
    <div class="ed-actions">
      ${esNueva ? "" : `<button type="button" class="btn btn--small btn--danger" data-accion="eliminar">Eliminar</button>`}
      <button type="button" class="btn btn--small" data-accion="guardar">${esNueva ? "Publicar receta" : "Guardar cambios"}</button>
    </div>
  </div>

  <div class="rec-edit">
    <form id="rec-editor" class="form ed" autocomplete="off" onsubmit="return false">
      <section class="ed-section">
        <h3>Datos</h3>
        <label>Nombre de la receta<input id="r-nombre" value="${v(r.nombre)}" placeholder="Tinga de pollo fit"></label>
        <div class="ed-grid">
          <label>Categoría
            <select id="r-categoria">
              ${Object.entries(CATEGORIAS).map(([k, t]) => `<option value="${k}" ${r.categoria === k ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </label>
          <label>Etiqueta (opcional)<input id="r-etiqueta" value="${v(r.etiqueta)}" placeholder="Post-entreno"></label>
          <label>Tiempo<input id="r-tiempo" value="${v(r.tiempo)}" placeholder="15 min"></label>
        </div>
        <div class="foto">
          <span class="foto__label">Foto</span>
          <div class="foto__zona" id="foto-zona">
            <div class="foto__thumb" id="foto-thumb"${r.imagen ? ` style="background-image:url('${v(String(r.imagen).replace(/'/g, "%27"))}')"` : ""}>
              ${r.imagen ? "" : "<span>Sin foto</span>"}
            </div>
            <div class="foto__acciones">
              <label class="btn btn--small foto__btn">
                Subir foto
                <input type="file" id="foto-input" accept="image/jpeg,image/png,image/webp" hidden>
              </label>
              <button type="button" class="btn btn--small btn--ghost" data-accion="quitar-foto"${r.imagen ? "" : " hidden"}>Quitar foto</button>
              <small class="hint" id="foto-estado">JPG, PNG o WEBP, hasta 8 MB. También puedes arrastrarla aquí.</small>
            </div>
          </div>
          <details class="foto__url">
            <summary>O pega el enlace de una imagen</summary>
            <input id="r-imagen" value="${v(r.imagen)}" placeholder="https://…">
          </details>
        </div>
      </section>

      <section class="ed-section">
        <h3>Macros por porción</h3>
        <div class="ed-grid ed-grid--4">
          <label>Calorías<input id="r-kcal" value="${v(r.kcal)}" placeholder="450" inputmode="numeric"></label>
          <label>Proteína (g)<input id="r-prot" value="${v(r.prot)}" placeholder="40" inputmode="numeric"></label>
          <label>Carbos (g)<input id="r-carb" value="${v(r.carb)}" placeholder="45" inputmode="numeric"></label>
          <label>Grasa (g)<input id="r-grasa" value="${v(r.grasa)}" placeholder="12" inputmode="numeric"></label>
        </div>
      </section>

      <section class="ed-section">
        <h3>Ingredientes</h3>
        <div class="ed-list" data-lista="ing">${(r.ingredientes?.length ? r.ingredientes : [""]).map((i) => fila("ing", i, "200 g de pechuga de pollo")).join("")}</div>
        <button type="button" class="ed-add" data-agregar="ing">+ Ingrediente</button>
      </section>

      <section class="ed-section">
        <h3>Preparación</h3>
        <div class="ed-list ed-steps" data-lista="paso">${(r.pasos?.length ? r.pasos : [""]).map((p) => fila("paso", p, "Describe el paso")).join("")}</div>
        <button type="button" class="ed-add" data-agregar="paso">+ Paso</button>
      </section>
    </form>

    <aside class="rec-preview">
      <p class="eyebrow">Así se verá</p>
      <div id="rec-preview">${renderReceta(r, CATEGORIAS)}</div>
    </aside>
  </div>`;
}

function leer() {
  const f = (k) => (document.getElementById("r-" + k)?.value ?? "").trim();
  const filas = (tipo) =>
    [...raiz.querySelectorAll(`[data-fila="${tipo}"] input`)].map((i) => i.value.trim()).filter(Boolean);
  return {
    nombre: f("nombre"),
    categoria: f("categoria"),
    etiqueta: f("etiqueta"),
    tiempo: f("tiempo"),
    imagen: f("imagen"),
    kcal: f("kcal"),
    prot: f("prot"),
    carb: f("carb"),
    grasa: f("grasa"),
    ingredientes: filas("ing"),
    pasos: filas("paso"),
  };
}

function pintar() {
  raiz.innerHTML = `
  <aside class="ad-side">
    <button type="button" class="btn btn--full" data-accion="nueva">+ Nueva receta</button>
    ${recetas.length ? "" : `
      <div class="ad-cred ad-cred--info">
        <strong>¿Empezar con recetas de ejemplo?</strong>
        <p>Carga ${RECETAS_BASE.length} recetas fit ya escritas. Después las puedes editar o borrar.</p>
        <button type="button" class="ed-add" data-accion="ejemplos">Cargar recetas de ejemplo</button>
      </div>`}
    <div class="ad-list-head">
      <h3>Recetas <span>${recetas.length}</span></h3>
      <input id="rec-buscar" placeholder="Buscar…">
    </div>
    <div class="ad-list" id="rec-lista">${htmlLista()}</div>
  </aside>
  <section class="ad-main" id="rec-main">
    <div class="ad-placeholder">
      <p class="eyebrow">Recetario</p>
      <h2 class="title">Elige una <span>receta</span></h2>
      <p class="muted">O crea una nueva. Lo que publiques aquí aparece al instante en la página pública del Recetario.</p>
    </div>
  </section>`;
}

function abrir(id) {
  if (dirty && !confirm("Tienes cambios sin guardar en esta receta. ¿Salir sin guardar?")) return;
  actual = id;
  dirty = false;
  const r = id === NUEVA ? { categoria: "desayuno", ingredientes: [], pasos: [] } : recetas.find((x) => x.id === id);
  raiz.querySelector("#rec-main").innerHTML = htmlEditor(r);
  raiz.querySelector("#rec-lista").innerHTML = htmlLista();
  if (window.innerWidth < 980) raiz.querySelector("#rec-main").scrollIntoView({ behavior: "smooth" });
  if (id === NUEVA) document.getElementById("r-nombre").focus();
}

// ---------------------------------------------------------
// Foto
// ---------------------------------------------------------
function ponerFoto(ruta, actualizarCampo = true) {
  const campo = document.getElementById("r-imagen");
  if (actualizarCampo) campo.value = ruta;
  const thumb = document.getElementById("foto-thumb");
  thumb.style.backgroundImage = ruta ? `url('${ruta.replace(/'/g, "%27")}')` : "";
  thumb.innerHTML = ruta ? "" : "<span>Sin foto</span>";
  raiz.querySelector('[data-accion="quitar-foto"]').hidden = !ruta;
  dirty = true;
  document.getElementById("rec-preview").innerHTML = renderReceta(leer(), CATEGORIAS);
}

async function subirFoto(archivo) {
  const estado = document.getElementById("foto-estado");
  const input = document.getElementById("foto-input");
  if (!/^image\/(jpeg|png|webp)$/.test(archivo.type)) {
    input.value = "";
    return toast("Usa una foto JPG, PNG o WEBP.", "error");
  }
  if (archivo.size > 8 * 1024 * 1024) {
    input.value = "";
    return toast("La foto pesa más de 8 MB.", "error");
  }
  estado.textContent = "Subiendo foto…";
  raiz.querySelector("#foto-zona").classList.add("is-loading");
  try {
    const { ruta } = await api.subirImagen(archivo);
    ponerFoto(ruta);
    estado.textContent = "Foto lista. Da clic en Guardar para publicarla.";
  } catch (err) {
    estado.textContent = "JPG, PNG o WEBP, hasta 8 MB. También puedes arrastrarla aquí.";
    toast(mensajeError(err), "error");
  } finally {
    input.value = "";
    raiz.querySelector("#foto-zona")?.classList.remove("is-loading");
  }
}

// ---------------------------------------------------------
// Acciones
// ---------------------------------------------------------
async function guardar() {
  const datos = leer();
  if (!datos.nombre) return toast("Ponle nombre a la receta", "error");
  try {
    const { id } = await api.guardarReceta({ ...datos, id: actual === NUEVA ? null : actual });
    const i = recetas.findIndex((x) => x.id === id);
    if (i >= 0) recetas[i] = { id, ...datos };
    else recetas.push({ id, ...datos });
    ordenar();
    const eraNueva = actual === NUEVA;
    dirty = false;
    actual = id;
    if (eraNueva) {
      pintar();
      abrir(id);
    } else {
      raiz.querySelector(".ed-name").textContent = datos.nombre;
      raiz.querySelector("#rec-lista").innerHTML = htmlLista();
    }
    toast(eraNueva ? "Receta publicada ✔" : "Cambios guardados ✔");
  } catch (err) {
    toast(mensajeError(err), "error");
  }
}

async function eliminar() {
  const r = recetas.find((x) => x.id === actual);
  if (!confirm(`¿Eliminar "${r.nombre}" del recetario?`)) return;
  try {
    await api.eliminarReceta(actual);
    recetas = recetas.filter((x) => x.id !== actual);
    actual = null;
    dirty = false;
    pintar();
    toast("Receta eliminada");
  } catch (err) {
    toast(mensajeError(err), "error");
  }
}

async function cargarEjemplos(btn) {
  if (!confirm(`¿Cargar ${RECETAS_BASE.length} recetas de ejemplo al recetario?`)) return;
  btn.disabled = true;
  btn.textContent = "Cargando…";
  try {
    for (const r of RECETAS_BASE) {
      const { id } = await api.guardarReceta(r);
      recetas.push({ id, ...r });
    }
    ordenar();
    pintar();
    toast("Recetas cargadas ✔");
  } catch (err) {
    toast(mensajeError(err), "error");
    btn.disabled = false;
  }
}

function ordenar() {
  recetas.sort((a, b) =>
    orden.indexOf(a.categoria) - orden.indexOf(b.categoria) || (a.nombre || "").localeCompare(b.nombre || "", "es"));
}

// ---------------------------------------------------------
// Arranque
// ---------------------------------------------------------
export async function initRecetas(contenedor, toastFn) {
  toast = toastFn;
  actual = null;
  dirty = false;
  contenedor.innerHTML = `<div class="ad-layout" id="rec-root"><div class="loading"><span></span>Cargando recetas…</div></div>`;
  raiz = contenedor.querySelector("#rec-root");

  raiz.addEventListener("click", (e) => {
    const t = e.target;
    const rb = t.closest("[data-receta]");
    if (rb) return abrir(rb.dataset.receta);

    const add = t.closest("[data-agregar]");
    if (add) {
      const tipo = add.dataset.agregar;
      const lista = raiz.querySelector(`[data-lista="${tipo}"]`);
      lista.insertAdjacentHTML("beforeend", fila(tipo, "", tipo === "ing" ? "Ingrediente" : "Describe el paso"));
      lista.lastElementChild.querySelector("input").focus();
      dirty = true;
      return;
    }
    const q = t.closest("[data-quitar]");
    if (q) {
      q.closest("[data-fila]").remove();
      dirty = true;
      document.getElementById("rec-preview").innerHTML = renderReceta(leer(), CATEGORIAS);
      return;
    }
    const a = t.closest("[data-accion]");
    if (a) {
      const acc = a.dataset.accion;
      if (acc === "nueva") abrir(NUEVA);
      if (acc === "guardar") guardar();
      if (acc === "eliminar") eliminar();
      if (acc === "ejemplos") cargarEjemplos(a);
      if (acc === "quitar-foto") ponerFoto("");
    }
  });

  raiz.addEventListener("change", (e) => {
    if (e.target.id === "foto-input" && e.target.files[0]) subirFoto(e.target.files[0]);
  });
  raiz.addEventListener("dragover", (e) => {
    const z = e.target.closest("#foto-zona");
    if (!z) return;
    e.preventDefault();
    z.classList.add("is-drag");
  });
  raiz.addEventListener("dragleave", (e) => e.target.closest("#foto-zona")?.classList.remove("is-drag"));
  raiz.addEventListener("drop", (e) => {
    const z = e.target.closest("#foto-zona");
    if (!z) return;
    e.preventDefault();
    z.classList.remove("is-drag");
    const archivo = e.dataTransfer.files[0];
    if (archivo) subirFoto(archivo);
  });

  raiz.addEventListener("input", (e) => {
    if (e.target.id === "r-imagen") ponerFoto(e.target.value.trim(), false);
    if (e.target.id === "rec-buscar") {
      const q = e.target.value.toLowerCase();
      raiz.querySelectorAll("[data-receta]").forEach((b) => (b.hidden = !b.textContent.toLowerCase().includes(q)));
      return;
    }
    if (e.target.closest("#rec-editor")) {
      dirty = true;
      document.getElementById("rec-preview").innerHTML = renderReceta(leer(), CATEGORIAS);
    }
  });

  try {
    ({ recetas } = await api.recetas());
    ordenar();
    pintar();
  } catch (err) {
    raiz.innerHTML = `<div class="ad-placeholder"><div class="empty-box">${mensajeError(err)}<br><small>Revisa que Apache y MySQL estén encendidos en XAMPP.</small></div></div>`;
  }
}

export function guardarAtajo() {
  if (actual && raiz?.isConnected) guardar();
}
