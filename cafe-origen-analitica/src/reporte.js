/**
 * Reporte de Consola - Café Origen v0.1
 * Ejecuta este archivo con: node src/reporte.js
 */
const ventas = require("./datos");
const {
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasDelDia,
} = require("./analitica");

const {
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
} = require("./verificar");

// ----------------------------------------------------------------------------
// Ayudas de formato
// ----------------------------------------------------------------------------
const ANCHO = 62; // ancho total del reporte

// Convierte un número en pesos colombianos: 985000 -> "$ 985.000"
function pesos(valor) {
  return "$ " + Math.round(valor).toLocaleString("es-CO");
}

// "origen huila 500 g" -> "Origen huila 500 g"
function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Imprime el título de una sección
function titulo(texto) {
  console.log();
  console.log(texto);
  console.log("-".repeat(ANCHO));
}

// Imprime una fila: etiqueta a la izquierda, valor a la derecha y puntos en medio
// Ejemplo: "Total vendido ........................... $ 985.000"
function fila(etiqueta, valor) {
  const texto = String(valor);
  const puntos = Math.max(ANCHO - etiqueta.length - texto.length - 2, 1);
  console.log(etiqueta + " " + ".".repeat(puntos) + " " + texto);
}

// Imprime el resumen de un día
function resumenDia(fecha) {
  const dia = ventasDelDia(ventas, fecha);
  fila("Fecha", dia.fecha);
  fila("  Ventas", dia.ventas);
  fila("  Unidades", dia.unidades + " und");
  fila("  Total", pesos(dia.total));
}

// ----------------------------------------------------------------------------
// Encabezado
// ----------------------------------------------------------------------------
console.log("=".repeat(ANCHO));
console.log("REPORTE DE ANALÍTICA - CAFÉ ORIGEN v0.1".padStart(50));
console.log("=".repeat(ANCHO));

// ----------------------------------------------------------------------------
// 1. Resumen general
// ----------------------------------------------------------------------------
titulo("1. RESUMEN GENERAL");
const mayor = ventaMayor(ventas);
fila("Registros analizados", ventas.length);
fila("Total vendido", pesos(totalVendido(ventas)));
fila("Unidades vendidas", unidadesVendidas(ventas) + " und");
fila("Venta mayor (ID " + mayor.id + ")", pesos(valorVenta(mayor)));
fila("Ticket promedio", pesos(ticketPromedio(ventas)));

// ----------------------------------------------------------------------------
// 2. Ventas por ciudad
// ----------------------------------------------------------------------------
titulo("2. VENTAS POR CIUDAD");
for (const [ciudad, total] of Object.entries(totalPorCiudad(ventas))) {
  fila(capitalizar(ciudad), pesos(total));
}

// ----------------------------------------------------------------------------
// 3. Unidades por producto
// ----------------------------------------------------------------------------
titulo("3. UNIDADES POR PRODUCTO");
for (const [producto, unidades] of Object.entries(unidadesPorProducto(ventas))) {
  fila(capitalizar(producto), unidades + " und");
}

// ----------------------------------------------------------------------------
// 4. Top 3 de productos por valor
// ----------------------------------------------------------------------------
titulo("4. TOP 3 DE PRODUCTOS POR VALOR");
let puesto = 1;
for (const [producto, total] of Object.entries(topProductosPorValor(ventas, 3))) {
  fila(puesto + ". " + capitalizar(producto), pesos(total));
  puesto++;
}

// ----------------------------------------------------------------------------
// 5. Ventas del día
// ----------------------------------------------------------------------------
titulo("5. VENTAS DEL DÍA");
resumenDia("2026-09-03"); // día con ventas
console.log();
resumenDia("2026-09-10"); // día sin ventas

// ----------------------------------------------------------------------------
// 6. Verificación del arreglo original
// ----------------------------------------------------------------------------
titulo("6. VERIFICACIÓN DEL ARREGLO ORIGINAL");
fila("¿Sigue teniendo 12 registros?", ventas.length === 12 ? "Sí" : "No");
fila("¿El primero sigue siendo ID 1?", ventas[0].id === 1 ? "Sí" : "No");

console.log();
console.log("=".repeat(ANCHO));
