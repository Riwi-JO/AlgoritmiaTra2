// MiniReto 2: pruebas de inserción y recorrido de ListaEnlazada (seis casos del dibujo).
// Ejecuta con:  node pruebas/lista.js
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");
const { comprobar, verificarLista, resumen } = require("./ayudas");

console.log("--- agregarAlFinal ---");
let lista = new ListaEnlazada();
comprobar("lista nueva: estaVacia() y obtenerTamanio() = 0", lista.estaVacia() && lista.obtenerTamanio() === 0);
verificarLista(lista, [], "caso 0: lista vacía");

lista.agregarAlFinal("A");
verificarLista(lista, ["A"], "caso 1: agregarAlFinal en lista VACÍA");
comprobar("  cabeza y cola son el mismo nodo", lista.cabeza === lista.cola);

lista.agregarAlFinal("B");
verificarLista(lista, ["A", "B"], "caso 2: agregarAlFinal con UN nodo");
comprobar("  ya no son el mismo nodo", lista.cabeza !== lista.cola);

lista.agregarAlFinal("C");
lista.agregarAlFinal("D");
verificarLista(lista, ["A", "B", "C", "D"], "caso 3: agregarAlFinal con VARIOS nodos");

console.log("\n--- agregarAlInicio ---");
lista = new ListaEnlazada();
lista.agregarAlInicio("A");
verificarLista(lista, ["A"], "caso 4: agregarAlInicio en lista VACÍA");
comprobar("  cabeza y cola son el mismo nodo", lista.cabeza === lista.cola);

lista.agregarAlInicio("B");
verificarLista(lista, ["B", "A"], "caso 5: agregarAlInicio con UN nodo");

lista.agregarAlInicio("C");
lista.agregarAlInicio("D");
verificarLista(lista, ["D", "C", "B", "A"], "caso 6: agregarAlInicio con VARIOS nodos");

console.log("\n--- combinación, recorrer y aArreglo ---");
lista = new ListaEnlazada();
lista.agregarAlFinal(2);
lista.agregarAlInicio(1);
lista.agregarAlFinal(3);
verificarLista(lista, [1, 2, 3], "mezcla de inicio y final");
let suma = 0;
lista.recorrer((dato) => { suma += dato; });
comprobar("recorrer(callback) visita cada dato una vez (suma = 6)", suma === 6);
comprobar("agregar al inicio no pierde la cola (cola = 3)", lista.cola.dato === 3);

console.log("\n--- atenciones clínicas (datos reales de Lola) ---");
lista = new ListaEnlazada();
lista.agregarAlFinal({ fecha: "15/03", motivo: "Control de peso", veterinario: "Dr. Gómez", costo: 40000 });
lista.agregarAlFinal({ fecha: "20/05", motivo: "Limpieza dental", veterinario: "Dra. Ríos", costo: 150000 });
lista.agregarAlInicio({ fecha: "02/02", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 });
comprobar("orden cronológico: " + lista.aArreglo().map((a) => a.fecha).join(", "), lista.aArreglo().map((a) => a.fecha).join() === "02/02,15/03,20/05");

resumen();
