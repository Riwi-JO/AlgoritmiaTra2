// Compara el tiempo del reporte de la v0.1 con el de la v1.0 (MiniReto 12).
//   node src/compararVersiones.js              -> 10.000 ventas (la v0.1 completa se ejecuta)
//   node src/compararVersiones.js --completo   -> también 100.000 ventas con la v0.1 (tarda ~1-2 minutos)
const { generarVentas } = require("./generador");
const catalogo = require("./catalogo");
const analitica = require("./analitica");
const agrupaciones = require("./verificar");
const { comboRegalo, productoEstrellaPorCiudad, primerClienteUnico } = require("./combos");
const { mejorSemana } = require("./ventana");

// Todo el cálculo del reporte v0.1: indicadores, agrupaciones y los clientes recurrentes
// con la función ORIGINAL de ciclos anidados O(n²).
function calcularReporteV01(ventas) {
    analitica.totalVendido(ventas);
    analitica.unidadesVendidas(ventas);
    analitica.ventaMayor(ventas);
    analitica.ticketPromedio(ventas);
    agrupaciones.totalPorCiudad(ventas);
    agrupaciones.unidadesPorProducto(ventas);
    agrupaciones.topProductosPorValor(ventas, 3);
    analitica.ventasDelDia(ventas, ventas[0].fecha);
    analitica.ventasDelDia(ventas, "2027-12-31");
    analitica.clientesRecurrentes(ventas);
}

// Todo el cálculo del reporte v1.0: lo mismo con clientes recurrentes en O(n) y las secciones nuevas.
function calcularReporteV10(ventas) {
    analitica.totalVendido(ventas);
    analitica.unidadesVendidas(ventas);
    analitica.ventaMayor(ventas);
    analitica.ticketPromedio(ventas);
    agrupaciones.totalPorCiudad(ventas);
    agrupaciones.unidadesPorProducto(ventas);
    agrupaciones.topProductosPorValor(ventas, 3);
    analitica.ventasDelDia(ventas, ventas[0].fecha);
    analitica.ventasDelDia(ventas, "2027-12-31");
    analitica.clientesRecurrentesSet(ventas);
    productoEstrellaPorCiudad(ventas);
    comboRegalo(catalogo, 87000);
    primerClienteUnico(ventas);
    const porFecha = new Map();
    for (const v of ventas) porFecha.set(v.fecha, (porFecha.get(v.fecha) || 0) + analitica.valorVenta(v) / 1000);
    mejorSemana([...porFecha.keys()].sort().map((f) => porFecha.get(f)), 7);
}

function medirMs(funcion, datos) {
    const inicio = performance.now();
    funcion(datos);
    return performance.now() - inicio;
}

const tamanios = process.argv.includes("--completo") ? [10000, 100000] : [10000];
const tabla = [];
for (const n of tamanios) {
    const ventas = generarVentas(n);
    const v10 = medirMs(calcularReporteV10, ventas);
    const v01 = medirMs(calcularReporteV01, ventas);
    tabla.push({
        n: n,
        "v0.1 (ms)": Number(v01.toFixed(1)),
        "v1.0 (ms)": Number(v10.toFixed(1)),
        "mejora": "x" + (v01 / v10).toFixed(0)
    });
}
console.log("Cálculo del reporte completo: v0.1 (con clientesRecurrentes O(n^2)) vs. v1.0");
console.table(tabla);
