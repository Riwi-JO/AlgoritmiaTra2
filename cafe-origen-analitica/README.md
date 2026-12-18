# Café Origen - Motor de analítica v1.0

Motor de analítica de ventas para **Café Origen**, una tostadora de café de especialidad de Medellín. Está escrito en
JavaScript (Node.js), sin dependencias, y responde preguntas de negocio sobre el historial de ventas con un reporte por
consola. Con 100.000 ventas el reporte completo se ejecuta en **menos de un segundo**.

El proyecto se construyó en 12 MiniRetos (ver `bitacora.md`): datos y casos borde, indicadores con ciclos, métodos de
arreglo, reporte v0.1, medición con Big O, diagnóstico de una función cuadrática, análisis de memoria, informe de
rendimiento v0.2, optimización con `Set`/`Map`, combos y frecuencias, ventana deslizante y dos punteros, y este lanzamiento v1.0.

## Cómo ejecutarlo

Solo necesitas [Node.js](https://nodejs.org) (versión LTS). Desde la carpeta `cafe-origen-analitica`:

```bash
node src/reporte.js            # reporte completo con los 12 datos reales de la muestra
node src/reporte.js 100000     # reporte completo con 100.000 ventas generadas al azar
```

Otros comandos útiles:

```bash
node src/verificar.js          # compara cada indicador con ciclo vs. con métodos (todo debe dar OK)
node src/probarFunciones.js    # prueba los indicadores con arreglo completo, de un elemento y vacío
node src/probarCombos.js       # prueba combos de regalo, producto estrella y cliente único
node src/probarVentana.js      # prueba ventana deslizante y dos punteros
node src/medirRecurrentes.js   # verifica y mide las tres versiones de clientes recurrentes
node src/compararVersiones.js  # tiempo del reporte v0.1 vs. v1.0 (agrega --completo para incluir 100.000)
node src/rendimiento.js        # tiempo de cada función con 10.000 ventas
node src/medir.js              # operaciones por función cuando crece n
```

## Preguntas de negocio que responde

1. ¿Cuánto se vendió en total y cuántas unidades salieron?
2. ¿Cuál fue la venta más grande y cuál es el ticket promedio?
3. ¿Cuánto se vendió en cada ciudad?
4. ¿Cuántas unidades se vendieron de cada producto?
5. ¿Cuáles son los 3 productos que más dinero generaron?
6. ¿Cuánto se vendió en un día específico (con ventas o sin ellas)?
7. ¿Qué clientes compraron más de una vez?
8. ¿Cuál es el producto estrella de cada ciudad?
9. ¿Qué dos productos sugerir para una tarjeta regalo de $ 87.000?
10. ¿Qué cliente que compró una sola vez recibe el cupón de regreso?
11. ¿Cuál fue la mejor semana de ventas (7 días seguidos)?

## Estructura del proyecto

```
cafe-origen-analitica/
├── README.md                    Documentación del producto (este archivo)
├── RENDIMIENTO.md               Informe de rendimiento: Big O, proyección, riesgos y comparación v0.1 vs. v1.0
├── bitacora.md                  Bitácora de la semana: datos, planes, trazas, mediciones y depuración
└── src/
    ├── datos.js                 Muestra de 12 ventas, tal como vienen (con sus errores)
    ├── explorar.js              Exploración inicial de los datos
    ├── analitica.js             Indicadores (ciclos y métodos), clientes recurrentes (3 versiones) y totalCiudad (2 versiones)
    ├── verificar.js             Agrupaciones, ranking y verificación ciclo vs. método
    ├── combos.js                comboRegalo, productoEstrellaPorCiudad, primerClienteUnico
    ├── ventana.js               mejorSemana (ventana deslizante) y parMasCercano (dos punteros)
    ├── catalogo.js              Catálogo de productos con su precio
    ├── reporte.js               Reporte final por consola (acepta el número de ventas)
    ├── generador.js             generarVentas(n): historiales de prueba
    ├── instrumentadas.js        Funciones con contador de operaciones
    └── medir*.js, rendimiento.js, compararVersiones.js, tiempoRecurrentes.js, probar*.js
                                 Mediciones y pruebas
```

## Complejidad de las funciones del reporte final

Ninguna función del reporte final es O(n²). Ver `RENDIMIENTO.md` para la tabla completa con memoria y mediciones.

| Función | Tiempo | Memoria |
| :--- | :---: | :---: |
| `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio` | O(n) | O(1) |
| `totalPorCiudad`, `unidadesPorProducto` | O(n) | O(c) / O(p) |
| `topProductosPorValor` | O(n + p log p) | O(p) |
| `ventasDelDia` | O(n) | O(n) |
| `clientesRecurrentesSet` / `clientesRecurrentesMap` | O(n) | O(n) |
| `comboRegalo` | O(n) | O(n) |
| `productoEstrellaPorCiudad` | O(n) | O(c · p) |
| `primerClienteUnico` | O(n) | O(n) |
| `mejorSemana` | O(n) | O(1) |
| `parMasCercano` | O(n log n) | O(n) |

(n = ventas, c = ciudades distintas, p = productos distintos.)

## Cómo se mejoró desde la v0.1

El punto débil era `clientesRecurrentes`, con ciclos anidados O(n²): 95,6 s con 100.000 ventas. Se reemplazó por una
versión con `Set` (o `Map`) que recorre las ventas una sola vez. El detalle y los números están en `RENDIMIENTO.md`.
