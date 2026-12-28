# Luz Verde

Tu guardián financiero: sabe cuánto puedes gastar hoy, en bolívares y en dólares, sin tocar tu ahorro.

**Abrir la app:** https://esegovia91.github.io/luz-verde/

## Qué hace

- Semáforo quincenal con tu tope de gasto libre y tope diario, en $ BCV y en Bs.
- Ingresos y gastos a tasa BCV, con historial por mes.
- Freno de Cashea: cuota máxima segura y simulador antes de comprar.
- Compra de divisas a tu tasa real y metas de ahorro con fecha estimada.
- Tasas BCV y de mercado al día, y avisos de cobros, cuotas, cambios de la tasa y consejos.
- Bloqueo con contraseña y con el rostro o la huella del teléfono.
- Respaldo en JSON y resumen para compartir.

## Instalar

- **iPhone:** ábrela en Safari, toca Compartir y luego «Agregar a inicio».
- **Android:** ábrela en Chrome, toca el menú y luego «Instalar app».

Después de abrirla una vez, funciona sin internet.

## Privacidad

No hay cuentas ni servidor. Los datos de cada persona, incluidos nombre, teléfono y correo, se guardan solo en su teléfono. Lo único que la app consulta son las tasas públicas de [DolarApi](https://dolarapi.com).

Con el bloqueo activo, los datos se guardan cifrados (AES-GCM de 256 bits). La llave se protege con la contraseña (PBKDF2) y, si se activa, con la biometría del teléfono (WebAuthn). La app nunca recibe el rostro ni la huella. Los respaldos JSON no van cifrados.

## Avisos

- **Android, con la app instalada:** la app revisa sola cerca de una vez al día.
- **iPhone:** los avisos salen al abrir la app.

Los cálculos son una guía, no asesoría financiera. Luz Verde es independiente de Cashea, del BCV y de DolarApi.
