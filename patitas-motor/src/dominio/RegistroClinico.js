// Registro clínico: guarda un historial (ListaEnlazada) por mascota.
// Usa un Map donde la clave es el nombre de la mascota.
// (Composición: RegistroClinico USA ListaEnlazada, no hereda de ella.)
const ListaEnlazada = require("../estructuras/ListaEnlazada");

class RegistroClinico {
    constructor() {
        this.historiales = new Map(); // nombre de la mascota -> ListaEnlazada de atenciones
    }

    // Crea el historial si no existe y agrega la atención AL FINAL. O(1).
    registrarAtencion(mascota, atencion) {
        if (!this.historiales.has(mascota)) {
            this.historiales.set(mascota, new ListaEnlazada());
        }
        this.historiales.get(mascota).agregarAlFinal(atencion);
    }

    // La lista de la mascota, o null si no tiene historial
    obtenerHistorial(mascota) {
        return this.historiales.has(mascota) ? this.historiales.get(mascota) : null;
    }

    // Nombres de las mascotas, en el orden en que se registraron
    mascotas() {
        return [...this.historiales.keys()];
    }

    // Costo total del historial de una mascota (0 si no existe). O(n).
    costoTotal(mascota) {
        const historial = this.obtenerHistorial(mascota);
        let total = 0;
        if (historial !== null) {
            historial.recorrer((atencion) => { total += atencion.costo; });
        }
        return total;
    }

    // Última vacunación de la mascota, o null ("sin registro"). Usa SOLO buscar:
    // encuentra la primera vacunación y sigue buscando una más reciente
    // (misma condición y fecha posterior) hasta que no haya otra. O(n · v), con v = vacunaciones.
    ultimaVacunacion(mascota) {
        const historial = this.obtenerHistorial(mascota);
        if (historial === null) return null;

        const esVacunacion = (atencion) => atencion.motivo.toLowerCase().includes("vacunación");
        const orden = (fecha) => { const [dia, mes] = fecha.split("/").map(Number); return mes * 100 + dia; }; // "15/03" -> 315

        let ultima = historial.buscar(esVacunacion);
        while (ultima !== null) {
            const masReciente = historial.buscar((a) => esVacunacion(a) && orden(a.fecha) > orden(ultima.fecha));
            if (masReciente === null) break;
            ultima = masReciente;
        }
        return ultima;
    }
}

module.exports = RegistroClinico;
