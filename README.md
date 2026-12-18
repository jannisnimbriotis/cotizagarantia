# CotizaGarantía

Cotizador web de garantías bancarias y cartas de crédito standby. Mini app del **Programa de Inteligencia Artificial Aplicada · Sesión 7**.

## El problema

Un importador, exportador o pyme que necesita una garantía bancaria o una standby no sabe cuánto le va a costar hasta pedir una cotización formal, y eso demora su decisión.
CotizaGarantía le da al instante un costo estimado (comisión, gastos y total) según el tipo de garantía, el monto y el plazo.

## Funciones (una pantalla, 3 funciones)

1. **Cotizar:** tipo de garantía, monto en USD y plazo en días. Calcula `comisión = monto × tasa anual × días / 360`, aplica el mínimo y suma los gastos.
2. **Desglose y comparación:** detalle del costo y el total a 90, 180 y 360 días.
3. **Solicitar por correo:** abre un correo ya escrito con los datos y el costo. Si se indica el correo del ejecutivo, llega directo a él.

Extra: recuerda la última cotización aunque se cierre la página (`localStorage`).

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de la pantalla |
| `style.css` | Diseño y versión para celular |
| `app.js` | Tarifas, cálculo, validaciones, correo y memoria |

Sin librerías: HTML, CSS y JavaScript puro.

## Cómo cambiar las tarifas

Edita la tabla `TARIFAS` al inicio de `app.js` (tasa anual, mínimo, gasto de emisión y SWIFT de cada tipo).

## Tarifas de ejemplo

| Tipo | Tasa anual | Mínimo | Gastos |
|---|---|---|---|
| Fiel cumplimiento | 2,0 % | $50 | Emisión $20 |
| Buen uso de anticipo | 2,0 % | $50 | Emisión $20 |
| Seriedad de oferta | 1,5 % | $40 | Emisión $20 |
| Garantía aduanera | 1,8 % | $50 | Emisión $20 |
| Standby internacional | 2,5 % | $150 | Emisión $20 + SWIFT $50 |

## Pruebas

| Prueba | Resultado |
|---|---|
| Cotización completa (standby $50.000, 360 días) | Total $1.320 con desglose y comparación |
| Calcular con el formulario vacío | Muestra los mensajes de error y no avanza |
| Monto bajo y plazo corto ($5.000, 30 días) | Aplica la comisión mínima y la marca |
| Enviar solicitud por correo | Abre el correo con asunto, datos y total |
| Cerrar y volver a abrir | Ofrece recuperar la última cotización |

## Limitaciones

- Las tarifas son **de ejemplo**: no son de ninguna entidad financiera, no incluyen impuestos y no son una oferta.
- No aprueba cupos ni créditos, no tiene login, base de datos ni pagos.
- La última cotización se guarda solo en el navegador de cada persona; no se envían datos a ningún servidor.
