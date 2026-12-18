// Cola (FIFO: el primero que llega es el primero que sale) hecha con nodos.
// Guarda referencias al FRENTE (por donde sale) y al FINAL (por donde entra),
// así encolar y desencolar son O(1) sin recorrer nada. Reutiliza la clase Nodo.
const Nodo = require("./Nodo");

class Cola {
    constructor() {
        this.frente = null;   // primer nodo: el próximo en salir
        this.final = null;    // último nodo: por donde entra el siguiente
        this.cantidad = 0;
    }

    // Agrega al final de la cola. O(1)
    encolar(dato) {
        const nuevo = new Nodo(dato);
        if (this.final === null) {
            this.frente = nuevo;           // cola vacía: es el frente y el final
        } else {
            this.final.siguiente = nuevo;  // el último actual apunta al nuevo
        }
        this.final = nuevo;
        this.cantidad++;
    }

    // Saca y devuelve el dato del frente; null si la cola está vacía. O(1)
    desencolar() {
        if (this.frente === null) {
            return null;                   // cola vacía: no falla
        }
        const saliente = this.frente;
        this.frente = saliente.siguiente;
        if (this.frente === null) {
            this.final = null;             // quedó vacía: frente y final vuelven a null
        }
        saliente.siguiente = null;
        this.cantidad--;
        return saliente.dato;
    }

    // Mira quién sigue SIN sacarlo; null si la cola está vacía. O(1)
    verFrente() {
        return this.frente === null ? null : this.frente.dato;
    }

    // O(1)
    estaVacia() {
        return this.frente === null;
    }

    // Cuántos esperan. O(1)
    tamanio() {
        return this.cantidad;
    }
}

module.exports = Cola;
