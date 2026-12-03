import { api, mensajeError, restablecerDemo } from "./api.js";
import { CUENTAS_DEMO } from "./demo-datos.js";

const form = document.getElementById("login-form");
const email = document.getElementById("email");
const password = document.getElementById("password");
const msg = document.getElementById("msg");
const btn = document.getElementById("btn-login");

function aviso(texto, tipo = "error") {
  msg.textContent = texto;
  msg.className = `form__msg form__msg--${tipo}`;
}

const destino = (u) => (u.rol === "coach" ? "admin.html" : "mi-plan.html");

// Si ya tenía la sesión abierta, lo mandamos directo a su página
api.sesion()
  .then(({ usuario }) => usuario && location.replace(destino(usuario)))
  .catch((e) => aviso(mensajeError(e)));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!email.value || !password.value) return aviso("Escribe tu correo y tu contraseña.");

  btn.disabled = true;
  btn.textContent = "Entrando…";
  try {
    const { usuario } = await api.login(email.value.trim(), password.value);
    location.replace(destino(usuario));
  } catch (err) {
    aviso(mensajeError(err));
    btn.disabled = false;
    btn.textContent = "Entrar";
  }
});

document.getElementById("btn-reset").addEventListener("click", () => {
  aviso("Escríbele a tu coach por WhatsApp y él te genera una contraseña nueva.", "ok");
});

// ---------- Solo en la demo: acceso rápido y restablecer ----------
document.querySelectorAll("[data-demo]").forEach((b) =>
  b.addEventListener("click", () => {
    const c = CUENTAS_DEMO[b.dataset.demo];
    email.value = c.email;
    password.value = c.password;
    form.requestSubmit();
  })
);

document.getElementById("btn-restablecer").addEventListener("click", () => {
  if (!confirm("¿Restablecer la demo? Se borran los cambios que hiciste y vuelven los datos de ejemplo.")) return;
  restablecerDemo();
  aviso("Listo, la demo volvió a sus datos de ejemplo.", "ok");
});
