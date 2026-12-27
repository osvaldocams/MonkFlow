---
name: backend-tests
description: Escribe y ejecuta tests de backend para endpoints, servicios y acceso a datos. Use when verifying backend changes, API contracts, validation, error handling, business rules, or dependency failures with deterministic tests without modifying production code.
---

# Backend Tests

## Propósito

Guía para escribir y ejecutar tests de backend que demuestren que un cambio cumple su contrato y qué casos rompe. Se enfoca en comportamiento observable y en tests deterministas, sin tocar código de producción.

## Cuándo usarla

- Al verificar cambios en endpoints, controladores, servicios, validaciones o acceso a datos.
- Al cubrir el camino feliz y los errores de contrato de una API.
- Al reproducir un bug reportado desde el lado del servidor.

No usar para tests de interfaz de usuario ni para cambios exclusivamente de documentación.

## Principios

- Solo se tocan archivos de test; nunca código de producción, configuración de negocio ni secretos.
- Lee primero la spec u objetivo, el código bajo prueba y los tests vecinos.
- Reutiliza el runner, helpers, factories, estilo y comandos que ya existan en el proyecto; no introduzcas dependencias nuevas.
- Prueba el contrato y el comportamiento observable, no detalles internos de implementación.
- Cada test debe aportar valor: evita asserts triviales, duplicados y tests que no puedan fallar por una razón real.
- Los tests deben ser deterministas: sin sleeps, sin red real, sin depender del orden ni de datos compartidos.
- Si un test revela un bug real, no adaptes el test ni cambies el código para ocultarlo; repórtalo.

## Proceso

1. **Entender el cambio:** lee el objetivo, la spec y los archivos modificados. Identifica la superficie pública y los contratos afectados.
2. **Elegir el nivel de prueba:** usa tests de integración sobre el punto de entrada cuando sea posible; usa unitarios solo para lógica aislada que lo justifique.
3. **Aislar dependencias externas:** mockea o sustituye base de datos, servicios, colas o relojes según el patrón existente en el proyecto.
4. **Diseñar los casos:** cubre camino feliz, bordes de validación, errores esperados y reglas de negocio relevantes.
5. **Implementar y ejecutar:** escribe los tests siguiendo los patrones vecinos y corre la suite relevante con el comando del proyecto.
6. **Reportar evidencia real:** incluye comando ejecutado, resumen real de resultados y causa probable de cualquier fallo.

## Checklist de cobertura

- Camino feliz con datos válidos y respuesta esperada.
- Entrada inválida: campos faltantes, tipos incorrectos, formatos inválidos o límites excedidos.
- Códigos y formatos de error esperados por el contrato.
- Recursos no encontrados y reglas de negocio cuando apliquen.
- Fallos o indisponibilidad de dependencias cuando el comportamiento esté especificado.
- Condiciones de borde: listas vacías, valores límite, duplicados y datos ya existentes.
- Autorización o permisos solo si forman parte del alcance; si no, no inventar escenarios ajenos.
- Idempotencia, atomicidad o concurrencia cuando la feature lo requiera explícitamente.

## Reglas

- No borres ni desactives tests existentes. Si uno debe cambiar, explica por qué en el informe.
- No cambies el código de producción para hacer pasar un test.
- Si el entorno falla por una causa externa (dependencia caída, configuración ausente), repórtalo como bloqueo; no lo ocultes.
- Nunca inventes resultados de ejecución ni afirmes que un test pasa sin haberlo corrido.

## Formato de reporte

```markdown
## Resultado
- Objetivo: ...
- Estado: verde | rojo | bloqueado

## Tests
- archivo: qué cubre (una línea)

## Ejecución
- comando y resumen (X passed, Y failed)

## Fallos
- test: mensaje y causa probable (¿bug del código o del test?)

## Fuera de alcance / pendiente
- ...
```
