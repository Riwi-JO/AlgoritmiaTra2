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
