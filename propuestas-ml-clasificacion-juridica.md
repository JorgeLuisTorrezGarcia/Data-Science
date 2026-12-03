# Propuestas de proyectos de clasificación supervisada en derecho

| Proyecto | Tipo de clasificación | Idioma | Dificultad estimada |
| --- | --- | --- | --- |
| [Detección de cláusulas para revisión](01-deteccion-clausulas/clausulas_para_revision.ipynb) | Binaria | Inglés | Inicial |
| [Clasificación temática de sentencias](02-clasificacion-sentencias/materias_de_sentencias.ipynb) | Multiclase, 14 categorías | Inglés | Intermedia |
| [Clasificación de cláusulas contractuales](03-clasificacion-clausulas/clausulas_contractuales.ipynb) | Multiclase, 100 categorías | Inglés | Intermedia |
| [Etiquetado de legislación europea](04-etiquetado-legislacion-europea/legislacion_europea.ipynb) | Multietiqueta | Español | Intermedia |
| [Clasificación de hechos en casos de derechos humanos](05-derechos-humanos/hechos_derechos_humanos.ipynb) | Multietiqueta | Inglés | Avanzada |

## 1. Detectar cláusulas que merecen revisión

**Pregunta de investigación.** ¿Qué proporción de las cláusulas anotadas como potencialmente abusivas puede recuperar un clasificador sin saturar al revisor con falsos positivos?

- **Datos y etiquetas.** LexGLUE, configuración `unfair_tos`. Hay 9.414 oraciones de términos de servicio. Derivar la etiqueta binaria de `labels`: 1 cuando la lista contiene al menos una de las ocho categorías anotadas y 0 cuando está vacía. [Visor de UNFAIR-ToS en Hugging Face](https://huggingface.co/datasets/coastalcph/lex_glue/viewer/unfair_tos)
- **Experimento.** Comparar una referencia de clase mayoritaria, Naive Bayes multinomial con conteos y regresión logística con TF-IDF. Usar las particiones publicadas y comprobar el solapamiento de plantillas. Si se recupera el contrato de origen, medir también el rendimiento en contratos completos reservados.
- **Evaluación.** Medir precisión, exhaustividad y área bajo la curva precisión-exhaustividad para la clase positiva. Elegir en validación el umbral según cuántas alertas pueda revisar una persona.
- **Entregable.** Notebook con curva de precisión-exhaustividad y ejemplos de alertas acertadas y erróneas. La etiqueta sirve para priorizar revisión humana.

## 2. Clasificar sentencias por materia

**Pregunta de investigación.** ¿Cuánta información se pierde al clasificar una sentencia a partir de sus primeros párrafos?

- **Datos y etiquetas.** Las 7.800 opiniones modernas de LexGLUE cubren 13 materias del catálogo de la Corte Suprema de Estados Unidos. El cuaderno las complementa con 900 opiniones históricas etiquetadas por la Supreme Court Database para entrenar y evaluar también la decimocuarta materia, acción privada. [SCOTUS en Hugging Face](https://huggingface.co/datasets/coastalcph/lex_glue/viewer/scotus) · [Libro de códigos de SCDB](https://scdb.la.psu.edu/online-codebook/issue/)
- **Experimento.** Comparar regresión logística y SVM lineal con TF-IDF sobre el texto completo y sobre los primeros diez párrafos. Usar las mismas particiones para las cuatro variantes y medir el efecto de retirar encabezados estandarizados.
- **Evaluación.** Usar F1 macro como métrica principal, F1 y soporte por materia, y una matriz de confusión. Revisar dónde se confunden materias cercanas.
- **Entregable.** Notebook con comparación por longitud y demostración de etiquetado temático de sentencias ya publicadas.

## 3. Identificar el tipo de cláusula contractual

**Pregunta de investigación.** ¿Los n-gramas de caracteres ayudan a reconocer una misma cláusula cuando cambia su redacción?

- **Datos y etiquetas.** LexGLUE, configuración `ledgar`. Contiene 80.000 cláusulas de contratos procedentes de archivos públicos de la SEC de Estados Unidos. Cada cláusula tiene una de 100 etiquetas temáticas, entre ellas confidencialidad, arbitraje y terminación. [LEDGAR en Hugging Face](https://huggingface.co/datasets/coastalcph/lex_glue/viewer/ledgar)
- **Experimento.** Comparar TF-IDF de palabras y de caracteres con regresión logística y SVM lineal. Auditar duplicados y reportar una evaluación adicional excluyendo del conjunto de prueba las copias exactas presentes en entrenamiento. Agrupar por contrato si se recupera su identificador.
- **Evaluación.** Medir F1 macro y F1 por categoría. Añadir exactitud top-3 si la interfaz permite mostrar tres categorías sugeridas.
- **Entregable.** Notebook que acepte un párrafo y muestre sus categorías sugeridas, con ejemplos de paráfrasis y errores.

## 4. Etiquetar legislación europea en español

**Pregunta de investigación.** ¿Qué temas de EuroVoc resultan más difíciles de recuperar cuando el modelo se evalúa en normas publicadas después de las de entrenamiento?

- **Datos y etiquetas.** MultiEURLEX en español, disponible en la colección `jfrenz/legalglue`. La ficha publica 52.785 ejemplos de entrenamiento, 5.000 de validación y 5.000 de prueba para español. Cada documento se identifica por `celex_id`. El cuaderno utiliza los 21 dominios del primer nivel de EuroVoc. [LegalGLUE en Hugging Face](https://huggingface.co/datasets/jfrenz/legalglue)
- **Experimento.** Empezar con TF-IDF y regresión logística uno contra el resto. Comparar con SVM lineal uno contra el resto. Usar la partición publicada, confirmar su orden temporal si se dispone de fechas y comprobar que ningún `celex_id` cruce particiones. Ajustar los umbrales en validación.
- **Evaluación.** Reportar F1 micro y macro, con métricas por dominio y por frecuencia de etiqueta. El cuaderno compara años obtenidos de CELEX y explica su diferencia respecto de la fecha de publicación.
- **Entregable.** Buscador de normas por etiquetas predichas y análisis de errores en conceptos poco frecuentes.

## 5. Clasificar hechos en casos de derechos humanos

**Pregunta de investigación.** ¿Qué artículos del Convenio Europeo de Derechos Humanos se pueden identificar con mayor fiabilidad a partir de la sección de hechos?

- **Datos y etiquetas.** LexGLUE, configuración `ecthr_a`. Contiene 11.000 casos. La entrada es una lista de párrafos de hechos y la salida contiene los artículos cuya vulneración declaró el tribunal dentro del conjunto de diez artículos evaluados. Una lista vacía indica ausencia de etiquetas positivas en ese conjunto. [ECtHR A en Hugging Face](https://huggingface.co/datasets/coastalcph/lex_glue/viewer/ecthr_a)
- **Experimento.** Comparar una regresión logística uno contra el resto sobre TF-IDF de todos los párrafos con una variante que usa el mismo modelo para puntuar párrafos por separado y agrega la puntuación máxima por artículo. Examinar errores y ejemplos de hechos.
- **Evaluación.** Usar F1 micro y macro, precisión y exhaustividad por artículo, y revisar los falsos positivos en casos con etiqueta vacía. Elegir los umbrales en validación.
- **Entregable.** Notebook de análisis retrospectivo con ejemplos de hechos anotados y errores. La evaluación se refiere a hechos redactados en sentencias publicadas.

## Cómo empezar

Si quieres practicar primero un flujo completo de clasificación binaria en CPU, empieza por **UNFAIR-ToS**. Si prefieres que el primer proyecto sea judicial, elige **SCOTUS**. Si el idioma español es prioritario, elige **MultiEURLEX**.

1. Registra la configuración y revisión del dataset. Inspecciona el esquema, el soporte de cada clase y la licencia de la fuente antes de redistribuir ejemplos.
2. Ajusta TF-IDF y entrena los modelos en entrenamiento. Usa validación para elegir hiperparámetros y umbrales. Reserva la prueba para la evaluación final.
3. Publica un notebook reproducible con una referencia sencilla, una tabla comparativa y un análisis de errores. Si cambias la partición por duplicados o grupos, documenta el cambio y reporta esa evaluación por separado.
