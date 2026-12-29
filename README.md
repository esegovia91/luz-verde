![Luz Verde: el semáforo de tu quincena](portada.png)

# Luz Verde

Tu guardián financiero: sabe cuánto puedes gastar hoy, en bolívares y en dólares, sin tocar tu ahorro.

**Abrir la app:** https://esegovia91.github.io/luz-verde/

## Qué hace

- Semáforo quincenal que cuenta solo lo que ya cobraste: tu tope de gasto libre, tu tope de hoy y los días que quedan, en $ BCV y en Bs. Si faltan cobros por anotar, se apaga y te lo dice.
- Al cerrar cada quincena te pregunta qué hacer con lo que sobró: pasarlo a la siguiente, ahorrarlo en dólares o repartirlo.
- Ritmo de la quincena: cuánto llevas contra cuánto deberías llevar, día a día.
- Ingresos y gastos a tasa BCV, con historial por mes.
- Freno de Cashea: cuota máxima segura y simulador antes de comprar.
- Compra de divisas a tu tasa real y metas de ahorro, con lo que falta y la fecha estimada.
- Buscador de movimientos: por lugar, categoría, mes, monto o referencia. Te dice cuánto llevas gastado ahí y cómo va mes a mes.
- Comparación entre meses, por categoría y hasta el mismo día si el mes no ha terminado. Los fijos van aparte.
- Estado financiero: cuentas, bienes, deudas y préstamos, con tu patrimonio neto mes a mes.
- Reporte del mes en PDF y movimientos para Excel, creados en el teléfono.
- Tasas BCV y de mercado al día, y avisos de cobros, pagos fijos, cuotas, deudas, cambios de la tasa y consejos.
- Bloqueo con el mismo bloqueo del teléfono (rostro, huella o código), o con un PIN o una contraseña con medidor de seguridad.
- Tema claro, oscuro o automático, según el teléfono.
- Registro en dos toques: tus categorías más usadas y tus gastos repetidos, en la primera pantalla.
- Gastos fijos con su día de pago (internet, alquiler, condominio): ese día te pregunta y los anotas con un toque. Si un mes no toca, lo apartado vuelve a tu gasto libre.
- Pegas el mensaje del banco (pago móvil, transferencia o tarjeta) y la app llena el monto, la fecha y la nota. Avisa si ya estaba anotado. El mensaje no sale del teléfono ni se guarda.
- Compra de dólares en efectivo desde el botón +: escribes lo que pagaste y lo que recibiste, y la tasa sale sola.
- Respaldo cifrado con contraseña, con recordatorio, y resumen para compartir.

## Pantallas

| Guardián | Estado financiero |
| --- | --- |
| ![Semáforo de la quincena en el teléfono](captura-1.png) | ![Estado financiero en el teléfono](captura-2.png) |

![Luz Verde en computadora](captura-ancha.png)

Los datos de las imágenes son de ejemplo.

## Instalar

Es una aplicación web progresiva (PWA): funciona en teléfono, tableta y computadora.

- **iPhone:** ábrela en Safari, toca Compartir y luego «Agregar a inicio».
- **Android:** ábrela en Chrome, toca el menú y luego «Instalar app».
- **Computadora:** en Chrome o Edge, toca el ícono de instalar junto a la dirección. En Safari para Mac, menú Archivo y «Agregar al Dock».

Después de abrirla una vez, funciona sin internet.

## Privacidad

No hay cuentas. Los datos de cada persona, incluidos nombre, teléfono, correo y montos, se guardan solo en su teléfono. La app consulta las tasas públicas de [DolarApi](https://dolarapi.com).

Si alguien activa los avisos con la app cerrada, un servidor guarda la dirección de avisos de su teléfono, qué días avisarle y si quiere los cambios de la tasa. No recibe el nombre, los montos ni el motivo de cada aviso, y lo borra al desactivarlos o tras 75 días sin abrir la app.

Con el bloqueo activo, los datos se guardan cifrados (AES-GCM de 256 bits). La llave se protege con el bloqueo del teléfono (WebAuthn), con el PIN o la contraseña (PBKDF2), y con un código de rescate que solo ve la persona. La app nunca recibe el rostro, la huella ni el código del teléfono. Sin una de esas llaves, nadie puede abrir los datos. El PDF y la hoja para Excel no van cifrados.

El respaldo se guarda cifrado con una contraseña que elige la persona (PBKDF2 y AES-GCM de 256 bits). El teléfono solo conserva con qué cerrar los próximos respaldos (ECDH P-256), no con qué abrirlos: sin la contraseña, nadie puede leer el archivo. También se puede guardar uno sin contraseña.

## Avisos

Llegan aunque la app esté cerrada: cerca de las 8:00 a. m., y los cambios de la tasa también cerca de las 7:30 p. m. (hora de Venezuela). En iPhone hace falta iOS 16.4 o posterior y tener la app en la pantalla de inicio.

## Licencias de terceros

Incluye React (MIT), íconos de [Phosphor](https://phosphoricons.com) (MIT) y de Lucide (ISC), y la letra [Figtree](https://github.com/erikdkennedy/figtree), de The Figtree Project Authors, con licencia [SIL Open Font License 1.1](letra-LICENCIA.txt).

Los cálculos son una guía, no asesoría financiera. Luz Verde es independiente de Cashea, del BCV y de DolarApi.
