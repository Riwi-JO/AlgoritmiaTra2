// MiniReto 3: búsqueda, inserción intermedia y eliminación, con sus casos borde.
// Ejecuta con:  node pruebas/casosBorde.js
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");
const { comprobar, verificarLista, resumen } = require("./ayudas");

function crear(...datos) {
    const lista = new ListaEnlazada();
    for (const d of datos) lista.agregarAlFinal(d);
    return lista;
}
const es = (x) => (dato) => dato === x;

console.log("--- buscar ---");
let lista = crear("A", "B", "C", "B");
comprobar("buscar encuentra el primero que cumple", lista.buscar(es("B")) === "B");
comprobar("buscar un dato que no existe devuelve null", lista.buscar(es("Z")) === null);
comprobar("buscar en lista vacía devuelve null", new ListaEnlazada().buscar(es("A")) === null);
const conIndice = crear({ n: 1, c: "x" }, { n: 2, c: "x" });
comprobar("con dos coincidencias devuelve la PRIMERA", conIndice.buscar((d) => d.c === "x").n === 1);
verificarLista(lista, ["A", "B", "C", "B"], "buscar no modifica la lista");

console.log("\n--- insertarDespuesDe ---");
lista = crear("A", "C");
comprobar("inserta en medio y devuelve true", lista.insertarDespuesDe(es("A"), "B") === true);
verificarLista(lista, ["A", "B", "C"], "insertar B después de A");

lista = crear("A", "B");
comprobar("inserta después de la COLA y devuelve true", lista.insertarDespuesDe(es("B"), "C") === true);
verificarLista(lista, ["A", "B", "C"], "CASO BORDE 6: insertar después de la cola");
comprobar("  la cola es el nodo nuevo (C) y apunta a null", lista.cola.dato === "C" && lista.cola.siguiente === null);
lista.agregarAlFinal("D");
verificarLista(lista, ["A", "B", "C", "D"], "  agregarAlFinal sigue funcionando después");

lista = crear("A");
comprobar("condición que no cumple nadie: false", lista.insertarDespuesDe(es("Z"), "X") === false);
verificarLista(lista, ["A"], "  la lista no cambia");
comprobar("insertar en lista vacía: false", new ListaEnlazada().insertarDespuesDe(es("A"), "X") === false);

console.log("\n--- eliminar: los seis casos borde ---");
lista = new ListaEnlazada();
comprobar("CASO BORDE 1: eliminar en lista VACÍA devuelve null", lista.eliminar(es("A")) === null);
verificarLista(lista, [], "  la lista sigue vacía");

lista = crear("A");
comprobar("CASO BORDE 2: eliminar el ÚNICO nodo devuelve A", lista.eliminar(es("A")) === "A");
verificarLista(lista, [], "  la lista queda vacía (cabeza y cola null)");
lista.agregarAlFinal("B");
verificarLista(lista, ["B"], "  se puede volver a agregar");

lista = crear("A", "B", "C");
comprobar("CASO BORDE 3: eliminar la CABEZA devuelve A", lista.eliminar(es("A")) === "A");
verificarLista(lista, ["B", "C"], "  la cabeza ahora es B");

lista = crear("A", "B", "C");
comprobar("CASO BORDE 4: eliminar la COLA devuelve C", lista.eliminar(es("C")) === "C");
verificarLista(lista, ["A", "B"], "  la nueva cola es B");
comprobar("  la nueva cola tiene siguiente igual a null", lista.cola.dato === "B" && lista.cola.siguiente === null);
lista.agregarAlFinal("D");
verificarLista(lista, ["A", "B", "D"], "  agregarAlFinal después de eliminar la cola");

lista = crear("A", "B", "C");
comprobar("CASO BORDE 5: eliminar algo que NO existe devuelve null", lista.eliminar(es("Z")) === null);
verificarLista(lista, ["A", "B", "C"], "  la lista no se modificó");

lista = crear("A", "B", "C", "D");
comprobar("eliminar un nodo INTERMEDIO devuelve B", lista.eliminar(es("B")) === "B");
verificarLista(lista, ["A", "C", "D"], "  A ahora apunta a C");

lista = crear("A", "B", "A", "C");
comprobar("con dos coincidencias elimina solo la PRIMERA", lista.eliminar(es("A")) === "A");
verificarLista(lista, ["B", "A", "C"], "  queda la segunda A");

console.log("\n--- secuencia con atenciones clínicas ---");
lista = new ListaEnlazada();
lista.agregarAlFinal({ fecha: "02/02", motivo: "Vacunación anual" });
lista.agregarAlFinal({ fecha: "02/02", motivo: "Vacunación anual" }); // registrada dos veces
lista.agregarAlFinal({ fecha: "20/05", motivo: "Limpieza dental" });
lista.eliminar((a) => a.motivo === "Vacunación anual");             // se corrige el duplicado
lista.insertarDespuesDe((a) => a.motivo === "Vacunación anual", { fecha: "15/03", motivo: "Control de peso" }); // la olvidada
verificarLista(lista, [
    { fecha: "02/02", motivo: "Vacunación anual" },
    { fecha: "15/03", motivo: "Control de peso" },
    { fecha: "20/05", motivo: "Limpieza dental" }
], "historial corregido: duplicado eliminado y atención olvidada insertada");

resumen();
