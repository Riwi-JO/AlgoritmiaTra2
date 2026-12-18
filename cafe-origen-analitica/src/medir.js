// Mide cuántas operaciones hace cada función cuando crecen los datos (MiniReto 5).
// Ejecuta con:  node src/medir.js
const { generarVentas } = require("./generador");
const {
    nuevoContador,
    totalVendidoI,
    ventaMayorI,
    totalPorCiudadI,
    primeraVenta
} = require("./instrumentadas");

const tamanios = [100, 1000, 10000, 100000];
const funciones = {
    totalVendido: totalVendidoI,
    ventaMayor: ventaMayorI,
    totalPorCiudad: totalPorCiudadI,
    primeraVenta: primeraVenta
};

const tabla = [];
for (const n of tamanios) {
    const ventas = generarVentas(n);
    const fila = { n: n };
    for (const [nombre, funcion] of Object.entries(funciones)) {
        const contador = nuevoContador();
        funcion(ventas, contador);
        fila[nombre] = contador.operaciones;
    }
    tabla.push(fila);
}

console.log("Operaciones por función según el tamaño n");
console.table(tabla);

// Cuántas veces crece el trabajo cuando n se multiplica por 10
const crecimiento = [];
for (let k = 1; k < tabla.length; k++) {
    const fila = { "de n a n": tabla[k - 1].n + " -> " + tabla[k].n };
    for (const nombre of Object.keys(funciones)) {
        fila[nombre] = "x" + (tabla[k][nombre] / tabla[k - 1][nombre]).toFixed(2);
    }
    crecimiento.push(fila);
}
console.log("Crecimiento al multiplicar n por 10");
console.table(crecimiento);
