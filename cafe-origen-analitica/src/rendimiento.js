// Mide el tiempo real de cada función del motor con 10.000 ventas (MiniReto 8).
// Ejecuta con:  node src/rendimiento.js [n]
const { generarVentas } = require("./generador");
const analitica = require("./analitica");
const agrupaciones = require("./verificar");

const n = Number(process.argv[2]) || 10000;
const ventas = generarVentas(n);

// Promedio de varias repeticiones, en milisegundos (con una de calentamiento)
function promedioMs(funcion, repeticiones) {
    funcion();
    const inicio = performance.now();
    for (let r = 0; r < repeticiones; r++) funcion();
    return (performance.now() - inicio) / repeticiones;
}

const pruebas = [
    ["valorVentas", () => analitica.valorVentas(ventas)],
    ["totalVendido", () => analitica.totalVendido(ventas)],
    ["unidadesVendidas", () => analitica.unidadesVendidas(ventas)],
    ["ventaMayor", () => analitica.ventaMayor(ventas)],
    ["ticketPromedio", () => analitica.ticketPromedio(ventas)],
    ["ventasPorCiudad", () => analitica.ventasPorCiudad(ventas, "Medellín")],
    ["valorVentasM", () => analitica.valorVentasM(ventas)],
    ["totalVendidoM", () => analitica.totalVendidoM(ventas)],
    ["unidadesVendidasM", () => analitica.unidadesVendidasM(ventas)],
    ["ventasPorCiudadM", () => analitica.ventasPorCiudadM(ventas, "Medellín")],
    ["ventasDelDia", () => analitica.ventasDelDia(ventas, "2026-09-03")],
    ["totalPorCiudad", () => agrupaciones.totalPorCiudad(ventas)],
    ["totalPorCiudadM", () => agrupaciones.totalPorCiudadM(ventas)],
    ["unidadesPorProducto", () => agrupaciones.unidadesPorProducto(ventas)],
    ["unidadesPorProductoM", () => agrupaciones.unidadesPorProductoM(ventas)],
    ["topProductosPorValor(3)", () => agrupaciones.topProductosPorValor(ventas, 3)],
    ["topProductosPorValorM(3)", () => agrupaciones.topProductosPorValorM(ventas, 3)],
    ["totalCiudadCadena", () => analitica.totalCiudadCadena(ventas, "Medellín")],
    ["totalCiudadUnaPasada", () => analitica.totalCiudadUnaPasada(ventas, "Medellín")]
];

console.log("Tiempo promedio con n = " + n + " ventas");
const filas = [];
for (const [nombre, funcion] of pruebas) {
    filas.push({ funcion: nombre, "ms (promedio)": Number(promedioMs(funcion, 50).toFixed(4)) });
}
// clientesRecurrentes es muy lenta: una sola medición
const inicio = performance.now();
analitica.clientesRecurrentes(ventas);
filas.push({ funcion: "clientesRecurrentes", "ms (promedio)": Number((performance.now() - inicio).toFixed(2)) });
console.table(filas);
