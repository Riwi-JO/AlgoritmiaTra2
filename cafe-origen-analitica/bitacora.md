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

