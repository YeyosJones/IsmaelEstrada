// =========================================================
// Videos de ejercicios: reconoce enlaces de YouTube, TikTok,
// Instagram, Vimeo o archivos .mp4 y dibuja las tarjetas.
// Lo usan la página pública "Rutinas" y el panel del coach.
// =========================================================
import { esc } from "./plan-render.js";

export const NIVELES = {
  principiante: "Principiante",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

export const GRUPOS = {
  pecho: "Pecho",
  espalda: "Espalda",
  pierna: "Pierna",
  gluteo: "Glúteo",
  hombro: "Hombro",
  brazo: "Brazo",
  abdomen: "Abdomen",
  completo: "Cuerpo completo",
};

// Convierte el enlace en la información necesaria para reproducirlo.
// Solo se usan los identificadores que se extraen, nunca el enlace tal cual.
export function leerVideo(url) {
  const texto = String(url || "").trim();
  if (!texto) return null;

  // Solo en la demo: "demo:0:45" simula un video para enseñar cómo se verá
  const demo = texto.match(/^demo:(\d{1,2}:\d{2})$/);
  if (demo) return { tipo: "demo", nombre: "Video de ejemplo", vertical: false, duracion: demo[1] };

  let u;
  try {
    u = new URL(texto);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.replace(/^www\.|^m\./, "");
  const partes = u.pathname.split("/").filter(Boolean);

  // YouTube
  if (host === "youtube.com" || host === "youtu.be" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
    let id = null;
    let vertical = false;
    if (host === "youtu.be") id = partes[0];
    else if (u.searchParams.get("v")) id = u.searchParams.get("v");
    else if (["shorts", "embed", "live", "v"].includes(partes[0])) {
      id = partes[1];
      vertical = partes[0] === "shorts";
    }
    if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    return {
      tipo: "youtube",
      nombre: "YouTube",
      vertical,
      embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1&autoplay=1`,
      miniatura: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  // TikTok (enlace completo: tiktok.com/@usuario/video/123...)
  if (host === "tiktok.com") {
    const i = partes.indexOf("video");
    const id = i >= 0 ? partes[i + 1] : null;
    if (!id || !/^\d{8,25}$/.test(id)) return null;
    return { tipo: "tiktok", nombre: "TikTok", vertical: true, embed: `https://www.tiktok.com/embed/v2/${id}` };
  }

  // Instagram (reel o publicación)
  if (host === "instagram.com") {
    const i = partes.findIndex((p) => p === "reel" || p === "reels" || p === "p" || p === "tv");
    const codigo = i >= 0 ? partes[i + 1] : null;
    if (!codigo || !/^[A-Za-z0-9_-]{5,40}$/.test(codigo)) return null;
    return { tipo: "instagram", nombre: "Instagram", vertical: true, embed: `https://www.instagram.com/reel/${codigo}/embed` };
  }

  // Vimeo
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = partes.find((p) => /^\d{5,12}$/.test(p));
    if (!id) return null;
    return { tipo: "vimeo", nombre: "Vimeo", vertical: false, embed: `https://player.vimeo.com/video/${id}?autoplay=1` };
  }

  // Archivo de video directo
  if (/\.(mp4|webm|m4v)$/i.test(u.pathname)) {
    return { tipo: "archivo", nombre: "archivo de video", vertical: false, archivo: u.href };
  }
  return null;
}

export const AYUDA_ENLACE =
  "Pega el enlace de YouTube, TikTok, Instagram o Vimeo (el que aparece en \"Compartir → Copiar enlace\"). En TikTok usa el enlace completo, el que incluye /video/.";

const icono = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';

function miniaturaDemo(e, vid) {
  return `
    <button type="button" class="exercise__media exercise__media--demo nivel-${esc(e.nivel)}" data-play="${esc(e.id || "")}" aria-label="Ver video: ${esc(e.nombre)}">
      <span class="thumb">
        <span class="thumb__nivel">${esc(NIVELES[e.nivel] || "")}</span>
        <span class="thumb__titulo">${esc(e.nombre || "")}</span>
        <span class="thumb__firma">Ismael Estrada · IFBB PRO</span>
      </span>
      <span class="exercise__play">${icono}</span>
      <span class="exercise__dur">${esc(vid.duracion)}</span>
    </button>`;
}

export function renderVideoCard(e = {}) {
  const vid = leerVideo(e.video);
  if (vid?.tipo === "demo") return renderVideoCard({ ...e, video: "" }).replace(
    /<div class="exercise__media exercise__media--vacio">[\s\S]*?<\/div>/,
    miniaturaDemo(e, vid)
  );
  const nivel = NIVELES[e.nivel] || "Nivel";
  const puntos = (e.puntos || []).filter(Boolean);
  const meta = [GRUPOS[e.grupo], e.series].filter(Boolean).join(" · ");
  const miniatura = vid?.miniatura ? ` style="--img: url('${esc(vid.miniatura)}')"` : "";

  return `
  <article class="exercise" data-nivel="${esc(e.nivel)}" data-grupo="${esc(e.grupo)}">
    ${vid
      ? `<button type="button" class="exercise__media${vid.miniatura ? "" : " exercise__media--sin-miniatura"}"${miniatura}
           data-play="${esc(e.id || "")}" aria-label="Ver video: ${esc(e.nombre)}">
           <span class="exercise__play">${icono}</span>
           <span class="exercise__fuente">${esc(vid.nombre)}</span>
         </button>`
      : `<div class="exercise__media exercise__media--vacio"><span>Video próximamente</span></div>`}
    <div class="exercise__body">
      <span class="nivel nivel--${esc(e.nivel)}">${esc(nivel)}</span>
      <h3>${esc(e.nombre || "Ejercicio sin nombre")}</h3>
      ${meta ? `<p class="exercise__meta">${esc(meta)}</p>` : ""}
      ${e.descripcion ? `<p class="exercise__desc">${esc(e.descripcion)}</p>` : ""}
      ${puntos.length
        ? `<details><summary>Puntos clave</summary><ul>${puntos.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></details>`
        : ""}
    </div>
  </article>`;
}

// Reproductor: una ventana encima de la página con el video
export function abrirReproductor(ejercicio) {
  const vid = leerVideo(ejercicio?.video);
  if (!vid) return;
  cerrarReproductor();
  const capa = document.createElement("div");
  capa.className = "player";
  capa.setAttribute("role", "dialog");
  capa.setAttribute("aria-modal", "true");
  capa.setAttribute("aria-label", ejercicio.nombre || "Video");
  if (vid.tipo === "demo") return reproductorDemo(ejercicio, vid);
  const medio = vid.archivo
    ? `<video src="${esc(vid.archivo)}" controls autoplay playsinline></video>`
    : `<iframe src="${esc(vid.embed)}" title="${esc(ejercicio.nombre || "Video")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  capa.innerHTML = `
    <div class="player__box${vid.vertical ? " player__box--vertical" : ""}">
      <div class="player__bar">
        <strong>${esc(ejercicio.nombre || "")}</strong>
        <button type="button" class="player__close" aria-label="Cerrar video">×</button>
      </div>
      <div class="player__frame">${medio}</div>
    </div>`;
  capa.addEventListener("click", (ev) => {
    if (ev.target === capa || ev.target.closest(".player__close")) cerrarReproductor();
  });
  document.body.appendChild(capa);
  document.body.style.overflow = "hidden";
  capa.querySelector(".player__close").focus();
}

// Reproductor de ejemplo (solo demo): simula la reproducción y explica qué irá ahí
function reproductorDemo(ejercicio, vid) {
  cerrarReproductor();
  const [m, s] = vid.duracion.split(":").map(Number);
  const total = m * 60 + s;
  const fmt = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  const capa = document.createElement("div");
  capa.className = "player";
  capa.setAttribute("role", "dialog");
  capa.setAttribute("aria-modal", "true");
  capa.setAttribute("aria-label", ejercicio.nombre || "Video");
  capa.innerHTML = `
    <div class="player__box">
      <div class="player__bar">
        <strong>${esc(ejercicio.nombre || "")}</strong>
        <button type="button" class="player__close" aria-label="Cerrar video">×</button>
      </div>
      <div class="player__frame demo-video nivel-${esc(ejercicio.nivel)}">
        <div class="demo-video__aviso">
          <span class="demo-video__tag">Video de ejemplo</span>
          <p>Aquí se reproducirá el video del coach mostrando la técnica de <strong>${esc(ejercicio.nombre || "este ejercicio")}</strong>.</p>
          <p class="demo-video__nota">En la página real el video se ve directo desde YouTube, TikTok o Instagram.</p>
        </div>
        <div class="demo-video__controles">
          <button type="button" class="demo-video__pausa" aria-label="Pausar">❚❚</button>
          <div class="demo-video__barra"><i></i></div>
          <span class="demo-video__tiempo">0:00 / ${fmt(total)}</span>
        </div>
      </div>
    </div>`;
  const barra = capa.querySelector(".demo-video__barra i");
  const tiempo = capa.querySelector(".demo-video__tiempo");
  const pausa = capa.querySelector(".demo-video__pausa");
  let t = 0;
  let corriendo = true;
  capa._timer = setInterval(() => {
    if (!corriendo) return;
    t = t >= total ? 0 : t + 1;
    barra.style.width = `${(t / total) * 100}%`;
    tiempo.textContent = `${fmt(t)} / ${fmt(total)}`;
  }, 1000);
  pausa.addEventListener("click", () => {
    corriendo = !corriendo;
    pausa.textContent = corriendo ? "❚❚" : "▶";
    pausa.setAttribute("aria-label", corriendo ? "Pausar" : "Reproducir");
  });
  capa.addEventListener("click", (ev) => {
    if (ev.target === capa || ev.target.closest(".player__close")) cerrarReproductor();
  });
  document.body.appendChild(capa);
  document.body.style.overflow = "hidden";
  capa.querySelector(".player__close").focus();
}

export function cerrarReproductor() {
  const capa = document.querySelector(".player");
  if (capa?._timer) clearInterval(capa._timer);
  capa?.remove();
  document.body.style.overflow = "";
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") cerrarReproductor();
});
