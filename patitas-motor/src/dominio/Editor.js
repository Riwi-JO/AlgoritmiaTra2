// Editor: envuelve al RegistroClinico y permite DESHACER y REHACER con dos pilas.
// Cada acción se guarda como un objeto que describe qué se hizo y con qué datos se puede revertir.
//   { tipo: "agregar",  mascota, atencion }
//   { tipo: "eliminar", mascota, atencion, indice }   (indice = dónde estaba, para devolverla a su sitio)
const Pila = require("../estructuras/Pila");

class Editor {
    constructor(registro) {
        this.registro = registro;
        this.pilaDeshacer = new Pila();
        this.pilaRehacer = new Pila();
    }

    // Registra una atención al final del historial y guarda la acción para poder deshacerla.
    agregar(mascota, atencion) {
        this.registro.registrarAtencion(mascota, atencion);
        this.pilaDeshacer.apilar({ tipo: "agregar", mascota, atencion });
        this.pilaRehacer.vaciar();   // regla: una acción nueva borra lo que se podía rehacer
    }

    // Elimina la primera atención que cumpla la condición. Devuelve el dato eliminado o null.
    eliminar(mascota, condicion) {
        const historial = this.registro.obtenerHistorial(mascota);
        if (historial === null) return null;
        const indice = historial.indiceDe(condicion);
        if (indice === -1) return null;                   // nada que eliminar: no se guarda ninguna acción
        const atencion = historial.eliminar(condicion);
        this.pilaDeshacer.apilar({ tipo: "eliminar", mascota, atencion, indice });
        this.pilaRehacer.vaciar();
        return atencion;
    }

    // Revierte la última acción. Devuelve false si no hay nada que deshacer.
    deshacer() {
        const accion = this.pilaDeshacer.desapilar();
        if (accion === null) return false;
        this._revertir(accion);
        this.pilaRehacer.apilar(accion);
        return true;
    }

    // Vuelve a aplicar la última acción deshecha. Devuelve false si no hay nada que rehacer.
    rehacer() {
        const accion = this.pilaRehacer.desapilar();
        if (accion === null) return false;
        this._aplicar(accion);
        this.pilaDeshacer.apilar(accion);
        return true;
    }

    _revertir(accion) {
        const historial = this.registro.obtenerHistorial(accion.mascota);
        if (accion.tipo === "agregar") {
            historial.eliminar((a) => a === accion.atencion);          // se quita la atención agregada
        } else {
            historial.insertarEnPosicion(accion.indice, accion.atencion); // se devuelve a su posición
        }
    }

    _aplicar(accion) {
        if (accion.tipo === "agregar") {
            this.registro.registrarAtencion(accion.mascota, accion.atencion);
        } else {
            this.registro.obtenerHistorial(accion.mascota).eliminar((a) => a === accion.atencion);
        }
    }
}

module.exports = Editor;
