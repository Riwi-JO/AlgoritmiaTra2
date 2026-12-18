// Lista simplemente enlazada con referencias a la cabeza y a la cola.
// Guardar la cola es lo que permite agregar al final sin recorrer la lista.
const Nodo = require("./Nodo");

class ListaEnlazada {
    constructor() {
        this.cabeza = null;  // primer nodo (null si la lista está vacía)
        this.cola = null;    // último nodo (null si la lista está vacía)
        this.tamanio = 0;    // cantidad de nodos
    }

    // Agrega al final. O(1): no recorre, usa la cola.
    agregarAlFinal(dato) {
        const nuevo = new Nodo(dato);
        if (this.cabeza === null) {
            // lista vacía: el nuevo nodo es a la vez la cabeza y la cola
            this.cabeza = nuevo;
            this.cola = nuevo;
        } else {
            this.cola.siguiente = nuevo; // el último actual apunta al nuevo
            this.cola = nuevo;           // el nuevo pasa a ser la cola
        }
        this.tamanio++;
    }

    // Agrega al inicio. O(1): no recorre, usa la cabeza.
    agregarAlInicio(dato) {
        const nuevo = new Nodo(dato);
        nuevo.siguiente = this.cabeza;   // el nuevo apunta a la cabeza actual
        this.cabeza = nuevo;             // y se vuelve la nueva cabeza
        if (this.cola === null) {
            // lista vacía: el nuevo nodo también es la cola
            this.cola = nuevo;
        }
        this.tamanio++;
    }

    // Ejecuta una función por cada dato, de la cabeza a la cola. O(n).
    recorrer(callback) {
        let actual = this.cabeza;
        while (actual !== null) {
            callback(actual.dato);
            actual = actual.siguiente;
        }
    }

    // Devuelve los datos en un arreglo (útil para pruebas). O(n).
    aArreglo() {
        const arreglo = [];
        this.recorrer((dato) => arreglo.push(dato));
        return arreglo;
    }

    // O(1)
    estaVacia() {
        return this.cabeza === null;
    }

    // O(1)
    obtenerTamanio() {
        return this.tamanio;
    }
}

module.exports = ListaEnlazada;
