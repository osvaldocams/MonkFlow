---
name: monkflow-backend-endpoint
description: Implementa o modifica un endpoint backend en MonkFlow con validación, servicio, controlador y ruta. Use when adding or changing an endpoint, route, controller, validation schema or domain service in the Express + Drizzle + Zod backend.
---

<!--
Skill específica de MonkFlow. Las notas marcadas como "Específico de MonkFlow"
señalan las partes acopladas al stack (Express + TypeScript + Drizzle + Zod)
y a la arquitectura MVC con capa de servicios. Al generalizar la skill, revisar
y sustituir esas notas.
-->

# Backend Endpoint

## Propósito

Convertir un requisito de negocio en un endpoint funcional bajo `/api/<recurso>` siguiendo la arquitectura MVC con capa de servicios y las reglas de `AGENTS.md` y `docs/stack.md`.

<!-- Específico de MonkFlow: Express + Drizzle + Zod + MVC con servicios. -->

## Cuándo usarla

- Al crear o modificar un endpoint de negocio en el backend.
- Al añadir o cambiar un controlador, servicio de dominio, ruta o contrato de validación.
- Al completar un vertical slice que incluye capa HTTP y persistencia.

No usar para cambios exclusivos de esquema/migraciones (usar `db-migration`), para escribir tests automatizados (usar `backend-tests`) ni para auditoría de seguridad aislada (usar `owasp-review`).

## Principios

- Lee primero la spec u objetivo, `AGENTS.md`, `docs/stack.md`, el código bajo prueba y los archivos vecinos.
- Respeta la indentación de 4 espacios, TypeScript estricto sin `any` ni supresiones y las extensiones `.js` en imports relativos (`NodeNext`).
- Toda entrada externa (`body`, `params`, `query`) se valida en la frontera con Zod antes de ejecutar lógica de negocio o tocar la base de datos.
- El middleware `validate(...)` deja los datos parseados en `req.body`, `req.params` o `req.query` antes de llegar al controlador.
- **Middleware = frontera HTTP:** solo validación estructural, autenticación, autorización/ownership de acceso y adjuntar el usuario actual. Las reglas de negocio no viven aquí.
- **Servicio = reglas de negocio:** `src/services/<recurso>.service.ts` concentra invariantes, comprobaciones de dominio, transacciones y persistencia. No depende de `Request` ni `Response` de Express.
- **Controlador = adaptador HTTP:** recibe los datos ya validados, llama al servicio, traduce el resultado a códigos HTTP y delega errores inesperados con `next(error)`. No importa `db`, tablas ni esquemas de persistencia directamente.
- **Contrato de errores:** un servicio devuelve `null` cuando no encuentra un recurso y lanza `DomainError` para reglas de negocio (`422` por defecto). El controlador responde `404` ante `null` y deja que `errorHandler` traduzca `DomainError`. Los errores inesperados van a `next(error)` para responder `500` genérico.
- Las pruebas manuales `.http` se mantienen como evidencia de exploración; las ejecuta el desarrollador en el checkpoint manual. El implementer puede actualizar el archivo `.http`, pero no escribe ni modifica tests automatizados.
- Nunca hagas commit ni push. Ejecuta typecheck/lint/build del paquete afectado y tests existentes como sanidad; no ejecutes migraciones salvo que el encargo lo indique.

## Proceso

1. **Delimitar el trabajo:** identifica el recurso, el endpoint, la zona asignada y los archivos permitidos. Revisa el código vecino antes de escribir.
2. **Modelo de datos:** si el endpoint necesita cambios de esquema, coordina con la skill `db-migration`; no dupliques migraciones ni inventes tablas fuera del alcance.
3. **Contrato (`src/schemas/<recurso>.schema.ts`):** define y exporta los esquemas Zod e inferidos para entradas (`create`, `update`, `params`, `query`) y los tipos de respuesta esperados.

<!-- Específico de MonkFlow: Zod + tipos inferidos + convenciones de docs/stack.md. -->

4. **Servicio (`src/services/<recurso>.service.ts`):** implementa las reglas de negocio, existencia previa, ownership, transacciones y persistencia. Usa `db` y las tablas de manera parametrizada. Devuelve `null` si no encuentra y lanza `DomainError` para reglas de negocio.

<!-- Específico de MonkFlow: Drizzle ORM, src/db/index.ts, src/errors/domain-error.ts. -->

5. **Controlador (`src/controllers/<recurso>.controller.ts`):** implementa funciones asíncronas tipadas con `(req: Request, res: Response, next: NextFunction)`. Usa los datos ya validados, llama al servicio y responde con los códigos de `docs/stack.md`: `201` crear, `200` consultar/actualizar, `204` (o `200`) eliminar, `404` no encontrado. Delega errores inesperados con `next(error)`.

<!-- Específico de MonkFlow: Express Request/Response/NextFunction y códigos HTTP de docs/stack.md. -->

6. **Middleware de recurso (`src/middlewares/<recurso>.middleware.ts`, solo si aplica):** úsalo únicamente para concerns HTTP transversales (autenticación, autorización, usuario actual). No pongas reglas de negocio, comprobaciones de existencia ni lógica de persistencia aquí.

7. **Rutas y montaje (`src/routes/<recurso>.routes.ts` y `src/routes/index.ts`):** encadena en orden `validate(...)` → middleware HTTP (si aplica) → controlador. Monta el recurso bajo `/api/<recurso>`.

<!-- Específico de MonkFlow: Router de Express y montaje en src/routes/index.ts. -->

8. **Prueba manual (`backend/http/<recurso>.http`):** crea o actualiza peticiones separadas por `###` cubriendo caso feliz (`200`/`201`), validación inválida (`400`), recurso inexistente (`404`) y regla de negocio (`422`) cuando aplique. No incluyas secretos; el desarrollador ejecutará la prueba manual.

9. **Verificar:** ejecuta typecheck/lint/build del paquete backend y los tests existentes como sanidad. Reporta solo resultados reales.

10. **Cerrar e informar:** resume archivos tocados, comandos ejecutados, riesgos, dudas y pendientes. Si falta información o hay una restricción no prevista, detente y repórtalo.

## Checklist

- Entrada validada con Zod en todos los puntos de la frontera.
- Servicio con las reglas de negocio, sin `Request`/`Response` de Express.
- Controlador sin acceso directo a `db` ni tablas; solo orquesta HTTP y servicio.
- Middleware sin reglas de negocio ni consultas de dominio.
- `DomainError` usado para reglas de negocio y sin filtrar stack traces ni detalles internos.
- Códigos HTTP explícitos y semánticos según `docs/stack.md`.
- Fechas serializadas en ISO 8601 UTC y magnitudes con la precisión definida por el proyecto.
- Consultas parametrizadas; sin concatenación de SQL.
- Ruta montada bajo `/api/<recurso>`.
- Archivo `.http` actualizado si aplica y sin secretos.
- Tests automatizados no modificados por el implementer.
- Reporte final compacto completado.

## Reglas

- Solo toca los archivos permitidos en el encargo; si un cambio exige otra zona, repórtalo en vez de ampliar por tu cuenta.
- No pongas reglas de negocio en middlewares ni controladores.
- No accedas a la base de datos desde el controlador.
- No modifiques tests automatizados (`tests/`, `*.test.*`, `*.spec.*`): el tester es su dueño.
- No ejecutes migraciones ni operaciones destructivas salvo indicación explícita del encargo.
- No hagas commit ni push.
- No inventes comandos, resultados ni archivos del proyecto; si el entorno falla, repórtalo como bloqueo.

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
