// Ayudas compartidas por las pruebas: comprobaciones con salida OK / FALLA.
let fallas = 0;
let total = 0;

function comprobar(descripcion, condicion) {
    total++;
    if (!condicion) fallas++;
    console.log((condicion ? "OK        " : "FALLA     ") + descripcion);
    return condicion;
}

// Compara dos valores simples o arreglos/objetos por su contenido
function iguales(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
}

// Verifica el estado interno de una lista: datos, tamanio, cabeza y cola.
// Recorre la cadena para comprobar que la cola es de verdad el último nodo y que
// el tamanio coincide con la cantidad real de nodos (nada inalcanzable ni de más).
function verificarLista(lista, esperado, descripcion) {
    let nodos = 0;
    let ultimo = null;
    let actual = lista.cabeza;
    while (actual !== null) {
        nodos++;
        ultimo = actual;
        actual = actual.siguiente;
    }
    const datosOk = iguales(lista.aArreglo(), esperado);
    const tamanioOk = lista.tamanio === esperado.length && nodos === esperado.length;
    const cabezaOk = esperado.length === 0 ? lista.cabeza === null : iguales(lista.cabeza.dato, esperado[0]);
    const colaOk = esperado.length === 0
        ? lista.cola === null
        : lista.cola === ultimo && lista.cola.siguiente === null && iguales(lista.cola.dato, esperado[esperado.length - 1]);
    return comprobar(descripcion + " [datos, tamanio=" + esperado.length + ", cabeza y cola]", datosOk && tamanioOk && cabezaOk && colaOk);
}

function resumen() {
    console.log("\n" + (fallas === 0 ? "Todas las pruebas pasaron" : "Hay " + fallas + " pruebas con FALLA") + " (" + total + " comprobaciones)");
    if (fallas > 0) process.exitCode = 1;
}

module.exports = { comprobar, iguales, verificarLista, resumen };
