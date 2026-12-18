// MiniReto 7: pruebas de la Pila y del Editor (deshacer / rehacer), con la traza de las dos pilas.
// Ejecuta con:  node pruebas/pila.js
const Pila = require("../src/estructuras/Pila");
const Editor = require("../src/dominio/Editor");
const RegistroClinico = require("../src/dominio/RegistroClinico");
const { comprobar, iguales, verificarLista, resumen } = require("./ayudas");

console.log("--- Pila ---");
const pila = new Pila();
comprobar("pila nueva: vacía, tamanio 0, verTope() y desapilar() devuelven null", pila.estaVacia() && pila.tamanio() === 0 && pila.verTope() === null && pila.desapilar() === null);
pila.apilar(1); pila.apilar(2); pila.apilar(3);
comprobar("verTope() es 3 y no lo saca; tamanio 3", pila.verTope() === 3 && pila.tamanio() === 3);
comprobar("sale en orden inverso: 3, 2, 1", pila.desapilar() === 3 && pila.desapilar() === 2 && pila.desapilar() === 1);
comprobar("vacía otra vez; desapilar() devuelve null sin errores", pila.estaVacia() && pila.desapilar() === null);
pila.apilar("x"); pila.vaciar();
comprobar("vaciar() la deja vacía", pila.estaVacia() && pila.tamanio() === 0);

console.log("\n--- Editor: agregar A, agregar B, eliminar A, deshacer, deshacer, rehacer, agregar C, rehacer ---");
const registro = new RegistroClinico();
const editor = new Editor(registro);
const M = "Lola (gata)";
const A = { fecha: "02/02", motivo: "A", costo: 1 };
const B = { fecha: "15/03", motivo: "B", costo: 2 };
const C = { fecha: "20/05", motivo: "C", costo: 3 };
const nombre = (accion) => accion.tipo + " " + accion.atencion.motivo;
const estado = () => {
    const h = registro.obtenerHistorial(M);
    return h === null ? [] : h.aArreglo().map((a) => a.motivo);
};

const traza = [];
function paso(n, descripcion, accion, historialEsperado, deshacerEsperado, rehacerEsperado) {
    accion();
    const hist = estado();
    const des = editor.pilaDeshacer.aArreglo().map(nombre);
    const reh = editor.pilaRehacer.aArreglo().map(nombre);
    traza.push("| " + n + " | " + descripcion + " | [" + hist.join(", ") + "] | [" + des.join(", ") + "] | [" + reh.join(", ") + "] |");
    comprobar("paso " + n + " (" + descripcion + "): historial [" + hist.join(", ") + "], deshacer " + des.length + ", rehacer " + reh.length,
        iguales(hist, historialEsperado) && iguales(des, deshacerEsperado) && iguales(reh, rehacerEsperado));
    const lista = registro.obtenerHistorial(M);
    if (lista !== null) verificarLista(lista, lista.aArreglo(), "  integridad de la lista tras el paso " + n);
}

paso(1, "agregar A", () => editor.agregar(M, A), ["A"], ["agregar A"], []);
paso(2, "agregar B", () => editor.agregar(M, B), ["A", "B"], ["agregar B", "agregar A"], []);
paso(3, "eliminar A", () => editor.eliminar(M, (a) => a.motivo === "A"), ["B"], ["eliminar A", "agregar B", "agregar A"], []);
paso(4, "deshacer", () => editor.deshacer(), ["A", "B"], ["agregar B", "agregar A"], ["eliminar A"]);
paso(5, "deshacer", () => editor.deshacer(), ["A"], ["agregar A"], ["agregar B", "eliminar A"]);
paso(6, "rehacer", () => editor.rehacer(), ["A", "B"], ["agregar B", "agregar A"], ["eliminar A"]);
paso(7, "agregar C", () => editor.agregar(M, C), ["A", "B", "C"], ["agregar C", "agregar B", "agregar A"], []);
paso(8, "rehacer", () => comprobar("  el último rehacer no hace nada (devuelve false)", editor.rehacer() === false), ["A", "B", "C"], ["agregar C", "agregar B", "agregar A"], []);

console.log("\n--- Bordes del Editor ---");
const e2 = new Editor(new RegistroClinico());
comprobar("deshacer con la pila vacía no falla (false)", e2.deshacer() === false);
comprobar("rehacer con la pila vacía no falla (false)", e2.rehacer() === false);
comprobar("eliminar en una mascota inexistente devuelve null y no guarda acción", e2.eliminar("Rex", () => true) === null && e2.pilaDeshacer.estaVacia());
e2.agregar("Rex", A);
comprobar("eliminar algo que no existe devuelve null y no guarda acción", e2.eliminar("Rex", (a) => a.motivo === "Z") === null && e2.pilaDeshacer.tamanio() === 1);

// Deshacer una eliminación del medio devuelve la atención a su posición original
const e3 = new Editor(new RegistroClinico());
for (const x of [A, B, C]) e3.agregar("Toby", x);
e3.eliminar("Toby", (a) => a.motivo === "B");
e3.deshacer();
comprobar("deshacer la eliminación de B la devuelve al medio: A, B, C", iguales(e3.registro.obtenerHistorial("Toby").aArreglo().map((a) => a.motivo), ["A", "B", "C"]));
verificarLista(e3.registro.obtenerHistorial("Toby"), [A, B, C], "  cabeza, cola y tamanio correctos");
e3.eliminar("Toby", (a) => a.motivo === "C");
e3.deshacer();
verificarLista(e3.registro.obtenerHistorial("Toby"), [A, B, C], "deshacer la eliminación de la cola: la cola vuelve a ser C");

console.log("\nTraza de las dos pilas (tope primero):");
console.log("| Paso | Acción | Historial | Pila deshacer | Pila rehacer |");
console.log("| :---: | :--- | :--- | :--- | :--- |");
traza.forEach((t) => console.log(t));

resumen();
