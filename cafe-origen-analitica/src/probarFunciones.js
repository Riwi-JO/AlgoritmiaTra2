// Prueba de las funciones de analitica.js con tres entradas:
// el arreglo completo, un arreglo de un solo elemento y un arreglo vacío.
// Ejecuta con:  node src/probarFunciones.js
const ventas = require("./datos");
const {
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    ticketPromedio,
    ventasPorCiudad,
    ventasDelDia
} = require("./analitica");
const { totalPorCiudad } = require("./verificar");

const entradas = {
    "completo (12 ventas)": ventas,
    "un solo elemento (ID 5)": [ventas[4]],
    "vacío": []
};

for (const [nombre, arreglo] of Object.entries(entradas)) {
    const mayor = ventaMayor(arreglo);
    console.log("Entrada:", nombre);
    console.log("  totalVendido      :", totalVendido(arreglo));
    console.log("  unidadesVendidas  :", unidadesVendidas(arreglo));
    console.log("  ventaMayor        :", mayor === null ? null : "ID " + mayor.id + " -> " + mayor.cantidad * mayor.precio);
    console.log("  ticketPromedio    :", ticketPromedio(arreglo));
    console.log("  ventasPorCiudad(Medellín):", ventasPorCiudad(arreglo, "Medellín"));
}

// Comprobación automática de lo que se espera
const esperado = [
    ["totalVendido(ventas) = 985000", totalVendido(ventas) === 985000],
    ["unidadesVendidas(ventas) = 21", unidadesVendidas(ventas) === 21],
    ["ventaMayor(ventas) es el ID 10", ventaMayor(ventas).id === 10],
    ["ventasPorCiudad(ventas, 'Medellín') incluye 'medellín' = 356000", ventasPorCiudad(ventas, "Medellín") === 356000],
    ["ventasPorCiudad ignora espacios: ' MEDELLÍN ' = 356000", ventasPorCiudad(ventas, " MEDELLÍN ") === 356000],
    ["ventaMayor([]) = null", ventaMayor([]) === null],
    ["ticketPromedio([]) = 0 (no NaN)", ticketPromedio([]) === 0],
    ["totalVendido([]) = 0", totalVendido([]) === 0],
    ["día sin ventas: total 0 y ticket 0 (no NaN)", ventasDelDia(ventas, "2026-09-10").total === 0 && ticketPromedio(ventas.filter((v) => v.fecha === "2026-09-10")) === 0],
    ["'Bogotá' y 'Bogotá ' quedan en un solo grupo", JSON.stringify(totalPorCiudad([
        { ciudad: "Bogotá", cantidad: 1, precio: 26000 },
        { ciudad: "Bogotá ", cantidad: 2, precio: 26000 }
    ])) === '{"bogotá":78000}']
];
console.log();
for (const [descripcion, ok] of esperado) {
    console.log((ok ? "OK        " : "FALLA     ") + descripcion);
}
