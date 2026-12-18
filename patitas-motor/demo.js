// Demostración de Patitas v1.0: cinco secciones, una por cada parte del motor.
// Ejecuta con:  node demo.js
const RegistroClinico = require("./src/dominio/RegistroClinico");
const Editor = require("./src/dominio/Editor");
const Recepcion = require("./src/dominio/Recepcion");
const datosClinicos = require("./src/dominio/datosClinicos");
const { simular, llegadas, imprimirReporte } = require("./src/dominio/simulacion");
const { catalogo, contarServicios, listarCatalogo, profundidad, rutaDeServicio, precioPaquete, serviciosEnRango } = require("./src/dominio/catalogo");

const pesos = (v) => "$" + Math.round(v).toLocaleString("es-CO");
const titulo = (n, texto) => console.log("\n" + "=".repeat(70) + "\n" + n + ". " + texto + "\n" + "=".repeat(70));

// 1. Historiales con lista enlazada
titulo(1, "Historiales clínicos (lista enlazada)");
const registro = new RegistroClinico();
for (const a of datosClinicos) registro.registrarAtencion(a.mascota, a);
for (const mascota of registro.mascotas()) {
    const historial = registro.obtenerHistorial(mascota);
    console.log(mascota + " - " + historial.obtenerTamanio() + " atenciones, total " + pesos(registro.costoTotal(mascota)));
    historial.recorrer((a) => console.log("   " + a.fecha + "  " + a.motivo + " (" + a.veterinario + ", " + pesos(a.costo) + ")"));
}

// 2. Sala de espera con prioridad (colas)
titulo(2, "Sala de espera: urgencias primero (colas)");
const sala = new Recepcion();
for (const l of llegadas.slice(0, 5)) sala.registrarLlegada(l);
const orden = [];
for (let t = sala.llamarSiguiente(); t !== null; t = sala.llamarSiguiente()) orden.push(t.mascota + " (" + t.tipo + ")");
console.log("Llegaron: " + llegadas.slice(0, 5).map((l) => l.mascota).join(", "));
console.log("Se llaman: " + orden.join(" -> "));

// 3. Simulación de la mañana, con deshacer (pilas)
titulo(3, "Mañana del sábado con corrección de un error (pilas: deshacer / rehacer)");
imprimirReporte(simular(llegadas));
const editor = new Editor(new RegistroClinico());
editor.agregar("Kira", { fecha: "Sábado 8:40", motivo: "Herida en pata", costo: 0 });
console.log("\nSe agrega la atención de Kira...");
console.log("deshacer -> " + editor.deshacer() + " | historial de Kira: " + editor.registro.obtenerHistorial("Kira").obtenerTamanio() + " atenciones");
console.log("rehacer  -> " + editor.rehacer() + " | historial de Kira: " + editor.registro.obtenerHistorial("Kira").obtenerTamanio() + " atención");

// 4. Catálogo recursivo
titulo(4, "Catálogo de servicios (recursión)");
listarCatalogo(catalogo);
console.log("\nServicios: " + contarServicios(catalogo) + " | Niveles: " + profundidad(catalogo));
console.log("Ruta de Gata: " + rutaDeServicio(catalogo, "Gata").join(" > "));
const cirugias = catalogo.subcategorias.find((c) => c.nombre === "Cirugías");
console.log("Paquete de Cirugías con 10 % de descuento: " + pesos(precioPaquete(cirugias)));
console.log("Servicios entre $80.000 y $150.000: " + serviciosEnRango(catalogo, 80000, 150000).map((s) => s.nombre).join(", "));

// 5. Recursión sobre la lista y su límite
titulo(5, "Recursión sobre la lista y el límite de la pila");
const ListaEnlazada = require("./src/estructuras/ListaEnlazada");
const grande = new ListaEnlazada();
for (let i = 0; i < 100000; i++) grande.agregarAlFinal(i);
console.log("Lista de 100.000 nodos, contada con un ciclo: " + grande.contarIterativo());
try { grande.contarRecursivo(); console.log("recursiva: OK"); } catch (e) { console.log("Contada con recursión: " + e.name + " (" + e.message + ")"); }
console.log("\nFin de la demostración.");
