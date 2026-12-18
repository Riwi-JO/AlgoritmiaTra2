# Informe de rendimiento - Café Origen v1.0

Documento técnico sobre el rendimiento del motor de analítica de Café Origen, preparado para el marketplace.
Se publicó como v0.2 (MiniReto 8) y se actualizó en la v1.0 (MiniReto 12) con las funciones optimizadas y la comparación antes/después.
Todas las mediciones se hicieron en Node.js v26 con datos generados por `src/generador.js`
(`node src/rendimiento.js` repite las mediciones de tiempo, `node src/medir.js` las de operaciones).

Notación: **n** = número de ventas, **c** = ciudades distintas, **p** = productos distintos, **r** = clientes recurrentes.

## 1. Clasificación de las funciones del motor

| Función | Qué hace | Tiempo | Espacio | Justificación | Medido con 10.000 ventas |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `valorVenta` | Valor de una venta (`cantidad * precio`) | O(1) | O(1) | Una multiplicación, sin ciclos. | - |
| `valorVentas` | Valor de cada venta en un arreglo nuevo | O(n) | O(n) | Un `for...of` que hace `push` de n valores. | 0,28 ms |
| `totalVendido` | Suma del valor de todas las ventas | O(n) | O(1) | Un solo ciclo con un acumulador. | 0,10 ms; 10.000 ops |
| `unidadesVendidas` | Suma de las unidades | O(n) | O(1) | Un solo ciclo con un acumulador. | 0,10 ms |
| `ventaMayor` | Registro de mayor valor | O(n) | O(1) | Un ciclo con una comparación por vuelta (2n, la constante se descarta). | 0,18 ms; 20.000 ops |
| `ticketPromedio` | Total / ventas con cantidad > 0 | O(n) | O(1) | Un ciclo para contar + el de `totalVendido`: 2n = O(n). | 0,20 ms |
| `ventasPorCiudad` | Total de una ciudad | O(n) | O(1) | Un ciclo; normalizar el texto es O(1) por venta. | 0,79 ms |
| `valorVentasM` | Igual que `valorVentas`, con `map` | O(n) | O(n) | `map` crea un arreglo de n elementos. | 0,22 ms |
| `totalVendidoM` | Total con `reduce` | O(n) | O(1) | `reduce` con un acumulador, sin arreglos intermedios. | 0,11 ms |
| `unidadesVendidasM` | Unidades con `reduce` | O(n) | O(1) | Igual que la anterior. | 0,13 ms |
| `ventasPorCiudadM` | Total de una ciudad con `filter` + `reduce` | O(n) | O(n) | `filter` puede crear un arreglo de hasta n ventas; luego un recorrido más. | 0,79 ms |
| `ventasDelDia` | Resumen de un día | O(n) | O(n) | `filter` (n) y dos `reduce` sobre las ventas del día: 3 recorridos = O(n). | 0,24 ms |
| `totalPorCiudad` / `M` | Total por ciudad en un diccionario | O(n) | O(c) | Un recorrido; leer y escribir una clave del diccionario es O(1). | 1,00 / 0,99 ms; 20.000 ops |
| `unidadesPorProducto` / `M` | Unidades por producto en un diccionario | O(n) | O(p) | Un recorrido con un diccionario de p claves. | 1,31 / 1,03 ms |
| `topProductosPorValor` / `M` | Los k productos que más dinero generan | O(n + p log p) | O(p) | Un recorrido (n) + `sort` de las p entradas (p log p). Como p es pequeño, domina n. | 1,58 / 1,09 ms |
| `clientesRecurrentes` (v0.1) | Clientes que compraron más de una vez, con ciclos anidados | **O(n²)** | O(r) | Ciclos anidados: n(n-1)/2 comparaciones; además `includes` recorre `recurrentes` (hasta O(n³) en el peor caso). | **457,9 ms** |
| `totalCiudadCadena` | Total de una ciudad con `map`-`filter`-`map`-`reduce` | O(n) | O(n) | 4 recorridos (4n = O(n)) y 3 arreglos intermedios. | 0,92 ms |
| `totalCiudadUnaPasada` | Total de una ciudad en un recorrido | O(n) | O(1) | 1 recorrido, ningún arreglo nuevo. | 0,46 ms |
| `clientesRecurrentesSet` | Clientes recurrentes con dos `Set` (vistos y recurrentes) | **O(n)** | O(n) | Un recorrido; `has` y `add` del `Set` cuestan O(1). | 4,2 ms (mediana) |
| `clientesRecurrentesMap` / `comprasPorCliente` | Clientes recurrentes con un `Map` cliente -> compras | **O(n)** | O(n) | Un recorrido para contar y otro sobre las claves del `Map` (2n = O(n)). | 1,7 ms (mediana) |
| `comboRegaloBruta` | Par de productos que suma un valor exacto, probando todos los pares | O(n²) | O(1) | Dos ciclos anidados sobre el catálogo. Solo se usa para verificar (el catálogo tiene 8 productos). | - |
| `comboRegalo` | Lo mismo con un `Map` de precios ya vistos | **O(n)** | O(n) | Un recorrido del catálogo; busca el complemento en tiempo constante. | - |
| `productoEstrellaPorCiudad` | Producto más frecuente de cada ciudad | **O(n)** | O(c · p) | Un recorrido para contar frecuencias y luego se recorren las frecuencias (≤ n). | - |
| `primerClienteUnico` | Primer cliente con una sola compra | **O(n)** | O(n) | Dos recorridos y un `Map`. | - |
| `mejorSemanaBruta` | Mejor racha de k días sumando cada bloque desde cero | O(n · k) | O(1) | n-k+1 bloques de k sumas. | 283 ms (100.000 días, k=1.000) |
| `mejorSemana` | Mejor racha con ventana deslizante | **O(n)** | O(1) | Cada día entra y sale una vez de la ventana. | 1,6 ms (100.000 días, k=1.000) |
| `parMasCercano` | Par de productos que se acerca más al presupuesto sin pasarlo | **O(n log n)** | O(n) | `sort` O(n log n) + recorrido de dos punteros O(n) sobre una copia. | - |
| `primeraVenta` | Primera venta del arreglo | O(1) | O(1) | Acceso directo por índice. | 1 operación |
| `generarVentas` | Genera n ventas de prueba | O(n) | O(n) | Un ciclo que construye el arreglo de salida. | - |

**Cómo se llegó a cada clasificación:** el tiempo se obtiene contando cuántas veces se ejecuta la operación más repetida
del código y descartando constantes (`O(2n) = O(n)`); el espacio, mirando qué estructuras nuevas crea la función
(acumuladores = O(1), arreglos o diccionarios cuyo tamaño depende de los datos = O(n), O(c) u O(p)). Las operaciones contadas
con `src/medir.js` confirman la clasificación: `n`, `2n` y `2n` para las tres funciones instrumentadas, y una operación fija
para la constante.

## 2. Proyección: estimación para 1.000.000 de ventas

Las funciones lineales se proyectan multiplicando por 100 el tiempo medido con 10.000 ventas (100 veces más datos = 100
veces más trabajo). Es una **cota inferior**, porque con arreglos tan grandes el recolector de basura y la memoria
pueden sumar un poco más.

| Función | 10.000 ventas | 1.000.000 de ventas (estimado) |
| :--- | ---: | ---: |
| `totalVendido` / `unidadesVendidas` | 0,10 ms | ≈ 10 ms |
| `ventaMayor` | 0,18 ms | ≈ 18 ms |
| `ticketPromedio` | 0,20 ms | ≈ 20 ms |
| `ventasPorCiudad` | 0,79 ms | ≈ 79 ms |
| `ventasDelDia` | 0,24 ms | ≈ 24 ms |
| `totalPorCiudad` | 1,00 ms | ≈ 100 ms |
| `unidadesPorProducto` | 1,31 ms | ≈ 131 ms |
| `topProductosPorValor(3)` | 1,58 ms | ≈ 158 ms |
| `totalCiudadCadena` | 0,92 ms | ≈ 92 ms |
| `totalCiudadUnaPasada` | 0,46 ms | ≈ 46 ms |
| **`clientesRecurrentes` (v0.1)** | 457,9 ms (hasta 2 s según la ejecución) | **≈ 2,7 horas o más** |

Para `clientesRecurrentes` el cálculo se hizo con la medición real de 100.000 ventas (95,6 s, ver la bitácora) y el
crecimiento cuadrático: 10 veces más datos, ~100 veces más tiempo: `95,6 s × 100 ≈ 9.560 s ≈ 2,7 h`.
No se ejecutó. Es una cota baja: al repetir la medición de 100.000 ventas dentro de `compararVersiones.js` tardó 296 s
(ver sección 7), así que con un millón serían entre 2,7 y 8 horas. Además, ya con 100.000 ventas incumple por mucho el requisito del marketplace (menos de 1 segundo).

Sumando los indicadores del reporte v0.1 (sin clientes recurrentes) el reporte tardaría alrededor de **medio segundo**
con un millón de ventas; con clientes recurrentes, más de dos horas.

## 3. Riesgos (de mayor a menor)

Criterio: primero la **clase de complejidad en tiempo** (lo que más se dispara al crecer los datos), y a igualdad, el uso
de **memoria** (el servidor del marketplace es limitado) y por último la constante.

| # | Función | Riesgo | Por qué |
| :---: | :--- | :---: | :--- |
| 1 | `clientesRecurrentes` | **Crítico** | O(n²) en tiempo: 95,6 s con 100.000 ventas, horas con un millón. Es la única que se rompe. |
| 2 | `totalCiudadCadena` | Medio | O(n) en tiempo pero O(n) en memoria: 3 arreglos intermedios por llamada. Ya existe la alternativa de una pasada. |
| 3 | `ventasPorCiudadM`, `ventasDelDia`, `valorVentas`, `valorVentasM` | Medio-bajo | O(n) en tiempo y en memoria (crean arreglos de hasta n elementos). |
| 4 | `topProductosPorValor` | Bajo | O(n + p log p): el `sort` solo crece con el número de productos, que es pequeño. |
| 5 | `totalPorCiudad`, `unidadesPorProducto` | Bajo | O(n) en tiempo y O(c) o O(p) en memoria. |
| 6 | Resto de indicadores (totales, unidades, venta mayor, ticket) | Mínimo | O(n) en tiempo y O(1) en memoria. |

## 4. Plan de optimización (sin implementarlo todavía)

Función de mayor riesgo: **`clientesRecurrentes`**.

- **¿Qué trabajo se repite?** Para cada venta `i`, el programa vuelve a recorrer **todas** las ventas siguientes `j` para
  descubrir si ese cliente apareció otra vez. Es decir, cada vez que mira un cliente lo busca de nuevo "desde cero" entre
  los demás. Además, `recurrentes.includes(...)` vuelve a recorrer la lista de recurrentes cada vez que dos ventas
  coinciden.
- **¿Qué información se podría guardar para no buscarla de nuevo?** Una memoria de "a quién ya vi": un **`Set` de
  clientes vistos**. En un solo recorrido, para cada venta se pregunta `vistos.has(cliente)` (tiempo constante): si ya
  estaba, el cliente es recurrente y se guarda en otro `Set`; si no, se agrega a `vistos`. Alternativamente, un **`Map`
  cliente -> número de compras** que se llena en un recorrido y luego se filtran los que tengan más de 1.
- **Resultado esperado:** de O(n²) a **O(n)** en tiempo, a cambio de usar memoria adicional **O(n)** para el `Set` o el
  `Map`. Se cambia memoria por tiempo.

## 5. Cierre de la v0.2

El motor v0.2 está medido: **todas las funciones escalan bien hasta un millón de ventas, excepto `clientesRecurrentes`**,
que fue la prioridad de la v1.0.

---

# Actualización v1.0 (MiniReto 12)

## 6. Qué cambió en la v1.0

- `clientesRecurrentes` (O(n²)) fue reemplazada en el reporte por `clientesRecurrentesSet` (O(n)), con el costo de
  O(n) de memoria adicional.
- Se agregaron cuatro análisis nuevos, todos de tiempo lineal o mejor: producto estrella por ciudad, combo de regalo,
  cliente para el cupón y mejor semana.
- **Ninguna función del reporte final es O(n²).** Las versiones de fuerza bruta (`comboRegaloBruta`, `mejorSemanaBruta`,
  `clientesRecurrentes`) siguen en el código solo para verificar y comparar; el reporte no las usa.
- Riesgo restante: la memoria de las estructuras O(n) (`Set`, `Map`) con muchos clientes distintos, que con 1.000.000 de
  ventas son cientos de miles de claves: aceptable para el servidor del marketplace.

## 7. Comparación v0.1 vs. v1.0 (mediciones reales)

`node src/compararVersiones.js --completo` mide el cálculo completo del reporte. "v0.1" es el cálculo del reporte con la
función de clientes recurrentes original (O(n²)); "v1.0" es el reporte final con `Set` y los análisis nuevos.

| n | Reporte v0.1 | Reporte v1.0 | Mejora |
| ---: | ---: | ---: | ---: |
| 10.000  | 2.719,6 ms | 86,9 ms  | ~31 veces |
| 100.000 | 295.957,9 ms (≈ 4,9 min) | 412,3 ms | ~718 veces |

Medición de punta a punta con `node src/reporte.js` (arranque de Node, carga de datos, cálculo e impresión):

| Comando | Tiempo total |
| :--- | ---: |
| `node src/reporte.js` (12 ventas reales) | 0,46 s |
| `node src/reporte.js 100000` | 0,94 s |

Se cumple el criterio del marketplace: **menos de un segundo con 100.000 ventas** (y menos de cinco segundos en todo el reporte).

**Nota sobre la variación de las mediciones:** la función original es muy sensible a cómo Node optimiza el código y a
la carga de la máquina. Con 100.000 ventas tardó 95,6 s aislada (MiniReto 6) y 296 s dentro de la comparación, y con
10.000 ventas entre 0,46 s y 2,7 s. Por eso las tablas se leen como órdenes de magnitud y no como valores exactos. La
conclusión no cambia: la v0.1 se cuenta en minutos y la v1.0 en fracciones de segundo.

## 8. Estado final de los riesgos

| # | Función | Riesgo | Por qué |
| :---: | :--- | :---: | :--- |
| 1 | `clientesRecurrentesSet` / `Map` | Bajo | O(n) en tiempo; usa O(n) de memoria. |
| 2 | `primerClienteUnico`, `ventasDelDia` | Bajo | O(n) en tiempo y memoria. |
| 3 | `topProductosPorValor`, `parMasCercano` | Bajo | Incluyen un `sort`: O(n log n) en el peor caso, pero se ordenan pocos elementos (productos). |
| 4 | Indicadores restantes | Mínimo | O(n) en tiempo, O(1) o pequeño en memoria. |
