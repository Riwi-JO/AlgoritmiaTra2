// MiniReto 4: pruebas del RegistroClinico con los datos de la clínica.
// Ejecuta con:  node pruebas/registro.js
const RegistroClinico = require("../src/dominio/RegistroClinico");
const atenciones = require("../src/dominio/datosClinicos");
const { comprobar, verificarLista, resumen } = require("./ayudas");

const registro = new RegistroClinico();
for (const { mascota, ...atencion } of atenciones) registro.registrarAtencion(mascota, atencion);

comprobar("tres mascotas en el registro", registro.mascotas().length === 3);
comprobar("Lola: costo total $275.000", registro.costoTotal("Lola (gata)") === 275000);
comprobar("Toby: costo total $265.000", registro.costoTotal("Toby (perro)") === 265000);
comprobar("Mía: costo total $280.000", registro.costoTotal("Mía (gata)") === 280000);
comprobar("Lola: 3 atenciones en orden cronológico", registro.obtenerHistorial("Lola (gata)").aArreglo().map((a) => a.fecha).join() === "02/02,15/03,20/05");
comprobar("Toby: 3 atenciones en orden cronológico", registro.obtenerHistorial("Toby (perro)").aArreglo().map((a) => a.fecha).join() === "10/01,12/01,05/04");
comprobar("Mía: 2 atenciones", registro.obtenerHistorial("Mía (gata)").obtenerTamanio() === 2);
comprobar("última vacunación de Lola: 02/02", registro.ultimaVacunacion("Lola (gata)").fecha === "02/02");
comprobar("última vacunación de Toby: 05/04", registro.ultimaVacunacion("Toby (perro)").fecha === "05/04");
comprobar("Mía no tiene vacunación: null (sin registro)", registro.ultimaVacunacion("Mía (gata)") === null);
comprobar("mascota inexistente: historial null y vacunación null", registro.obtenerHistorial("Rex") === null && registro.ultimaVacunacion("Rex") === null);

// Con dos vacunaciones debe devolver la más reciente aunque buscar devuelva la primera
registro.registrarAtencion("Lola (gata)", { fecha: "10/11", motivo: "Vacunación antirrábica", veterinario: "Dr. Gómez", costo: 45000 });
comprobar("con dos vacunaciones devuelve la más reciente (10/11)", registro.ultimaVacunacion("Lola (gata)").fecha === "10/11");
verificarLista(registro.obtenerHistorial("Lola (gata)"), registro.obtenerHistorial("Lola (gata)").aArreglo(), "el historial de Lola mantiene cabeza, cola y tamanio");

resumen();
