"use strict";

const ml = window.MLTeaching;
const lessons = [...document.querySelectorAll(".lesson")];
const lessonIds = new Set(lessons.map((lesson) => lesson.id));
const storageKey = "guia-clasificacion-ml-v1";
let completed = new Set();
let storageAvailable = true;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(saved)) completed = new Set(saved.filter((id) => lessonIds.has(id)));
} catch {
  storageAvailable = false;
  document.querySelector("#estado-guardado").textContent = "Progreso disponible durante esta sesión";
}

const nav = document.querySelector("#navegacion");
const main = document.querySelector("#contenido");
const locationLabel = document.querySelector("#ubicacion");
const menuButton = document.querySelector("#menu-boton");
const progressBar = document.querySelector("#progreso-barra");
progressBar.setAttribute("aria-valuemax", String(lessons.length));

function saveProgress() {
  if (!storageAvailable) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify([...completed]));
  } catch {
    storageAvailable = false;
    document.querySelector("#estado-guardado").textContent = "Progreso disponible durante esta sesión";
  }
}

function makeButton(label, className, action, target) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.dataset[action] = target;
  return button;
}

for (const [index, lesson] of lessons.entries()) {
  const button = makeButton(lesson.dataset.short, "nav-item", "go", lesson.id);
  const marker = document.createElement("span");
  marker.className = "nav-marker";
  marker.setAttribute("aria-hidden", "true");
  button.prepend(marker);
  nav.append(button);

  const footer = lesson.querySelector("[data-footer]");
  const toggle = makeButton("Marcar lección completada", "button secondary small", "complete", lesson.id);
  toggle.setAttribute("aria-pressed", "false");
  const footNav = document.createElement("div");
  footNav.className = "foot-nav";
  if (index > 0) footNav.append(makeButton("Anterior", "button secondary small", "go", lessons[index - 1].id));
  if (index < lessons.length - 1) footNav.append(makeButton("Siguiente lección", "button primary small", "go", lessons[index + 1].id));
  footer.append(toggle, footNav);
}

function updateProgress() {
  for (const button of nav.querySelectorAll("[data-go]")) {
    const done = completed.has(button.dataset.go);
    button.classList.toggle("done", done);
    button.querySelector(".nav-marker").textContent = done ? "✓" : "";
  }
  for (const button of document.querySelectorAll("[data-complete]")) {
    const done = completed.has(button.dataset.complete);
    button.textContent = done ? "✓ Lección completada" : "Marcar lección completada";
    button.setAttribute("aria-pressed", String(done));
  }
  document.querySelector("#progreso-texto").textContent = `Progreso · ${completed.size} de ${lessons.length} lecciones`;
  progressBar.setAttribute("aria-valuenow", String(completed.size));
  document.querySelector("#progreso-relleno").style.width = `${completed.size / lessons.length * 100}%`;
}

function openLesson(requested, moveFocus = true) {
  const id = lessonIds.has(requested) ? requested : "inicio";
  for (const lesson of lessons) lesson.hidden = lesson.id !== id;
  for (const item of nav.querySelectorAll("[data-go]")) {
    if (item.dataset.go === id) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
  locationLabel.textContent = document.getElementById(id).dataset.title;
  document.title = `${locationLabel.textContent} · Aprender ML`;
  document.body.classList.remove("nav-open");
  menuButton.setAttribute("aria-expanded", "false");
  window.scrollTo(0, 0);
  if (moveFocus) main.focus({ preventScroll: true });
}

document.addEventListener("click", (event) => {
  const go = event.target.closest("[data-go]");
  if (go) {
    event.preventDefault();
    const target = go.dataset.go;
    if (location.hash.slice(1) === target) openLesson(target);
    else location.hash = target;
    return;
  }
  const toggle = event.target.closest("[data-complete]");
  if (toggle) {
    const id = toggle.dataset.complete;
    if (completed.has(id)) completed.delete(id);
    else completed.add(id);
    saveProgress();
    updateProgress();
  }
});
window.addEventListener("hashchange", () => {
  const id = location.hash.slice(1);
  if (!id || lessonIds.has(id)) openLesson(id);
});
menuButton.addEventListener("click", () => {
  const opened = document.body.classList.toggle("nav-open");
  menuButton.setAttribute("aria-expanded", String(opened));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
    document.body.classList.remove("nav-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.focus();
  }
});
updateProgress();
openLesson(location.hash.slice(1), false);

for (const quiz of document.querySelectorAll(".quiz")) {
  const options = [...quiz.querySelectorAll(".quiz-option")];
  const feedback = quiz.querySelector(".quiz-feedback");
  options.forEach((button, index) => {
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      options.forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
      const correct = index === Number(quiz.dataset.answer);
      feedback.textContent = correct ? quiz.dataset.correct : quiz.dataset.wrong;
      feedback.hidden = false;
    });
  });
}

const tfDocuments = [
  "contrato pago aviso",
  "contrato pago mensual",
  "contrato servicio aviso",
  "contrato pago servicio",
];
const tfWords = ["contrato", "pago", "aviso", "mensual"];
const tokenContainer = document.querySelector("#tokens");
function renderTf(word) {
  for (const button of tokenContainer.children) button.setAttribute("aria-pressed", String(button.textContent === word));
  const result = ml.tfidf(tfDocuments, word);
  document.querySelector("#tf-n").textContent = result.n;
  document.querySelector("#tf-df").textContent = result.df;
  document.querySelector("#tf-idf").textContent = number(result.idf);
  document.querySelector("#tf-token").textContent = word;
  const container = document.querySelector("#tf-barras");
  container.replaceChildren();
  result.values.forEach((value, index) => {
    const row = document.createElement("div");
    row.className = "bar-row";
    const label = document.createElement("span");
    label.textContent = `Texto ${index + 1} · ${tfDocuments[index]}`;
    const bg = document.createElement("div");
    bg.className = "bar-bg";
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.width = `${value * 100}%`;
    bg.append(bar);
    const numberLabel = document.createElement("span");
    numberLabel.textContent = number(value);
    row.append(label, bg, numberLabel);
    container.append(row);
  });
}
for (const word of tfWords) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "token";
  button.textContent = word;
  button.addEventListener("click", () => renderTf(word));
  tokenContainer.append(button);
}
function number(value) {
  return value === null || !Number.isFinite(value)
    ? "—" : new Intl.NumberFormat("es", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}
renderTf("contrato");

const audit = document.querySelector("#auditar");
audit.addEventListener("click", () => {
  const result = document.querySelector("#auditoria-resultado");
  result.hidden = false;
  result.textContent = "DOC-03 aparece en entrenamiento y prueba. Mantén el documento y sus fragmentos en una sola partición, y vuelve a evaluar con documentos separados.";
});

const algorithms = [
  {
    name: "Naive Bayes",
    description: "Calcula cómo aparecen las palabras en cada clase y combina esa evidencia con la frecuencia de las clases. MultinomialNB usa conteos. BernoulliNB usa presencia o ausencia.",
    use: "En el proyecto binario, MultinomialNB compara conteos con una regresión logística. El laboratorio de esta guía entrena BernoulliNB.",
  },
  {
    name: "Regresión logística",
    description: "Aprende un peso para cada característica y una constante. Combina esos valores en una puntuación que puede transformarse en una probabilidad del modelo.",
    use: "Los proyectos de cláusulas, sentencias y derechos humanos la utilizan con TF-IDF y la comparan con otras variantes.",
  },
  {
    name: "SVM lineal",
    description: "Aprende una frontera lineal que separa clases favoreciendo un margen amplio. Su puntuación de decisión no es automáticamente una probabilidad.",
    use: "En legislación y cláusulas contractuales se compara con regresión logística usando las mismas particiones.",
  },
];
const algorithmTabs = document.querySelector("#algoritmos-tabs");
function renderAlgorithm(index) {
  [...algorithmTabs.children].forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  const detail = document.querySelector("#algoritmo-detalle");
  detail.replaceChildren();
  const title = document.createElement("h3");
  title.textContent = algorithms[index].name;
  const description = document.createElement("p");
  description.textContent = algorithms[index].description;
  const use = document.createElement("p");
  use.className = "small muted";
  use.textContent = algorithms[index].use;
  detail.append(title, description, use);
}
algorithms.forEach((algorithm, index) => {
  const button = document.createElement("button");
  button.className = "tab";
  button.type = "button";
  button.textContent = algorithm.name;
  button.addEventListener("click", () => renderAlgorithm(index));
  algorithmTabs.append(button);
});
renderAlgorithm(0);

const thresholdExamples = [
  { label: 1, score: .95 }, { label: 1, score: .85 }, { label: 0, score: .78 },
  { label: 1, score: .71 }, { label: 0, score: .62 }, { label: 1, score: .56 },
  { label: 1, score: .49 }, { label: 0, score: .38 }, { label: 0, score: .30 },
  { label: 1, score: .23 }, { label: 0, score: .14 }, { label: 0, score: .06 },
];
function renderThreshold() {
  const threshold = Number(document.querySelector("#umbral").value);
  const result = ml.confusion(thresholdExamples, threshold);
  document.querySelector("#umbral-valor").textContent = number(threshold);
  for (const name of ["vp", "fp", "fn", "vn"]) {
    const key = { vp: "tp", fp: "fp", fn: "fn", vn: "tn" }[name];
    document.querySelector(`#${name}`).textContent = result[key];
  }
  for (const [id, key] of [["m-exactitud", "accuracy"], ["m-precision", "precision"],
    ["m-recall", "recall"], ["m-f1", "f1"]]) {
    document.querySelector(`#${id}`).textContent = number(result[key]);
  }
  document.querySelector("#metricas-explicacion").textContent =
    `Con este corte hay ${result.tp + result.fp} alertas. ${result.tp} de las ${result.tp + result.fn} oraciones anotadas reciben alerta y ${result.fn} quedan omitidas.`;
  const body = document.querySelector("#tabla-umbrales");
  body.replaceChildren();
  thresholdExamples.forEach((example, index) => {
    const row = document.createElement("tr");
    const values = [String(index + 1), example.label ? "Revisar" : "Sin anotación",
      number(example.score), example.score >= threshold ? "Alerta" : "Sin alerta"];
    for (const value of values) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    body.append(row);
  });
}
document.querySelector("#umbral").addEventListener("input", renderThreshold);
renderThreshold();

const multilabelBase = [
  { actual: ["A", "C"], predicted: ["A", "C"] },
  { actual: ["A"], predicted: ["B"] },
  { actual: ["B"], predicted: ["B"] },
  { actual: ["B", "C"], predicted: ["C"] },
];
function renderMulti(strategy) {
  document.querySelectorAll("[data-multi]").forEach((button) =>
    button.setAttribute("aria-pressed", String(button.dataset.multi === strategy)));
  const examples = multilabelBase.map((example) => ({
    actual: example.actual, predicted: strategy === "siempre" ? ["A"] : example.predicted,
  }));
  const metrics = ml.multilabelMetrics(examples, ["A", "B", "C"]);
  const exampleTable = document.querySelector("#multi-ejemplos");
  exampleTable.replaceChildren();
  examples.forEach((example, index) => {
    const row = document.createElement("tr");
    [String(index + 1), example.actual.join(", "), example.predicted.join(", ")].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });
    exampleTable.append(row);
  });
  for (const [id, value] of [["multi-vp", metrics.totals.tp], ["multi-fp", metrics.totals.fp],
    ["multi-fn", metrics.totals.fn], ["multi-micro", number(metrics.micro)]]) {
    document.querySelector(`#${id}`).textContent = value;
  }
  const table = document.querySelector("#multi-tabla");
  table.replaceChildren();
  metrics.perClass.forEach((entry) => {
    const row = document.createElement("tr");
    [entry.label, entry.support, number(entry.precision), number(entry.recall), number(entry.f1)]
      .forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      });
    table.append(row);
  });
  document.querySelector("#multi-macro").textContent =
    `F1 macro = ${number(metrics.macro)}. Se promedian los tres F1. «—» indica precisión no definida cuando no se sugirió una etiqueta.`;
}
document.querySelectorAll("[data-multi]").forEach((button) =>
  button.addEventListener("click", () => renderMulti(button.dataset.multi)));
renderMulti("modelo");

const toyTrain = [
  { text: "la empresa puede cambiar el precio sin aviso", label: 1 },
  { text: "la empresa puede cancelar el contrato sin aviso", label: 1 },
  { text: "el servicio puede suspender la cuenta sin aviso", label: 1 },
  { text: "el proveedor puede eliminar el contenido sin aviso", label: 1 },
  { text: "el cliente puede consultar el historial de pagos", label: 0 },
  { text: "el cliente recibe un comprobante de pago", label: 0 },
  { text: "el servicio publica una guía de ayuda", label: 0 },
  { text: "la cuenta ofrece acceso a soporte", label: 0 },
];
const toyTest = [
  { text: "la empresa puede suspender la cuenta sin aviso", label: 1 },
  { text: "el proveedor puede cancelar el servicio sin aviso", label: 1 },
  { text: "el cliente puede consultar una guía de ayuda", label: 0 },
  { text: "la cuenta ofrece un comprobante de pago", label: 0 },
];
const trainTable = document.querySelector("#entrenamiento-datos");
for (const [group, entries] of [["Entrenamiento", toyTrain], ["Prueba", toyTest]]) {
  for (const item of entries) {
    const row = document.createElement("tr");
    for (const value of [group, item.text, item.label ? "Revisar" : "Sin anotación"]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    trainTable.append(row);
  }
}
let trainedModel = null;
document.querySelector("#entrenar-boton").addEventListener("click", () => {
  trainedModel = ml.trainBernoulli(toyTrain);
  const predictions = toyTest.map((example) => ({
    ...example, score: ml.predictBernoulli(trainedModel, example.text),
  }));
  const scores = ml.confusion(predictions, .5);
  const testTable = document.querySelector("#nb-prueba");
  testTable.replaceChildren();
  for (const example of predictions) {
    const row = document.createElement("tr");
    const values = [example.text, example.label ? "Revisar" : "Sin anotación",
      number(example.score), example.score >= .5 ? "Revisar" : "Sin anotación"];
    for (const value of values) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    testTable.append(row);
  }
  document.querySelector("#nb-vocabulario").textContent = trainedModel.vocabulary.length;
  document.querySelector("#nb-casos").textContent = toyTest.length;
  document.querySelector("#nb-aciertos").textContent = scores.tp + scores.tn;
  document.querySelector("#nb-f1").textContent = number(scores.f1);
  document.querySelector("#entrenar-estado").textContent = "Entrenamiento terminado con ocho ejemplos.";
  document.querySelector("#entrenar-resultado").hidden = false;
  document.querySelector("#prediccion-resultado").textContent = "";
});
document.querySelector("#predecir-boton").addEventListener("click", () => {
  const text = document.querySelector("#frase").value.trim();
  const output = document.querySelector("#prediccion-resultado");
  if (!text) {
    output.textContent = "Escribe una oración para clasificar.";
    return;
  }
  const score = ml.predictBernoulli(trainedModel, text);
  output.textContent = score === null
    ? "Usa al menos una palabra presente en los textos de entrenamiento."
    : `Puntuación de revisar ${number(score)} · ${score >= .5 ? "Revisar" : "Sin anotación"}.`;
});

for (const button of document.querySelectorAll("[data-copy]")) {
  button.addEventListener("click", async () => {
    const content = document.getElementById(button.dataset.copy).textContent;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(content);
      else {
        const area = document.createElement("textarea");
        area.value = content;
        area.style.position = "fixed";
        area.style.left = "-10000px";
        document.body.append(area);
        area.select();
        const copied = document.execCommand("copy");
        area.remove();
        if (!copied) throw new Error("No se pudo copiar");
      }
      button.textContent = "Copiado";
    } catch {
      button.textContent = "Selecciona el código";
    }
    setTimeout(() => { button.textContent = "Copiar"; }, 2200);
  });
}

const glossary = [
  ["Algoritmo", "Procedimiento que ajusta un modelo a partir de datos. Naive Bayes, regresión logística y SVM lineal son ejemplos."],
  ["Anotación o etiqueta", "Respuesta asociada a un ejemplo. Puede indicar una materia, un artículo o una clase de revisión."],
  ["AP · precisión media", "Resumen de una curva precisión–exhaustividad calculado por escalones a través de varios umbrales."],
  ["Baseline o referencia", "Método sencillo que sirve como punto de comparación, como predecir siempre la clase más frecuente."],
  ["Binaria", "Clasificación que distingue dos clases posibles para cada ejemplo."],
  ["Calibración", "Relación entre puntuaciones probabilísticas y frecuencias observadas. Si se predice 0,8 muchas veces, una buena calibración espera cerca de 80 % de positivos en ese grupo."],
  ["Característica o variable · X", "Información que recibe el modelo. En texto puede ser el peso TF-IDF de una palabra."],
  ["CELEX", "Identificador de un documento jurídico de la Unión Europea. El año presente en el identificador puede diferir de su fecha de publicación."],
  ["Clase positiva", "Etiqueta elegida como interés al calcular VP, FP, FN, precisión y exhaustividad."],
  ["class_weight", "Opción para modificar el peso de los ejemplos de cada clase durante el ajuste. Balanced da más peso a las clases menos frecuentes."],
  ["Confusión · matriz", "Tabla que cruza etiquetas reales con predichas. En binaria contiene VP, FP, FN y VN."],
  ["Datos dispersos", "Representación eficiente cuando la mayoría de las posiciones son cero, como en una matriz grande de palabras."],
  ["Dataset", "Conjunto de ejemplos. Cada fila puede representar una oración, un contrato, un caso o una norma."],
  ["decision_function", "Método que devuelve puntuaciones de decisión en algunos modelos, como una SVM. Su escala no implica una probabilidad."],
  ["Desbalance", "Distribución desigual del número de ejemplos entre las clases o etiquetas."],
  ["Entrenamiento", "Partición usada para ajustar transformaciones y parámetros del modelo."],
  ["EuroVoc", "Tesauro multilingüe de la Unión Europea. Sus conceptos permiten etiquetar documentos por tema."],
  ["Etiqueta real", "Respuesta registrada en los datos que se compara con la predicción."],
  ["Exactitud o accuracy", "Proporción de decisiones correctas. Puede ocultar un mal resultado en clases raras."],
  ["Exhaustividad o recall", "De todos los positivos reales, la proporción que el modelo detectó. Es VP / (VP + FN)."],
  ["F1", "Métrica que combina precisión y recall. Se calcula como 2 × VP / (2 × VP + FP + FN)."],
  ["Falso negativo · FN", "Ejemplo positivo real que el modelo clasificó como negativo. Es una omisión."],
  ["Falso positivo · FP", "Ejemplo negativo real que el modelo clasificó como positivo. Es una falsa alerta."],
  ["fit", "Método que ajusta un transformador o modelo usando datos de entrenamiento."],
  ["Fuga de información", "Uso durante el ajuste o la elección de información que no estaría disponible en una evaluación o uso real."],
  ["Generalización", "Capacidad de mantener rendimiento en datos nuevos del contexto de interés."],
  ["Hiperparámetro", "Opción definida antes del ajuste, como la fuerza de regularización o el máximo de características."],
  ["IDF", "Peso que disminuye cuando una palabra aparece en muchos documentos de entrenamiento."],
  ["Macro", "Promedio que calcula la métrica para cada etiqueta y les da igual peso."],
  ["Micro", "Promedio que suma primero VP, FP y FN de todas las etiquetas antes de calcular la métrica."],
  ["Multiclase", "Cada ejemplo recibe una categoría entre tres o más categorías excluyentes."],
  ["Multietiqueta", "Cada ejemplo puede recibir ninguna, una o varias etiquetas a la vez."],
  ["N-grama", "Secuencia de N unidades consecutivas. «Sin aviso» es un bigrama de palabras."],
  ["Naive Bayes", "Familia de clasificadores probabilísticos que combina evidencias de características con supuestos de independencia."],
  ["One-vs-Rest", "Estrategia que aprende una decisión binaria para cada clase o etiqueta frente al resto."],
  ["Parámetro", "Valor aprendido durante el ajuste, como el peso de una palabra en un modelo lineal."],
  ["Pérdida", "Medida que el algoritmo intenta reducir al ajustar el modelo. La pérdida logística y hinge corresponden a métodos distintos."],
  ["Pipeline", "Secuencia de transformaciones y un modelo. Al hacer fit, cada paso aprende usando los datos recibidos."],
  ["Precisión", "De los ejemplos alertados como positivos, la proporción que era positiva. Es VP / (VP + FP)."],
  ["predict", "Método que devuelve la clase o etiquetas predichas por el modelo."],
  ["predict_proba", "Método que devuelve probabilidades del modelo para las clases. Deben evaluarse antes de interpretarse como riesgo calibrado."],
  ["Prueba", "Partición reservada para medir el rendimiento después de elegir modelo y umbral."],
  ["Regularización", "Restricción que limita la complejidad o magnitud de parámetros para ayudar a controlar el sobreajuste."],
  ["Regresión logística", "Clasificador lineal que aprende pesos y produce puntuaciones que pueden transformarse en probabilidades del modelo."],
  ["Semilla o random_state", "Valor que permite reproducir decisiones aleatorias, por ejemplo una división de datos."],
  ["SGD", "Descenso de gradiente estocástico, un método de optimización que puede ajustar varios modelos según la pérdida elegida."],
  ["Sobreajuste", "Ajuste excesivo a detalles de entrenamiento que puede reducir la calidad en datos nuevos."],
  ["Soporte", "Número de ejemplos reales que tienen una clase o etiqueta en el conjunto evaluado."],
  ["SVM lineal", "Clasificador que aprende una frontera lineal y favorece un margen amplio entre clases."],
  ["TF-IDF", "Representación que combina frecuencia de un término en un texto y menor peso para términos comunes en muchos textos."],
  ["Token", "Unidad de texto utilizada para construir características, por ejemplo una palabra."],
  ["Top-3", "Acierto en una tarea multiclase si la clase real está entre las tres puntuaciones más altas."],
  ["transform", "Método que aplica una transformación ya ajustada, por ejemplo convertir texto a la matriz TF-IDF aprendida."],
  ["Umbral", "Corte sobre una puntuación para decidir si se asigna una etiqueta o se genera una alerta."],
  ["Validación", "Partición usada para comparar configuraciones y elegir modelo o umbral antes de la prueba final."],
  ["Validación cruzada", "Evaluación que repite el ajuste en varias divisiones de desarrollo para observar la variación del rendimiento."],
  ["Verdadero negativo · VN", "Ejemplo negativo real que el modelo clasificó como negativo."],
  ["Verdadero positivo · VP", "Ejemplo positivo real que el modelo clasificó como positivo."],
];
const normalizeSearch = (text) => text.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function renderGlossary() {
  const query = normalizeSearch(document.querySelector("#buscar-termino").value.trim());
  const matches = glossary.filter(([term, definition]) => normalizeSearch(term + " " + definition).includes(query));
  const list = document.querySelector("#glosario-lista");
  list.replaceChildren();
  for (const [term, definition] of matches) {
    const title = document.createElement("dt");
    const description = document.createElement("dd");
    title.textContent = term;
    description.textContent = definition;
    list.append(title, description);
  }
  document.querySelector("#glosario-conteo").textContent =
    matches.length ? `${matches.length} términos disponibles.` : "No se encontraron términos. Prueba con otra palabra.";
}
document.querySelector("#buscar-termino").addEventListener("input", renderGlossary);
renderGlossary();

const questions = [
  {
    text: "Una cláusula y su anotación «revisar» forman un ejemplo supervisado. ¿Qué es la etiqueta?",
    options: ["La anotación «revisar».", "El nombre del archivo.", "La lista de bibliotecas instaladas."],
    answer: 0, lesson: "fundamentos",
    explanation: "La etiqueta es la respuesta conocida que el modelo aprende a predecir a partir de la entrada.",
  },
  {
    text: "Una norma puede tener simultáneamente las etiquetas comercio y medio ambiente. ¿Qué tarea es?",
    options: ["Binaria.", "Multiclase de una sola categoría.", "Multietiqueta."],
    answer: 2, lesson: "tipos",
    explanation: "En multietiqueta se pueden asignar varias categorías al mismo ejemplo.",
  },
  {
    text: "¿Con qué datos debe ajustar TF-IDF su vocabulario antes de evaluar?",
    options: ["Con entrenamiento.", "Con prueba.", "Con todos los datos juntos."],
    answer: 0, lesson: "representacion",
    explanation: "El vocabulario y el IDF se aprenden con entrenamiento y se reutilizan para transformar los datos reservados.",
  },
  {
    text: "Dos fragmentos del mismo contrato aparecen en entrenamiento y prueba. ¿Qué riesgo hay?",
    options: ["Que el modelo necesite menos memoria.", "Que la evaluación se beneficie de contenido repetido.", "Que desaparezcan las etiquetas."],
    answer: 1, lesson: "particiones",
    explanation: "Los fragmentos relacionados pueden compartir fórmulas. Agruparlos ayuda a estimar rendimiento en contratos nuevos.",
  },
  {
    text: "Si reduces el umbral de alerta, ¿qué suele suceder?",
    options: ["Se activan más alertas.", "Se entrena otro modelo.", "Se garantizan menos falsos positivos."],
    answer: 0, lesson: "algoritmos",
    explanation: "Al bajar el corte, más puntuaciones lo superan. Esto puede aumentar tanto la recuperación como las falsas alertas.",
  },
  {
    text: "El modelo encuentra 8 de 10 cláusulas anotadas. ¿Cuál es la exhaustividad?",
    options: ["0,20", "0,80", "No se puede calcular sin conocer los verdaderos negativos."],
    answer: 1, lesson: "metricas",
    explanation: "Recall o exhaustividad es VP / (VP + FN), que aquí es 8 / 10.",
  },
  {
    text: "¿Qué resume el F1 macro multietiqueta?",
    options: ["El promedio del F1 por etiqueta, con igual peso.", "Solo la categoría más frecuente.", "La proporción de palabras desconocidas."],
    answer: 0, lesson: "multietiqueta",
    explanation: "Macro calcula el F1 de cada etiqueta y después los promedia con igual peso.",
  },
  {
    text: "En el laboratorio de Naive Bayes, ¿qué ejemplos ajustan las probabilidades de las palabras?",
    options: ["Los cuatro ejemplos de prueba.", "La oración nueva escrita al final.", "Los ocho ejemplos de entrenamiento."],
    answer: 2, lesson: "entrenar",
    explanation: "Las frecuencias y el vocabulario se aprenden con entrenamiento; los cuatro textos de prueba se reservan para evaluar.",
  },
  {
    text: "¿Qué hace un Pipeline con TF-IDF y un clasificador al ejecutar fit sobre entrenamiento?",
    options: ["Ajusta la representación y después el clasificador con esos datos.", "Evalúa automáticamente en un conjunto de prueba externo.", "Convierte una tarea binaria en multietiqueta."],
    answer: 0, lesson: "python",
    explanation: "El pipeline encadena el ajuste del vectorizador y el del clasificador sin necesitar información de prueba.",
  },
  {
    text: "Un artículo solo aparece en cinco casos de prueba. ¿Cómo leer su F1?",
    options: ["Como garantía de rendimiento futuro.", "Junto con su soporte pequeño y otros errores.", "Como exactitud de todos los artículos."],
    answer: 1, lesson: "interpretar",
    explanation: "Con pocos casos, cada error afecta mucho a la métrica. El soporte ayuda a dimensionar la evidencia.",
  },
];
const questionContainer = document.querySelector("#evaluacion-preguntas");
questions.forEach((question, index) => {
  const fieldset = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = question.text;
  fieldset.append(legend);
  question.options.forEach((option, optionIndex) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "radio";
    input.name = `pregunta-${index}`;
    input.value = String(optionIndex);
    label.append(input, document.createTextNode(option));
    fieldset.append(label);
  });
  const feedback = document.createElement("div");
  feedback.className = "answer-explanation";
  feedback.hidden = true;
  fieldset.append(feedback);
  questionContainer.append(fieldset);
});
const finalForm = document.querySelector("#evaluacion");
finalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  let correct = 0;
  let answered = 0;
  questions.forEach((question, index) => {
    const fieldset = questionContainer.children[index];
    const selected = fieldset.querySelector(`input[name="pregunta-${index}"]:checked`);
    const feedback = fieldset.querySelector(".answer-explanation");
    const isCorrect = selected && Number(selected.value) === question.answer;
    if (selected) answered += 1;
    if (isCorrect) correct += 1;
    feedback.replaceChildren();
    const message = document.createElement("span");
    const status = !selected ? "Sin responder. " : isCorrect ? "Correcto. " : "Revisa esta idea. ";
    message.textContent = status + question.explanation + " ";
    feedback.append(message, makeButton("Repasar lección", "text-button", "go", question.lesson));
    feedback.hidden = false;
  });
  const result = document.querySelector("#evaluacion-resultado");
  result.textContent = `Respondiste ${answered} de ${questions.length}. Tienes ${correct} respuestas correctas. Revisa las explicaciones y vuelve a intentarlo cuando quieras.`;
  result.hidden = false;
});
finalForm.addEventListener("reset", () => {
  document.querySelector("#evaluacion-resultado").hidden = true;
  for (const feedback of questionContainer.querySelectorAll(".answer-explanation")) feedback.hidden = true;
});
