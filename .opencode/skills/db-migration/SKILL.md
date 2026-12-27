---
name: db-migration
description: Implementa cambios de esquema de base de datos mediante migraciones versionadas y seeds idempotentes. Use when adding tables, columns, relations, constraints, indexes, seed data or database schema changes, including compatibility with existing data and local verification.
---

# DB Migration

## Propósito

Guía para implementar cambios de modelo de datos de forma segura, reproducible y compatible con los datos existentes, usando migraciones versionadas y seeds idempotentes.

## Cuándo usarla

- Al añadir o modificar tablas, columnas, relaciones, constraints, índices o tipos de datos.
- Al crear o actualizar seeds y datos base.
- Al preparar una feature que requiere cambios persistentes de esquema.

No usar para consultas ad hoc, cambios manuales en una base de datos local ni modificaciones de datos no versionadas.

## Principios

- Lee primero la spec u objetivo, el modelo de datos actual, las migraciones previas y los helpers del proyecto.
- Respeta las herramientas, convenciones de nombres, tipos y comandos que ya existan en el proyecto; no introduzcas dependencias nuevas sin permiso.
- Nunca edites una migración ya aplicada: crea una nueva.
- Haz cambios incrementales y, cuando sea posible, compatibles con los datos existentes.
- Cuida los tipos y la precisión del dominio; respeta zonas horarias, valores nulos, defaults y restricciones ya establecidas.
- Los seeds deben ser idempotentes: ejecutarlos varias veces no debe duplicar datos ni sobrescribir cambios sin intención.
- No incluyas secretos, credenciales ni datos personales reales en migraciones o seeds.
- Los cambios destructivos (borrar tablas, columnas o datos) requieren justificación explícita y una estrategia de compatibilidad o rollback.

## Proceso

1. **Entender el requisito:** identifica entidades, relaciones, invariantes y datos que ya podrían existir.
2. **Diseñar el cambio:** define tablas, columnas, tipos, nulabilidad, defaults, claves, índices y constraints. Evalúa el impacto sobre datos existentes.
3. **Actualizar el modelo:** modifica el esquema o modelo de datos en el código siguiendo las convenciones del proyecto.
4. **Crear la migración:** genera o escribe una migración nueva con la herramienta del proyecto y revisa el SQL o cambio resultante.
5. **Aplicar y verificar en local:** levanta las dependencias necesarias, aplica la migración y comprueba que el esquema y los datos quedan como se esperan.
6. **Crear o actualizar el seed:** si aplica, hazlo idempotente y ejecutable desde un comando del proyecto.
7. **Verificar la feature:** ejecuta los comandos de migración, seed, verificación de base de datos, build y tests relevantes que existan en el proyecto.
8. **Reportar:** entrega evidencia real de comandos ejecutados y de cualquier bloqueo o riesgo.

## Checklist

- Claves primarias, claves foráneas, restricciones de unicidad y nulabilidad definidas según la spec.
- Defaults y timestamps coherentes con las convenciones existentes.
- Índices añadidos cuando el patrón de consulta lo justifique.
- Compatibilidad con filas existentes: backfill, columnas opcionales o migración por pasos cuando aplique.
- Tipos y precisión adecuados para importes, fechas, textos y enumeraciones.
- Migración reproducible y revisada antes de aplicarla.
- Seed idempotente, sin datos sensibles y con valores claramente identificables como datos base o de ejemplo.
- Estrategia explícita para cambios destructivos o pérdida de datos.
- Comandos de verificación ejecutados y reportados.

## Reglas

- Solo modifica los archivos permitidos en el encargo; si el cambio exige tocar otra zona, repórtalo.
- No edites tests si pertenecen a otro rol o zona asignada.
- No ejecutes migraciones contra entornos no autorizados ni borres datos sin instrucción explícita.
- Si la migración generada parece incorrecta o inesperada, detente y repórtalo en lugar de forzarla.
- Si falta información sobre el modelo, los datos existentes o la estrategia de compatibilidad, detente y repórtalo.
- No inventes resultados de comandos ni referencias a herramientas que el proyecto no tenga.

## Formato de reporte

```markdown
## Resultado
- Objetivo: ...
- Estado: hecho | parcial | bloqueado

## Archivos
- ruta: qué cambió (una línea)

## Verificación
- comandos ejecutados y su resultado

## Riesgos y dudas
- ...

## Fuera de alcance / pendiente
- ...
```
