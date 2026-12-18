// Recepción: dos colas con prioridad.
// Política de la clínica: las urgencias se atienden antes que cualquier consulta general;
// dentro de cada tipo se respeta el orden de llegada (cada cola es FIFO).
const Cola = require("./Cola");

class Recepcion {
    constructor() {
        this.urgencias = new Cola();
        this.generales = new Cola();
    }

    // El turno trae tipo: "Urgencia" o "General". O(1)
    registrarLlegada(turno) {
        if (turno.tipo === "Urgencia") {
            this.urgencias.encolar(turno);
        } else {
            this.generales.encolar(turno);
        }
    }

    // Llama al siguiente: primero urgencias, luego generales; null si la sala está vacía. O(1)
    llamarSiguiente() {
        if (!this.urgencias.estaVacia()) {
            return this.urgencias.desencolar();
        }
        return this.generales.desencolar(); // devuelve null si también está vacía
    }

    // Cuántos esperan en total
    esperando() {
        return this.urgencias.tamanio() + this.generales.tamanio();
    }

    salaVacia() {
        return this.urgencias.estaVacia() && this.generales.estaVacia();
    }
}

module.exports = Recepcion;
