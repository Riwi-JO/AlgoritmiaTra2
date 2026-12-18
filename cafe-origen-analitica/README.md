# Café Origen - Analítica de ventas v0.1

Proyecto en JavaScript (Node.js) que analiza una muestra de 12 ventas de Café Origen y muestra un reporte en la consola. Cada cálculo está hecho de dos formas: con ciclos `for` y con métodos de arreglo (`map`, `filter`, `reduce`).

## Cómo ejecutarlo

Necesitas tener Node.js instalado. Desde la carpeta `cafe-origen-analitica`:

```
node src/reporte.js        # reporte completo
node src/verificar.js      # compara ciclo vs. método (debe dar OK en todo)
node src/probarFunciones.js
node src/explorar.js       # explora los datos
```

## Archivos

- `src/datos.js`: las ventas de la muestra, tal como vienen (con sus errores).
- `src/analitica.js`: indicadores generales y `ventasDelDia`.
- `src/verificar.js`: agrupaciones (por ciudad y por producto), top de productos y la función `comparacion`.
- `src/reporte.js`: imprime el reporte.
- `src/explorar.js`: muestra la estructura de los datos.
- `src/probarFunciones.js`: prueba cada función con el arreglo completo, con un elemento y vacío.
- `bitacora.md`: diccionario de datos, hallazgos, trazas y errores corregidos.

## Preguntas que responde

1. ¿Cuánto se vendió en total y cuántas unidades salieron?
2. ¿Cuál fue la venta más grande y cuál es el ticket promedio?
3. ¿Cuánto se vendió en cada ciudad?
4. ¿Cuántas unidades se vendieron de cada producto?
5. ¿Cuáles son los 3 productos que más dinero generaron?
6. ¿Cuánto se vendió en un día específico?
