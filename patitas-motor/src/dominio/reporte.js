// Reporte de historiales de Patitas v0.1.
// Ejecuta con:  node src/dominio/reporte.js
const RegistroClinico = require("./RegistroClinico");
const atenciones = require("./datosClinicos");

const pesos = (valor) => "$" + valor.toLocaleString("es-CO");

// Carga las atenciones en el registro (cada una se agrega al final de la lista de su mascota)
const registro = new RegistroClinico();
for (const { mascota, ...atencion } of atenciones) {
    registro.registrarAtencion(mascota, atencion);
}

console.log("=".repeat(70));
console.log("PATITAS - REPORTE DE HISTORIALES v0.1");
console.log("=".repeat(70));

for (const mascota of registro.mascotas()) {
    const historial = registro.obtenerHistorial(mascota);
    console.log("\n" + mascota);
    console.log("-".repeat(70));
    historial.recorrer((a) => {
        console.log("  " + a.fecha + "  " + a.motivo.padEnd(22) + a.veterinario.padEnd(12) + pesos(a.costo).padStart(10));
    });
    const vacuna = registro.ultimaVacunacion(mascota);
    console.log("  Número de atenciones: " + historial.obtenerTamanio());
    console.log("  Costo total:          " + pesos(registro.costoTotal(mascota)));
    console.log("  Última vacunación:    " + (vacuna === null ? "sin registro" : vacuna.fecha + " (" + vacuna.veterinario + ")"));
}
console.log("\n" + "=".repeat(70));
