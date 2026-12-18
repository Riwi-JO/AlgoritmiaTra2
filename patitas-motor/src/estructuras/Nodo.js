// Nodo: la pieza mínima de una lista enlazada.
// Guarda un dato (aquí, una atención clínica) y una referencia al nodo siguiente.
class Nodo {
    constructor(dato) {
        this.dato = dato;        // la atención: { fecha, motivo, veterinario, costo }
        this.siguiente = null;   // al crearse no apunta a nadie
    }
}

module.exports = Nodo;
