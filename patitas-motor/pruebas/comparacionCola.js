// MiniReto 5: Cola con nodos vs. arreglo con push y shift, con 100.000 turnos.
// Ejecuta con:  node pruebas/comparacionCola.js
const Cola = require("../src/estructuras/Cola");

const N = 100000;
const turno = (i) => ({ mascota: "M" + i, tutor: "T" + i, horaLlegada: i, motivo: "Control" });

function medir(nombre, funcion) {
    const inicio = performance.now();
    funcion();
    const ms = performance.now() - inicio;
    return ms;
}

// Mediana de 3 repeticiones (una sola medición varía por el JIT)
function mediana(funcion) {
    const t = [];
    for (let r = 0; r < 3; r++) t.push(medir("", funcion));
    t.sort((a, b) => a - b);
    return t[1];
}

function conCola(n) {
    const cola = new Cola();
    for (let i = 0; i < n; i++) cola.encolar(turno(i));
    while (!cola.estaVacia()) cola.desencolar();
}
function conArreglo(n) {
    const arreglo = [];
    for (let i = 0; i < n; i++) arreglo.push(turno(i));
    while (arreglo.length > 0) arreglo.shift();
}

const filas = [];
for (const n of [10000, 30000, 100000]) {
    const tCola = mediana(() => conCola(n));
    const tArr = mediana(() => conArreglo(n));
    filas.push({ turnos: n, "Cola (ms)": Number(tCola.toFixed(2)), "Array push+shift (ms)": Number(tArr.toFixed(2)), "veces": "x" + (tArr / tCola).toFixed(1) });
}
console.log("Encolar y luego desencolar N turnos (mediana de 3 ejecuciones)");
console.table(filas);
console.log("(Con 100.000 turnos el arreglo tarda más de un minuto en total: tenga paciencia.)");
