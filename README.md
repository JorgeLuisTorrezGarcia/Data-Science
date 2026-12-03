# Data-Science
Proyectos de machine learning realizados

## Clasificación supervisada en derecho

¿Qué perderías al pasar por alto una cláusula? ¿Bastan diez párrafos para reconocer la materia de una sentencia? Cada cuaderno plantea una pregunta, entrena modelos con textos jurídicos en español o inglés y permite contrastar la respuesta con datos de prueba. Las explicaciones y los ejercicios están en español.

### Guía interactiva para empezar desde cero

La [guía interactiva de clasificación supervisada](00-guia-interactiva-ml/index.html) explica los conceptos y bibliotecas necesarios para estudiar los cinco proyectos. Incluye un laboratorio de TF-IDF, una matriz de confusión con umbral ajustable, un clasificador entrenable en el navegador, un glosario y una autoevaluación.

Para usarla, descarga o clona este repositorio completo y abre `00-guia-interactiva-ml/index.html` en tu navegador. La guía y sus ejercicios funcionan sin instalar dependencias ni conectarse a Internet. Los enlaces a fuentes externas y la descarga inicial de datos para los notebooks requieren conexión.

| Cuaderno | Qué puedes experimentar | Recursos visuales |
| --- | --- | --- |
| [Detección de cláusulas para revisión](01-deteccion-clausulas/clausulas_para_revision.ipynb) | Cambia el cupo de revisión y observa cuántas alertas y omisiones produce. | [Presupuesto de revisión](01-deteccion-clausulas/recursos/presupuesto_de_revision.png) · [Curva de precisión y exhaustividad](01-deteccion-clausulas/recursos/precision_exhaustividad.png) |
| [Clasificación temática de sentencias](02-clasificacion-sentencias/materias_de_sentencias.ipynb) | Compara el texto completo y diez párrafos, con y sin la cabecera, para predecir 14 materias. | [Efecto de la longitud y la cabecera](02-clasificacion-sentencias/recursos/longitud_y_cabecera.png) · [Matriz de confusión](02-clasificacion-sentencias/recursos/matriz_de_materias.png) |
| [Clasificación de cláusulas contractuales](03-clasificacion-clausulas/clausulas_contractuales.ipynb) | Prueba dos paráfrasis y comprueba si la etiqueta esperada aparece entre tres sugerencias de un catálogo de 100. | [Palabras y caracteres](03-clasificacion-clausulas/recursos/palabras_y_caracteres.png) · [Confusiones frecuentes](03-clasificacion-clausulas/recursos/confusiones_frecuentes.png) |
| [Etiquetado de legislación europea](04-etiquetado-legislacion-europea/legislacion_europea.ipynb) | Asigna varios dominios EuroVoc a normas en español y busca documentos por tema sugerido. | [Resultados por dominio](04-etiquetado-legislacion-europea/recursos/rendimiento_por_dominio.png) · [Resultados por año CELEX](04-etiquetado-legislacion-europea/recursos/rendimiento_por_anio.png) |
| [Hechos en casos de derechos humanos](05-derechos-humanos/hechos_derechos_humanos.ipynb) | Compara el análisis del caso completo con la puntuación máxima de sus párrafos. | [Resultados por artículo](05-derechos-humanos/recursos/comparacion_por_articulo.png) · [Resultados por longitud](05-derechos-humanos/recursos/comparacion_por_longitud.png) |

### Ejecutar los cuadernos

Desde la raíz del repositorio, con un entorno de Python 3.12 activo, instala las dependencias y abre JupyterLab.

```bash
python -m pip install -r requirements.txt
python -m jupyterlab
```

Abre un cuaderno y elige **Run → Run All Cells**. Se ejecuta en CPU y descarga de Hugging Face la revisión fijada de los datos la primera vez. El proyecto de legislación descarga aproximadamente 230 MB. Las figuras se regeneran en la carpeta `recursos` correspondiente. En GitHub puedes consultar los cuadernos con las salidas guardadas.

El proyecto de sentencias incluye una muestra histórica de 900 opiniones. Aporta ejemplos etiquetados de acción privada, una materia ausente en los archivos modernos de LexGLUE. El cuaderno documenta la procedencia, las licencias, los criterios de selección y los resultados por colección. [Muestra histórica](02-clasificacion-sentencias/recursos/muestra_historica.parquet) · [Script de reconstrucción](02-clasificacion-sentencias/preparar_historico.py)
