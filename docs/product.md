# MonkFlow — Documento de Producto

MonkFlow es una aplicación de finanzas personales que permite registrar y organizar el dinero que entra y sale de tus cuentas, con una interfaz minimalista y en español.

---

## 1. ¿Cuál es el problema?

Llevar control de las finanzas personales suele terminar en una hoja de cálculo caótica o en apps bancarias que solo muestran lo que pasa dentro del banco. Esto genera tres fricciones concretas:

- **Dispersión:** el dinero vive en varios lugares (efectivo, banco, billeteras) y no hay una vista unificada del balance real.
- **Falta de contexto:** un registro de "gasto de $50" no dice nada; sin categorías o etiquetas no se puede entender en qué se va el dinero.
- **Fricción de uso:** herramientas demasiado complejas (presupuestos, múltiples monedas, reportes) desmotivan el registro constante, y si registrar un movimiento cuesta más de un minuto, el usuario abandona.

## 2. Propuesta de valor

**"Registra tu dinero en segundos y entiende a dónde va."**

MonkFlow aporta una solución basada en tres ideas:

1. **Un libro mayor único y simple:** todas las cuentas (efectivo y banco) en un solo lugar, con balances que se actualizan solos con cada movimiento.
2. **Movimientos con significado:** cinco tipos de movimiento (ingreso, gasto, transferencia, depósito y retiro) que modelan cómo se mueve el dinero de verdad, más etiquetas con color para dar contexto sin burocracia.
3. **Calma visual (filosofía "monk"):** una interfaz limpia, tipografía cuidada y una paleta sobria pensada para uso diario y sin fatiga visual. Menos pantallas, menos pasos, menos decisiones.

La diferenciación frente a una hoja de cálculo es la validación automática y los balances consistentes; frente a apps bancarias, la independencia de una entidad financiera y el control total del registro.

## 3. Perfil de usuario

**Usuario principal:** persona adulta, hispanohablante, que administra su propio dinero y hoy usa notas, hojas de cálculo o ninguna herramienta.

- Tiene **más de una cuenta** (al menos una de efectivo y una bancaria).
- Hace **movimientos frecuentes y variados**: recibe ingresos, paga gastos, transfiere entre sus cuentas, deposita efectivo al banco o retira dinero.
- Quiere **saber cuánto tiene y en qué lo gastó**, sin aprender contabilidad ni configurar un sistema empresarial.
- Valora la **rapidez y la estética**: si la app es agradable y simple, la usa todos los días.
- **No** busca (en esta etapa): multiusuario, asesoría contable, conciliación bancaria ni reportes financieros avanzados.

## 4. Alcance del MVP

El MVP llega hasta el **módulo de etiquetas (tags)** e incluye:

### Incluido

| Área | Funcionalidades |
| --- | --- |
| **Cuentas** | CRUD completo de cuentas con nombre, tipo (efectivo/banco) y balance. Catálogo de cuentas en la interfaz. |
| **Movimientos** | Crear, listar y ver el detalle de movimientos con monto, fecha, descripción y cuentas asociadas. |
| **Lógica de movimientos** | Las cuentas son de tipo efectivo/banco; el carácter de ingreso o gasto lo aporta el movimiento. Cinco tipos con dinámica propia: ingreso (entra dinero a una cuenta), gasto (sale dinero de una cuenta), transferencia (entre dos cuentas), depósito (de efectivo a banco) y retiro (de banco a efectivo). El balance de las cuentas se actualiza de forma atómica al registrar un movimiento. |
| **Etiquetas** | CRUD de etiquetas con nombre único (slug) y color; asignación múltiple a cada movimiento; creación de etiquetas desde el propio formulario de movimiento. |
| **Formulario de movimiento** | Validación en cliente y servidor, filtrado de cuentas según el tipo elegido, montos normalizados a dos decimales y fecha. |
| **Detalle de movimiento** | Vista de lectura con el tipo, monto, cuentas involucradas y sus etiquetas. |
| **Identidad y layout** | Diseño responsive con Tailwind, paleta propia, tipografía Inter y navegación común entre vistas. |

### Fuera del MVP (siguientes iteraciones)

- **Dashboard de resumen** (ingresos, gastos, balance y tendencia por semana/mes)
- **Paginación de movimientos** y **filtros** por tipo, fecha, cuenta o etiqueta.
- **Autenticación y multiusuario:** el MVP funciona para un solo usuario; el modelo de etiquetas ya reserva el campo de usuario.
- **Presupuestos, metas de ahorro y reportes avanzados.**
- **Múltiples monedas, importación de datos y conciliación bancaria.**

### Criterio de éxito del MVP

Un usuario puede crear sus cuentas, registrar cualquier movimiento financiero de su día a día, etiquetarlo, consultarlo después y confiar en que sus balances reflejan la realidad.

