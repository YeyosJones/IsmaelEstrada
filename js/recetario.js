import { api, mensajeError } from "./api.js";
import { renderReceta, esc } from "./plan-render.js";
import { CATEGORIAS } from "./recetas-base.js";

const cont = document.getElementById("recetas");
const filtros = document.getElementById("filtros");
const buscar = document.getElementById("buscar");

let recetas = [];
let categoria = "todas";

function pintarFiltros() {
  const usadas = new Set(recetas.map((r) => r.categoria));
  const cats = [["todas", "Todas"], ...Object.entries(CATEGORIAS).filter(([k]) => usadas.has(k))];
  filtros.innerHTML = cats
    .map(([k, txt]) => `<button type="button" data-cat="${k}" class="${k === categoria ? "is-active" : ""}">${esc(txt)}</button>`)
    .join("");
}

function pintar() {
  const q = buscar.value.trim().toLowerCase();
  const visibles = recetas.filter((r) => {
    if (categoria !== "todas" && r.categoria !== categoria) return false;
    if (!q) return true;
    return [r.nombre, r.etiqueta, ...(r.ingredientes || [])].join(" ").toLowerCase().includes(q);
  });
  cont.innerHTML = visibles.length
    ? visibles.map((r) => renderReceta(r, CATEGORIAS)).join("")
    : `<div class="empty-box">No hay recetas que coincidan.</div>`;
}

filtros.addEventListener("click", (e) => {
  const b = e.target.closest("[data-cat]");
  if (!b) return;
  categoria = b.dataset.cat;
  pintarFiltros();
  pintar();
});
buscar.addEventListener("input", pintar);

async function cargar() {
  try {
    ({ recetas } = await api.recetas());
  } catch (err) {
    cont.innerHTML = `<div class="empty-box">No se pudieron cargar las recetas.<br><small>${esc(mensajeError(err))}</small></div>`;
    return;
  }
  if (!recetas.length) {
    cont.innerHTML = `<div class="empty-box"><strong>Muy pronto nuevas recetas.</strong></div>`;
    return;
  }
  pintarFiltros();
  pintar();
}

cargar();
