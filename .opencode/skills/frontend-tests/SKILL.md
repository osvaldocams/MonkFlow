---
name: frontend-tests
description: Escribe y ejecuta tests de frontend para componentes, páginas y flujos de interfaz. Use when verifying loading, empty, error and success states, user interactions, forms, accessibility, or navigation with deterministic tests without modifying production code.
---

# Frontend Tests

## Propósito

Guía para escribir y ejecutar tests de interfaz que demuestren el comportamiento visible para el usuario. Prioriza accesibilidad, interacción y estados de la UI por encima de detalles de implementación.

## Cuándo usarla

- Al verificar cambios en componentes, páginas, hooks de UI o flujos de navegación.
- Al cubrir estados de carga, vacío, error y éxito.
- Al probar interacciones, formularios, validaciones visibles o comportamiento accesible.

No usar para tests de backend puro ni para cambios que no afecten la interfaz.

## Principios

- Solo se tocan archivos de test; nunca código de producción ni configuración de negocio.
- Lee primero la spec u objetivo, el componente o flujo bajo prueba y los tests vecinos.
- Reutiliza el runner, helpers de render, mocks, providers y estilo que ya existan en el proyecto; no introduzcas dependencias nuevas.
- Consulta la UI por rol, texto accesible, etiqueta o nombre; evita selectores por clases CSS o estructura interna.
- Prueba comportamiento y resultado visible, no estado interno ni detalles de implementación.
- Prefiere interacciones reales del usuario sobre disparar eventos internos cuando el proyecto lo permita.
- Los tests deben ser deterministas: sin sleeps, sin red real, sin depender del orden ni de datos compartidos.
- Si un test revela un bug real, no adaptes el test ni cambies el código para ocultarlo; repórtalo.

## Proceso

1. **Entender el cambio:** lee el objetivo, la spec y los archivos modificados. Identifica el flujo de usuario y los estados esperados.
2. **Elegir el nivel de prueba:** renderiza la página o componente en el nivel más alto que siga siendo rápido y aislado; usa tests unitarios para piezas puras.
3. **Aislar dependencias:** mockea la capa de red, hooks de datos o servicios externos en el borde, usando el patrón existente en el proyecto.
4. **Preparar providers y limpieza:** envuelve el componente con los providers mínimos necesarios y asegura limpieza entre tests.
5. **Diseñar los casos:** cubre estados y flujos relevantes, incluyendo bordes y errores visibles.
6. **Ejecutar y reportar:** corre la suite relevante con el comando del proyecto y reporta resultados reales.

## Checklist de cobertura

- Estado inicial o de carga.
- Estado vacío cuando aplique.
- Estado de error con mensaje controlado y sin detalles técnicos.
- Estado de éxito con la información esperada.
- Interacciones del usuario: clic, escritura, selección, envío y navegación.
- Formularios: validación visible, campos requeridos, envío válido y errores.
- Elementos deshabilitados, etiquetas accesibles y foco cuando sean parte del comportamiento.
- Estados derivados: filtros, selección, apertura/cierre de menús o diálogos si aplican.
- Cambios de UI tras una acción o respuesta remota.

## Reglas

- No borres ni desactives tests existentes. Si uno debe cambiar, explica por qué en el informe.
- No cambies el código de producción para hacer pasar un test.
- No dependas de textos frágiles ni de detalles visuales si existe una consulta accesible más estable.
- Si el entorno falla por una causa externa, repórtalo como bloqueo; no lo ocultes.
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
