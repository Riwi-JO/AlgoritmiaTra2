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
