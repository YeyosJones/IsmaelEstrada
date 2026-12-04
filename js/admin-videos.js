// Sección "Rutinas" del panel del coach: agregar, editar y quitar videos de ejercicios.
import { api, mensajeError } from "./api.js";
import { esc } from "./plan-render.js";
import { NIVELES, GRUPOS, leerVideo, renderVideoCard, abrirReproductor, AYUDA_ENLACE } from "./video.js";
import { EJERCICIOS_BASE } from "./videos-base.js";

let videos = [];
let actual = null; // id abierto, "__nuevo" o null
let dirty = false;
let raiz = null;
let toast = () => {};

export const videosSinGuardar = () => dirty;

const v = (s) => esc(s ?? "");
const NUEVO = "__nuevo";
const orden = Object.keys(NIVELES);

const fila = (valor = "") => `
  <div class="ed-row" data-fila="punto">
    <input value="${v(valor)}" placeholder="Ej. Espalda recta durante todo el movimiento">
    <button type="button" class="ed-x" data-quitar title="Quitar">×</button>
  </div>`;

function htmlLista() {
  if (!videos.length) return `<p class="muted ad-empty">Todavía no hay ejercicios.</p>`;
  return orden
    .map((n) => {
      const de = videos.filter((x) => x.nivel === n);
      if (!de.length) return "";
      return `<p class="ad-group">${NIVELES[n]} <span>${de.length}</span></p>` +
        de.map((x) => `
          <button type="button" class="ad-client${x.id === actual ? " is-active" : ""}" data-video="${v(x.id)}">
            <strong>${v(x.nombre)}</strong>
            <small>${v([GRUPOS[x.grupo], leerVideo(x.video) ? "con video" : "sin video"].filter(Boolean).join(" · "))}</small>
          </button>`).join("");
    })
    .join("");
}

function estadoEnlace(url) {
  if (!url) return { clase: "", texto: "Sin video: la tarjeta mostrará \"Video próximamente\"." };
  const vid = leerVideo(url);
  if (vid?.tipo === "demo") return { clase: "ok", texto: "Video de ejemplo de la demo. Para poner uno real, borra esto y pega el enlace del video." };
  return vid
    ? { clase: "ok", texto: `✔ Enlace reconocido: ${vid.nombre}.` }
    : { clase: "error", texto: "No reconozco este enlace. " + AYUDA_ENLACE };
}

function htmlEditor(x) {
  const nuevo = actual === NUEVO;
  const est = estadoEnlace(x.video);
  return `
  <div class="ed-toolbar">
    <div>
      <p class="eyebrow">${nuevo ? "Nuevo ejercicio" : "Editando ejercicio"}</p>
      <h2 class="ed-name">${v(x.nombre || "Sin nombre")}</h2>
    </div>
    <div class="ed-actions">
      ${nuevo ? "" : `<button type="button" class="btn btn--small btn--danger" data-accion="eliminar">Eliminar</button>`}
      <button type="button" class="btn btn--small" data-accion="guardar">${nuevo ? "Publicar ejercicio" : "Guardar cambios"}</button>
    </div>
  </div>

  <div class="rec-edit">
    <form id="vid-editor" class="form ed" autocomplete="off" onsubmit="return false">
      <section class="ed-section">
        <h3>Video</h3>
        <label>Enlace del video
          <input id="x-video" value="${v(x.video)}" placeholder="https://youtube.com/shorts/…  o  https://www.tiktok.com/@…/video/…" inputmode="url">
          <small class="hint enlace-estado ${est.clase}" id="x-estado">${v(est.texto)}</small>
        </label>
        <p class="hint">Sube el video a tu YouTube, TikTok o Instagram y pega aquí su enlace. Así no ocupa espacio en tu servidor y se ve rápido en cualquier celular.</p>
      </section>

      <section class="ed-section">
        <h3>Datos</h3>
        <label>Nombre del ejercicio<input id="x-nombre" value="${v(x.nombre)}" placeholder="Sentadilla con peso corporal"></label>
        <div class="ed-grid">
          <label>Nivel
            <select id="x-nivel">
              ${Object.entries(NIVELES).map(([k, t]) => `<option value="${k}" ${x.nivel === k ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </label>
          <label>Grupo muscular
            <select id="x-grupo">
              ${Object.entries(GRUPOS).map(([k, t]) => `<option value="${k}" ${x.grupo === k ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </label>
          <label>Series sugeridas<input id="x-series" value="${v(x.series)}" placeholder="3 × 12"></label>
        </div>
        <label>Descripción
          <textarea id="x-descripcion" rows="3" placeholder="Para qué sirve y a quién le conviene">${v(x.descripcion)}</textarea>
        </label>
      </section>

      <section class="ed-section">
        <h3>Puntos clave de técnica</h3>
        <div class="ed-list" data-lista="punto">${(x.puntos?.length ? x.puntos : [""]).map(fila).join("")}</div>
        <button type="button" class="ed-add" data-agregar="punto">+ Punto clave</button>
      </section>
    </form>

    <aside class="rec-preview">
      <p class="eyebrow">Así se verá</p>
      <div id="vid-preview">${renderVideoCard({ ...x, id: "__preview" })}</div>
    </aside>
  </div>`;
}

function leer() {
  const f = (k) => (document.getElementById("x-" + k)?.value ?? "").trim();
  return {
    nombre: f("nombre"),
    nivel: f("nivel"),
    grupo: f("grupo"),
    series: f("series"),
    video: f("video"),
    descripcion: f("descripcion"),
    puntos: [...raiz.querySelectorAll('[data-fila="punto"] input')].map((i) => i.value.trim()).filter(Boolean),
  };
}

function refrescarVista() {
  const datos = leer();
  document.getElementById("vid-preview").innerHTML = renderVideoCard({ ...datos, id: "__preview" });
  const est = estadoEnlace(datos.video);
  const el = document.getElementById("x-estado");
  el.textContent = est.texto;
  el.className = `hint enlace-estado ${est.clase}`;
}

function pintar() {
  raiz.innerHTML = `
  <aside class="ad-side">
    <button type="button" class="btn btn--full" data-accion="nuevo">+ Nuevo ejercicio</button>
    ${videos.length ? "" : `
      <div class="ad-cred ad-cred--info">
        <strong>¿Empezar con ejercicios de ejemplo?</strong>
        <p>Carga ${EJERCICIOS_BASE.length} ejercicios (5 por nivel) con sus puntos clave. Solo les falta que pegues tus videos.</p>
        <button type="button" class="ed-add" data-accion="ejemplos">Cargar ejercicios de ejemplo</button>
      </div>`}
    <div class="ad-list-head">
      <h3>Ejercicios <span>${videos.length}</span></h3>
      <input id="vid-buscar" placeholder="Buscar…">
    </div>
    <div class="ad-list" id="vid-lista">${htmlLista()}</div>
  </aside>
  <section class="ad-main" id="vid-main">
    <div class="ad-placeholder">
      <p class="eyebrow">Rutinas</p>
      <h2 class="title">Elige un <span>ejercicio</span></h2>
      <p class="muted">O crea uno nuevo. Lo que publiques aquí aparece al instante en la página pública de Rutinas, separado por nivel.</p>
    </div>
  </section>`;
}

function abrir(id) {
  if (dirty && !confirm("Tienes cambios sin guardar en este ejercicio. ¿Salir sin guardar?")) return;
  actual = id;
  dirty = false;
  const x = id === NUEVO
    ? { nivel: "principiante", grupo: "pierna", puntos: [] }
    : videos.find((y) => y.id === id);
  raiz.querySelector("#vid-main").innerHTML = htmlEditor(x);
  raiz.querySelector("#vid-lista").innerHTML = htmlLista();
  if (window.innerWidth < 980) raiz.querySelector("#vid-main").scrollIntoView({ behavior: "smooth" });
  if (id === NUEVO) document.getElementById("x-video").focus();
}

function ordenar() {
  videos.sort((a, b) => orden.indexOf(a.nivel) - orden.indexOf(b.nivel) || (a.nombre || "").localeCompare(b.nombre || "", "es"));
}

async function guardar() {
  const datos = leer();
  if (!datos.nombre) return toast("Ponle nombre al ejercicio", "error");
  if (datos.video && !leerVideo(datos.video)) return toast("No reconozco el enlace del video. Revisa que sea de YouTube, TikTok, Instagram o Vimeo.", "error");
  const eraNuevo = actual === NUEVO;
  try {
    const { id } = await api.guardarVideo({ ...datos, id: eraNuevo ? null : actual });
    const i = videos.findIndex((y) => y.id === id);
    if (i >= 0) videos[i] = { id, ...datos };
    else videos.push({ id, ...datos });
    ordenar();
    dirty = false;
    actual = id;
    if (eraNuevo) {
      pintar();
      abrir(id);
    } else {
      raiz.querySelector(".ed-name").textContent = datos.nombre;
      raiz.querySelector("#vid-lista").innerHTML = htmlLista();
    }
    toast(eraNuevo ? "Ejercicio publicado ✔" : "Cambios guardados ✔");
  } catch (err) {
    toast(mensajeError(err), "error");
  }
}

async function eliminar() {
  const x = videos.find((y) => y.id === actual);
  if (!confirm(`¿Quitar "${x.nombre}" de Rutinas?`)) return;
  try {
    await api.eliminarVideo(actual);
    videos = videos.filter((y) => y.id !== actual);
    actual = null;
    dirty = false;
    pintar();
    toast("Ejercicio eliminado");
  } catch (err) {
    toast(mensajeError(err), "error");
  }
}

async function cargarEjemplos(btn) {
  if (!confirm(`¿Cargar ${EJERCICIOS_BASE.length} ejercicios de ejemplo?`)) return;
  btn.disabled = true;
  btn.textContent = "Cargando…";
  try {
    for (const x of EJERCICIOS_BASE) {
      const { id } = await api.guardarVideo(x);
      videos.push({ id, ...x });
    }
    ordenar();
    pintar();
    toast("Ejercicios cargados ✔");
  } catch (err) {
    toast(mensajeError(err), "error");
    btn.disabled = false;
  }
}

export async function initVideos(contenedor, toastFn) {
  toast = toastFn;
  actual = null;
  dirty = false;
  contenedor.innerHTML = `<div class="ad-layout" id="vid-root"><div class="loading"><span></span>Cargando ejercicios…</div></div>`;
  raiz = contenedor.querySelector("#vid-root");

  raiz.addEventListener("click", (e) => {
    const t = e.target;
    const play = t.closest("[data-play]");
    if (play) return abrirReproductor(leer());
    const b = t.closest("[data-video]");
    if (b) return abrir(b.dataset.video);
    if (t.closest("[data-agregar]")) {
      const lista = raiz.querySelector('[data-lista="punto"]');
      lista.insertAdjacentHTML("beforeend", fila());
      lista.lastElementChild.querySelector("input").focus();
      dirty = true;
      return;
    }
    const q = t.closest("[data-quitar]");
    if (q) {
      q.closest("[data-fila]").remove();
      dirty = true;
      refrescarVista();
      return;
    }
    const a = t.closest("[data-accion]");
    if (a) {
      const acc = a.dataset.accion;
      if (acc === "nuevo") abrir(NUEVO);
      if (acc === "guardar") guardar();
      if (acc === "eliminar") eliminar();
      if (acc === "ejemplos") cargarEjemplos(a);
    }
  });

  raiz.addEventListener("input", (e) => {
    if (e.target.id === "vid-buscar") {
      const q = e.target.value.toLowerCase();
      raiz.querySelectorAll("[data-video]").forEach((b) => (b.hidden = !b.textContent.toLowerCase().includes(q)));
      return;
    }
    if (e.target.closest("#vid-editor")) {
      dirty = true;
      refrescarVista();
    }
  });

  try {
    ({ videos } = await api.videos());
    ordenar();
    pintar();
  } catch (err) {
    raiz.innerHTML = `<div class="ad-placeholder"><div class="empty-box">${esc(mensajeError(err))}</div></div>`;
  }
}

export function guardarAtajoVideos() {
  if (actual && raiz?.isConnected) guardar();
}
