// Comprueba que generarVentas(n) devuelve exactamente n ventas válidas.
// Ejecuta con:  node src/probarGenerador.js
const { generarVentas, PRODUCTOS, CIUDADES } = require("./generador");

function esValida(v, n) {
    return Number.isInteger(v.id) &&
        /^\d{4}-\d{2}-\d{2}$/.test(v.fecha) &&
        /^C\d{4}$/.test(v.cliente) && Number(v.cliente.slice(1)) >= 1 && Number(v.cliente.slice(1)) <= Math.max(1, Math.floor(n / 3)) &&
        PRODUCTOS.some((p) => p.nombre === v.producto && p.precio === v.precio) &&
        CIUDADES.includes(v.ciudad) &&
        v.cantidad >= 1 && v.cantidad <= 5;
}

for (const n of [0, 1, 12, 1000, 5000]) {
    const ventas = generarVentas(n);
    const ok = ventas.length === n && ventas.every((v) => esValida(v, n));
    console.log((ok ? "OK        " : "FALLA     ") + "generarVentas(" + n + ") devuelve " + ventas.length + " ventas válidas");
}
