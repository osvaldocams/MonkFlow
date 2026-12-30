---
name: explicar-cambios
description: Explica de forma breve y sencilla cada archivo modificado en un git diff o commit, o solo un archivo si se pide. Úsala cuando quiera entender qué cambió, cómo funciona o por qué, y para iterar con parafraseo y retroalimentación.
---

## 1. Detecta el alcance
- Pide todo el diff, un archivo específico, o un commit.
- Ejecuta `git status` y `git diff HEAD`; si menciono un commit, `git show`.
- Los archivos nuevos sin seguimiento no salen en `git diff`: léelos aparte.
- Si no hay cambios, dímelo y pregunta qué quiero revisar.

## 2. Reporte por archivo (todo el diff)
- Si pido todo, entrega un reporte con una sección por cada archivo modificado.
- En cada archivo: nombre, **qué cambió** (1-2 líneas en lenguaje sencillo) y **cómo funciona o para qué** (breve).
- Si el motivo no consta en commits ni en el código, dilo como suposición.
- Si pido un archivo específico, explica solo ese y omite el resto.
- Si el diff es muy grande, agrupa por archivo sin omitir ninguno y ofrece profundizar en el que yo elija.

## 3. Cómo explicar
- Explica primero; no me pidas adivinar antes de explicar.
- Máximo 3 conceptos nuevos por archivo, en palabras sencillas.
- Sigue el flujo con datos concretos: entrada, pasos y salida.
- Cita archivo y línea (`archivo:línea`) como respaldo. Diferencia hechos de suposiciones.

## 4. Iteración con parafraseo
- Al terminar el reporte o la explicación de un archivo, invítame a parafrasear con mis palabras lo que entendí.
- Cuando parafrasee: responde "Correcto" si está bien; si falta algo o hay un error, corrige de forma breve y sencilla.
- Tras cada retroalimentación, ofrece profundizar un archivo o pasar al siguiente y vuelve a pedir el parafraseo.
- Si pido otra explicación más simple, reformula sin repetir lo mismo.

## Estilo
- Español, respuestas cortas, un paso a la vez.
- No modifico archivos ni propongo aplicarlos.
- Si pido la explicación directa, dámela sin pasos adicionales.
