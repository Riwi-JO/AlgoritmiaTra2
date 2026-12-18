// Pruebas de la ventana deslizante y los dos punteros (MiniReto 11).
// Ejecuta con:  node src/probarVentana.js
const catalogo = require("./catalogo");
const { generarVentas, enteroAlAzar } = require("./generador");
const { ventasDiarias, mejorSemanaBruta, mejorSemana, parMasCercano } = require("./ventana");

let fallas = 0;
function comprobar(descripcion, condicion) {
    if (!condicion) fallas++;
    console.log((condicion ? "OK        " : "FALLA     ") + descripcion);
}
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// --- mejor semana ---
const bruta = mejorSemanaBruta(ventasDiarias, 7);
const ventana = mejorSemana(ventasDiarias, 7);
console.log("Mejor semana de septiembre:", ventana);
comprobar("septiembre: bruta y ventana coinciden", igual(bruta, ventana));
comprobar("k mayor que el número de días -> null", mejorSemana([1, 2, 3], 4) === null && mejorSemanaBruta([1, 2, 3], 4) === null);
comprobar("k = número de días: una sola ventana", mejorSemana([1, 2, 3], 3).total === 6);
comprobar("arreglo vacío -> null", mejorSemana([], 7) === null);

const dias = Array.from({ length: 100000 }, () => enteroAlAzar(100, 999));
comprobar("100.000 días aleatorios (k=7): coinciden", igual(mejorSemanaBruta(dias, 7), mejorSemana(dias, 7)));
comprobar("100.000 días aleatorios (k=1000): coinciden", igual(mejorSemanaBruta(dias, 1000), mejorSemana(dias, 1000)));

function ms(funcion) {
    const inicio = performance.now();
    funcion();
    return (performance.now() - inicio).toFixed(2);
}
console.log("\nTiempos con 100.000 días (ms):");
console.table([
    { k: 7, "fuerza bruta": ms(() => mejorSemanaBruta(dias, 7)), "ventana deslizante": ms(() => mejorSemana(dias, 7)) },
    { k: 1000, "fuerza bruta": ms(() => mejorSemanaBruta(dias, 1000)), "ventana deslizante": ms(() => mejorSemana(dias, 1000)) }
]);

// --- par más cercano ---
const nombres = (par) => (par === null ? null : par.map((p) => p.nombre + " (" + p.precio + ")"));
for (const presupuesto of [100000, 140000, 40000]) {
    const par = parMasCercano(catalogo, presupuesto);
    console.log("parMasCercano(" + presupuesto + ") ->", nombres(par));
    if (par !== null) comprobar("  la suma no supera el presupuesto", par[0].precio + par[1].precio <= presupuesto);
}
comprobar("100.000 -> 97.000 (Filtros + Origen Huila 1 kg)", parMasCercano(catalogo, 100000)[0].precio + parMasCercano(catalogo, 100000)[1].precio === 97000);
comprobar("140.000 -> 140.000 exacto (Sierra + Prensa)", parMasCercano(catalogo, 140000)[0].precio + parMasCercano(catalogo, 140000)[1].precio === 140000);
comprobar("40.000 -> null (el par más barato cuesta 44.000)", parMasCercano(catalogo, 40000) === null);
comprobar("catálogo sin modificar (sigue en su orden)", catalogo[0].nombre === "Origen Nariño 250 g");
comprobar("un solo producto o vacío -> null", parMasCercano([catalogo[0]], 100000) === null && parMasCercano([], 100000) === null);

// Fuerza bruta de pares para comprobar parMasCercano con muchos presupuestos
function mejorParBruto(productos, presupuesto) {
    let mejor = -1;
    for (let i = 0; i < productos.length; i++)
        for (let j = i + 1; j < productos.length; j++) {
            const s = productos[i].precio + productos[j].precio;
            if (s <= presupuesto && s > mejor) mejor = s;
        }
    return mejor;
}
let todos = true;
for (let presupuesto = 0; presupuesto <= 250000; presupuesto += 1000) {
    const par = parMasCercano(catalogo, presupuesto);
    const suma = par === null ? -1 : par[0].precio + par[1].precio;
    if (suma !== mejorParBruto(catalogo, presupuesto)) todos = false;
}
comprobar("de 0 a 250.000 (de a 1.000) coincide con la fuerza bruta de pares", todos);

console.log(fallas === 0 ? "\nTodas las pruebas pasaron" : "\nHay " + fallas + " pruebas con FALLA");
