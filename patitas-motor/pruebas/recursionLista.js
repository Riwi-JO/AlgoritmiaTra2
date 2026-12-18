// MiniReto 11: recursión sobre la lista enlazada y el límite de la pila de llamadas.
// Ejecuta con:  node pruebas/recursionLista.js
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");
const { comprobar, iguales, resumen } = require("./ayudas");

function listaDe(n) {
    const l = new ListaEnlazada();
    for (let i = 1; i <= n; i++) l.agregarAlFinal({ id: i, costo: i * 10 });
    return l;
}

console.log("--- listas pequeñas ---");
const vacia = new ListaEnlazada();
comprobar("lista vacía: contar = 0, sumar = 0, buscar = null, inverso = []",
    vacia.contarRecursivo() === 0 && vacia.sumarRecursivo((d) => d.costo) === 0 && vacia.buscarRecursivo(() => true) === null && iguales(vacia.aArregloInversoRecursivo(), []));
const una = listaDe(1);
comprobar("un solo nodo: contar = 1, inverso = [1]", una.contarRecursivo() === 1 && iguales(una.aArregloInversoRecursivo().map((d) => d.id), [1]));
const cinco = listaDe(5);
comprobar("cinco nodos: contarRecursivo = 5", cinco.contarRecursivo() === 5);
comprobar("sumarRecursivo de costos = 150", cinco.sumarRecursivo((d) => d.costo) === 150);
comprobar("buscarRecursivo encuentra id 3 y devuelve null con id 9", cinco.buscarRecursivo((d) => d.id === 3).id === 3 && cinco.buscarRecursivo((d) => d.id === 9) === null);
comprobar("aArregloInversoRecursivo = 5, 4, 3, 2, 1", iguales(cinco.aArregloInversoRecursivo().map((d) => d.id), [5, 4, 3, 2, 1]));
comprobar("coincide con la versión iterativa", cinco.contarRecursivo() === cinco.contarIterativo() && cinco.contarIterativo() === cinco.obtenerTamanio());

console.log("\n--- el límite de la pila de llamadas ---");
function probar(n) {
    const lista = listaDe(n);
    try {
        const resultado = lista.contarRecursivo();
        return { n, ok: true, resultado };
    } catch (error) {
        return { n, ok: false, error: error instanceof RangeError ? "RangeError: " + error.message : String(error) };
    }
}
const tamanios = [1000, 5000, 10000, 20000, 50000, 100000];
const tabla = tamanios.map((n) => {
    const r = probar(n);
    return { nodos: n, "contarRecursivo": r.ok ? "OK (" + r.resultado + ")" : "FALLA: " + r.error, "contarIterativo": listaDe(n).contarIterativo() };
});
console.table(tabla);

const grande = listaDe(100000);
let desbordo = false;
try { grande.contarRecursivo(); } catch (e) { desbordo = e instanceof RangeError; }
comprobar("con 100.000 nodos la versión recursiva se desborda (RangeError: Maximum call stack size exceeded)", desbordo);
comprobar("con 100.000 nodos la versión iterativa funciona: " + grande.contarIterativo(), grande.contarIterativo() === 100000);
comprobar("y la lista sigue intacta después del error", grande.obtenerTamanio() === 100000 && grande.cola.dato.id === 100000);

resumen();
