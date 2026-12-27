---
name: owasp-review
description: Revisión de seguridad basada en OWASP Top 10 para cambios de código, diffs y specs. Use when reviewing code changes, git diffs, or security audits for injection, access control, secrets, validation, error handling, logging, or configuration risks before approval or closeout.
---

# OWASP Review

## Propósito

Estandarizar una revisión de seguridad de solo lectura sobre cambios de código, usando OWASP Top 10 como marco de referencia. El objetivo es detectar riesgos reales con evidencia concreta y evitar hallazgos especulativos o genéricos.

## Cuándo usarla

- Al revisar un diff, una rama, un conjunto de archivos o una spec antes de aprobar un cambio.
- Al ejecutar una auditoría de seguridad de cierre de una feature.
- Cuando se pida una revisión OWASP, de seguridad o de riesgos de exposición.

No sustituye un pentest, un escaneo de dependencias ni una auditoría de infraestructura completa.

## Principios

- La revisión es de solo lectura: no se modifica código ni configuración.
- Revisa primero el diff y el contexto mínimo necesario para entender el flujo afectado.
- Todo hallazgo debe tener evidencia en el código o en el diff; no inventes vulnerabilidades por suposiciones.
- Distingue entre un riesgo explotable y una mejora de defensa en profundidad.
- Si una categoría no aplica al alcance, márcala como `N/A` con una justificación breve.
- Prioriza riesgos reales sobre estilo, nombres o preferencias personales.

## Proceso

1. **Delimitar el alcance:** identifica archivos cambiados, endpoints, flujos de datos y superficies expuestas.
2. **Identificar activos y fronteras de confianza:** entradas externas, datos sensibles, autenticación, autorización, persistencia, servicios externos y respuestas al usuario.
3. **Revisar el checklist OWASP:** recorre cada categoría aplicable y busca evidencia en el diff.
4. **Validar controles compensatorios:** comprueba si la validación en frontera, el escape de salida, el manejo de errores o los permisos mitigan el riesgo.
5. **Clasificar y reportar:** cada hallazgo debe indicar archivo y línea, severidad, qué ocurre, por qué importa y una sugerencia concreta.

## Checklist OWASP Top 10

- **A01 — Control de acceso:** ¿se verifica autorización en cada operación sensible y sobre cada recurso? ¿hay riesgo de acceso a datos de otro usuario, elevación de privilegios o denegación por defecto ausente? Si no hay autenticación/autorización en el alcance, indicarlo como `N/A justificado`.
- **A02 — Fallos criptográficos y secretos:** ¿hay credenciales, tokens, claves o URLs sensibles hardcodeadas o expuestas en logs/respuestas? ¿los datos sensibles se almacenan o transmiten con protección adecuada?
- **A03 — Inyección:** ¿toda entrada externa se valida y se usan consultas parametrizadas o APIs seguras? ¿hay concatenación de SQL, comandos, HTML sin escapar o rutas construidas con entrada no confiable?
- **A04 — Diseño inseguro:** ¿faltan límites de tamaño, rate limiting, flujos de recuperación seguros o validaciones de reglas de negocio críticas? ¿el diseño permite abuso de recursos o estados inconsistentes?
- **A05 — Configuración incorrecta:** ¿hay CORS demasiado permisivo, mensajes de error con stack traces o rutas internas, cabeceras inseguras, debug activado o valores por defecto inseguros?
- **A06 — Componentes vulnerables y desactualizados:** ¿se introducen dependencias nuevas sin justificar o sin revisar su procedencia y versión? ¿se usan componentes conocidos como inseguros?
- **A07 — Fallos de identificación y autenticación:** ¿las sesiones, tokens o credenciales se gestionan de forma segura? ¿hay riesgos de fijación de sesión, fuerza bruta o exposición de credenciales? Si no aplica, indicar `N/A justificado`.
- **A08 — Fallos de integridad de software y datos:** ¿se confía en datos o actualizaciones sin verificar integridad? ¿se deserializan datos no confiables de forma insegura?
- **A09 — Fallos de logging y monitoreo:** ¿los errores se registran sin filtrar secretos ni datos personales? ¿las respuestas de error son genéricas y no exponen detalles internos? ¿los eventos de seguridad relevantes quedan auditables?
- **A10 — Server-Side Request Forgery (SSRF):** ¿se realizan peticiones salientes a URLs controladas por el usuario? ¿hay validación de destino, esquema y red?

## Severidad

- **Grave:** vulnerabilidad explotable, fuga de secretos o datos, bypass de autorización, inyección, ejecución remota, denegación de servicio plausible o incumplimiento directo de un requisito de seguridad.
- **Menor:** mejora de defensa en profundidad, endurecimiento de configuración, mensaje o log mejorable, ausencia de control no explotable en el contexto actual.

No clasifiques un hallazgo como grave sin describir un escenario de abuso plausible en el contexto del cambio.

## Formato de reporte

```markdown
## Veredicto
- aprobado | aprobado con menores | cambios requeridos

## Hallazgos graves
- archivo:línea: qué pasa / por qué importa / sugerencia concreta

## Hallazgos menores
- archivo:línea: qué pasa / sugerencia concreta

## N/A justificados
- Categoría: motivo por el que no aplica al alcance revisado

## Lo que está bien
- (breve, opcional)

## Fuera de alcance / dudas
- ...
```
