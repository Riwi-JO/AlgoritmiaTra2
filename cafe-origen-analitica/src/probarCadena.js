// Compara totalCiudadCadena y totalCiudadUnaPasada (MiniReto 7).
// Ejecuta con:  node src/probarCadena.js
const { generarVentas, CIUDADES } = require("./generador");
const ventas12 = require("./datos");
const { totalCiudadCadena, totalCiudadUnaPasada } = require("./analitica");

// 1. Mismo resultado con los datos del Día 1 (incluida la venta escrita "medellín")
const dia1 = totalCiudadCadena(ventas12, "Medellín") === totalCiudadUnaPasada(ventas12, "Medellín") &&
             totalCiudadUnaPasada(ventas12, " MEDELLÍN ") === 356000;
console.log((dia1 ? "OK        " : "FALLA     ") + "datos del Día 1: Medellín = 356000 en ambas versiones");

// 2. Mismo resultado con 10.000 ventas generadas, en todas las ciudades
const ventas = generarVentas(10000);
let todoIgual = true;
for (const ciudad of CIUDADES) {
    const a = totalCiudadCadena(ventas, ciudad);
    const b = totalCiudadUnaPasada(ventas, ciudad);
    console.log((a === b ? "OK        " : "FALLA     ") + "10.000 ventas, " + ciudad.padEnd(13) + a + " = " + b);
    if (a !== b) todoIgual = false;
}

// 3. Tiempo (promedio de 20 repeticiones, en ms)
function promedioMs(funcion) {
    const repeticiones = 20;
    funcion(); // calentamiento
    const inicio = performance.now();
    for (let r = 0; r < repeticiones; r++) funcion();
    return (performance.now() - inicio) / repeticiones;
}
const msCadena = promedioMs(() => totalCiudadCadena(ventas, "Medellín"));
const msUna = promedioMs(() => totalCiudadUnaPasada(ventas, "Medellín"));
console.log();
console.log("Tiempo promedio con 10.000 ventas: cadena = " + msCadena.toFixed(3) + " ms | una pasada = " + msUna.toFixed(3) + " ms");
console.log(todoIgual ? "Ambas versiones devuelven el mismo valor." : "HAY DIFERENCIAS");
