import { api, mensajeError } from "./api.js";
import { esc } from "./plan-render.js";
import { NIVELES, GRUPOS, renderVideoCard, abrirReproductor } from "./video.js";

const cont = document.getElementById("ejercicios");
const niveles = document.getElementById("niveles");
const grupos = document.getElementById("grupos");
const buscar = document.getElementById("buscar");

let ejercicios = [];
let nivel = "todos";
let grupo = "todos";

function pintarGrupos() {
  const usados = new Set(ejercicios.filter((e) => nivel === "todos" || e.nivel === nivel).map((e) => e.grupo));
  if (grupo !== "todos" && !usados.has(grupo)) grupo = "todos";
  const lista = [["todos", "Todos"], ...Object.entries(GRUPOS).filter(([k]) => usados.has(k))];
  grupos.innerHTML = lista
    .map(([k, t]) => `<button type="button" data-grupo="${k}" class="${k === grupo ? "is-active" : ""}">${esc(t)}</button>`)
    .join("");
}

function pintar() {
  const q = buscar.value.trim().toLowerCase();
  const visibles = ejercicios.filter((e) => {
    if (nivel !== "todos" && e.nivel !== nivel) return false;
    if (grupo !== "todos" && e.grupo !== grupo) return false;
    if (!q) return true;
    return [e.nombre, e.descripcion, GRUPOS[e.grupo], ...(e.puntos || [])].join(" ").toLowerCase().includes(q);
  });
  cont.innerHTML = visibles.length
    ? visibles.map(renderVideoCard).join("")
    : `<div class="empty-box">No hay ejercicios que coincidan.</div>`;
}

niveles.addEventListener("click", (e) => {
  const b = e.target.closest("[data-nivel]");
  if (!b) return;
  nivel = b.dataset.nivel;
  niveles.querySelectorAll("[data-nivel]").forEach((x) => x.classList.toggle("is-active", x === b));
  pintarGrupos();
  pintar();
});

grupos.addEventListener("click", (e) => {
  const b = e.target.closest("[data-grupo]");
  if (!b) return;
  grupo = b.dataset.grupo;
  pintarGrupos();
  pintar();
});

buscar.addEventListener("input", pintar);

cont.addEventListener("click", (e) => {
  const b = e.target.closest("[data-play]");
  if (b) abrirReproductor(ejercicios.find((x) => x.id === b.dataset.play));
});

// Permite abrir la página ya filtrada: rutinas.html#principiante
const desdeEnlace = location.hash.slice(1);
if (NIVELES[desdeEnlace]) {
  nivel = desdeEnlace;
  niveles.querySelectorAll("[data-nivel]").forEach((x) => x.classList.toggle("is-active", x.dataset.nivel === nivel));
}

async function cargar() {
  try {
    ({ videos: ejercicios } = await api.videos());
  } catch (err) {
    cont.innerHTML = `<div class="empty-box">No se pudieron cargar los ejercicios.<br><small>${esc(mensajeError(err))}</small></div>`;
    return;
  }
  if (!ejercicios.length) {
    cont.innerHTML = `<div class="empty-box"><strong>Muy pronto nuevos videos.</strong></div>`;
    return;
  }
  document.querySelectorAll("[data-cuenta]").forEach((el) => {
    const n = el.dataset.cuenta === "todos" ? ejercicios.length : ejercicios.filter((x) => x.nivel === el.dataset.cuenta).length;
    el.textContent = `${n} ${n === 1 ? "ejercicio" : "ejercicios"}`;
  });
  pintarGrupos();
  pintar();
}

cargar();
