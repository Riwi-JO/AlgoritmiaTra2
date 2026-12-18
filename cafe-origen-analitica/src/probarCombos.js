// Pruebas de los combos y las frecuencias (MiniReto 10).
// Ejecuta con:  node src/probarCombos.js
const catalogo = require("./catalogo");
const ventas = require("./datos");
const { comboRegaloBruta, comboRegalo, productoEstrellaPorCiudad, primerClienteUnico } = require("./combos");

let fallas = 0;
function comprobar(descripcion, condicion) {
    if (!condicion) fallas++;
    console.log((condicion ? "OK        " : "FALLA     ") + descripcion);
}
const nombres = (par) => (par === null ? null : par.map((p) => p.nombre));

// --- comboRegalo ---
for (const valor of [87000, 61000, 10000, 1000000]) {
    const bruta = nombres(comboRegaloBruta(catalogo, valor));
    const optima = nombres(comboRegalo(catalogo, valor));
    console.log("comboRegalo(" + valor + ") ->", optima);
    comprobar("  bruta y optimizada coinciden para " + valor, JSON.stringify(bruta) === JSON.stringify(optima));
}
comprobar("87.000 = Origen Huila 500 g + Origen Sierra 500 g",
    JSON.stringify(nombres(comboRegalo(catalogo, 87000))) === JSON.stringify(["Origen Huila 500 g", "Origen Sierra 500 g"]));
comprobar("61.000 = Origen Nariño 250 g + Taza de cerámica",
    JSON.stringify(nombres(comboRegalo(catalogo, 61000))) === JSON.stringify(["Origen Nariño 250 g", "Taza de cerámica"]));
comprobar("sin combinación posible -> null", comboRegalo(catalogo, 10000) === null);
comprobar("catálogo vacío -> null", comboRegalo([], 87000) === null);

// --- productoEstrellaPorCiudad ---
const estrellas = productoEstrellaPorCiudad(ventas);
console.log("\nproductoEstrellaPorCiudad:", estrellas);
comprobar("devuelve un producto por cada ciudad (4)", Object.keys(estrellas).length === 4);
comprobar("Medellín -> Origen Huila 500 g (2 veces)", estrellas["medellín"].producto === "Origen Huila 500 g" && estrellas["medellín"].veces === 2);
comprobar("Bogotá -> Origen Nariño 250 g (3 veces)", estrellas["bogotá"].producto === "Origen Nariño 250 g" && estrellas["bogotá"].veces === 3);
comprobar("Cali: empate Prensa francesa / Origen Sierra -> gana la primera que apareció", estrellas["cali"].producto === "Prensa francesa");
comprobar("arreglo vacío -> {}", Object.keys(productoEstrellaPorCiudad([])).length === 0);

// --- primerClienteUnico ---
console.log("\nprimerClienteUnico:", primerClienteUnico(ventas));
comprobar("con los datos del Día 1 devuelve C04", primerClienteUnico(ventas) === "C04");
comprobar("si todos repiten -> null", primerClienteUnico([{ cliente: "A", cantidad: 1 }, { cliente: "A", cantidad: 1 }]) === null);
comprobar("arreglo vacío -> null", primerClienteUnico([]) === null);

console.log(fallas === 0 ? "\nTodas las pruebas pasaron" : "\nHay " + fallas + " pruebas con FALLA");
