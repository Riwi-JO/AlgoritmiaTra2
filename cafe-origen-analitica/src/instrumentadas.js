// Versiones instrumentadas de las funciones del motor (MiniReto 5).
// Reciben un objeto contador ({ operaciones: 0 }). Como los objetos se pasan por
// referencia, la función lo modifica y quien la llamó puede leer el resultado.
//
// Regla de conteo: +1 cada vez que se VISITA un elemento
//                  +1 cada vez que se hace una COMPARACIÓN.

const { valorVenta } = require("./analitica");

// Un contador nuevo en cero
function nuevoContador() {
    return { operaciones: 0 };
}

// Total vendido: por cada venta, 1 visita -> n operaciones
function totalVendidoI(ventas, contador) {
    let total = 0;
    for (const i of ventas) {
        contador.operaciones++;            // visita
        total += valorVenta(i);
    }
    return total;
}

// Venta mayor: por cada venta, 1 visita + 1 comparación -> 2n operaciones
function ventaMayorI(ventas, contador) {
    let mayor = null;
    for (const i of ventas) {
        contador.operaciones++;            // visita
        contador.operaciones++;            // comparación
        if (mayor === null || valorVenta(i) > valorVenta(mayor)) {
            mayor = i;
        }
    }
    return mayor;
}

// Total por ciudad: por cada venta, 1 visita + 1 comparación ("¿ya existe la ciudad?") -> 2n
function totalPorCiudadI(ventas, contador) {
    const total = {};
    for (const i of ventas) {
        contador.operaciones++;            // visita
        const ciudad = i.ciudad.toLowerCase().trim();
        contador.operaciones++;            // comparación
        if (total[ciudad] === undefined) {
            total[ciudad] = 0;
        }
        total[ciudad] += valorVenta(i);
    }
    return total;
}

// Función de complejidad CONSTANTE: no recorre nada, siempre hace 1 operación
function primeraVenta(ventas, contador) {
    contador.operaciones++;                // un solo acceso por índice
    return ventas.length > 0 ? ventas[0] : null;
}

module.exports = { nuevoContador, totalVendidoI, ventaMayorI, totalPorCiudadI, primeraVenta };
