// Motor de analítica de Café Origen.
// Todas las funciones reciben el arreglo como parámetro (no usan variables globales).

//-------------------------------- Ciclos for (MiniReto 2)

// Valor de UNA venta: cantidad * precio. Todas las demás funciones la usan.
function valorVenta(venta) {
    return venta.cantidad * venta.precio;
}

// Valor de todas las ventas: un arreglo del mismo tamaño que el original
function valorVentas(ventas) {
    const todasLasVentas = [];
    for (const i of ventas) {
        todasLasVentas.push(valorVenta(i));
    }
    return todasLasVentas;
}

// 1. Cuánto se vendió en total (acumulador). Arreglo vacío -> 0
function totalVendido(ventas) {
    let total = 0;
    for (const i of ventas) {
        total += valorVenta(i);
    }
    return total;
}

// 2. Cuántas unidades salieron (acumulador). Arreglo vacío -> 0
function unidadesVendidas(ventas) {
    let totalUnidades = 0;
    for (const i of ventas) {
        totalUnidades += i.cantidad;
    }
    return totalUnidades;
}

// 3. Cuál fue la venta más grande (máximo). Devuelve el REGISTRO completo.
//    Arreglo vacío -> null (no existe una venta mayor)
function ventaMayor(ventas) {
    let mayor = null;
    for (const i of ventas) {
        if (mayor === null || valorVenta(i) > valorVenta(mayor)) {
            mayor = i;
        }
    }
    return mayor;
}

// 4. Cuánto gasta en promedio un cliente por compra (ticket promedio).
//    Total vendido / número de ventas válidas (cantidad > 0).
//    Sin ventas válidas -> 0 (nunca NaN)
function ticketPromedio(ventas) {
    let ventasValidas = 0;
    for (const i of ventas) {
        if (i.cantidad > 0) {
            ventasValidas++;
        }
    }
    if (ventasValidas === 0) {
        return 0;
    }
    return totalVendido(ventas) / ventasValidas;
}

// 5. Total vendido en una ciudad. Ignora mayúsculas y espacios sobrantes.
function ventasPorCiudad(ventas, ciudad) {
    let totalCiudad = 0;
    for (const i of ventas) {
        if (i.ciudad.toLowerCase().trim() === ciudad.toLowerCase().trim()) {
            totalCiudad += valorVenta(i);
        }
    }
    return totalCiudad;
}

// -------------------------------- métodos de arreglo (MiniReto 3)

function valorVentasM(ventas) {
    return ventas.map((i) => valorVenta(i));
}

function totalVendidoM(ventas) {
    return ventas.reduce((suma, i) => suma + valorVenta(i), 0);
}

function unidadesVendidasM(ventas) {
    return ventas.reduce((suma, i) => suma + i.cantidad, 0);
}

function ventasPorCiudadM(ventas, ciudad) {
    return ventas
        .filter((i) => i.ciudad.toLowerCase().trim() === ciudad.toLowerCase().trim())
        .reduce((suma, i) => suma + valorVenta(i), 0);
}

// 6. Resumen de un día (MiniReto 4)
// Devuelve cuántas ventas hubo, cuántas unidades y cuánto se vendió en esa fecha.
// Si el día no tiene ventas, todo queda en 0 (no NaN ni undefined).
function ventasDelDia(ventas, fecha) {
    const delDia = ventas.filter((i) => i.fecha === fecha && i.cantidad > 0);
    return {
        fecha: fecha,
        ventas: delDia.length,
        unidades: delDia.reduce((suma, i) => suma + i.cantidad, 0),
        total: delDia.reduce((suma, i) => suma + valorVenta(i), 0)
    };
}

// -------------------------------- Clientes recurrentes (MiniReto 6)
// Clientes que compraron más de una vez. Es la función que escribió un compañero:
// es correcta, pero compara cada venta con todas las siguientes (ciclos anidados).
function clientesRecurrentes(ventas) {
    const recurrentes = [];
    for (let i = 0; i < ventas.length; i++) {
        for (let j = i + 1; j < ventas.length; j++) {
            if (ventas[i].cliente === ventas[j].cliente &&
                !recurrentes.includes(ventas[i].cliente)) {
                recurrentes.push(ventas[i].cliente);
            }
        }
    }
    return recurrentes;
}

// -------------------------------- Cadena de métodos vs. un solo recorrido (MiniReto 7)

// Versión en cadena: se lee muy bien, pero hace 4 recorridos y crea 3 arreglos nuevos.
function totalCiudadCadena(ventas, ciudad) {
    return ventas
        .map((i) => ({ ciudad: i.ciudad.toLowerCase().trim(), valor: valorVenta(i) })) // recorrido 1 -> arreglo 1
        .filter((i) => i.ciudad === ciudad.toLowerCase().trim())                     // recorrido 2 -> arreglo 2
        .map((i) => i.valor)                                                         // recorrido 3 -> arreglo 3
        .reduce((suma, valor) => suma + valor, 0);                                   // recorrido 4
}

// Versión de una pasada: 1 recorrido y ningún arreglo intermedio.
function totalCiudadUnaPasada(ventas, ciudad) {
    const buscada = ciudad.toLowerCase().trim();
    let total = 0;
    for (const i of ventas) {
        if (i.ciudad.toLowerCase().trim() === buscada) {
            total += valorVenta(i);
        }
    }
    return total;
}

// -------------------------------- Clientes recurrentes en tiempo lineal (MiniReto 9)

// Versión con dos Set: uno con los clientes ya vistos y otro con los recurrentes.
// Cada venta se mira UNA sola vez; has() y add() cuestan O(1). Tiempo O(n), memoria O(n).
function clientesRecurrentesSet(ventas) {
    const vistos = new Set();
    const recurrentes = new Set();
    for (const venta of ventas) {
        if (vistos.has(venta.cliente)) {
            recurrentes.add(venta.cliente);
        } else {
            vistos.add(venta.cliente);
        }
    }
    return [...recurrentes];
}

// Map cliente -> número de compras. Se llena en un solo recorrido.
function comprasPorCliente(ventas) {
    const compras = new Map();
    for (const venta of ventas) {
        compras.set(venta.cliente, (compras.get(venta.cliente) || 0) + 1);
    }
    return compras;
}

// Clientes recurrentes a partir del Map: los que tienen más de una compra.
function clientesRecurrentesMap(ventas) {
    const recurrentes = [];
    for (const [cliente, compras] of comprasPorCliente(ventas)) {
        if (compras > 1) {
            recurrentes.push(cliente);
        }
    }
    return recurrentes;
}

module.exports = {
    valorVenta,
    valorVentas,
    valorVentasM,
    totalVendido,
    totalVendidoM,
    unidadesVendidas,
    UnidadesVendidas: unidadesVendidas, // alias con el nombre que usaba la v0.1
    unidadesVendidasM,
    ventaMayor,
    ticketPromedio,
    ventasPorCiudad,
    ventasPorCiudadM,
    ventasDelDia,
    clientesRecurrentes,
    totalCiudadCadena,
    totalCiudadUnaPasada,
    clientesRecurrentesSet,
    comprasPorCliente,
    clientesRecurrentesMap
};
