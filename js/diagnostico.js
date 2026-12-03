// Si la página no puede arrancar, explica por qué en vez de quedarse "cargando".
// Uso: <script src="js/diagnostico.js" data-target="ID_DEL_CONTENEDOR"></script>
(function () {
  var script = document.currentScript;
  var el = document.getElementById(script.getAttribute("data-target"));
  var soloTexto = script.getAttribute("data-modo") === "texto";
  if (!el) return;

  function mostrar(html, texto) {
    if (soloTexto) {
      el.textContent = texto;
      el.className = "form__msg form__msg--error";
      var btn = document.getElementById("btn-login");
      if (btn) btn.disabled = true;
    } else {
      el.innerHTML = '<div class="ad-placeholder"><div class="empty-box diag">' + html + "</div></div>";
    }
  }

  if (location.protocol === "file:") {
    mostrar(
      "<strong>Esta página tiene que estar publicada para funcionar.</strong><br><br>" +
        "La abriste con doble clic desde tu computadora. Ábrela desde su enlace de GitHub Pages.",
      "Ábrela desde su enlace de GitHub Pages; con doble clic no funciona."
    );
    return;
  }

  setTimeout(function () {
    if (!el.querySelector(".loading") && !soloTexto) return;
    if (soloTexto) return; // el login no tiene estado de carga
    mostrar(
      "<strong>Esto está tardando demasiado.</strong><br><br>" +
        "Recarga la página. Si sigue igual, prueba en otro navegador o borra los datos del sitio.<br><br>" +
        "Si sigue igual, presiona <b>F12</b>, abre la pestaña <b>Console</b> y mándame el mensaje en rojo.",
      ""
    );
  }, 12000);
})();
