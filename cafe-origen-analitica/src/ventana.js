// Ventana deslizante y dos punteros (MiniReto 11).

// Totales diarios de septiembre, en miles de pesos (día 1 = posición 0)
const ventasDiarias = [320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
    480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
    710, 380, 360, 440, 500, 590, 650, 720, 400, 370];

// ---------------------------------------------------------------------------
// Mejor racha de k días consecutivos
// ---------------------------------------------------------------------------

// Fuerza bruta: suma cada bloque de k días DESDE CERO. Hay n-k+1 bloques de k sumas:
// tiempo O(n·k) (si k crece con n, O(n²)), memoria O(1).
// Devuelve { total, inicio, dia } o null si k es inválido o mayor que el número de días.
function mejorSemanaBruta(dias, k) {
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) return null;
    let mejorTotal = -Infinity;
    let mejorInicio = 0;
    for (let i = 0; i + k <= dias.length; i++) {
        let suma = 0;
        for (let j = i; j < i + k; j++) {
            suma += dias[j];
        }
        if (suma > mejorTotal) {
            mejorTotal = suma;
            mejorInicio = i;
        }
    }
    return { total: mejorTotal, inicio: mejorInicio, dia: mejorInicio + 1 };
}

// Ventana deslizante de tamaño fijo: se calcula la primera ventana y luego, al avanzar un día,
// se SUMA el día que entra y se RESTA el que sale. Tiempo O(n), memoria O(1).
function mejorSemana(dias, k) {
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) return null;
    let suma = 0;
    for (let i = 0; i < k; i++) {
        suma += dias[i];
    }
    let mejorTotal = suma;
    let mejorInicio = 0;
    for (let fin = k; fin < dias.length; fin++) {
        suma += dias[fin] - dias[fin - k]; // entra dias[fin], sale dias[fin - k]
        if (suma > mejorTotal) {
            mejorTotal = suma;
            mejorInicio = fin - k + 1;
        }
    }
    return { total: mejorTotal, inicio: mejorInicio, dia: mejorInicio + 1 };
}

// ---------------------------------------------------------------------------
// Dos productos cuya suma se acerque más al presupuesto sin superarlo
// ---------------------------------------------------------------------------

// Dos punteros sobre los productos ordenados por precio de menor a mayor:
// - si la suma supera el presupuesto, el puntero derecho baja (necesitamos algo más barato);
// - si no lo supera, la suma es candidata y el puntero izquierdo sube (probamos algo más caro).
// Devuelve [productoBarato, productoCaro] o null si ningún par cabe en el presupuesto.
// Ordenar cuesta O(n log n) y el recorrido O(n): total O(n log n). Memoria O(n) por la copia.
function parMasCercano(productos, presupuesto) {
    const ordenados = [...productos].sort((a, b) => a.precio - b.precio); // copia: no toca el catálogo
    let izquierda = 0;
    let derecha = ordenados.length - 1;
    let mejor = null;
    let mejorSuma = -1;

    while (izquierda < derecha) {
        const suma = ordenados[izquierda].precio + ordenados[derecha].precio;
        if (suma > presupuesto) {
            derecha--;
        } else {
            if (suma > mejorSuma) {
                mejorSuma = suma;
                mejor = [ordenados[izquierda], ordenados[derecha]];
            }
            if (suma === presupuesto) break; // no se puede acercar más
            izquierda++;
        }
    }
    return mejor;
}

module.exports = { ventasDiarias, mejorSemanaBruta, mejorSemana, parMasCercano };
