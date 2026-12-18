// MiniReto 1: tres nodos enlazados a mano con el historial de Lola, una gata de 4 años.
// Ejecuta con:  node pruebas/nodos.js
const Nodo = require("../src/estructuras/Nodo");

const pesos = (valor) => "$" + valor.toLocaleString("es-CO");

// Las tres atenciones de Lola
const vacunacion = new Nodo({ fecha: "02/02", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 });
const controlPeso = new Nodo({ fecha: "15/03", motivo: "Control de peso", veterinario: "Dr. Gómez", costo: 40000 });
const limpieza = new Nodo({ fecha: "20/05", motivo: "Limpieza dental", veterinario: "Dra. Ríos", costo: 150000 });

// Enlace manual en orden cronológico: vacunación -> control de peso -> limpieza dental -> null
vacunacion.siguiente = controlPeso;
controlPeso.siguiente = limpieza;

// Referencia al primer nodo
const cabeza = vacunacion;

// Recorrido con while: avanza de nodo en nodo, sin índices ni arreglos
function imprimirHistorial(inicio) {
    let actual = inicio;
    while (actual !== null) {
        const a = actual.dato;
        console.log("  " + a.fecha + " | " + a.motivo.padEnd(18) + " | " + a.veterinario.padEnd(10) + " | " + pesos(a.costo));
        actual = actual.siguiente;
    }
}

// Otro recorrido: suma el costo total del historial
function costoTotal(inicio) {
    let total = 0;
    let actual = inicio;
    while (actual !== null) {
        total += actual.dato.costo;
        actual = actual.siguiente;
    }
    return total;
}

console.log("Historial de Lola:");
imprimirHistorial(cabeza);
console.log("Costo total del historial:", pesos(costoTotal(cabeza)));
console.log((costoTotal(cabeza) === 275000 ? "OK        " : "FALLA     ") + "el costo total es $275.000");

// "Perder" un enlace a propósito: el primer nodo deja de apuntar al segundo
console.log("\nSe pierde el enlace: vacunacion.siguiente = null");
vacunacion.siguiente = null;
console.log("Historial de Lola después de perder el enlace:");
imprimirHistorial(cabeza);
console.log("Costo total ahora:", pesos(costoTotal(cabeza)), "(antes $275.000)");
console.log("Los nodos de control de peso y limpieza dental siguen existiendo, pero ya no son alcanzables desde la cabeza.");
