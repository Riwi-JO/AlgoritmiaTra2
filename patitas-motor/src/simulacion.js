// Simulación por eventos de la mañana del sábado (MiniReto 6).
// Un solo consultorio; cada atención dura 20 minutos. Las horas se manejan en MINUTOS desde las 00:00.
// Ejecuta con:  node src/simulacion.js
const Recepcion = require("./Recepcion");

// "8:05" -> 485
function aMinutos(hora) {
    const [h, m] = hora.split(":").map(Number);
    return h * 60 + m;
}

// 485 -> "8:05"
function aHora(minutos) {
    return Math.floor(minutos / 60) + ":" + String(minutos % 60).padStart(2, "0");
}

// Llegadas de la mañana del sábado
const llegadas = [
    { hora: "8:00", mascota: "Toby",  tipo: "General",  motivo: "Control de vacunas" },
    { hora: "8:05", mascota: "Max",   tipo: "General",  motivo: "Revisión de piel" },
    { hora: "8:10", mascota: "Luna",  tipo: "Urgencia", motivo: "Intoxicación" },
    { hora: "8:20", mascota: "Simón", tipo: "General",  motivo: "Corte de uñas" },
    { hora: "8:25", mascota: "Kira",  tipo: "Urgencia", motivo: "Herida en pata" },
    { hora: "8:40", mascota: "Nala",  tipo: "General",  motivo: "Desparasitación" },
    { hora: "9:00", mascota: "Rocky", tipo: "Urgencia", motivo: "Dificultad para respirar" }
].map((l) => ({ ...l, tutor: "Tutor de " + l.mascota, horaLlegada: aMinutos(l.hora) }));

// Simula la atención. Devuelve la lista de atendidos con su hora de inicio y su espera.
// `alAtender(atencion)` (opcional) se llama cada vez que termina una atención.
function simular(entradas, { duracion = 20, alAtender = null } = {}) {
    const recepcion = new Recepcion();
    const pendientes = [...entradas].sort((a, b) => a.horaLlegada - b.horaLlegada); // copia ordenada por hora
    const atendidos = [];
    let reloj = 0;      // minutos
    let siguiente = 0;  // índice de la próxima llegada que todavía no entró a la sala

    while (siguiente < pendientes.length || !recepcion.salaVacia()) {
        // Entran a la sala todos los que ya llegaron (hora de llegada <= reloj)
        while (siguiente < pendientes.length && pendientes[siguiente].horaLlegada <= reloj) {
            recepcion.registrarLlegada(pendientes[siguiente]);
            siguiente++;
        }
        // Si no hay nadie esperando, el consultorio queda libre hasta la próxima llegada
        if (recepcion.salaVacia()) {
            reloj = pendientes[siguiente].horaLlegada;
            continue;
        }
        const turno = recepcion.llamarSiguiente();
        const atencion = { ...turno, horaAtencion: reloj, espera: reloj - turno.horaLlegada, fin: reloj + duracion };
        atendidos.push(atencion);
        if (alAtender) alAtender(atencion);
        reloj += duracion;
    }
    return atendidos;
}

function promedioEspera(atendidos, tipo) {
    const grupo = atendidos.filter((a) => a.tipo === tipo);
    let suma = 0;
    for (const a of grupo) suma += a.espera;
    return grupo.length === 0 ? 0 : suma / grupo.length;
}

function imprimirReporte(atendidos) {
    console.log("REPORTE DE ATENCIÓN - mañana del sábado");
    console.log("-".repeat(72));
    console.log("Orden  Mascota  Tipo      Llegada  Atención  Espera (min)");
    atendidos.forEach((a, i) => {
        console.log(
            String(i + 1).padEnd(7) + a.mascota.padEnd(9) + a.tipo.padEnd(10) +
            aHora(a.horaLlegada).padEnd(9) + aHora(a.horaAtencion).padEnd(10) + String(a.espera).padStart(6)
        );
    });
    console.log("-".repeat(72));
    console.log("Espera promedio de urgencias: " + promedioEspera(atendidos, "Urgencia").toFixed(2) + " min");
    console.log("Espera promedio de generales: " + promedioEspera(atendidos, "General").toFixed(2) + " min");
}

module.exports = { simular, llegadas, aMinutos, aHora, promedioEspera, imprimirReporte };

if (require.main === module) {
    imprimirReporte(simular(llegadas));
}
