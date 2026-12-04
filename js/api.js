// =========================================================
// VERSIÓN DEMO: funciona sin servidor.
// Hace lo mismo que la API en PHP, pero guarda todo en el navegador
// de cada visitante (localStorage). Así la demo se puede publicar en
// GitHub Pages y cada persona la prueba sin afectar a las demás.
// =========================================================
import { datosIniciales, videosIniciales } from "./demo-datos.js";

const CLAVE = "ie_demo_datos_v1";
const CLAVE_SESION = "ie_demo_sesion_v1";
let memoria = null; // respaldo si el navegador no deja guardar (modo privado)
let sesionMemoria = null;

function leer() {
  try {
    const txt = localStorage.getItem(CLAVE);
    if (txt) {
      const d = JSON.parse(txt);
      if (!d.videos) Object.assign(d, videosIniciales()); // visitantes de antes de "Rutinas"
      if (!d.videosDemo) {
        // visitantes que vieron Rutinas sin videos de ejemplo: se los ponemos
        const base = videosIniciales().videos;
        d.videos.forEach((x) => {
          const igual = base.find((b) => b.nombre === x.nombre);
          if (!x.video && igual) x.video = igual.video;
        });
        d.videosDemo = true;
      }
      return d;
    }
  } catch {}
  if (!memoria) memoria = datosIniciales();
  return memoria;
}

function guardar(d) {
  memoria = d;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(d));
  } catch (e) {
    if (e && (e.name === "QuotaExceededError" || e.code === 22)) {
      throw falla("La demo se quedó sin espacio para más fotos. Usa \"Restablecer demo\" en la página de inicio de sesión.", 507);
    }
  }
}

function sesion() {
  try {
    const txt = localStorage.getItem(CLAVE_SESION);
    if (txt) return JSON.parse(txt);
  } catch {}
  return sesionMemoria;
}

function ponerSesion(u) {
  sesionMemoria = u;
  try {
    if (u) localStorage.setItem(CLAVE_SESION, JSON.stringify(u));
    else localStorage.removeItem(CLAVE_SESION);
  } catch {}
}

function falla(mensaje, status = 400) {
  const e = new Error(mensaje);
  e.status = status;
  return e;
}

const pausa = (ms = 120) => new Promise((r) => setTimeout(r, ms));

function exigirSesion() {
  const u = sesion();
  if (!u) throw falla("Inicia sesión para continuar.", 401);
  return u;
}

function exigirCoach() {
  const u = exigirSesion();
  if (u.rol !== "coach") throw falla("No tienes permiso para hacer esto.", 403);
  return u;
}

function limpiarPlan(plan = {}) {
  const p = structuredClone(plan);
  delete p.id;
  delete p.nombre;
  delete p.email;
  return p;
}

const ORDEN = ["desayuno", "comida", "cena", "snack"];
const ordenarRecetas = (lista) =>
  lista.sort((a, b) => ORDEN.indexOf(a.categoria) - ORDEN.indexOf(b.categoria) || (a.nombre || "").localeCompare(b.nombre || "", "es"));

// Reduce la foto y la convierte en texto para poder guardarla en el navegador
function fotoATexto(archivo) {
  return new Promise((ok, mal) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const max = 900;
      const escala = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * escala);
      c.height = Math.round(img.naturalHeight * escala);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL("image/jpeg", 0.78));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      mal(falla("El archivo no es una imagen válida. Usa JPG, PNG o WEBP."));
    };
    img.src = url;
  });
}

export const api = {
  async sesion() {
    await pausa(40);
    return { usuario: sesion() };
  },

  async login(email, password) {
    await pausa(250);
    const d = leer();
    const u = d.usuarios.find((x) => x.email === String(email).trim().toLowerCase());
    if (!u || u.password !== password) throw falla("Correo o contraseña incorrectos.", 401);
    const usuario = { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol };
    ponerSesion(usuario);
    return { usuario };
  },

  async logout() {
    ponerSesion(null);
    return { ok: true };
  },

  async miPlan() {
    await pausa();
    const u = exigirSesion();
    const plan = leer().planes[u.id];
    return { plan: plan ? { ...structuredClone(plan), nombre: u.nombre } : null };
  },

  // ---------- Coach: asesorados ----------
  async asesorados() {
    await pausa();
    exigirCoach();
    const d = leer();
    const lista = d.usuarios
      .filter((u) => u.rol === "asesorado")
      .map((u) => ({ ...structuredClone(d.planes[u.id] || {}), id: u.id, nombre: u.nombre, email: u.email }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    return { asesorados: lista };
  },

  async crearAsesorado(nombre, email, password, plan) {
    await pausa(200);
    exigirCoach();
    nombre = String(nombre || "").trim();
    email = String(email || "").trim().toLowerCase();
    if (!nombre) throw falla("Escribe el nombre.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw falla("El correo no es válido.");
    if (String(password || "").length < 6) throw falla("La contraseña debe tener al menos 6 caracteres.");
    const d = leer();
    if (d.usuarios.some((u) => u.email === email)) throw falla("Ya existe una cuenta con ese correo.", 409);
    const id = String(d.siguienteId++);
    d.usuarios.push({ id, nombre, email, password, rol: "asesorado" });
    d.planes[id] = limpiarPlan(plan);
    guardar(d);
    return { id };
  },

  async guardarPlan(id, plan) {
    await pausa(150);
    exigirCoach();
    const d = leer();
    const u = d.usuarios.find((x) => x.id === String(id) && x.rol === "asesorado");
    if (!u) throw falla("Ese asesorado no existe.", 404);
    if (plan?.nombre?.trim()) u.nombre = plan.nombre.trim();
    d.planes[u.id] = limpiarPlan(plan);
    guardar(d);
    return { ok: true };
  },

  async cambiarPassword(id, password) {
    await pausa();
    exigirCoach();
    if (String(password || "").length < 6) throw falla("La contraseña debe tener al menos 6 caracteres.");
    const d = leer();
    const u = d.usuarios.find((x) => x.id === String(id) && x.rol === "asesorado");
    if (!u) throw falla("Ese asesorado no existe.", 404);
    u.password = password;
    guardar(d);
    return { ok: true };
  },

  async eliminarAsesorado(id) {
    await pausa();
    exigirCoach();
    const d = leer();
    d.usuarios = d.usuarios.filter((u) => !(u.id === String(id) && u.rol === "asesorado"));
    delete d.planes[id];
    guardar(d);
    return { ok: true };
  },

  // ---------- Recetario ----------
  async recetas() {
    await pausa();
    return { recetas: ordenarRecetas(structuredClone(leer().recetas)) };
  },

  async guardarReceta(receta) {
    await pausa(150);
    exigirCoach();
    const r = structuredClone(receta || {});
    if (!String(r.nombre || "").trim()) throw falla("Ponle nombre a la receta.");
    if (!ORDEN.includes(r.categoria)) r.categoria = "comida";
    r.ingredientes = (r.ingredientes || []).filter(Boolean);
    r.pasos = (r.pasos || []).filter(Boolean);
    const d = leer();
    let id = r.id ? String(r.id) : null;
    if (id) {
      const i = d.recetas.findIndex((x) => x.id === id);
      if (i < 0) throw falla("Esa receta ya no existe.", 404);
      d.recetas[i] = { ...r, id };
    } else {
      id = String(d.siguienteReceta++);
      d.recetas.push({ ...r, id });
    }
    guardar(d);
    return { id };
  },

  async eliminarReceta(id) {
    await pausa();
    exigirCoach();
    const d = leer();
    d.recetas = d.recetas.filter((r) => r.id !== String(id));
    guardar(d);
    return { ok: true };
  },

  // ---------- Rutinas (videos) ----------
  async videos() {
    await pausa();
    const orden = ["principiante", "intermedio", "avanzado"];
    const lista = structuredClone(leer().videos || []);
    lista.sort((a, b) => orden.indexOf(a.nivel) - orden.indexOf(b.nivel) || (a.nombre || "").localeCompare(b.nombre || "", "es"));
    return { videos: lista };
  },

  async guardarVideo(video) {
    await pausa(120);
    exigirCoach();
    const x = structuredClone(video || {});
    if (!String(x.nombre || "").trim()) throw falla("Ponle nombre al ejercicio.");
    x.puntos = (x.puntos || []).filter(Boolean);
    const d = leer();
    if (!d.videos) Object.assign(d, videosIniciales());
    let id = x.id ? String(x.id) : null;
    if (id) {
      const i = d.videos.findIndex((y) => y.id === id);
      if (i < 0) throw falla("Ese ejercicio ya no existe.", 404);
      d.videos[i] = { ...x, id };
    } else {
      id = String(d.siguienteVideo++);
      d.videos.push({ ...x, id });
    }
    guardar(d);
    return { id };
  },

  async eliminarVideo(id) {
    await pausa();
    exigirCoach();
    const d = leer();
    d.videos = (d.videos || []).filter((x) => x.id !== String(id));
    guardar(d);
    return { ok: true };
  },

  async subirImagen(archivo) {
    exigirCoach();
    if (archivo.size > 8 * 1024 * 1024) throw falla("La foto pesa demasiado. El máximo es 8 MB.");
    return { ruta: await fotoATexto(archivo) };
  },
};

export const mensajeError = (e) => e?.message || "Ocurrió un error. Inténtalo de nuevo.";

// Deja la demo como recién publicada
export function restablecerDemo() {
  memoria = null;
  sesionMemoria = null;
  try {
    localStorage.removeItem(CLAVE);
    localStorage.removeItem(CLAVE_SESION);
  } catch {}
}
