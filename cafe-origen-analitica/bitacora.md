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

