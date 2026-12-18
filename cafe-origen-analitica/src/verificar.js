// Agrupaciones, rankings y verificación ciclo vs. método (MiniReto 3).
// Ejecuta la verificación con:  node src/verificar.js
const ventas = require("./datos");
const {
    valorVenta,
    valorVentas,
    valorVentasM,
    totalVendido,
    totalVendidoM,
    unidadesVendidas,
    unidadesVendidasM,
    ventasPorCiudad,
    ventasPorCiudadM
} = require("./analitica");

// Compara el resultado del ciclo con el del método. Sirve para valores,
// arreglos y objetos (diccionarios). En los objetos también importa el orden
// de las claves, porque los rankings dependen de él.
function comparacion(resultadoFor, resultadoMetodo) {
    if (Array.isArray(resultadoFor) && Array.isArray(resultadoMetodo)) {
        if (resultadoFor.length === resultadoMetodo.length &&
            resultadoFor.every((valor, i) => valor === resultadoMetodo[i])) {
            return "OK";
        }
        return "DIFERENTE";
    }
    if (typeof resultadoFor === "object" && resultadoFor !== null &&
        typeof resultadoMetodo === "object" && resultadoMetodo !== null) {
        return JSON.stringify(resultadoFor) === JSON.stringify(resultadoMetodo) ? "OK" : "DIFERENTE";
    }
    return resultadoFor === resultadoMetodo ? "OK" : "DIFERENTE";
}

// Normaliza un texto para usarlo como clave: "Bogotá " y "bogotá" -> "bogotá"
function normalizar(texto) {
    return texto.toLowerCase().trim();
}

// ---------------------------------------- OBJETOS CON FOR -------------------------------------------- //

// Total vendido por cada ciudad (cantidad * precio), con los nombres normalizados
function totalPorCiudad(ventas) {
    const totalciudad = {};
    for (const i of ventas) {
        const ciudad = normalizar(i.ciudad);
        if (totalciudad[ciudad] === undefined) {
            totalciudad[ciudad] = 0;
        }
        totalciudad[ciudad] += valorVenta(i);
    }
    return totalciudad;
}

// Unidades vendidas de cada producto
function unidadesPorProducto(ventas) {
    const unidadesProducto = {};
    for (const i of ventas) {
        const producto = normalizar(i.producto);
        if (unidadesProducto[producto] === undefined) {
            unidadesProducto[producto] = i.cantidad;
        } else {
            unidadesProducto[producto] += i.cantidad;
        }
    }
    return unidadesProducto;
}

// Los k productos que más dinero generaron, de mayor a menor.
// Object.entries crea un arreglo NUEVO: el arreglo ventas nunca se ordena.
function topProductosPorValor(ventas, k) {
    const valorProducto = {};
    for (const i of ventas) {
        const producto = normalizar(i.producto);
        if (valorProducto[producto] === undefined) {
            valorProducto[producto] = valorVenta(i);
        } else {
            valorProducto[producto] += valorVenta(i);
        }
    }

    const ordenado = Object.entries(valorProducto).sort((a, b) => b[1] - a[1]).slice(0, k);
    const ranking = {};
    for (const [producto, valor] of ordenado) {
        ranking[producto] = valor;
    }
    return ranking;
}

// ---------------------------------------- OBJETOS CON MÉTODOS DE ARREGLO ------------------------------ //

function totalPorCiudadM(ventas) {
    return ventas.reduce((totalciudad, i) => {
        const ciudad = normalizar(i.ciudad);
        totalciudad[ciudad] = (totalciudad[ciudad] || 0) + valorVenta(i);
        return totalciudad; // en reduce hay que devolver el acumulador en cada vuelta
    }, {});
}

function unidadesPorProductoM(ventas) {
    return ventas.reduce((unidadesProducto, i) => {
        const producto = normalizar(i.producto);
        unidadesProducto[producto] = (unidadesProducto[producto] || 0) + i.cantidad;
        return unidadesProducto;
    }, {});
}

function topProductosPorValorM(ventas, k) {
    const valorProducto = ventas.reduce((acumulado, i) => {
        const producto = normalizar(i.producto);
        acumulado[producto] = (acumulado[producto] || 0) + valorVenta(i);
        return acumulado;
    }, {});

    // [...] copia el arreglo antes de ordenarlo
    return [...Object.entries(valorProducto)]
        .sort((a, b) => b[1] - a[1])
        .slice(0, k)
        .reduce((ranking, [producto, valor]) => {
            ranking[producto] = valor;
            return ranking;
        }, {});
}

module.exports = {
    comparacion,
    normalizar,
    totalPorCiudad,
    unidadesPorProducto,
    topProductosPorValor,
    totalPorCiudadM,
    unidadesPorProductoM,
    topProductosPorValorM
};

// ---------------------------------------- VERIFICACIÓN ------------------------------------------------ //
// Solo se ejecuta cuando se corre este archivo directamente (node src/verificar.js)
if (require.main === module) {
    const pares = [
        ["valorVentas",           valorVentas(ventas),                valorVentasM(ventas)],
        ["totalVendido",          totalVendido(ventas),               totalVendidoM(ventas)],
        ["unidadesVendidas",      unidadesVendidas(ventas),           unidadesVendidasM(ventas)],
        ["ventasPorCiudad (Medellín)", ventasPorCiudad(ventas, "Medellín"), ventasPorCiudadM(ventas, "Medellín")],
        ["totalPorCiudad",        totalPorCiudad(ventas),             totalPorCiudadM(ventas)],
        ["unidadesPorProducto",   unidadesPorProducto(ventas),        unidadesPorProductoM(ventas)],
        ["topProductosPorValor(3)", topProductosPorValor(ventas, 3),  topProductosPorValorM(ventas, 3)]
    ];

    console.log("Verificación ciclo vs. método");
    console.log("-".repeat(46));
    let todoOk = true;
    for (const [nombre, resultadoFor, resultadoMetodo] of pares) {
        const veredicto = comparacion(resultadoFor, resultadoMetodo);
        if (veredicto !== "OK") todoOk = false;
        console.log(nombre.padEnd(30) + veredicto);
    }
    console.log("-".repeat(46));
    console.log(todoOk ? "Todos los pares dan OK" : "Hay pares DIFERENTES");
    console.log("El arreglo ventas sigue con", ventas.length, "registros y el primero es el ID", ventas[0].id);
}
