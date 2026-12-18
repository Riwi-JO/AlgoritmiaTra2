// MiniReto 8: la mañana completa (colas + listas + editor) sin errores.
// Ejecuta con:  node pruebas/manana.js
const Recepcion = require("../src/dominio/Recepcion");
const { mananaCompleta } = require("../src/dominio/simulacion");
const { comprobar, verificarLista, resumen } = require("./ayudas");

const mensajes = [];
const { registro, editor, atendidos } = mananaCompleta((m) => mensajes.push(m));

comprobar("las siete mascotas fueron atendidas", atendidos.length === 7);
comprobar("hay siete historiales", registro.mascotas().length === 7);

const esperado = {
    Toby: "Control de vacunas", Luna: "Intoxicación", Kira: "Herida en pata", Rocky: "Dificultad para respirar",
    Max: "Revisión de piel", "Simón": "Corte de uñas", Nala: "Desparasitación"
};
for (const [mascota, motivo] of Object.entries(esperado)) {
    const historial = registro.obtenerHistorial(mascota);
    comprobar(mascota + ": una sola atención y es la suya (" + motivo + ")", historial.obtenerTamanio() === 1 && historial.cabeza.dato.motivo === motivo);
    verificarLista(historial, historial.aArreglo(), "  integridad del historial de " + mascota);
}
comprobar("el error quedó corregido: Luna NO tiene la atención de Kira", registro.obtenerHistorial("Luna").buscar((a) => a.motivo === "Herida en pata") === null);
comprobar("la simulación detectó y deshizo el error", mensajes.some((m) => m.includes("[error]")) && mensajes.some((m) => m.includes("[deshacer]")));
comprobar("después de registrar la atención correcta no se puede rehacer el error", editor.rehacer() === false);

// Sala vacía
const sala = new Recepcion();
const avisos = [];
let resultado;
let fallo = false;
try { resultado = sala.llamarSiguienteSeguro((m) => avisos.push(m)); } catch (e) { fallo = true; }
comprobar("llamar con la sala vacía no falla, muestra un mensaje y devuelve null", !fallo && resultado === null && avisos.length === 1);
comprobar("llamarSiguiente() tampoco falla con la sala vacía", sala.llamarSiguiente() === null);

resumen();
