# Ismael Estrada · IFBB PRO — Sitio web (versión demo)

Página web para el coach **Ismael Estrada, IFBB PRO**: carta de presentación, recetario fit y una zona privada donde cada asesorado ve su dieta y su rutina personalizadas.

> **Esta es una versión de demostración.** Funciona completa, pero los datos se guardan solo en el navegador de quien la visita, así que cada persona la prueba sin afectar a las demás. La versión real usa PHP y MySQL y se instala en un hosting.

## Pruébala

En la página **Asesorados** (`login.html`) hay botones de acceso rápido:

| Cuenta | Correo | Contraseña |
|---|---|---|
| Coach | `coach@demo.com` | `demo1234` |
| Asesorado | `carlos@demo.com` | `demo1234` |
| Asesorada | `ana@demo.com` | `demo1234` |

El botón **Restablecer demo** deja todo como estaba al principio.

## Qué incluye

- **Presentación:** quién es, trayectoria, servicios, galería y redes sociales.
- **Recetario:** recetas fit con calorías y macros, con filtros por tipo de comida y un buscador.
- **Rutinas:** videos de ejercicios para principiantes, intermedios y avanzados, con filtro por grupo muscular y los puntos clave de técnica. En la demo los videos son de ejemplo: el coach pega los enlaces de sus propios videos desde el panel.
- **Zona de asesorados:** cada asesorado entra con su usuario y ve solo su dieta, su rutina, sus indicaciones y su seguimiento.
- **PDFs membretados:** el asesorado y el coach descargan la dieta o la rutina en PDF.
- **Panel del coach:**
  - Dar de alta asesorados y armar sus dietas y rutinas.
  - Copiar planes de un asesorado a otro.
  - Llevar el seguimiento de peso y medidas.
  - Agregar, editar y quitar recetas con foto.
  - Agregar videos de ejercicios pegando el enlace de YouTube, TikTok, Instagram o Vimeo.
- **Diseño adaptable:** se ve bien en celular, tablet y computadora.

## Tecnología

HTML, CSS y JavaScript, sin frameworks. Los PDFs se generan con [jsPDF](https://github.com/parallax/jsPDF) y [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable), ambos con licencia MIT e incluidos en `js/vendor`.

En la demo, `js/api.js` simula el servidor guardando los datos en el navegador (`localStorage`), y los datos de ejemplo están en `js/demo-datos.js`.
