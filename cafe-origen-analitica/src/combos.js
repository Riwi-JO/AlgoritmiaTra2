// Combos de regalo y frecuencias (MiniReto 10).

// ---------------------------------------------------------------------------
// 1. Combo de regalo: dos productos DISTINTOS cuyo precio sume exactamente `valor`
// ---------------------------------------------------------------------------

// Fuerza bruta: prueba todos los pares (i, j) con j > i.
// Tiempo O(n²), memoria O(1).
function comboRegaloBruta(catalogo, valor) {
    for (let i = 0; i < catalogo.length; i++) {
        for (let j = i + 1; j < catalogo.length; j++) {
            if (catalogo[i].precio + catalogo[j].precio === valor) {
                return [catalogo[i], catalogo[j]];
            }
        }
    }
    return null;
}

// Optimizada: un Map con los precios ya vistos. Para cada producto se pregunta si
// ya apareció su complemento (valor - precio). Un solo recorrido del catálogo.
// Tiempo O(n), memoria O(n).
function comboRegalo(catalogo, valor) {
    const vistos = new Map(); // precio -> producto
    for (const producto of catalogo) {
        const complemento = valor - producto.precio;
        if (vistos.has(complemento)) {
            return [vistos.get(complemento), producto];
        }
        vistos.set(producto.precio, producto);
    }
    return null;
}

// ---------------------------------------------------------------------------
// 2. Producto estrella por ciudad: el que más veces aparece en sus ventas
// ---------------------------------------------------------------------------

// Un Map por ciudad que cuenta las apariciones de cada producto (frecuencias).
// Solo cuentan las ventas reales (cantidad > 0). Las ciudades se normalizan.
// REGLA DE DESEMPATE: gana el producto que apareció primero en las ventas
// (el Map conserva el orden de inserción y solo se reemplaza con una frecuencia MAYOR).
// Tiempo O(n), memoria O(c · p).
function productoEstrellaPorCiudad(ventas) {
    const porCiudad = new Map(); // ciudad -> Map(producto -> veces)
    for (const venta of ventas) {
        if (venta.cantidad <= 0) continue;
        const ciudad = venta.ciudad.toLowerCase().trim();
        if (!porCiudad.has(ciudad)) {
            porCiudad.set(ciudad, new Map());
        }
        const frecuencias = porCiudad.get(ciudad);
        frecuencias.set(venta.producto, (frecuencias.get(venta.producto) || 0) + 1);
    }

    const estrellas = {};
    for (const [ciudad, frecuencias] of porCiudad) {
        let mejor = null;
        let veces = 0;
        for (const [producto, cuenta] of frecuencias) {
            if (cuenta > veces) { // estrictamente mayor: en un empate se queda el primero
                mejor = producto;
                veces = cuenta;
            }
        }
        estrellas[ciudad] = { producto: mejor, veces: veces };
    }
    return estrellas;
}

// ---------------------------------------------------------------------------
// 3. Primer cliente de la temporada que compró UNA sola vez
// ---------------------------------------------------------------------------

// Dos recorridos y un Map: el primero cuenta las compras de cada cliente; el segundo
// busca, en el orden de las ventas, el primer cliente con exactamente 1 compra.
// Devuelve null si no hay ninguno. Tiempo O(n) (2n), memoria O(n).
function primerClienteUnico(ventas) {
    const compras = new Map();
    for (const venta of ventas) {
        if (venta.cantidad <= 0) continue;
        compras.set(venta.cliente, (compras.get(venta.cliente) || 0) + 1);
    }
    for (const venta of ventas) {
        if (venta.cantidad > 0 && compras.get(venta.cliente) === 1) {
            return venta.cliente;
        }
    }
    return null;
}

module.exports = { comboRegaloBruta, comboRegalo, productoEstrellaPorCiudad, primerClienteUnico };
