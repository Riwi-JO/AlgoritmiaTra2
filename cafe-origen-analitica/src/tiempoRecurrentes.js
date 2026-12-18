// Mide el tiempo real de clientesRecurrentes cuando n se duplica (MiniReto 6).
// Ejecuta con:  node src/tiempoRecurrentes.js
const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");

const tamanios = [1000, 2000, 4000, 8000, 16000];
const tabla = [];
let anterior = null;

for (const n of tamanios) {
    const ventas = generarVentas(n);
    console.time("n = " + n);
    const inicio = performance.now();
    clientesRecurrentes(ventas);
    const ms = performance.now() - inicio;
    console.timeEnd("n = " + n);
    tabla.push({
        n: n,
        "tiempo (ms)": Number(ms.toFixed(2)),
        "veces vs. anterior": anterior === null ? "-" : "x" + (ms / anterior).toFixed(2),
        "ms / n^2 (x1e-6)": Number(((ms / (n * n)) * 1e6).toFixed(4))
    });
    anterior = ms;
}
console.table(tabla);

// Estimación a partir de la última medición: t(n) = c * n^2, con c = t / n^2
const ultima = tabla[tabla.length - 1];
const c = ultima["tiempo (ms)"] / (ultima.n * ultima.n);
for (const n of [100000, 1000000]) {
    const segundos = (c * n * n) / 1000;
    console.log("Estimación para n = " + n + ": " + segundos.toFixed(1) + " s (" + (segundos / 60).toFixed(1) + " min)");
}
