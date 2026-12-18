// Verifica y mide las tres versiones de clientes recurrentes (MiniReto 9).
// Ejecuta con:  node src/medirRecurrentes.js
const ventas12 = require("./datos");
const { generarVentas } = require("./generador");
const {
    clientesRecurrentes,
    clientesRecurrentesSet,
    clientesRecurrentesMap
} = require("./analitica");

// El orden puede cambiar entre versiones: se comparan los resultados ORDENADOS
function igualesOrdenados(a, b) {
    const x = [...a].sort();
    const y = [...b].sort();
    return x.length === y.length && x.every((valor, i) => valor === y[i]);
}

function verificar(nombre, datos) {
    const original = clientesRecurrentes(datos);
    const conSet = clientesRecurrentesSet(datos);
    const conMap = clientesRecurrentesMap(datos);
    const ok = igualesOrdenados(original, conSet) && igualesOrdenados(original, conMap);
    console.log((ok ? "OK        " : "FALLA     ") + nombre + ": " + original.length + " clientes recurrentes");
    return ok;
}

console.log("--- Verificación: las tres versiones devuelven los mismos clientes ---");
verificar("datos del Día 1", ventas12);
console.log("  Día 1 (Set):", clientesRecurrentesSet(ventas12).join(", "));
verificar("5.000 ventas generadas", generarVentas(5000));

// Medición
// Mediana de 5 ejecuciones: una sola medición puede variar mucho por el JIT de Node
function medir(funcion, datos) {
    const tiempos = [];
    for (let r = 0; r < 5; r++) {
        const inicio = performance.now();
        funcion(datos);
        tiempos.push(performance.now() - inicio);
    }
    tiempos.sort((a, b) => a - b);
    return tiempos[2];
}

console.log("\n--- Tiempos (ms) ---");
const tabla = [];
for (const n of [1000, 10000, 100000]) {
    const datos = generarVentas(n);
    const fila = { n: n };
    // la original solo hasta donde es razonable (con 100.000 tarda ~96 s, ver bitácora)
    fila["original O(n^2)"] = n <= 10000 ? Number(medir(clientesRecurrentes, datos).toFixed(2)) : "no se ejecuta (~96.000)";
    fila["con Set"] = Number(medir(clientesRecurrentesSet, datos).toFixed(2));
    fila["con Map"] = Number(medir(clientesRecurrentesMap, datos).toFixed(2));
    tabla.push(fila);
}
console.table(tabla);
