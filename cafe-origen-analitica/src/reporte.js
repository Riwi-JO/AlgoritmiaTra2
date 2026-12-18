/**
 * Reporte de Consola - Café Origen v1.0
 *
 *   node src/reporte.js          -> con los 12 datos reales del Día 1
 *   node src/reporte.js 100000   -> con 100.000 ventas generadas
 */
const datosReales = require("./datos");
const { generarVentas } = require("./generador");
const catalogo = require("./catalogo");
const {
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasDelDia,
  clientesRecurrentesSet,
} = require("./analitica");
const {
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
} = require("./verificar");
const { comboRegalo, productoEstrellaPorCiudad, primerClienteUnico } = require("./combos");
const { ventasDiarias, mejorSemana } = require("./ventana");

// ----------------------------------------------------------------------------
// Parámetro opcional: número de ventas a generar
// ----------------------------------------------------------------------------
const argumento = process.argv[2];
let ventas = datosReales;
let origen = "datos reales del Día 1 (12 ventas)";
if (argumento !== undefined) {
  const n = Number(argumento);
  if (!Number.isInteger(n) || n <= 0) {
    console.error('Uso: node src/reporte.js [n]   (n = número entero positivo de ventas a generar)');
    process.exit(1);
  }
  ventas = generarVentas(n);
  origen = n.toLocaleString("es-CO") + " ventas generadas";
}
const inicioReporte = performance.now();
const registrosIniciales = ventas.length;
const primerIdInicial = ventas.length > 0 ? ventas[0].id : null;

// ----------------------------------------------------------------------------
// Ayudas de formato
// ----------------------------------------------------------------------------
const ANCHO = 62; // ancho total del reporte
const TARJETA_REGALO = 87000;
const DIAS_RACHA = 7;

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

// Totales diarios (en miles de pesos) y fecha de inicio de la mejor racha.
// Con los datos reales solo hay 6 días, así que se usa la serie de septiembre del MiniReto 11.
function serieDiaria() {
  if (ventas === datosReales) {
    const fechas = ventasDiarias.map((_, i) => "2026-09-" + String(i + 1).padStart(2, "0"));
    return { fechas: fechas, totales: ventasDiarias, nota: "totales diarios de septiembre (MiniReto 11)" };
  }
  const porFecha = new Map();
  for (const venta of ventas) {
    porFecha.set(venta.fecha, (porFecha.get(venta.fecha) || 0) + valorVenta(venta) / 1000);
  }
  const fechas = [...porFecha.keys()].sort();
  return { fechas: fechas, totales: fechas.map((f) => porFecha.get(f)), nota: "totales diarios de las ventas generadas" };
}

// ----------------------------------------------------------------------------
// Encabezado
// ----------------------------------------------------------------------------
console.log("=".repeat(ANCHO));
console.log("REPORTE DE ANALÍTICA - CAFÉ ORIGEN v1.0".padStart(50));
console.log("=".repeat(ANCHO));
console.log("Datos: " + origen);

// ----------------------------------------------------------------------------
// 1. Resumen general
// ----------------------------------------------------------------------------
titulo("1. RESUMEN GENERAL");
const mayor = ventaMayor(ventas);
fila("Registros analizados", ventas.length.toLocaleString("es-CO"));
fila("Total vendido", pesos(totalVendido(ventas)));
fila("Unidades vendidas", unidadesVendidas(ventas).toLocaleString("es-CO") + " und");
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
  fila(capitalizar(producto), unidades.toLocaleString("es-CO") + " und");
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
// 5. Ventas del día (un día con ventas y un día sin ventas)
// ----------------------------------------------------------------------------
titulo("5. VENTAS DEL DÍA");
resumenDia(ventas === datosReales ? "2026-09-03" : ventas[0].fecha); // día con ventas
console.log();
resumenDia("2027-12-31"); // día sin ventas

// ----------------------------------------------------------------------------
// 6. Clientes recurrentes (versión con Set, O(n))
// ----------------------------------------------------------------------------
titulo("6. CLIENTES RECURRENTES");
const recurrentes = clientesRecurrentesSet(ventas);
fila("Clientes que compraron más de una vez", recurrentes.length.toLocaleString("es-CO"));
const muestra = recurrentes.slice(0, 5).join(", ");
fila("Primeros " + Math.min(5, recurrentes.length), recurrentes.length > 0 ? muestra : "ninguno");

// ----------------------------------------------------------------------------
// 7. Producto estrella por ciudad
// ----------------------------------------------------------------------------
titulo("7. PRODUCTO ESTRELLA POR CIUDAD");
for (const [ciudad, estrella] of Object.entries(productoEstrellaPorCiudad(ventas))) {
  fila(capitalizar(ciudad), estrella.producto + " (" + estrella.veces.toLocaleString("es-CO") + " veces)");
}

// ----------------------------------------------------------------------------
// 8. Combo de regalo sugerido
// ----------------------------------------------------------------------------
titulo("8. COMBO DE REGALO SUGERIDO (tarjeta de " + pesos(TARJETA_REGALO) + ")");
const combo = comboRegalo(catalogo, TARJETA_REGALO);
if (combo === null) {
  console.log("No hay dos productos que sumen exactamente " + pesos(TARJETA_REGALO));
} else {
  fila(combo[0].nombre, pesos(combo[0].precio));
  fila(combo[1].nombre, pesos(combo[1].precio));
  fila("Suma", pesos(combo[0].precio + combo[1].precio));
}

// ----------------------------------------------------------------------------
// 9. Cliente para el cupón de regreso
// ----------------------------------------------------------------------------
titulo("9. CLIENTE PARA EL CUPÓN DE REGRESO");
const cupon = primerClienteUnico(ventas);
fila("Primer cliente que compró una sola vez", cupon === null ? "ninguno" : cupon);

// ----------------------------------------------------------------------------
// 10. Mejor semana de ventas
// ----------------------------------------------------------------------------
titulo("10. MEJOR SEMANA DE VENTAS (" + DIAS_RACHA + " días seguidos)");
const serie = serieDiaria();
const semana = mejorSemana(serie.totales, DIAS_RACHA);
if (semana === null) {
  console.log("No hay " + DIAS_RACHA + " días con ventas para calcular una semana.");
} else {
  fila("Inicia el día", serie.fechas[semana.inicio]);
  fila("Total de la semana", pesos(semana.total * 1000));
  console.log("(" + serie.nota + ")");
}

// ----------------------------------------------------------------------------
// 11. Verificación del arreglo original
// ----------------------------------------------------------------------------
titulo("11. VERIFICACIÓN DEL ARREGLO ORIGINAL");
fila("¿Conserva sus " + registrosIniciales.toLocaleString("es-CO") + " registros?", ventas.length === registrosIniciales ? "Sí" : "No");
fila("¿El primero sigue siendo el ID " + primerIdInicial + "?", ventas[0].id === primerIdInicial ? "Sí" : "No");

console.log();
console.log("=".repeat(ANCHO));
console.log("Reporte generado en " + (performance.now() - inicioReporte).toFixed(0) + " ms");
