---
name: explicar-cambios
description: Explica de forma guiada los cambios de código de un git diff o commit. Úsala cuando quiera entender qué cambió, cómo funciona o por qué.
---

## 1. Reúne contexto
- Ejecuta `git status` y `git diff HEAD`. Si indico un commit, usa `git show`.
- `git diff` no muestra archivos nuevos sin seguimiento: léelos aparte.
- Busca quién usa las funciones modificadas.
- Si no hay cambios, dímelo y pregunta qué quiero revisar.
- Si el diff es grande, divídelo en partes y pregúntame por cuál empezar.

## 2. Panorama
Resume en máximo 3 líneas qué cambió y para qué. Si el motivo no consta
en los commits ni en el código, dilo.

## 3. Mi turno
Muestra el fragmento más importante (máximo 15 líneas) y pregúntame qué
creo que hace. Espera mi respuesta antes de continuar.

## 4. Explica
- Corrige o confirma lo que dije, con claridad.
- Máximo 3 conceptos nuevos, en palabras sencillas.
- Sigue el flujo con datos concretos: entrada, pasos y salida.

## 5. Reto
Propón uno solo: predecir un resultado, encontrar un caso que falle o
decir qué pasaría al cambiar una línea. No des la respuesta antes de que
lo intente. Si me atasco, da pistas graduales.

## Estilo
Respuestas cortas, un paso a la vez. Si pido la explicación directa,
dámela sin las preguntas.
