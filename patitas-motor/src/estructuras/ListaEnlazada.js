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

    // Devuelve el PRIMER dato que cumple la condición, o null si no existe. O(n).
    buscar(condicion) {
        let actual = this.cabeza;
        while (actual !== null) {
            if (condicion(actual.dato)) {
                return actual.dato;
            }
            actual = actual.siguiente;
        }
        return null;
    }

    // Inserta `dato` justo DESPUÉS del primer nodo que cumpla la condición.
    // Devuelve true si insertó y false si no encontró ningún nodo (la lista no cambia). O(n).
    insertarDespuesDe(condicion, dato) {
        let actual = this.cabeza;
        while (actual !== null) {
            if (condicion(actual.dato)) {
                const nuevo = new Nodo(dato);
                nuevo.siguiente = actual.siguiente;  // 1) el nuevo apunta a lo que seguía
                actual.siguiente = nuevo;            // 2) el encontrado apunta al nuevo
                if (actual === this.cola) {
                    this.cola = nuevo;               // si insertamos después de la cola, hay cola nueva
                }
                this.tamanio++;
                return true;
            }
            actual = actual.siguiente;
        }
        return false;
    }

    // Elimina el PRIMER nodo que cumpla la condición y devuelve su dato (o null si no existe).
    // Recorre con dos referencias: `anterior` y `actual`. O(n).
    eliminar(condicion) {
        let anterior = null;
        let actual = this.cabeza;
        while (actual !== null) {
            if (condicion(actual.dato)) {
                if (anterior === null) {
                    this.cabeza = actual.siguiente;      // se elimina la cabeza
                } else {
                    anterior.siguiente = actual.siguiente; // se salta el nodo
                }
                if (actual === this.cola) {
                    this.cola = anterior;                // se elimina la cola: la cola pasa a ser el anterior
                }                                        // (null si era el único nodo)
                actual.siguiente = null;                 // se desconecta el nodo eliminado
                this.tamanio--;
                return actual.dato;
            }
            anterior = actual;
            actual = actual.siguiente;
        }
        return null;
    }

    // Posición (0, 1, 2...) del primer dato que cumple la condición, o -1 si no existe. O(n).
    indiceDe(condicion) {
        let indice = 0;
        let actual = this.cabeza;
        while (actual !== null) {
            if (condicion(actual.dato)) {
                return indice;
            }
            actual = actual.siguiente;
            indice++;
        }
        return -1;
    }

    // Inserta `dato` para que quede en la posición `indice` (0 = al inicio, tamanio = al final).
    // Devuelve false si el índice no es válido. Sirve para devolver un dato eliminado a su sitio. O(n).
    insertarEnPosicion(indice, dato) {
        if (!Number.isInteger(indice) || indice < 0 || indice > this.tamanio) {
            return false;
        }
        if (indice === 0) {
            this.agregarAlInicio(dato);
            return true;
        }
        if (indice === this.tamanio) {
            this.agregarAlFinal(dato);
            return true;
        }
        let anterior = this.cabeza;
        for (let i = 0; i < indice - 1; i++) {
            anterior = anterior.siguiente;
        }
        const nuevo = new Nodo(dato);
        nuevo.siguiente = anterior.siguiente;
        anterior.siguiente = nuevo;
        this.tamanio++;
        return true;
    }

    // ------------------------------------------------------------------
    // MiniReto 11: versiones RECURSIVAS (cada una usa una función auxiliar que recibe el nodo)
    // ------------------------------------------------------------------

    // Cuenta los nodos. Caso base: nodo null -> 0. Reducción: el resto de la lista. Combinación: 1 + resto.
    contarRecursivo() {
        const contar = (nodo) => (nodo === null ? 0 : 1 + contar(nodo.siguiente));
        return contar(this.cabeza);
    }

    // Suma un valor numérico de cada dato (por ejemplo el costo). Caso base: null -> 0.
    sumarRecursivo(obtenerValor) {
        const sumar = (nodo) => (nodo === null ? 0 : obtenerValor(nodo.dato) + sumar(nodo.siguiente));
        return sumar(this.cabeza);
    }

    // Busca el primer dato que cumple la condición. Caso base: null -> null, o lo encontré.
    buscarRecursivo(condicion) {
        const buscar = (nodo) => {
            if (nodo === null) return null;
            if (condicion(nodo.dato)) return nodo.dato;
            return buscar(nodo.siguiente);
        };
        return buscar(this.cabeza);
    }

    // Datos en orden INVERSO (del último al primero). La recursión lo hace natural: se procesa
    // el resto de la lista primero y el dato actual al volver. Caso base: null -> [].
    aArregloInversoRecursivo() {
        const inverso = (nodo) => (nodo === null ? [] : [...inverso(nodo.siguiente), nodo.dato]);
        return inverso(this.cabeza);
    }

    // Equivalente ITERATIVO de contar (no consume pila de llamadas)
    contarIterativo() {
        let n = 0;
        for (let actual = this.cabeza; actual !== null; actual = actual.siguiente) n++;
        return n;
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
