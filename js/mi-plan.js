import { api, mensajeError } from "./api.js";
import { renderPlan } from "./plan-render.js";
import { generarPdf } from "./pdf.js";

let planActual = null;

const app = document.getElementById("app");
const mensaje = (html) =>
  (app.innerHTML = `<section class="section"><div class="container">${html}</div></section>`);

async function iniciar() {
  try {
    const { usuario } = await api.sesion();
    if (!usuario) return location.replace("login.html");
    if (usuario.rol === "coach") return location.replace("admin.html");

    const { plan } = await api.miPlan();
    if (!plan) {
      mensaje(`<div class="empty-box"><strong>Tu plan todavía no está listo.</strong><br>
        Tu coach lo está preparando. En cuanto lo cargue aparecerá aquí.</div>`);
      return;
    }
    document.title = `${plan.nombre || "Mi plan"} | Ismael Estrada IFBB PRO`;
    planActual = plan;
    app.innerHTML = renderPlan(plan);
  } catch (err) {
    if (err.status === 401) return location.replace("login.html");
    mensaje(`<div class="empty-box">${mensajeError(err)}</div>`);
  }
}

app.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-pdf]");
  if (!b || !planActual) return;
  try {
    await generarPdf(b.dataset.pdf, planActual, b);
  } catch (err) {
    alert(mensajeError(err));
  }
});

document.getElementById("btn-salir").addEventListener("click", async () => {
  try { await api.logout(); } catch {}
  location.replace("login.html");
});

iniciar();
