// Pila (LIFO: el último en entrar es el primero en salir) hecha con nodos.
// Decisión: con NODOS y no con un arreglo. Apilar y desapilar solo tocan el tope,
// así que son O(1) en el PEOR caso (un arreglo con push/pop es O(1) amortizado: de vez en
// cuando debe copiarse a un espacio mayor), y reutiliza la clase Nodo como la Cola y la lista.
const Nodo = require("./Nodo");

class Pila {
    constructor() {
        this.tope = null;     // nodo de arriba
        this.cantidad = 0;
    }

    // Pone un dato arriba. O(1)
    apilar(dato) {
        const nuevo = new Nodo(dato);
        nuevo.siguiente = this.tope;   // el nuevo apunta al que estaba arriba
        this.tope = nuevo;
        this.cantidad++;
    }

    // Saca y devuelve el dato de arriba; null si la pila está vacía. O(1)
    desapilar() {
        if (this.tope === null) {
            return null;
        }
        const saliente = this.tope;
        this.tope = saliente.siguiente;
        saliente.siguiente = null;
        this.cantidad--;
        return saliente.dato;
    }

    // Mira el dato de arriba sin sacarlo; null si está vacía. O(1)
    verTope() {
        return this.tope === null ? null : this.tope.dato;
    }

    estaVacia() {
        return this.tope === null;
    }

    tamanio() {
        return this.cantidad;
    }

    // Deja la pila vacía. O(1): se suelta la referencia y el resto lo recoge el recolector de basura
    vaciar() {
        this.tope = null;
        this.cantidad = 0;
    }

    // Solo para mostrar y probar: los datos del tope hacia el fondo. O(n)
    aArreglo() {
        const arreglo = [];
        for (let actual = this.tope; actual !== null; actual = actual.siguiente) {
            arreglo.push(actual.dato);
        }
        return arreglo;
    }
}

module.exports = Pila;
