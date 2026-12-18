// MiniReto 6: la simulación debe coincidir con el cálculo manual de la bitácora.
// Ejecuta con:  node pruebas/simulacion.js
const Recepcion = require("../src/dominio/Recepcion");
const { simular, llegadas, aMinutos, promedioEspera } = require("../src/dominio/simulacion");
const { comprobar, resumen } = require("./ayudas");

const atendidos = simular(llegadas);
const porNombre = Object.fromEntries(atendidos.map((a) => [a.mascota, a]));

// Cálculo manual (bitácora): orden y hora de inicio
const manual = [
    ["Toby", "8:00"], ["Luna", "8:20"], ["Kira", "8:40"], ["Rocky", "9:00"],
    ["Max", "9:20"], ["Simón", "9:40"], ["Nala", "10:00"]
];
comprobar("orden de atención = " + manual.map((m) => m[0]).join(", "), atendidos.map((a) => a.mascota).join() === manual.map((m) => m[0]).join());
for (const [mascota, hora] of manual) {
    comprobar(mascota + " empieza a las " + hora, porNombre[mascota].horaAtencion === aMinutos(hora));
}
const esperasManuales = { Toby: 0, Luna: 10, Kira: 15, Rocky: 0, Max: 75, "Simón": 80, Nala: 80 };
for (const [mascota, espera] of Object.entries(esperasManuales)) {
    comprobar(mascota + " espera " + espera + " min", porNombre[mascota].espera === espera);
}
comprobar("promedio urgencias = (10+15+0)/3 = 8,33", Math.abs(promedioEspera(atendidos, "Urgencia") - 25 / 3) < 1e-9);
comprobar("promedio generales = (0+75+80+80)/4 = 58,75", promedioEspera(atendidos, "General") === 58.75);

// Criterios de cumplimiento
comprobar("nadie se atiende antes de su hora de llegada", atendidos.every((a) => a.horaAtencion >= a.horaLlegada));
let sinUrgenciaEsperando = true;
for (const a of atendidos) {
    if (a.tipo === "General" && atendidos.some((u) => u.tipo === "Urgencia" && u.horaLlegada <= a.horaAtencion && u.horaAtencion > a.horaAtencion)) sinUrgenciaEsperando = false;
}
comprobar("ninguna consulta general se atiende con una urgencia esperando", sinUrgenciaEsperando);
const ordenDentro = (tipo) => atendidos.filter((a) => a.tipo === tipo).map((a) => a.horaLlegada);
comprobar("dentro de cada tipo se respeta el orden de llegada", ["Urgencia", "General"].every((t) => ordenDentro(t).every((h, i, arr) => i === 0 || arr[i - 1] <= h)));
comprobar("las siete mascotas fueron atendidas", atendidos.length === 7);
comprobar("las atenciones no se solapan (un solo consultorio)", atendidos.every((a, i) => i === 0 || a.horaAtencion >= atendidos[i - 1].fin));

// Hueco: si no hay nadie, el consultorio espera a la próxima llegada
const conHueco = simular([
    { mascota: "A", tipo: "General", horaLlegada: aMinutos("8:00") },
    { mascota: "B", tipo: "General", horaLlegada: aMinutos("10:00") }
]);
comprobar("con un hueco, B empieza a las 10:00 y espera 0", conHueco[1].horaAtencion === aMinutos("10:00") && conHueco[1].espera === 0);

// Recepción por sí sola
const r = new Recepcion();
r.registrarLlegada({ mascota: "G1", tipo: "General" });
r.registrarLlegada({ mascota: "U1", tipo: "Urgencia" });
r.registrarLlegada({ mascota: "U2", tipo: "Urgencia" });
comprobar("llamarSiguiente: U1, U2 y después G1", r.llamarSiguiente().mascota === "U1" && r.llamarSiguiente().mascota === "U2" && r.llamarSiguiente().mascota === "G1");
comprobar("sala vacía: llamarSiguiente() devuelve null", r.llamarSiguiente() === null);

resumen();
