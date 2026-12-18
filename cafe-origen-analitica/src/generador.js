// Generador de historiales de ventas de prueba (MiniReto 5).
// Produce arreglos con la MISMA estructura de datos.js:
// { id, fecha, cliente, producto, ciudad, cantidad, precio }

// Listas fijas de productos (con su precio) y de ciudades
const PRODUCTOS = [
    { nombre: "Origen Nariño 250 g", precio: 26000 },
    { nombre: "Origen Huila 500 g", precio: 42000 },
    { nombre: "Origen Sierra 500 g", precio: 45000 },
    { nombre: "Filtros de papel x100", precio: 18000 },
    { nombre: "Taza de cerámica", precio: 35000 },
    { nombre: "Origen Huila 1 kg", precio: 79000 },
    { nombre: "Prensa francesa", precio: 95000 },
    { nombre: "Molino manual", precio: 120000 }
];

const CIUDADES = ["Medellín", "Bogotá", "Cali", "Pereira", "Barranquilla", "Bucaramanga"];

// Las 365 fechas de un año (2026-01-01 ... 2026-12-31), calculadas una sola vez
const FECHAS = [];
for (let d = 0; d < 365; d++) {
    FECHAS.push(new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10));
}

// Entero al azar entre minimo y maximo (ambos incluidos)
function enteroAlAzar(minimo, maximo) {
    return Math.floor(Math.random() * (maximo - minimo + 1)) + minimo;
}

// Genera n ventas válidas. Hay entre 1 y n/3 clientes distintos, así que
// muchos clientes compran más de una vez (útil para "clientes recurrentes").
function generarVentas(n) {
    const maxClientes = Math.max(1, Math.floor(n / 3));
    const ventas = [];
    for (let i = 1; i <= n; i++) {
        const producto = PRODUCTOS[enteroAlAzar(0, PRODUCTOS.length - 1)];
        ventas.push({
            id: i,
            fecha: FECHAS[enteroAlAzar(0, FECHAS.length - 1)],
            cliente: "C" + String(enteroAlAzar(1, maxClientes)).padStart(4, "0"),
            producto: producto.nombre,
            ciudad: CIUDADES[enteroAlAzar(0, CIUDADES.length - 1)],
            cantidad: enteroAlAzar(1, 5),
            precio: producto.precio
        });
    }
    return ventas;
}

module.exports = { generarVentas, enteroAlAzar, PRODUCTOS, CIUDADES };
