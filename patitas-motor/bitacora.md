# Bitácora - Patitas

## 1. La consulta cero: el nodo (MiniReto 1)

### Idea
Cada atención apunta a la siguiente, como las hojas de la carpeta que describe la directora. Esa es una **lista
enlazada**, y su pieza mínima es el **nodo**: un `dato` (la atención) y una referencia `siguiente`
(otro nodo o `null` si es el último).

```js
class Nodo {
    constructor(dato) { this.dato = dato; this.siguiente = null; }
}
```

Cada atención es un objeto `{ fecha, motivo, veterinario, costo }`.

### Diagrama de nodos y flechas: historial de Lola

```
 cabeza
   │
   ▼
┌────────────────────────┐   ┌────────────────────────┐   ┌────────────────────────┐
│ dato:                  │   │ dato:                  │   │ dato:                  │
│  02/02 Vacunación anual│   │  15/03 Control de peso │   │  20/05 Limpieza dental │
│  Dra. Ríos  $85.000    │   │  Dr. Gómez  $40.000    │   │  Dra. Ríos  $150.000   │
│ siguiente ─────────────┼──▶│ siguiente ─────────────┼──▶│ siguiente: null        │
└────────────────────────┘   └────────────────────────┘   └────────────────────────┘
```

Los nodos no ocupan posiciones contiguas ni tienen índice: la única forma de llegar al segundo es pasando por el primero.

### Recorrido
```js
let actual = cabeza;
while (actual !== null) {
    // usar actual.dato
    actual = actual.siguiente;   // avanzar
}
```
El recorrido no usa índices ni arreglos. Termina cuando `actual` vale `null`, que es el "final de la cadena".
El costo total (otro recorrido con un acumulador) es 85.000 + 40.000 + 150.000 = **$275.000**.

### Experimento: "perder" un enlace a propósito
Se asigna `vacunacion.siguiente = null`:

```
 cabeza
   │
   ▼
┌────────────────────────┐        ┌────────────────────────┐   ┌────────────────────────┐
│ 02/02 Vacunación anual │        │ 15/03 Control de peso  │   │ 20/05 Limpieza dental  │
│ siguiente: null        │   ✗    │ siguiente ─────────────┼──▶│ siguiente: null        │
└────────────────────────┘        └────────────────────────┘   └────────────────────────┘
                                   (nodos sin ninguna flecha que llegue a ellos)
```

**Qué ocurre:** el recorrido imprime una sola atención y el costo total baja a $85.000.

**Por qué:** el recorrido solo sabe lo que encuentra siguiendo las flechas desde `cabeza`. Al poner `null` en el
primer nodo, el `while` ve `actual.siguiente === null` y termina. Los otros dos nodos siguen existiendo en memoria
(mientras alguna variable los referencie), pero **ya no son alcanzables desde la lista**: el historial quedó "cortado",
exactamente lo que le pasa a la directora cuando alguien saca una hoja de la carpeta. Por eso en las siguientes
operaciones hay que actualizar las referencias con mucho cuidado.

---

## 2. El historial clínico como lista enlazada (MiniReto 2)

### Idea
Enlazar nodos a mano no es práctico. `ListaEnlazada` (`src/ListaEnlazada.js`) administra la cadena con tres propiedades:
`cabeza` (primer nodo), `cola` (último nodo) y `tamanio`. **Guardar la cola** es lo que permite agregar al final
sin recorrer la lista.

### Dibujos previos: qué referencias cambian (se dibujaron antes de programar)

**Agregar al FINAL**

```
Caso 1: lista VACÍA                   Antes:   cabeza → null    cola → null
                                      Después: cabeza ─┐
                                                       ▼
                                                     [ A | null ]
                                                       ▲
                                               cola ───┘          cabeza y cola apuntan al MISMO nodo

Caso 2: lista con UN nodo             Antes:   cabeza,cola → [ A | null ]
                                      1) cola.siguiente = nuevo    A ──▶ B
                                      2) cola = nuevo
                                      Después: cabeza → [ A | ─]──▶ [ B | null ] ← cola

Caso 3: lista con VARIOS nodos        Antes:   cabeza → [A]──▶[B]──▶[C | null] ← cola
                                      1) cola.siguiente = nuevo    C ──▶ D
                                      2) cola = nuevo
                                      Después: cabeza → [A]──▶[B]──▶[C]──▶[D | null] ← cola
                                      (solo cambian cola.siguiente y cola: no se recorre nada)
```

**Agregar al INICIO**

```
Caso 4: lista VACÍA                   Igual que agregar al final: cabeza = cola = nuevo

Caso 5: lista con UN nodo             Antes:   cabeza,cola → [ A | null ]
                                      1) nuevo.siguiente = cabeza    B ──▶ A
                                      2) cabeza = nuevo
                                      Después: cabeza → [ B | ─]──▶ [ A | null ] ← cola  (la cola NO cambia)

Caso 6: lista con VARIOS nodos        Antes:   cabeza → [B]──▶[C]──▶[D | null] ← cola
                                      1) nuevo.siguiente = cabeza    A ──▶ B
                                      2) cabeza = nuevo
                                      Después: cabeza → [A]──▶[B]──▶[C]──▶[D | null] ← cola
```

**Regla que sale de los dibujos:** al agregar al final solo se toca la cola; al agregar al inicio solo se toca la cabeza.
La *otra* referencia solo cambia cuando la lista estaba vacía, porque el nodo nuevo es a la vez primero y último.

### Complejidad de cada método

| Método | Complejidad | Por qué |
| :--- | :---: | :--- |
| `agregarAlFinal(dato)` | **O(1)** | Dos asignaciones usando `cola`; sin ciclos. |
| `agregarAlInicio(dato)` | **O(1)** | Dos asignaciones usando `cabeza`; sin ciclos. |
| `recorrer(callback)` | O(n) | Visita cada nodo una vez. |
| `aArreglo()` | O(n) | Recorre y hace `push` de cada dato. |
| `estaVacia()` | O(1) | Compara `cabeza` con `null`. |
| `obtenerTamanio()` | O(1) | Lee la propiedad `tamanio`, que se mantiene al insertar. |

### Pruebas (`node pruebas/lista.js`)
Se prueban los seis casos del dibujo y, **después de cada operación**, `verificarLista` (en `pruebas/ayudas.js`) comprueba:
1. `aArreglo()` devuelve los datos en el orden correcto.
2. `tamanio` coincide con la cantidad real de nodos (se cuentan caminando por la cadena).
3. `cabeza` es el primer dato.
4. `cola` es de verdad el último nodo (`cola.siguiente === null` y es el nodo al que se llega caminando).

Además, con un solo elemento `cabeza === cola` (el mismo nodo). Resultado: las 15 comprobaciones dan OK.
