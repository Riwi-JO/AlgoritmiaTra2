# Bitácora de Análisis - Café Origen

## 1. Diccionario de datos (MiniReto 1)

| Propiedad | Tipo de dato | Significado |
| :---          | :---     |     :---|
| `id`          | int      | Identificador único de cada registro o venta.                 |
| `fecha`       | string (AAAA-MM-DD) | Fecha en la que se realizó la venta.               |
| `cliente`     | string   | Código que identifica al cliente que realizó la compra.       |
| `producto`    | string   | Nombre del producto vendido.                                  |
| `ciudad`      | string   | Ciudad donde se realizó la venta.                             |
| `cantidad`    | int      | Número de unidades del producto vendidas.                     |
| `precio`      | int (pesos) | Precio de UNA unidad. El valor de la venta es `cantidad * precio`. |

---

## 2. Casos borde detectados en los datos (MiniReto 1)

### Hallazgo 1: cantidad 0
- **Descripción**:
    El registro con `id` 8 tiene `cantidad: 0`. Si se multiplica precio por cantidad da 0: no es una venta real.
- **¿Cómo se debe tratar en el análisis?**:
    Los datos no se tocan. El registro sigue en el arreglo, pero para el ticket promedio solo se cuentan las ventas
    con `cantidad > 0`. En los totales aporta 0, así que no los daña.

### Hallazgo 2: ciudades escritas distinto
- **Descripción**:
    El registro con `id` 5 trae la ciudad como `"medellín"` (minúscula) y el resto como `"Medellín"`. Podrían llegar
    también espacios sobrantes (`"Bogotá "`) o mayúsculas distintas.
- **¿Cómo se debe tratar en el análisis?**:
    Normalizar el texto con `.toLowerCase().trim()` antes de comparar o de usarlo como clave de un diccionario.

### Hallazgo 3: clientes repetidos
- **Descripción**:
    Aunque un cliente compre varios días debe conservar el mismo código (C01 aparece tres veces). Esto es correcto,
    pero hay que tenerlo presente: una lista de "clientes" tiene menos elementos que una lista de "ventas".
- **¿Cómo se debe tratar en el análisis?**:
    Para contar clientes distintos no se puede usar `ventas.length`. Antes de permitir ingresar un cliente nuevo
    a la base de datos hay que validar que no exista.

### Hallazgo 4: nombres de producto
- **Descripción**:
    Los productos traen el gramaje dentro del nombre (`"Origen Huila 500 g"`, `"Origen Nariño 250 g"`), por eso
    hay que escribirlos siempre igual: un espacio de más crearía un producto "nuevo".
- **¿Cómo se debe tratar en el análisis?**:
    Se normalizan igual que las ciudades antes de agrupar por producto.

---

## 3. Patrones con ciclos manuales (MiniReto 2)

### Plan en pseudocódigo (antes de programar)

```
valorVenta(venta):
    devolver venta.cantidad * venta.precio

totalVendido(ventas):                 // patrón ACUMULADOR
    total = 0
    para cada venta en ventas:
        total = total + valorVenta(venta)
    devolver total

unidadesVendidas(ventas):             // patrón ACUMULADOR
    unidades = 0
    para cada venta en ventas:
        unidades = unidades + venta.cantidad
    devolver unidades

ventaMayor(ventas):                   // patrón MÁXIMO
    mayor = null
    para cada venta en ventas:
        si mayor es null o valorVenta(venta) > valorVenta(mayor):
            mayor = venta
    devolver mayor                    // el registro completo, no solo el valor

ticketPromedio(ventas):               // CONTADOR + ACUMULADOR
    validas = 0
    para cada venta en ventas:
        si venta.cantidad > 0: validas = validas + 1
    si validas == 0: devolver 0
    devolver totalVendido(ventas) / validas

ventasPorCiudad(ventas, ciudad):      // ACUMULADOR con condición
    total = 0
    para cada venta en ventas:
        si normalizar(venta.ciudad) == normalizar(ciudad):
            total = total + valorVenta(venta)
    devolver total
```

### ¿Qué devuelve cada función con el arreglo vacío? (decisión)

| Función | Arreglo vacío | Por qué |
| :--- | :---: | :--- |
| `totalVendido` | `0` | El acumulador empieza en 0 y no se suma nada. |
| `unidadesVendidas` | `0` | Igual que la anterior. |
| `ventaMayor` | `null` | No existe una venta mayor; devolver un registro inventado sería mentir. |
| `ticketPromedio` | `0` | Sin ventas válidas no se puede dividir: se devuelve 0 en vez de `NaN`. |
| `ventasPorCiudad` | `0` | Ninguna venta suma. |

### Pruebas con tres entradas (`node src/probarFunciones.js`)

| Función | Completo (12 ventas) | Un elemento (ID 5) | Vacío |
| :--- | :---: | :---: | :---: |
| `totalVendido` | 985000 | 135000 | 0 |
| `unidadesVendidas` | 21 | 3 | 0 |
| `ventaMayor` | ID 10 (168000) | ID 5 (135000) | `null` |
| `ticketPromedio` | 89545,45 | 135000 | 0 |
| `ventasPorCiudad("Medellín")` | 356000 | 135000 | 0 |

`ventasPorCiudad(ventas, "Medellín")` da 356000 porque incluye la venta del ID 5 escrita como `"medellín"`.

### Traza de `valorVentas` (primeras 6 ventas)

| Vuelta | cantidad | precio | Operación         | Resultado |
| :---:  | :---:    | :---:  | :---              | :---:     |
| 0      | -        | -      | -                 | -         |
| 1      | 2        | 42000  | cantidad * precio | 84000     |
| 2      | 1        | 26000  | cantidad * precio | 26000     |
| 3      | 1        | 95000  | cantidad * precio | 95000     |
| 4      | 1        | 42000  | cantidad * precio | 42000     |
| 5      | 3        | 45000  | cantidad * precio | 135000    |
| 6      | 2        | 26000  | cantidad * precio | 52000     |

### Traza de `totalVendido` (usa los resultados de valorVentas, primeras 6 ventas)

| Vuelta | valor de la venta | Operación        | Acumulado |
| :---:  | :---:             | :---             | :---:     |
| 0      | -                 | inicio           | 0         |
| 1      | 84000             | 0 + 84000        | 84000     |
| 2      | 26000             | 84000 + 26000    | 110000    |
| 3      | 95000             | 110000 + 95000   | 205000    |
| 4      | 42000             | 205000 + 42000   | 247000    |
| 5      | 135000            | 247000 + 135000  | 382000    |
| 6      | 52000             | 382000 + 52000   | 434000    |

Con las 12 ventas el acumulador termina en **985000**, igual que el programa.

### Traza de `ventasPorCiudad(ventas, "Medellín")`

| ID | ciudad normalizada | ¿Es "medellín"? | Valor | Acumulado |
| :---: | :--- | :---: | :---: | :---: |
| 1  | medellín | sí | 84000  | 84000  |
| 2  | bogotá   | no | -      | 84000  |
| 3  | cali     | no | -      | 84000  |
| 4  | medellín | sí | 42000  | 126000 |
| 5  | medellín | sí (venía `"medellín"`) | 135000 | 261000 |
| 6 a 10 | bogotá, bogotá, cali, cali, pereira | no | - | 261000 |
| 11 | medellín | sí | 95000  | 356000 |
| 12 | bogotá   | no | -      | 356000 |

El resultado a mano (**356000**) coincide con el del programa.

---

## 4. Del ciclo al método: preguntas de transformación y agrupación (MiniReto 3)
Cada indicador se hizo de las dos formas: con ciclos y con métodos de arreglo. `src/verificar.js` ejecuta las dos
versiones con los mismos datos y muestra `OK` o `DIFERENTE` para cada par.

- **¿Qué filtro? (`.filter`)**:
    En `ventasPorCiudadM` filtro las ventas de la ciudad pedida (con texto normalizado) antes de sumar.
- **¿Qué transformo? (`.map`)**:
    En `valorVentasM` transformo cada venta en `cantidad * precio`; el arreglo resultante tiene el mismo tamaño.
- **¿Qué reduzco / acumulo? (`.reduce`)**:
    Reduzco muchos registros a un solo dato: el total, las unidades, o un diccionario por ciudad o producto.
    El valor inicial siempre se indica (`0` o `{}`) y la función debe devolver el acumulador en cada vuelta.
- **¿Cómo agrupo en un diccionario?**:
    `diccionario[clave] = (diccionario[clave] || 0) + valor`, con la clave normalizada.
- **¿Cómo ordeno sin modificar el arreglo original? (`.sort`)**:
    `sort` modifica el arreglo sobre el que se llama. Por eso ordeno el arreglo nuevo que crea `Object.entries`
    (o una copia con `[...arreglo]`). También existe `toSorted`, que devuelve un arreglo nuevo.

### Relación de cada función con las cinco preguntas de la sesión

| Función | ¿Qué recorro? | ¿Qué filtro? | ¿Qué transformo? | ¿Qué acumulo? | ¿Cómo agrupo? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `totalVendidoM` | todas las ventas | nada | cada venta a su valor | suma de valores | no agrupa |
| `unidadesVendidasM` | todas las ventas | nada | nada | suma de `cantidad` | no agrupa |
| `ventasPorCiudadM` | todas las ventas | las de la ciudad | cada venta a su valor | suma de valores | no agrupa |
| `totalPorCiudad(M)` | todas las ventas | nada | cada venta a su valor | suma por ciudad | clave = ciudad normalizada |
| `unidadesPorProducto(M)` | todas las ventas | nada | nada | suma de `cantidad` por producto | clave = producto normalizado |
| `topProductosPorValor(M)` | todas las ventas, luego las entradas del diccionario | se descarta lo que pasa del puesto k (`slice`) | venta a valor | suma de valor por producto | clave = producto; luego `sort` descendente |

---

## 5. Verificación del reporte y pureza de funciones (MiniReto 4)

- **¿Cómo comprobé que el arreglo `ventas` original no fue modificado?**:
    Al final del reporte se revisa que `ventas` siga con 12 registros y que el primero siga siendo el ID 1.
    Las funciones no usan `sort` sobre `ventas`: ordenan el arreglo nuevo que crea `Object.entries`.
- **Comando para ejecutar el reporte**:
    `node src/reporte.js`
- **Resultado esperado**: total $ 985.000, 21 unidades, venta mayor el ID 10 ($ 168.000), ticket promedio $ 89.545.

---

## 6. Errores reportados por la gerente (v0.1)

La gerente probó una versión preliminar de un compañero y reportó: "Bogotá aparecía dos veces y el ticket promedio
daba NaN cuando filtraba un día sin ventas". Ninguno de los dos aparece en mi versión; aquí está la demostración.

### Error 1: la misma ciudad aparece en dos grupos
- **Síntoma**: "Bogotá" y "Bogotá " (con espacio) salían como dos ciudades distintas.
- **Entrada que lo produce**: `totalPorCiudad([{ ciudad: "Bogotá", cantidad: 1, precio: 26000 }, { ciudad: "Bogotá ", cantidad: 2, precio: 26000 }])`.
- **Hipótesis**: el texto no se normaliza antes de usarlo como clave del diccionario.
- **Prueba realizada**: con esa entrada mi versión devuelve `{ bogotá: 78000 }`, un solo grupo
  (`node src/probarFunciones.js`, última línea).
- **Causa**: sin `trim()` y `toLowerCase()`, el espacio y las mayúsculas crean claves distintas.
- **Corrección**: las claves se normalizan con `.toLowerCase().trim()`.

### Error 2: el ticket promedio daba NaN en un día sin ventas
- **Síntoma**: al filtrar un día sin ventas, el ticket promedio salía `NaN`.
- **Entrada que lo produce**: `ticketPromedio([])`, o `ticketPromedio(ventas.filter(v => v.fecha === "2026-09-10"))`.
- **Hipótesis**: se divide el total (0) entre el número de ventas (0), y `0 / 0` es `NaN` en JavaScript.
- **Prueba realizada**: con esa entrada mi versión devuelve `0` (`ticketPromedio([]) === 0`) y el reporte del
  día `2026-09-10` muestra todo en cero.
- **Causa**: no se verificaba que hubiera ventas válidas antes de dividir.
- **Corrección**: `ticketPromedio` cuenta las ventas con `cantidad > 0` y, si son 0, devuelve 0 antes de dividir.

### Otros errores corregidos durante el desarrollo
- `totalPorCiudad` sumaba el precio unitario en vez de `cantidad * precio`: Medellín salía en $ 224.000
  (42000 + 42000 + 45000 + 95000) y debía dar $ 356.000. Ahora la suma de las cuatro ciudades da $ 985.000,
  igual al total vendido.
- `ventaMayor` comparaba el precio unitario; ahora compara `cantidad * precio` y devuelve el registro completo.
- `ticketPromedio` dividía entre las unidades; ahora divide entre las ventas válidas ($ 985.000 / 11).
- `comparacion` comparaba `resultadoFor.length` consigo mismo; ahora lo compara con `resultadoMetodo.length`.
- `datos.js` había sido "limpiado" y tenía valores distintos a la muestra (el ID 3 con cantidad 2 y los nombres
  de producto sin el espacio del gramaje). Se dejó igual a la muestra del enunciado; por eso el total correcto
  es $ 985.000 y no $ 1.080.000.

---

# DÍA 2 - Análisis de algoritmos (Big O)

## 7. ¿Cuánto cuesta cada reporte? (MiniReto 5)

### Cómo cuento las operaciones
Cada función instrumentada (`src/instrumentadas.js`) recibe un objeto `contador` y suma 1 cada vez que
**visita un elemento** y 1 cada vez que hace una **comparación**. El contador se pasa por referencia, así que
la función lo modifica y `src/medir.js` lo lee al terminar.

| Función | Qué cuenta por cada venta | Operaciones esperadas con n ventas |
| :--- | :--- | :---: |
| `totalVendidoI` | 1 visita | `n` |
| `ventaMayorI` | 1 visita + 1 comparación (`valor > mayor`) | `2n` |
| `totalPorCiudadI` | 1 visita + 1 comparación (¿existe ya la ciudad?) | `2n` |
| `primeraVenta` | 1 acceso por índice, sin recorrer | `1` |

### Predicción (escrita ANTES de medir)
> Si n se multiplica por 10, el trabajo de `totalVendido`, `ventaMayor` y `totalPorCiudad` también se multiplica
> por 10, porque las tres tienen un único ciclo que pasa una vez por cada venta (solo cambia la constante: n o 2n).
> Predigo operaciones de `n`, `2n` y `2n`. `primeraVenta` no debería crecer: siempre 1 operación.

### Resultado medido (`node src/medir.js`)

| n | totalVendido | ventaMayor | totalPorCiudad | primeraVenta |
| ---: | ---: | ---: | ---: | ---: |
| 100     | 100     | 200     | 200     | 1 |
| 1.000   | 1.000   | 2.000   | 2.000   | 1 |
| 10.000  | 10.000  | 20.000  | 20.000  | 1 |
| 100.000 | 100.000 | 200.000 | 200.000 | 1 |

Cada vez que n se multiplica por 10, las tres funciones lineales hacen exactamente x10 operaciones y
`primeraVenta` se queda en x1.

### Predicción vs. realidad
| Función | Predije | Medí | ¿Coincide? |
| :--- | :--- | :--- | :---: |
| `totalVendido` | `n` | `n` | sí |
| `ventaMayor` | `2n` | `2n` | sí |
| `totalPorCiudad` | `2n` | `2n` | sí |
| `primeraVenta` | `1` | `1` | sí |

### Clasificación Big O (justificada con el código y con los números)

| Función | Big O | Justificación en el código | Justificación en los números |
| :--- | :---: | :--- | :--- |
| `totalVendido` | O(n) | Un solo `for...of`; dentro solo hay una suma. | n -> 10n da x10 operaciones. |
| `ventaMayor` | O(n) | Un solo `for...of` con una comparación por vuelta: `2n`, y la constante 2 se descarta. | Siempre x10 aunque tenga el doble de operaciones que `totalVendido`. |
| `totalPorCiudad` | O(n) | Un solo `for...of`; buscar la clave en el diccionario cuesta O(1). | x10 por cada x10 de n. |
| `primeraVenta` | O(1) | No tiene ciclo: accede directo a `ventas[0]`. | 1 operación con 100 ventas y con 100.000. |

**Conclusión del MiniReto 5:** ninguna de las tres funciones de negocio se rompe con 100.000 ventas, porque el
trabajo crece al mismo ritmo que los datos. Sirven de línea base para encontrar la función que sí crece más
rápido (MiniReto 6).

---

## 8. El reporte que se volvió lento (MiniReto 6)

### Verificación de la función
`clientesRecurrentes` (en `src/analitica.js`) con los 12 datos del Día 1 devuelve `[ 'C01', 'C02', 'C03' ]`, que son los
clientes que compraron más de una vez (C01 tres veces, C02 y C03 dos veces).

### Traza con 5 ventas y número de comparaciones
Clientes de las 5 ventas: `[C01, C02, C01, C03, C02]` (posiciones 0 a 4). El ciclo externo toma la venta `i` y el interno
la compara con todas las siguientes `j > i`.

| i | j que recorre | Comparaciones de `cliente` | ¿Coinciden? | `recurrentes` después |
| :---: | :--- | :---: | :--- | :--- |
| 0 (C01) | 1, 2, 3, 4 | 4 | j=2 (C01) -> agrega C01 | [C01] |
| 1 (C02) | 2, 3, 4    | 3 | j=4 (C02) -> agrega C02 | [C01, C02] |
| 2 (C01) | 3, 4       | 2 | ninguna | [C01, C02] |
| 3 (C03) | 4          | 1 | ninguna | [C01, C02] |
| 4 (C02) | -          | 0 | - | [C01, C02] |
| **Total** | | **10** | | |

**Generalización:** con n ventas el número de comparaciones es `(n-1) + (n-2) + ... + 1 = n(n-1)/2`.
Con n = 5 da 10. Con n = 100.000 da 4.999.950.000 (casi cinco mil millones). `n(n-1)/2 = (n² - n)/2`, y al
descartar la constante y el término menor queda **O(n²)**.

### Tiempo real (`node src/tiempoRecurrentes.js`)
Predicción: si n se duplica, el trabajo debe multiplicarse por 4 (porque `(2n)² = 4n²`).

| n | Tiempo (ms) | Veces vs. el anterior |
| ---: | ---: | :---: |
| 1.000  | 12,41   | - |
| 2.000  | 34,92   | x2,81 |
| 4.000  | 93,82   | x2,69 |
| 8.000  | 310,87  | x3,31 |
| 16.000 | 1.700,7 | x5,47 |

**Análisis:** el tiempo crece mucho más rápido que n. Con n pequeños no se ve un x4 limpio porque el motor de Node
todavía está "calentando" (JIT) y porque a n = 1.000 se mide menos de 20 ms, que es casi ruido. Con los tamaños
grandes la tendencia ya es de crecimiento cuadrático (x3,3 y x5,5 en lugar de x2, que sería lineal). El valor por encima de
x4 en la última fila se explica con el costo oculto de `includes` (ver más abajo).

### Estimación para 100.000 y 1.000.000 de ventas
Con la medición de n = 16.000 (1,70 s) y suponiendo `t = c · n²`:
`c = 1,70 s / 16.000² = 6,6 · 10⁻⁹ s`.

- n = 100.000: `6,6 · 10⁻⁹ · 100.000² ≈ 66 s` (1,1 min). Como es menor de dos minutos, la ejecuté.
- **Medición real con n = 100.000: 95,6 s** (26.722 clientes recurrentes). La estimación quedó corta porque `includes`
  también crece con n, de modo que el exponente real es un poco mayor que 2.
- n = 1.000.000: partiendo de la medición real de 100.000 (n es 10 veces mayor, el tiempo ~100 veces mayor):
  `95,6 s · 100 ≈ 9.560 s ≈ 2,7 horas` como mínimo. No se ejecuta.

### Costo oculto: `recurrentes.includes`
`includes` recorre el arreglo `recurrentes` desde el inicio hasta encontrar el cliente, así que cuesta O(r), con r
el número de clientes ya guardados. Solo se llama cuando dos ventas son del mismo cliente (el `&&` corta antes si no).

- En los datos generados r llega a ser decenas de miles (26.722 con 100.000 ventas), y cada coincidencia pagó ese recorrido.
- **Peor caso:** muchos clientes recurrentes (r grande) y, a la vez, muchas coincidencias de otro cliente que quedó
  al final de la lista. Ahí cada una de las ~n² coincidencias paga O(n) más y el costo total se acerca a **O(n³)**.
- Con datos típicos el efecto es un factor extra que hace crecer la curva un poco por encima de n², como se vio en la tabla.

### Conclusión para la gerente (sin tecnicismos)
El reporte se queda pensando porque, para saber si un cliente repitió, el programa compara cada venta con **todas las
demás** de la lista, como si tuviéramos que revisar una por una todas las facturas del año cada vez que queremos saber
si un cliente ya había comprado. Con 12 ventas son unas pocas comparaciones, pero con 100.000 ventas son casi cinco mil
millones, y tardó un minuto y medio. Con un millón serían horas. Cuando las ventas se duplican, el tiempo no se duplica:
se cuadruplica. La solución es **anotar a cada cliente la primera vez que aparece** para no tener que volver a buscarlo;
eso se hará en el MiniReto 9.

---

## 9. Tiempo, memoria y cadenas de métodos (MiniReto 7)

### Las dos versiones de `totalCiudad`
- `totalCiudadCadena(ventas, ciudad)`: `map` (normaliza la ciudad y calcula el valor) -> `filter` (deja la ciudad) ->
  `map` (se queda con el valor) -> `reduce` (suma).
- `totalCiudadUnaPasada(ventas, ciudad)`: un solo `for...of` con una condición y un acumulador.

`node src/probarCadena.js` comprueba que **ambas devuelven exactamente el mismo valor** con los datos del Día 1
(Medellín = 356.000, incluida la venta escrita `"medellín"`) y con 10.000 ventas generadas, en las seis ciudades.

### Recorridos, arreglos nuevos y Big O

| | Recorridos completos | Arreglos nuevos | Tiempo | Espacio |
| :--- | :---: | :---: | :---: | :---: |
| `totalCiudadCadena` | 4 (map, filter, map, reduce); el `filter` ya trabaja con todo el arreglo del primer `map` | 3 de hasta n elementos | O(4n) = **O(n)** | **O(n)** |
| `totalCiudadUnaPasada` | 1 | 0 | O(n) | **O(1)** |

### ¿Por qué las dos son O(n) en tiempo aunque una recorra cuatro veces?
Big O describe **cómo crece** el trabajo, no cuántas operaciones exactas hace. Las reglas de simplificación dicen que se
eliminan las constantes multiplicativas: `O(4n) = O(n)`. Si n se duplica, las dos versiones tardan el doble; la cadena tiene
una constante 4 veces mayor, pero la forma de la curva es la misma (una recta). La constante sí se nota en el reloj
(abajo), pero no cambia la clasificación.

### Tiempo medido con 10.000 ventas (promedio de 20 repeticiones)
| Versión | Tiempo |
| :--- | ---: |
| `totalCiudadCadena` | 5,07 ms |
| `totalCiudadUnaPasada` | 0,90 ms |

Misma clase, pero la de una pasada fue unas 5-6 veces más rápida en este equipo (el valor exacto cambia en cada ejecución).

### Complejidad espacial de todas las funciones del motor

Letras: n = número de ventas, c = ciudades distintas, p = productos distintos, r = clientes recurrentes (r ≤ n).

| Función | Memoria adicional | Por qué |
| :--- | :---: | :--- |
| `valorVenta`, `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad` | **O(1)** | Solo guardan un acumulador o una referencia. |
| `valorVentas`, `valorVentasM` | **O(n)** | Devuelven un arreglo nuevo del mismo tamaño que los datos. |
| `totalVendidoM`, `unidadesVendidasM` | **O(1)** | `reduce` con un acumulador; no crean arreglos. |
| `ventasPorCiudadM`, `ventasDelDia` | **O(n)** | `filter` crea un arreglo que en el peor caso tiene las n ventas. |
| `totalPorCiudad(M)` | **O(c)** | Un diccionario con una clave por ciudad. Como c ≤ n, en el peor caso es proporcional a los datos. |
| `unidadesPorProducto(M)` | **O(p)** | Un diccionario con una clave por producto. |
| `topProductosPorValor(M)` | **O(p)** | El diccionario por producto y, además, el arreglo de entradas que se ordena (`sort` sobre una copia). |
| `clientesRecurrentes` | **O(r)** | El arreglo `recurrentes`. |
| `totalCiudadCadena` | **O(n)** | Tres arreglos intermedios de hasta n elementos. |
| `totalCiudadUnaPasada` | **O(1)** | Un acumulador. |
| `generarVentas` | **O(n)** | Es la entrada que se está construyendo. |
| Funciones instrumentadas | **O(1)** / **O(c)** | Igual que la original, más el contador. |

Atención a dos casos: `totalPorCiudad` y `topProductosPorValor` **no** usan memoria constante: crean diccionarios
cuyo tamaño depende de los datos (c y p). En la práctica c y p son pequeños (pocas ciudades y productos), pero con
datos que tengan muchas claves distintas se acercan a O(n).

### Decisión: ¿cuál versión se queda en el motor?
Dejo **`totalCiudadUnaPasada`** como versión oficial:

- **Recursos:** el marketplace corre en un servidor con memoria limitada. La cadena crea tres arreglos de hasta n
  elementos solo para sumar un número; con 1.000.000 de ventas serían millones de objetos temporales. La de una pasada usa
  memoria constante y fue más rápida.
- **Legibilidad:** la cadena se lee como una receta ("normaliza, filtra, toma el valor, suma") y es muy cómoda para
  datos pequeños. La versión de una pasada es igual de corta (7 líneas) y sigue siendo fácil de seguir.
- Como la legibilidad apenas se pierde y los recursos mejoran mucho, gana la de una pasada. La versión en cadena se queda
  en el código como referencia para comparar.

---

## 10. Analítica v0.2: el informe de rendimiento (MiniReto 8)

### Qué se hizo
- `RENDIMIENTO.md` clasifica **todas** las funciones del motor en tiempo y en espacio, con su justificación basada en el
  código y las mediciones del MiniReto 5 a 7 (`src/rendimiento.js` mide el tiempo de cada una con 10.000 ventas).
- Incluye la **proyección** a 1.000.000 de ventas, el orden de **riesgos** con su criterio y el **plan de optimización**
  de la función de mayor riesgo, sin implementarlo.
- El mayor riesgo es `clientesRecurrentes` (O(n²)): el trabajo repetido es volver a buscar a cada cliente en todas las
  ventas siguientes; lo que se puede guardar es un `Set` o un `Map` con los clientes ya vistos.

### Resumen del día 2 (predicciones vs. realidad)
| Reto | Predicción | Resultado |
| :--- | :--- | :--- |
| 5 | Las tres funciones de negocio hacen n, 2n y 2n operaciones; `primeraVenta` 1. | Exacto; al multiplicar n por 10 el trabajo se multiplicó por 10. |
| 6 | Al duplicar n el tiempo se multiplica por 4. | La tendencia fue cuadrática (x2,7 a x5,5 por el ruido del JIT). 100.000 ventas tardaron 95,6 s, más que mi estimación de 66 s por el costo de `includes`. |
| 7 | La cadena es O(n) igual que la de una pasada, pero con más memoria. | Cierto: misma clase, O(n) vs. O(1) de memoria; la de una pasada fue ~5 veces más rápida. |

### Revisión de un compañero (PENDIENTE)
Las instrucciones piden que un compañero revise el informe y que yo responda al menos una de sus observaciones.
Esa revisión todavía no existe, así que esta sección queda vacía a propósito en lugar de inventar una:

| Observación del compañero | Mi respuesta |
| :--- | :--- |
| _(pendiente: pedir la revisión de `RENDIMIENTO.md`)_ | _(pendiente)_ |

---

# DÍA 3 - Estrategias de resolución: mapas, conjuntos y técnicas de recorrido

## 11. Clientes recurrentes en tiempo lineal (MiniReto 9)

### Método de resolución aplicado (las seis fases)

1. **Entender.**
   - *Entrada:* arreglo de ventas, cada una con la propiedad `cliente` (string).
   - *Salida:* arreglo con los códigos de los clientes que aparecen en **más de una** venta, sin repetirlos.
   - *Restricciones:* con 100.000 ventas debe responder en menos de 1 segundo (marketplace).
2. **Ejemplos con casos borde.**
   | Entrada (clientes) | Salida esperada |
   | :--- | :--- |
   | `[]` | `[]` |
   | `[A]` | `[]` |
   | `[A, B, C]` (todos distintos) | `[]` |
   | `[A, A, A]` (uno solo, muchas veces) | `[A]` (una sola vez, sin duplicados) |
   | `[A, B, A, C, B]` | `[A, B]` |
   | Datos del Día 1 | `[C01, C02, C03]` |
3. **Fuerza bruta y su complejidad.** `clientesRecurrentes` compara cada venta con todas las siguientes: n(n-1)/2
   comparaciones = **O(n²)** (y `includes` añade otro recorrido). Con 100.000 ventas tardó 95,6 s.
4. **Idea de optimización.** El trabajo repetido es volver a buscar al cliente en todas las ventas. Si se recuerda a
   quién ya vimos en una estructura con búsqueda en tiempo constante (`Set`/`Map`), cada venta se mira **una sola vez**.
5. **Implementación.**
   - `clientesRecurrentesSet(ventas)`: un `Set` de *vistos* y otro de *recurrentes*. Si el cliente ya estaba en vistos
     pasa a recurrentes; si no, se agrega a vistos.
   - `comprasPorCliente(ventas)`: un `Map` cliente -> número de compras; `clientesRecurrentesMap` filtra los que tienen
     más de 1.
6. **Pruebas.** `node src/medirRecurrentes.js` compara las tres versiones **ordenando** los resultados (el orden puede
   cambiar: la original y el `Map` devuelven a los clientes en el orden de su **primera** aparición; el `Set`, en el orden de
   su **segunda** aparición, que es cuando se descubre que repitió).

### Verificación
| Conjunto de prueba | Resultado |
| :--- | :--- |
| Datos del Día 1 | las tres versiones devuelven C01, C02 y C03 (OK) |
| 5.000 ventas generadas | las tres devuelven los mismos 1.332 clientes (OK) |

### Tiempos (mediana de 5 ejecuciones, ms)
| n | Original O(n²) | Con `Set` | Con `Map` |
| ---: | ---: | ---: | ---: |
| 1.000   | 17,31   | 0,31  | 0,22  |
| 10.000  | 1.637,52 | 4,21  | 1,72  |
| 100.000 | no se ejecuta aquí (95.600 en el MiniReto 6) | 32,61 | 26,97 |

- La original pasa de 17 ms a 1.638 ms cuando n se multiplica por 10: **~95 veces más**, el comportamiento cuadrático.
- `Set` y `Map` pasan de 1.000 a 100.000 (100 veces más datos) con **decenas de veces** más tiempo, no con 10.000 veces más:
  el crecimiento es aproximadamente **lineal** (las diferencias se deben al JIT y al recolector de basura).
- Con 100.000 ventas las dos versiones nuevas tardan ~30 ms, muy por debajo del segundo exigido; la original tardó 95,6 s,
  unas **3.000 veces más**.
- Nota: la original con 10.000 ventas varía mucho entre ejecuciones (de 0,5 s a 2 s en mis pruebas) por el JIT; por eso
  ahora uso la mediana de cinco.

### Intercambio entre tiempo y memoria
La versión nueva gasta **memoria adicional O(n)**: el `Set` de vistos y el de recurrentes (o el `Map`) pueden llegar a tener
una entrada por cada cliente distinto, hasta n. La original usaba O(r) (solo la lista de recurrentes). Se paga más memoria
para evitar buscar de nuevo: pasamos de O(n²) tiempo y O(r) espacio a **O(n) tiempo y O(n) espacio**. Para 100.000 ventas son
unas decenas de miles de claves, una cantidad pequeña frente al ahorro de más de un minuto de cómputo.

---

## 12. Combos de regalo y frecuencias (MiniReto 10)

Código en `src/catalogo.js` (el catálogo como arreglo de objetos) y `src/combos.js`. Pruebas: `node src/probarCombos.js`.

### `comboRegalo`: el patrón del complemento
- **Fuerza bruta** (`comboRegaloBruta`): dos ciclos que prueban todos los pares. Tiempo **O(n²)**, memoria O(1).
- **Optimizada** (`comboRegalo`): un `Map` precio -> producto con los precios ya vistos. Para cada producto se pregunta
  `vistos.has(valor - precio)`: si el complemento ya apareció, ahí está el par. Se recorre el catálogo **una sola vez**:
  tiempo **O(n)**, memoria O(n). Se pregunta *antes* de guardar el producto, así nunca se empareja un producto consigo mismo.

### Traza de la versión optimizada para 87.000
| Paso | Producto | Precio | Complemento (87.000 - precio) | ¿Está en el Map? | Map después |
| :---: | :--- | ---: | ---: | :---: | :--- |
| 1 | Origen Nariño 250 g | 26.000 | 61.000 | no | {26000} |
| 2 | Origen Huila 500 g  | 42.000 | 45.000 | no | {26000, 42000} |
| 3 | Origen Sierra 500 g | 45.000 | 42.000 | **sí** (Origen Huila 500 g) | devuelve el par |

Se detuvo en el paso 3 de 8: **Origen Huila 500 g + Origen Sierra 500 g**.

### Pruebas
| Valor | Resultado | Bruta = optimizada |
| ---: | :--- | :---: |
| 87.000 | Origen Huila 500 g + Origen Sierra 500 g | sí |
| 61.000 | Origen Nariño 250 g + Taza de cerámica | sí |
| 10.000 (sin combinación) | `null` | sí |
| 1.000.000 (sin combinación) | `null` | sí |
| catálogo vacío | `null` | - |

### `productoEstrellaPorCiudad`: conteo de frecuencias
Un `Map` por ciudad (ciudad normalizada -> `Map` producto -> veces). Cuenta solo ventas reales (`cantidad > 0`).
**Regla de desempate:** si dos productos tienen las mismas apariciones, gana el que apareció primero en las ventas
(el `Map` conserva el orden de inserción y solo se reemplaza al encontrar una frecuencia estrictamente mayor).

| Ciudad | Producto estrella | Veces |
| :--- | :--- | :---: |
| Medellín | Origen Huila 500 g | 2 |
| Bogotá | Origen Nariño 250 g | 3 |
| Cali | Prensa francesa (empate 1-1 con Origen Sierra 500 g; la venta del ID 8 tiene cantidad 0 y no cuenta) | 1 |
| Pereira | Origen Huila 500 g | 1 |

### `primerClienteUnico`
Primer recorrido: un `Map` cliente -> número de compras. Segundo recorrido: el primer cliente, en el orden de las ventas,
cuyo conteo sea exactamente 1. Con los datos del Día 1 devuelve **C04** (C01, C02 y C03 repiten; C04 compró solo en el
ID 5). Devuelve `null` si todos repiten o si no hay ventas.

### Complejidades
| Función | Tiempo | Memoria | Justificación |
| :--- | :---: | :---: | :--- |
| `comboRegaloBruta` | O(n²) | O(1) | Dos ciclos anidados que prueban n(n-1)/2 pares. |
| `comboRegalo` | **O(n)** | O(n) | Un recorrido; `has` y `set` del `Map` cuestan O(1). |
| `productoEstrellaPorCiudad` | **O(n)** | O(c · p) | Un recorrido para contar y luego se recorren las frecuencias, que son a lo sumo n. |
| `primerClienteUnico` | **O(n)** | O(n) | Dos recorridos (2n = O(n)) y un `Map` con un cliente por clave. |

---

## 13. La mejor racha y el presupuesto exacto (MiniReto 11)

Código en `src/ventana.js`. Pruebas: `node src/probarVentana.js`.

### Mejor semana: ventana deslizante
- **Fuerza bruta** (`mejorSemanaBruta`): para cada bloque de k días vuelve a sumar los k días desde cero. Hay n-k+1
  bloques y cada uno cuesta k: **O(n · k)** (si k crece con los datos, O(n²)).
- **Ventana deslizante** (`mejorSemana`): suma la primera ventana una vez; al avanzar un día **suma el que entra y resta el
  que sale**. Cada día entra y sale una vez: **O(n)**, memoria O(1).
- Casos borde: `k` mayor que el número de días, `k <= 0` o arreglo vacío devuelven `null`; `k` igual al número de días
  produce una sola ventana.

### Las tres primeras posiciones de la ventana (k = 7, septiembre, en miles de pesos)
```
Días:    1    2    3    4    5    6    7    8    9   10  ...
Valor: 320  410  280  390  510  620  700  300  290  450  ...

Posición 1: [320  410  280  390  510  620  700] 300  290  450      total = 3.230
             días 1 a 7

Posición 2:  320 [410  280  390  510  620  700  300] 290  450      total = 3.230 - 320 + 300 = 3.210
                  días 2 a 8        (sale el día 1, entra el día 8)

Posición 3:  320  410 [280  390  510  620  700  300  290] 450      total = 3.210 - 410 + 290 = 3.090
                       días 3 a 9   (sale el día 2, entra el día 9)
```

**Resultado:** la mejor semana de septiembre empieza el **día 24** (días 24 a 30: 440 + 500 + 590 + 650 + 720 + 400 + 370)
con un total de **3.670 (miles de pesos), es decir $ 3.670.000**. Es la semana con la que conviene comparar la estrategia
de diciembre.

### Verificación y tiempos
Las dos versiones coinciden con los datos de septiembre y con 100.000 días aleatorios (k = 7 y k = 1000).

| 100.000 días | Fuerza bruta | Ventana deslizante |
| :--- | ---: | ---: |
| k = 7    | 8,51 ms   | 1,41 ms |
| k = 1000 | 283,25 ms | 1,57 ms |

La ventana deslizante casi no cambia con k (hace el mismo trabajo para cualquier tamaño de ventana); la fuerza bruta crece con k.

### Par más cercano al presupuesto: dos punteros
`parMasCercano(productos, presupuesto)` ordena una **copia** del catálogo por precio (de menor a mayor) y usa dos punteros desde
los extremos: `izquierda` en el más barato, `derecha` en el más caro.

- Si `suma > presupuesto`: el producto de la derecha es demasiado caro para cualquier pareja con el de la izquierda (o con
  los más caros todavía), así que **`derecha--`**.
- Si `suma <= presupuesto`: es un candidato; si mejora la mejor suma se guarda. Para buscar algo más cercano al presupuesto
  hay que sumar un precio mayor, así que **`izquierda++`**. Si la suma es exactamente el presupuesto se termina.

### Traza de los punteros para 100.000
Precios ordenados: `[18, 26, 35, 42, 45, 79, 95, 120]` (miles). Posiciones 0 a 7.

| Paso | izq (precio) | der (precio) | Suma | Decisión | Mejor hasta ahora |
| :---: | :---: | :---: | ---: | :--- | ---: |
| 1 | 0 (18) | 7 (120) | 138 | > 100: el 120 no cabe con nadie; `der--` | - |
| 2 | 0 (18) | 6 (95)  | 113 | > 100: el 95 no cabe ni con el más barato; `der--` | - |
| 3 | 0 (18) | 5 (79)  | 97  | ≤ 100: candidato; `izq++` para acercarse | **97** (Filtros + Huila 1 kg) |
| 4 | 1 (26) | 5 (79)  | 105 | > 100: `der--` | 97 |
| 5 | 1 (26) | 4 (45)  | 71  | ≤ 100 pero no mejora; `izq++` | 97 |
| 6 | 2 (35) | 4 (45)  | 80  | ≤ 100 pero no mejora; `izq++` | 97 |
| 7 | 3 (42) | 4 (45)  | 87  | ≤ 100 pero no mejora; `izq++` | 97 |
| 8 | 4 = 4  | -       | -   | los punteros se cruzan: fin | **97.000** |

### Pruebas
| Presupuesto | Resultado |
| ---: | :--- |
| 100.000 | Filtros de papel x100 + Origen Huila 1 kg = 97.000 |
| 140.000 | Origen Sierra 500 g + Prensa francesa = 140.000 (exacto) |
| 40.000 | `null`: el par más barato (18.000 + 26.000) cuesta 44.000 |

También se comparó con una fuerza bruta de pares para presupuestos de 0 a 250.000 (de 1.000 en 1.000): coinciden todos.
El resultado nunca supera el presupuesto.

### Complejidades
| Función | Tiempo | Memoria | Justificación |
| :--- | :---: | :---: | :--- |
| `mejorSemanaBruta` | O(n · k) | O(1) | Para cada bloque se suman k días desde cero. |
| `mejorSemana` | **O(n)** | O(1) | Un recorrido; cada día entra y sale una vez de la ventana. |
| `parMasCercano` | **O(n log n)** | O(n) | El `sort` cuesta O(n log n); el recorrido con dos punteros solo O(n); la copia ocupa O(n). El ordenamiento domina. |

---

## 14. Analítica v1.0: lanzamiento (MiniReto 12)

### Qué se hizo
- `src/reporte.js` usa las versiones optimizadas y agrega cinco secciones: clientes recurrentes, producto estrella por
  ciudad, combo de regalo sugerido, cliente para el cupón y mejor semana.
- Se elige el origen de los datos con `process.argv`: `node src/reporte.js` usa los 12 datos reales y
  `node src/reporte.js 100000` genera 100.000 ventas. Un argumento inválido (`0`, `abc`) imprime el uso y termina con error.
- `src/compararVersiones.js` mide el reporte v0.1 y el v1.0; los resultados reales están en `RENDIMIENTO.md` (sección 7):
  con 100.000 ventas, **~296 s contra ~0,4 s**; de punta a punta, `node src/reporte.js 100000` tarda **0,94 s**.
- `RENDIMIENTO.md` incluye todas las funciones nuevas; el `README.md` es ahora la documentación del producto.

### Comprobaciones antes del lanzamiento
| Comprobación | Resultado |
| :--- | :--- |
| `node src/reporte.js` (12 ventas) sin `NaN`, `undefined` ni errores | OK |
| `node src/reporte.js 100000` en menos de 5 s | OK (0,94 s) |
| `node src/verificar.js` (ciclo vs. método) | todo OK |
| `node src/probarFunciones.js`, `probarCombos.js`, `probarVentana.js`, `probarGenerador.js`, `probarCadena.js` | todo OK |
| Ninguna función del reporte final es O(n²) | verificado en `RENDIMIENTO.md` |
| El repositorio se clona y se ejecuta desde cero | ver sección siguiente |

### Resumen de los 12 MiniRetos

| MiniReto | Qué construí | Estrategia / técnica aplicada |
| :---: | :--- | :--- |
| 1. Primer tueste | Repositorio, `datos.js`, `explorar.js`, diccionario de datos y casos borde | Explorar los datos antes de calcular; no limpiar a escondidas. |
| 2. Los números del día | Total, unidades, venta mayor, ticket y ventas por ciudad con ciclos | Patrones contador, acumulador y máximo; decidir qué devuelve cada función con el arreglo vacío. |
| 3. Del ciclo al método | Versiones con `map`/`filter`/`reduce`, agrupaciones, ranking y `verificar.js` | Cada método debe dar el mismo resultado que el ciclo que reemplaza; objetos como diccionarios; ordenar una copia. |
| 4. Analítica v0.1 | Reporte por consola, `ventasDelDia`, README y depuración de 2 errores | Depuración sistemática: síntoma, hipótesis, prueba, causa y corrección. |
| 5. ¿Cuánto cuesta cada reporte? | Generador de datos y contador de operaciones | Medir antes de opinar: predicción, medición y clasificación Big O. |
| 6. El reporte que se volvió lento | Diagnóstico de `clientesRecurrentes` O(n²) con tiempos reales | Contar comparaciones, medir con `console.time` y extrapolar con la curva. |
| 7. Tiempo, memoria y cadenas | `totalCiudad` en cadena vs. una pasada y la complejidad espacial de todo el motor | Simplificación de Big O (O(4n) = O(n)) y decisión entre legibilidad y recursos. |
| 8. Analítica v0.2 | `RENDIMIENTO.md` | Documentar con evidencia: tabla, proyección, riesgos y plan de optimización. |
| 9. Clientes recurrentes lineal | `clientesRecurrentesSet` y `clientesRecurrentesMap` | **Set / Map** para dejar de buscar lo ya visto: cambiar memoria por tiempo (O(n²) -> O(n)). Método de las seis fases. |
| 10. Combos y frecuencias | `comboRegalo`, `productoEstrellaPorCiudad`, `primerClienteUnico` | **Complemento** con Map (valor - precio) y **conteo de frecuencias**; dos recorridos y un Map. |
| 11. Mejor racha y presupuesto | `mejorSemana` y `parMasCercano` | **Ventana deslizante** (sumo el que entra, resto el que sale) y **dos punteros** sobre datos ordenados. |
| 12. Analítica v1.0 | Reporte final, comparación v0.1 vs. v1.0, README de producto | Integrar y demostrar la mejora con números reales. |

### Estrategia de resolución aplicada en cada optimización
| Problema | Trabajo repetido que había | Estrategia | Antes -> después |
| :--- | :--- | :--- | :--- |
| Clientes recurrentes | Volver a buscar al cliente en todas las ventas siguientes | `Set` / `Map` de clientes ya vistos | O(n²) -> O(n) |
| Combo de regalo | Probar todos los pares de productos | `Map` de precios y búsqueda del complemento | O(n²) -> O(n) |
| Producto estrella | (no había versión anterior) | Conteo de frecuencias con un `Map` por ciudad | O(n) |
| Cliente para cupón | (no había versión anterior) | Dos recorridos: contar y buscar el primero con 1 | O(n) |
| Mejor semana | Sumar de nuevo k días en cada bloque | Ventana deslizante | O(n·k) -> O(n) |
| Par para el presupuesto | Probar todos los pares | Ordenar + dos punteros | O(n²) -> O(n log n) |
