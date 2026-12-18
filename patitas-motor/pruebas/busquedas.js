// MiniReto 10: búsquedas, rutas, paquetes y rangos sobre el catálogo.
// Ejecuta con:  node pruebas/busquedas.js
const { catalogo, buscarServicio, rutaDeServicio, sumaServicios, precioPaquete, serviciosEnRango } = require("../src/dominio/catalogo");
const { comprobar, iguales, resumen } = require("./ayudas");

const categoria = (cat, nombre) => (cat.nombre === nombre ? cat : cat.subcategorias.map((s) => categoria(s, nombre)).find((x) => x) || null);

console.log("--- buscarServicio ---");
comprobar("servicio del primer nivel (Consulta general, $60.000)", buscarServicio(catalogo, "Consulta general").precio === 60000);
comprobar("servicio del nivel más profundo (Dermatología, $110.000)", buscarServicio(catalogo, "Dermatología").precio === 110000);
comprobar("servicio en otra rama (Gata, $280.000)", buscarServicio(catalogo, "Gata").precio === 280000);
comprobar("servicio que no existe (Peluquería) -> null", buscarServicio(catalogo, "Peluquería") === null);
comprobar("categoría vacía -> null", buscarServicio({ nombre: "V", servicios: [], subcategorias: [] }, "Gata") === null);

// Prueba de que la búsqueda SE DETIENE: la segunda subcategoría lanza un error si alguien la toca
const trampa = {
    nombre: "Raíz", servicios: [],
    subcategorias: [
        { nombre: "A", servicios: [{ nombre: "buscado", precio: 1 }], subcategorias: [] },
        { nombre: "B", servicios: [], get subcategorias() { throw new Error("se siguió recorriendo"); } }
    ]
};
let siguioRecorriendo = false;
try { buscarServicio(trampa, "buscado"); } catch (e) { siguioRecorriendo = true; }
comprobar("buscarServicio no sigue recorriendo después de encontrar el servicio", !siguioRecorriendo);

console.log("\n--- rutaDeServicio ---");
comprobar("Gata -> [Patitas, Cirugías, Esterilización, Gata]", iguales(rutaDeServicio(catalogo, "Gata"), ["Patitas", "Cirugías", "Esterilización", "Gata"]));
comprobar("primer nivel: Rabia -> [Patitas, Vacunas, Rabia]", iguales(rutaDeServicio(catalogo, "Rabia"), ["Patitas", "Vacunas", "Rabia"]));
comprobar("más profundo: Cardiología -> [Patitas, Consultas, Especializada, Cardiología]", iguales(rutaDeServicio(catalogo, "Cardiología"), ["Patitas", "Consultas", "Especializada", "Cardiología"]));
comprobar("Peluquería -> null", rutaDeServicio(catalogo, "Peluquería") === null);

console.log("\n--- precioPaquete ---");
const cirugias = categoria(catalogo, "Cirugías");
console.log("  suma sin descuento de Cirugías:", sumaServicios(cirugias));
comprobar("suma de Cirugías = 780.000", sumaServicios(cirugias) === 780000);
comprobar("precioPaquete(Cirugías) = 702.000 (780.000 con 10 % de descuento)", Math.round(precioPaquete(cirugias)) === 702000);
comprobar("paquete de Vacunas (sin subcategorías) = 117.000", Math.round(precioPaquete(categoria(catalogo, "Vacunas"))) === 117000);
comprobar("paquete de la clínica completa = 90 % de 1.300.000 = 1.170.000", Math.round(precioPaquete(catalogo)) === 1170000 && sumaServicios(catalogo) === 1300000);
comprobar("categoría vacía -> 0", precioPaquete({ nombre: "V", servicios: [], subcategorias: [] }) === 0);

// El error más común: aplicar el descuento en CADA llamada recursiva
function precioPaqueteIncorrecto(cat) {
    let total = 0;
    for (const s of cat.servicios) total += s.precio;
    for (const sub of cat.subcategorias) total += precioPaqueteIncorrecto(sub);
    return total * 0.9;   // <- descuento dentro de la recursión
}
console.log("\n  ERROR COMÚN (descuento en cada llamada) para Cirugías:", Math.round(precioPaqueteIncorrecto(cirugias)), "en vez de 702000");
comprobar("el error da 631.800, que NO es 702.000", Math.round(precioPaqueteIncorrecto(cirugias)) === 631800);

console.log("\n--- serviciosEnRango ---");
const enRango = serviciosEnRango(catalogo, 80000, 150000);
console.log("  ", enRango.map((s) => s.nombre + " " + s.precio).join(", "));
comprobar("(80.000 a 150.000) devuelve los cinco servicios correctos", enRango.length === 5 &&
    iguales(enRango.map((s) => s.nombre).sort(), ["Cardiología", "Con anestesia", "Consulta a domicilio", "Dermatología", "Triple felina"]));
comprobar("rango amplio devuelve 4 y rango sin servicios devuelve un arreglo vacío", serviciosEnRango(catalogo, 1, 100000).length === 4 && serviciosEnRango(catalogo, 1, 10).length === 0);
comprobar("los límites son inclusivos (150.000 incluye Con anestesia)", serviciosEnRango(catalogo, 150000, 150000).length === 1);

resumen();
