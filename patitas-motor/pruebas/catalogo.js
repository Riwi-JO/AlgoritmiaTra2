// MiniReto 9: catálogo anidado y funciones recursivas.
// Ejecuta con:  node pruebas/catalogo.js
const { catalogo, contarServicios, listarCatalogo, profundidad } = require("../src/dominio/catalogo");
const { comprobar, iguales, resumen } = require("./ayudas");

const buscarCategoria = (cat, nombre) =>
    cat.nombre === nombre ? cat : cat.subcategorias.map((s) => buscarCategoria(s, nombre)).find((x) => x) || null;

console.log("--- catálogo original ---");
comprobar("contarServicios(catalogo) = 9", contarServicios(catalogo) === 9);
comprobar("profundidad(catalogo) = 3 (Patitas > Consultas > Especializada)", profundidad(catalogo) === 3);
comprobar("contarServicios(Cirugías) = 3", contarServicios(buscarCategoria(catalogo, "Cirugías")) === 3);
comprobar("contarServicios(Vacunas) = 2 (sin subcategorías: caso base)", contarServicios(buscarCategoria(catalogo, "Vacunas")) === 2);
comprobar("profundidad(Vacunas) = 1", profundidad(buscarCategoria(catalogo, "Vacunas")) === 1);

const lineas = [];
listarCatalogo(catalogo, 0, (l) => lineas.push(l));
console.log("\nlistarCatalogo:");
lineas.forEach((l) => console.log(l));
console.log();
comprobar("la raíz no tiene sangría", lineas[0] === "Patitas");
comprobar("Consultas lleva 2 espacios y sus servicios 4", lineas[1] === "  Consultas" && lineas[2] === "    - Consulta general ($60.000)");
comprobar("Especializada (nivel 2) lleva 4 espacios y sus servicios 6", lineas.includes("    Especializada") && lineas.includes("      - Dermatología ($110.000)"));
comprobar("aparecen las 9 líneas de servicio con precio", lineas.filter((l) => l.includes("- ")).length === 9);

console.log("\n--- se agrega Oftalmología dentro de Especializada (sin cambiar el código) ---");
const copia = structuredClone(catalogo); // no se modifica el catálogo original
buscarCategoria(copia, "Especializada").subcategorias.push({
    nombre: "Oftalmología",
    servicios: [{ nombre: "Examen de fondo de ojo", precio: 140000 }],
    subcategorias: []
});
comprobar("contarServicios = 10", contarServicios(copia) === 10);
comprobar("profundidad = 4 (Patitas > Consultas > Especializada > Oftalmología)", profundidad(copia) === 4);
const lineas2 = [];
listarCatalogo(copia, 0, (l) => lineas2.push(l));
comprobar("listarCatalogo muestra Oftalmología con 3 niveles de sangría (6 espacios)", lineas2.includes("      Oftalmología") && lineas2.includes("        - Examen de fondo de ojo ($140.000)"));
comprobar("el catálogo original no cambió (sigue en 9 servicios)", contarServicios(catalogo) === 9);

console.log("\n--- casos borde ---");
const vacia = { nombre: "Vacía", servicios: [], subcategorias: [] };
comprobar("categoría vacía: 0 servicios y profundidad 1", contarServicios(vacia) === 0 && profundidad(vacia) === 1);
const soloSubcategorias = { nombre: "X", servicios: [], subcategorias: [{ nombre: "Y", servicios: [{ nombre: "s", precio: 1 }], subcategorias: [] }] };
comprobar("categoría sin servicios propios cuenta los de la subcategoría", contarServicios(soloSubcategorias) === 1);

resumen();
