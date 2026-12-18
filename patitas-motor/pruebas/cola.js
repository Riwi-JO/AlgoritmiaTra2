// MiniReto 5: pruebas de la Cola con cinco turnos.
// Ejecuta con:  node pruebas/cola.js
const Cola = require("../src/estructuras/Cola");
const { comprobar, resumen } = require("./ayudas");

function turno(mascota, tutor, horaLlegada, motivo) {
    return { mascota, tutor, horaLlegada, motivo };
}

// Estado interno válido: frente/final consistentes con la cantidad
function estadoValido(cola) {
    let nodos = 0;
    let ultimo = null;
    for (let actual = cola.frente; actual !== null; actual = actual.siguiente) { nodos++; ultimo = actual; }
    const vacia = cola.cantidad === 0;
    return nodos === cola.cantidad &&
        (vacia ? cola.frente === null && cola.final === null : cola.final === ultimo && cola.final.siguiente === null);
}

const cola = new Cola();
comprobar("cola nueva: vacía y tamanio() = 0", cola.estaVacia() && cola.tamanio() === 0 && estadoValido(cola));
comprobar("verFrente() en cola vacía devuelve null", cola.verFrente() === null);
comprobar("desencolar() en cola vacía devuelve null sin errores", cola.desencolar() === null);
comprobar("  y la cola sigue en un estado válido", estadoValido(cola) && cola.frente === null && cola.final === null);

const turnos = [
    turno("Lola", "Ana Ruiz", "08:00", "Vacunación anual"),
    turno("Toby", "Carlos Mejía", "08:10", "Consulta por cojera"),
    turno("Mía", "Laura Gil", "08:15", "Control posquirúrgico"),
    turno("Max", "Pedro Soto", "08:30", "Revisión de piel"),
    turno("Luna", "Sara Ossa", "08:45", "Desparasitación")
];
for (const t of turnos) cola.encolar(t);
comprobar("se encolaron 5 turnos: tamanio() = 5", cola.tamanio() === 5 && estadoValido(cola));
comprobar("verFrente() es Lola y NO la saca", cola.verFrente().mascota === "Lola" && cola.tamanio() === 5);
comprobar("el final es Luna", cola.final.dato.mascota === "Luna");

const salida = [];
while (!cola.estaVacia()) salida.push(cola.desencolar().mascota);
comprobar("los cinco turnos salen en el orden en que llegaron: " + salida.join(", "), salida.join() === "Lola,Toby,Mía,Max,Luna");
comprobar("al quedar vacía, frente y final son null", cola.frente === null && cola.final === null && cola.tamanio() === 0);
comprobar("desencolar otra vez devuelve null y deja la cola válida", cola.desencolar() === null && estadoValido(cola));

// Reutilización después de quedar vacía
cola.encolar(turnos[0]);
cola.encolar(turnos[1]);
comprobar("se puede volver a usar después de vaciarse", cola.tamanio() === 2 && cola.desencolar().mascota === "Lola" && cola.verFrente().mascota === "Toby");

// Intercalar entradas y salidas (como en la recepción real)
const c2 = new Cola();
c2.encolar("A"); c2.encolar("B"); c2.desencolar(); c2.encolar("C");
comprobar("intercalado: sale B y luego C", c2.desencolar() === "B" && c2.desencolar() === "C" && c2.estaVacia() && estadoValido(c2));

resumen();
