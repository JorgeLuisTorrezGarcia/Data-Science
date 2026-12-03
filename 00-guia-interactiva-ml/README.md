# Guía interactiva de clasificación supervisada

Abre `index.html` en un navegador moderno. El contenido y los laboratorios funcionan sin instalación ni conexión. Los enlaces a fuentes externas y la descarga inicial de datos para los notebooks requieren conexión.

La guía guarda las lecciones marcadas como completadas en el almacenamiento local del navegador. Si este no está disponible, el avance se mantiene durante la sesión. Las respuestas y los textos del laboratorio permanecen en el dispositivo.

## Ampliar la guía

Cada lección es un elemento `<section class="lesson">` de `index.html`, con un `id`, un título en `data-title`, una etiqueta de menú en `data-short` y un contenedor `<div class="lesson-footer" data-footer>`. La navegación y el seguimiento de progreso detectan las lecciones automáticamente.

`styles.css` contiene los estilos comunes. `app.js` conecta la navegación, los ejercicios, el glosario y la autoevaluación. `ml.js` contiene las funciones matemáticas de los laboratorios. Para añadir regresión se pueden incorporar lecciones y funciones nuevas conservando esa estructura.
