// MiniReto 12: ejecuta TODAS las pruebas y muestra OK / FALLA por archivo.
// Ejecuta con:  node pruebas/todo.js
// (No incluye pruebas/comparacionCola.js: es una medición de rendimiento que tarda más de un minuto.)
const { spawnSync } = require("child_process");
const path = require("path");

const archivos = ["nodos", "lista", "casosBorde", "registro", "cola", "simulacion", "pila", "manana", "catalogo", "busquedas", "recursionLista"];
let fallas = 0;
for (const nombre of archivos) {
    const resultado = spawnSync(process.execPath, [path.join(__dirname, nombre + ".js")], { encoding: "utf8" });
    const salida = resultado.stdout + resultado.stderr;
    const ok = resultado.status === 0 && !/^FALLA/m.test(salida);
    if (!ok) fallas++;
    const resumen = (salida.match(/\((\d+) comprobaciones\)/) || [])[1];
    console.log((ok ? "OK     " : "FALLA  ") + nombre.padEnd(16) + (resumen ? resumen + " comprobaciones" : ""));
}
console.log("\n" + (fallas === 0 ? "TODO OK: las " + archivos.length + " baterías de pruebas pasaron." : fallas + " baterías con FALLA."));
process.exitCode = fallas === 0 ? 0 : 1;
