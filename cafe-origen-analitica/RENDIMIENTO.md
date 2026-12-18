# Informe de rendimiento - Café Origen v0.2

Documento técnico sobre el rendimiento del motor de analítica de Café Origen, preparado para el marketplace.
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
| `clientesRecurrentes` | Clientes que compraron más de una vez | **O(n²)** | O(r) | Ciclos anidados: n(n-1)/2 comparaciones; además `includes` recorre `recurrentes` (hasta O(n³) en el peor caso). | **457,9 ms** |
| `totalCiudadCadena` | Total de una ciudad con `map`-`filter`-`map`-`reduce` | O(n) | O(n) | 4 recorridos (4n = O(n)) y 3 arreglos intermedios. | 0,92 ms |
| `totalCiudadUnaPasada` | Total de una ciudad en un recorrido | O(n) | O(1) | 1 recorrido, ningún arreglo nuevo. | 0,46 ms |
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
| **`clientesRecurrentes`** | 457,9 ms | **≈ 2,7 horas** |

Para `clientesRecurrentes` el cálculo se hizo con la medición real de 100.000 ventas (95,6 s, ver la bitácora) y el
crecimiento cuadrático: 10 veces más datos, ~100 veces más tiempo: `95,6 s × 100 ≈ 9.560 s ≈ 2,7 h`.
No se ejecutó. Además, ya con 100.000 ventas incumple por mucho el requisito del marketplace (menos de 1 segundo).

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

## 5. Cierre

El motor v0.2 está medido: **todas las funciones escalan bien hasta un millón de ventas, excepto `clientesRecurrentes`**,
que es la prioridad de la v1.0.
