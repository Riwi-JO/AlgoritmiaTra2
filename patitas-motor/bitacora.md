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

---

## 3. Corregir el historial sin romper la cadena (MiniReto 3)

Nuevas operaciones en `ListaEnlazada`: `buscar(condicion)`, `insertarDespuesDe(condicion, dato)` y `eliminar(condicion)`.
La condición es una **función** que recibe un dato y devuelve `true` o `false` (por ejemplo `(a) => a.motivo === "Vacunación anual"`).

### Dibujos previos de la eliminación (los tres casos)

Para eliminar hace falta recorrer con **dos referencias**: `anterior` (el nodo de atrás) y `actual` (el candidato).
Sin `anterior` no habría forma de "saltarse" al nodo eliminado, porque el nodo solo conoce al que viene después.

```
1) Eliminar la CABEZA            anterior = null, actual = A
   Antes:   cabeza → [A]──▶[B]──▶[C | null] ← cola
   Cambio:  cabeza = actual.siguiente        (cabeza pasa de A a B)
   Después: cabeza → [B]──▶[C | null] ← cola      ([A] queda desconectado)
   * Si A era el ÚNICO nodo: cabeza = null y además cola = anterior = null.

2) Eliminar un nodo INTERMEDIO   anterior = A, actual = B
   Antes:   cabeza → [A]──▶[B]──▶[C | null] ← cola
   Cambio:  anterior.siguiente = actual.siguiente     (A ahora apunta a C, saltándose B)
   Después: cabeza → [A]──▶[C | null] ← cola          (cabeza y cola no cambian)

3) Eliminar la COLA              anterior = B, actual = C
   Antes:   cabeza → [A]──▶[B]──▶[C | null] ← cola
   Cambio:  anterior.siguiente = actual.siguiente     (B.siguiente = null)
            cola = anterior                           (la cola pasa a ser B)
   Después: cabeza → [A]──▶[B | null] ← cola
```

### Complejidad de cada operación

| Operación | Mejor caso | Peor caso | Por qué |
| :--- | :---: | :---: | :--- |
| `buscar(condicion)` | O(1) (está en la cabeza) | **O(n)** | Recorre hasta encontrarlo o llegar al final. |
| `insertarDespuesDe(condicion, dato)` | O(1) | **O(n)** | Buscar el nodo cuesta O(n); enlazar el nuevo son 2 asignaciones, O(1). |
| `eliminar(condicion)` | O(1) (cabeza) | **O(n)** | Buscar el nodo cuesta O(n); desconectarlo es O(1). |
| `agregarAlFinal` / `agregarAlInicio` | O(1) | O(1) | Ya vistas en el MiniReto 2. |

### ¿Por qué eliminar la cola en una lista simplemente enlazada requiere recorrerla?
Para eliminar la cola hay que dejar a su **nodo anterior** como la nueva cola y ponerle `siguiente = null`. Pero cada nodo
solo guarda una flecha hacia **adelante**: desde la cola no se puede "retroceder" al anterior. La única forma de llegar a
él es caminar desde la cabeza hasta el penúltimo nodo, que cuesta O(n). Aunque la lista guarda la referencia `cola`,
ésta solo ayuda para **agregar** al final (O(1)) y no para eliminar. Para eliminar la cola en O(1) haría falta una lista
**doblemente enlazada** (cada nodo con una flecha `anterior`).

### Pruebas de casos borde (`node pruebas/casosBorde.js`)
Después de **cada** prueba se verifica con `verificarLista` que `cabeza`, `cola` y `tamanio` son correctos (y que no quedan
nodos inalcanzables ni un tamaño equivocado).

| # | Caso | Resultado esperado | Resultado |
| :---: | :--- | :--- | :---: |
| 1 | `eliminar` en lista **vacía** | devuelve `null`, la lista sigue vacía | OK |
| 2 | `eliminar` el **único** nodo | devuelve el dato; `cabeza` y `cola` quedan en `null`; se puede volver a agregar | OK |
| 3 | `eliminar` la **cabeza** | la cabeza pasa al segundo nodo | OK |
| 4 | `eliminar` la **cola** | la nueva cola es el penúltimo y su `siguiente` es `null`; `agregarAlFinal` sigue funcionando | OK |
| 5 | `eliminar` algo que **no existe** | devuelve `null` y no modifica la lista | OK |
| 6 | `insertarDespuesDe` la **cola** | el nuevo nodo pasa a ser la cola | OK |

También se prueban: eliminar un nodo intermedio, eliminar solo la primera coincidencia, buscar con dos coincidencias
(devuelve la primera) y la secuencia del caso real: un duplicado eliminado y una atención olvidada insertada entre
dos fechas. Total: 32 comprobaciones, todas OK.

---

## 4. Patitas v0.1: historiales completos (MiniReto 4)

### Qué se construyó
- `src/RegistroClinico.js`: un `Map` (nombre de la mascota -> `ListaEnlazada`). **Composición**: el registro *usa* la lista, no hereda de ella.
  - `registrarAtencion(mascota, atencion)`: crea el historial si no existe y agrega la atención **al final** (O(1)).
  - `ultimaVacunacion(mascota)`: usa `buscar`, no índices. Como `buscar` devuelve la **primera** coincidencia, se vuelve a
    buscar con la misma condición añadiendo "y fecha posterior a la encontrada" hasta que no haya una más reciente.
    Devuelve `null` ("sin registro") si no hay vacunación.
- `src/datosClinicos.js`: las 8 atenciones de la tabla. `src/reporte.js` carga los datos y muestra, por mascota, su historial
  en orden cronológico, su número de atenciones, su costo total y su última vacunación.

### Resultado de `node src/dominio/reporte.js`
| Mascota | Atenciones | Costo total | Última vacunación |
| :--- | :---: | ---: | :--- |
| Lola (gata) | 3 | $275.000 | 02/02 |
| Toby (perro) | 3 | $265.000 | 05/04 |
| Mía (gata) | 2 | $280.000 | sin registro |

La atención "Control posquirúrgico" de Mía tiene costo $0 (viene así en la tabla), por eso su total es el de la esterilización.

### Tabla comparativa: ListaEnlazada vs. arreglo

(n = número de atenciones. La lista guarda `cabeza` y `cola`; "arreglo" es un `Array` de JavaScript.)

| Operación | ListaEnlazada | Arreglo | Por qué |
| :--- | :---: | :---: | :--- |
| **Agregar al final** | **O(1)** | O(1) amortizado (`push`) | Lista: usa `cola`. Arreglo: casi siempre escribe en la siguiente casilla; de vez en cuando debe copiarse a un espacio mayor. |
| **Agregar al inicio** | **O(1)** | O(n) (`unshift`) | Lista: solo cambia `cabeza`. Arreglo: hay que correr todos los elementos una posición. |
| **Acceder a la atención número k** | O(k) → O(n) | **O(1)** (`arreglo[k]`) | Lista: no hay índices, se camina desde la cabeza `k` pasos. Arreglo: acceso directo por posición. |
| **Buscar** (por condición) | O(n) | O(n) | En ambos hay que revisar uno por uno hasta encontrarlo. |
| **Eliminar la primera** | **O(1)** | O(n) (`shift`) | Lista: `cabeza = cabeza.siguiente`. Arreglo: hay que correr todos los elementos una posición hacia atrás. |

**Cuándo conviene cada una:** la lista gana donde se agrega o se quita en los extremos (historiales que crecen, colas), y el
arreglo gana cuando se necesita saltar directo a una posición. Para eliminar un nodo cualquiera por condición ambas son
O(n) porque primero hay que encontrarlo.

### Criterios de cumplimiento
- `node src/dominio/reporte.js` muestra los tres historiales en orden cronológico con sus totales: Lola $275.000, Toby $265.000, Mía $280.000.
- La última vacunación se obtiene con `buscar`, no con índices (`pruebas/registro.js`: 13 comprobaciones OK).
- El README explica cómo ejecutar el proyecto.

---

# DÍA 2 - Pilas y colas

## 5. La sala de espera: una cola de turnos (MiniReto 5)

### Estado de la cola (dibujo previo)
Referencias `frente` (por donde sale el siguiente) y `final` (por donde entra el que llega).

```
Cola vacía:                     frente → null          final → null

encolar(Lola):                  frente → [Lola | null] ← final      (ambos apuntan al mismo nodo)
encolar(Toby):                  frente → [Lola]──▶[Toby | null] ← final
encolar(Mía):                   frente → [Lola]──▶[Toby]──▶[Mía | null] ← final
desencolar() -> Lola:           frente → [Toby]──▶[Mía | null] ← final    (solo cambia el frente)
```
Si se sigue desencolando hasta vaciarla, al sacar el último nodo `frente` queda en `null` y hay que poner **también**
`final = null`; si no, `final` seguiría apuntando a un nodo que ya salió.

### Implementación (`src/Cola.js`)
`encolar(dato)`, `desencolar()` (devuelve `null` si está vacía), `verFrente()` (no saca), `estaVacia()` y `tamanio()`.
Reutiliza `Nodo`. Ni `encolar` ni `desencolar` tienen ciclos. Cada turno es `{ mascota, tutor, horaLlegada, motivo }`.

`node pruebas/cola.js` prueba: cola vacía, `desencolar`/`verFrente` sobre vacía (`null` sin error), cinco turnos que salen
exactamente en el orden de llegada, `frente` y `final` en `null` al vaciarse, reutilización y entradas/salidas intercaladas
(12 comprobaciones OK).

### Comparación con un arreglo (`push` y `shift`) con turnos
`node pruebas/comparacionCola.js` (mediana de 3 ejecuciones; encolar N y luego desencolar los N):

| Turnos | `Cola` (ms) | `Array` con `push` + `shift` (ms) | Diferencia |
| ---: | ---: | ---: | ---: |
| 10.000  | 10,23 | 4,21 | el arreglo es más rápido (V8 lo optimiza con arreglos pequeños) |
| 30.000  | 15,28 | 4.788,71 | ~313 veces |
| **100.000** | **74,15** | **54.114,63 (54 s)** | **~730 veces** |

Solo desencolar 100.000 turnos con la `Cola` tomó 5,82 ms.

### Complejidad y explicación

| Operación | `Cola` con nodos | Arreglo (`push` / `shift`) |
| :--- | :---: | :---: |
| encolar | **O(1)** | `push`: O(1) amortizado |
| desencolar | **O(1)** | `shift`: **O(n)** |
| verFrente | O(1) | O(1) (`arreglo[0]`) |
| tamaño / estaVacia | O(1) | O(1) |
| Encolar y desencolar N turnos | **O(N)** | **O(N²)** |

`shift()` saca el primer elemento, pero los demás tienen que correrse una posición hacia adelante para que el arreglo
siga empezando en el índice 0: mueve n-1 elementos cada vez. Con la cola de nodos, desencolar solo cambia la referencia
`frente` al segundo nodo, sin mover nada. Con pocos datos el motor de JavaScript disimula el costo del `shift`
(así se ve en 10.000), pero al crecer los datos se vuelve cuadrático: con 100.000 turnos hizo falta casi un minuto
contra 74 ms. Eso confirma lo que decía el líder técnico: "cada `shift()` mueve todos los elementos".

---

## 6. Urgencias primero (MiniReto 6)

### Política
Las urgencias se atienden antes que cualquier consulta general; entre urgencias, orden de llegada; entre generales, orden de
llegada. Un solo consultorio y cada atención dura 20 minutos. Solo se puede atender a quien **ya llegó**.

`src/Recepcion.js` tiene dos `Cola`: `urgencias` y `generales`. `registrarLlegada(turno)` encola según el `tipo`;
`llamarSiguiente()` desencola de urgencias si hay alguien y, si no, de generales (devuelve `null` con la sala vacía).

### Cálculo manual (hecho antes de programar la simulación)

Llegadas: Toby G 8:00, Max G 8:05, Luna U 8:10, Simón G 8:20, Kira U 8:25, Nala G 8:40, Rocky U 9:00.

| Momento en que queda libre el consultorio | Ya llegaron y esperan | Se llama a | Atiende |
| :--- | :--- | :--- | :--- |
| 8:00 | Toby (G) | Toby (única) | 8:00 - 8:20 |
| 8:20 | Max (G), Luna (U), Simón (G) | **Luna** (urgencia) | 8:20 - 8:40 |
| 8:40 | Max (G), Simón (G), Kira (U), Nala (G) | **Kira** (urgencia) | 8:40 - 9:00 |
| 9:00 | Max, Simón, Nala (G) y Rocky (U, llega justo a las 9:00) | **Rocky** (urgencia) | 9:00 - 9:20 |
| 9:20 | Max, Simón, Nala | Max (el que llegó primero) | 9:20 - 9:40 |
| 9:40 | Simón, Nala | Simón | 9:40 - 10:00 |
| 10:00 | Nala | Nala | 10:00 - 10:20 |

Esperas = hora de atención - hora de llegada:

| Mascota | Tipo | Llegada | Atención | Espera (min) |
| :--- | :--- | :---: | :---: | ---: |
| Toby | General | 8:00 | 8:00 | 0 |
| Luna | Urgencia | 8:10 | 8:20 | 10 |
| Kira | Urgencia | 8:25 | 8:40 | 15 |
| Rocky | Urgencia | 9:00 | 9:00 | 0 |
| Max | General | 8:05 | 9:20 | 75 |
| Simón | General | 8:20 | 9:40 | **80** |
| Nala | General | 8:40 | 10:00 | 80 |

Promedio urgencias = (10 + 15 + 0) / 3 = **8,33 min**. Promedio generales = (0 + 75 + 80 + 80) / 4 = **58,75 min**.

### Simulación (`node src/dominio/simulacion.js`)
Recorre el tiempo por eventos: en cada paso entran a la sala todos los que ya llegaron (`horaLlegada <= reloj`); si no hay
nadie esperando, el reloj salta a la próxima llegada; si hay alguien, se llama al siguiente y el reloj avanza 20 minutos.
Las horas se manejan en minutos desde las 00:00 (8:05 = 485). Muestra la hora de llegada, la de atención y los minutos
de espera de cada mascota y los dos promedios.

### Comparación con el cálculo manual y error encontrado
Al comparar, el programa y mi cálculo coincidían en todo el orden y en todas las esperas **excepto una**:

- **Síntoma:** el programa daba a Simón 80 minutos de espera y mi primer cálculo manual decía 100; por eso el promedio de
  generales no coincidía (programa 58,75 y manual 63,75).
- **Hipótesis:** o la simulación atendía a Simón antes de tiempo, o yo me había equivocado al restar.
- **Prueba realizada:** revisé la tabla de la simulación: Simón llegó a las 8:20 y fue llamado a las 9:40 (el consultorio
  estaba ocupado con Toby, Luna, Kira, Rocky y Max); 9:40 - 8:20 = 80 min. Su atención empieza *después* de la de Max (9:20) y
  no se solapa con ninguna otra, y su hora no es anterior a su llegada.
- **Causa:** error de resta en el cálculo manual (calculé 100 en lugar de 80). La simulación estaba bien.
- **Corrección:** se corrigió el cálculo manual (la tabla de arriba ya tiene el valor correcto). Ahora el resultado del
  programa coincide al 100 % con el manual.

### Pruebas (`node pruebas/simulacion.js`, 25 comprobaciones OK)
Orden, hora de inicio y espera de cada mascota contra el cálculo manual; los dos promedios; nadie se atiende antes de
llegar; ninguna consulta general se atiende con una urgencia esperando; se respeta el orden de llegada dentro de cada tipo;
las atenciones no se solapan; un hueco sin pacientes hace que el reloj salte a la próxima llegada; y `llamarSiguiente()`
con la sala vacía devuelve `null`.

---

## 7. Deshacer y rehacer: la pila (MiniReto 7)

### Pila (`src/Pila.js`)
`apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio` (y `vaciar`), todas **O(1)**. Principio **LIFO**: solo se toca el tope.

**Decisión: la construí con nodos y no con un arreglo.**
- Con nodos, apilar y desapilar son O(1) en el **peor** caso (solo cambia la referencia `tope`). Un arreglo con `push`/`pop` es O(1)
  *amortizado*: cada cierto tiempo debe copiarse a un espacio mayor.
- Reutiliza `Nodo`, igual que `ListaEnlazada` y `Cola`; así las tres estructuras comparten la misma pieza.
- `vaciar()` es O(1): se suelta el `tope` y la memoria la recoge el recolector de basura (con un arreglo habría que reasignarlo).
- Perdemos acceso por índice, que una pila no necesita.

```
apilar(A), apilar(B), apilar(C):      tope → [C]──▶[B]──▶[A | null]
desapilar() -> C:                      tope → [B]──▶[A | null]
```

### Editor (`src/Editor.js`)
Envuelve a `RegistroClinico` con `agregar`, `eliminar`, `deshacer` y `rehacer`, y dos pilas: **deshacer** y **rehacer**.
Cada acción se guarda como un objeto que dice qué se hizo y cómo revertirlo:

| Acción | Se guarda | Para deshacer | Para rehacer |
| :--- | :--- | :--- | :--- |
| `agregar(mascota, atencion)` | `{ tipo: "agregar", mascota, atencion }` | quitar esa atención del historial | volver a agregarla al final |
| `eliminar(mascota, condicion)` | `{ tipo: "eliminar", mascota, atencion, indice }` | devolver la atención a su posición (`indice`) | volver a eliminarla |

- Al **deshacer**, la acción sale de la pila de deshacer, se revierte y pasa a la pila de rehacer. Al **rehacer** se hace al revés.
- **Regla:** cualquier acción nueva (`agregar` o `eliminar`) **vacía la pila de rehacer**, como en un editor de texto.
- Para devolver una atención eliminada al lugar exacto se agregaron a `ListaEnlazada` los métodos `indiceDe(condicion)` e
  `insertarEnPosicion(indice, dato)` (O(n) cada uno).
- Deshacer o rehacer con la pila vacía devuelve `false` y no hace nada. Una eliminación que no encuentra nada no guarda acción.

### Traza de la secuencia pedida (tope primero), generada por `node pruebas/pila.js`

| Paso | Acción | Historial | Pila deshacer | Pila rehacer |
| :---: | :--- | :--- | :--- | :--- |
| 1 | agregar A | [A] | [agregar A] | [] |
| 2 | agregar B | [A, B] | [agregar B, agregar A] | [] |
| 3 | eliminar A | [B] | [eliminar A, agregar B, agregar A] | [] |
| 4 | deshacer | [A, B] | [agregar B, agregar A] | [eliminar A] |
| 5 | deshacer | [A] | [agregar A] | [agregar B, eliminar A] |
| 6 | rehacer | [A, B] | [agregar B, agregar A] | [eliminar A] |
| 7 | agregar C | [A, B, C] | [agregar C, agregar B, agregar A] | [] |
| 8 | rehacer | [A, B, C] | [agregar C, agregar B, agregar A] | [] |

Los ocho pasos coinciden con lo esperado:
- Paso 4: deshacer la eliminación devuelve **A a su posición** (primera), el historial vuelve a ser `[A, B]`.
- Paso 5: deshacer `agregar B` quita B; la pila de rehacer queda con `agregar B` arriba y `eliminar A` debajo.
- Paso 6: rehacer vuelve a aplicar `agregar B` (el tope de rehacer), no la eliminación de A.
- Paso 7: agregar C **vacía** la pila de rehacer (se pierde `eliminar A`).
- Paso 8: el último rehacer **no hace nada** (devuelve `false`), el historial sigue siendo `[A, B, C]`.

Después de cada paso se verificó con `verificarLista` que `cabeza`, `cola` y `tamanio` de la lista son correctos. También se probó
deshacer la eliminación de un nodo del medio y de la cola (la cola vuelve a ser C), y deshacer/rehacer con las pilas vacías.
Total: 29 comprobaciones OK.

---

## 8. Patitas v0.2: la recepción completa (MiniReto 8)

### Qué se integró (`node src/dominio/simulacion.js`)
- Cada atención terminada se registra en el historial de la mascota **a través del `Editor`** (que a su vez usa
  `RegistroClinico` y `ListaEnlazada`).
- **Error simulado de la recepcionista:** al terminar la atención de Kira (8:40) se registra por equivocación en el
  historial de **Luna**. La simulación lo detecta (el historial de Luna pasa a tener 2 atenciones y debería tener 1), lo corrige
  con `deshacer()` y luego registra la atención en el historial correcto. Como `agregar` vacía la pila de rehacer,
  el registro equivocado ya no se puede rehacer.
- Reporte final: orden, horas y esperas de la mañana, y el historial actualizado de las siete mascotas.
- **Validación de seguridad:** `Recepcion.llamarSiguienteSeguro()` con la sala vacía muestra un mensaje y devuelve `null`
  (y `llamarSiguiente()` también devuelve `null` sin fallar).
- Los datos de la tabla del sábado no traen el nombre del tutor, el veterinario ni el costo: se registran como
  `"Tutor de <mascota>"`, `"Por asignar"` y `$0`.

### Pruebas (`node pruebas/manana.js`)
Las siete atenciones quedan en los historiales correctos (una por mascota, la suya), Luna no conserva la atención de Kira, todas las
listas mantienen `cabeza`, `cola` y `tamanio` correctos, y llamar con la sala vacía no falla.

### Tabla de estructuras del motor (v0.2)

| Estructura | Principio | Uso en Patitas | Operaciones principales y complejidad |
| :--- | :---: | :--- | :--- |
| `Nodo` | (pieza base) | Es el eslabón de la lista, la cola y la pila. | crear: O(1) |
| `ListaEnlazada` | **Secuencial** | Historial clínico de cada mascota, en orden cronológico. | `agregarAlFinal` O(1), `agregarAlInicio` O(1), `buscar` O(n), `insertarDespuesDe` O(n), `eliminar` O(n), `recorrer` O(n) |
| `Cola` | **FIFO** | Sala de espera: dos colas (urgencias y generales). | `encolar` O(1), `desencolar` O(1), `verFrente` O(1) |
| `Pila` | **LIFO** | Pilas de deshacer y de rehacer del editor. | `apilar` O(1), `desapilar` O(1), `verTope` O(1), `vaciar` O(1) |
| `RegistroClinico` | Índice (`Map`) de listas | Un historial por mascota. | `registrarAtencion` O(1), `obtenerHistorial` O(1), `costoTotal` O(n) |
| `Recepcion` | FIFO con prioridad (2 colas) | Urgencias antes que generales, por orden de llegada. | `registrarLlegada` O(1), `llamarSiguiente` O(1) |
| `Editor` | LIFO (dos pilas) | Corrige errores de registro. | `agregar` O(1), `eliminar` O(n), `deshacer` O(1)* / O(n), `rehacer` O(1)* / O(n) |

\* `deshacer` y `rehacer` tocan las pilas en O(1); revertir o reaplicar la acción cuesta O(1) si es agregar al final y O(n) si hay
que buscar el nodo en la lista (quitar una atención por identidad o reinsertarla en su posición).

### Resumen del día 2
| Reto | Qué construí | Estructura | Por qué |
| :---: | :--- | :--- | :--- |
| 5 | La sala de espera | `Cola` | El primero que llega es el primero que sale; `shift` de un arreglo cuesta O(n). |
| 6 | Urgencias primero | Dos `Cola` | Cada tipo conserva su orden de llegada y las urgencias pasan primero. |
| 7 | Deshacer y rehacer | Dos `Pila` | Lo último que se hizo es lo primero que se deshace. |
| 8 | La recepción completa | Todas juntas | Cada estructura resuelve la parte para la que es natural. |

---

# DÍA 3 - Recursión

## 9. El catálogo de servicios anidado (MiniReto 9)

El catálogo (`src/catalogo.js`) es una **estructura jerárquica**: cada categoría tiene `nombre`, `servicios` (con `nombre` y
`precio`) y `subcategorias`, que tienen **la misma forma**. Eso es lo que hace natural la recursión: para entender una
categoría hay que entender primero sus subcategorías, que son el mismo problema en pequeño.

### Diseño de cada función (hecho antes de programar)

| Función | Caso base | Reducción | Combinación |
| :--- | :--- | :--- | :--- |
| `contarServicios(categoria)` | Una categoría **sin subcategorías**: el ciclo no se ejecuta y solo cuenta sus propios servicios. (Es un caso base *implícito*.) | Llamar a la función con cada subcategoría. | `servicios propios + suma de lo que devuelve cada subcategoría` |
| `listarCatalogo(categoria, nivel)` | Categoría sin subcategorías: imprime su nombre y sus servicios y termina. | Llamar con cada subcategoría y `nivel + 1`. | No devuelve valor: lo que "combina" es el **orden** de impresión (primero la categoría, luego sus servicios, luego sus subcategorías) y la sangría `"  ".repeat(nivel)`. |
| `profundidad(categoria)` | Sin subcategorías: devuelve **1**. | Llamar con cada subcategoría. | `1 + el MÁXIMO de las profundidades de las subcategorías` |

No hay ciclos anidados de profundidad fija: el único ciclo recorre las subcategorías de **una** categoría, y la recursión
se ocupa de bajar de nivel. Por eso funcionan a cualquier profundidad.

### Pruebas (`node pruebas/catalogo.js`)
- `contarServicios(catalogo)` = **9** con el catálogo original; `contarServicios(Cirugías)` = 3; `contarServicios(Vacunas)` = 2.
- `profundidad(catalogo)` = **3** (Patitas > Consultas > Especializada).
- `listarCatalogo` muestra toda la jerarquía con sangría (2 espacios por nivel) y el precio con formato `$60.000`:

```
Patitas
  Consultas
    - Consulta general ($60.000)
    - Consulta a domicilio ($90.000)
    Especializada
      - Dermatología ($110.000)
      - Cardiología ($130.000)
  Cirugías
    Esterilización
      - Gata ($280.000)
      - Perra ($350.000)
    Limpieza dental
      - Con anestesia ($150.000)
  Vacunas
    - Rabia ($45.000)
    - Triple felina ($85.000)
```

### Se agrega una subcategoría sin cambiar el código
A una **copia** del catálogo se le agrega `Oftalmología` (con el servicio "Examen de fondo de ojo", $140.000) dentro de
`Especializada`. Sin tocar ninguna función:

| | Antes | Después |
| :--- | :---: | :---: |
| `contarServicios` | 9 | **10** |
| `profundidad` | 3 | **4** (Patitas > Consultas > Especializada > Oftalmología) |
| `listarCatalogo` | - | muestra Oftalmología con 3 niveles de sangría |

Las funciones se adaptan porque dependen de la **forma** de los datos y no de su tamaño ni de su profundidad.

### Traza de la pila de llamadas de `contarServicios(Cirugías)`
Cirugías: `servicios: []`, subcategorías: Esterilización (2 servicios) y Limpieza dental (1 servicio).

```
contarServicios(Cirugías)                         total = 0 (servicios propios)
│
├─ llamada 2: contarServicios(Esterilización)     total = 2 (Gata, Perra); no tiene subcategorías -> CASO BASE
│                                                  devuelve 2   (se saca de la pila)
│              total = 0 + 2 = 2
│
├─ llamada 3: contarServicios(Limpieza dental)    total = 1 (Con anestesia); CASO BASE
│                                                  devuelve 1   (se saca de la pila)
│              total = 2 + 1 = 3
│
└─ devuelve 3
```

Estado de la **pila de llamadas** (el tope a la derecha):

| Momento | Pila |
| :--- | :--- |
| Empieza | `[contar(Cirugías)]` |
| Entra a Esterilización | `[contar(Cirugías), contar(Esterilización)]` (profundidad máxima: 2) |
| Esterilización devuelve 2 | `[contar(Cirugías)]` |
| Entra a Limpieza dental | `[contar(Cirugías), contar(Limpieza dental)]` |
| Limpieza dental devuelve 1 | `[contar(Cirugías)]` |
| Termina | `[]` con resultado **3** |

La profundidad máxima de la pila es igual a la profundidad del catálogo recorrido: la memoria que usa la recursión crece
con los **niveles**, no con la cantidad de servicios.

---

## 10. Búsquedas, rutas y paquetes (MiniReto 10)

Cuatro funciones recursivas nuevas en `src/catalogo.js`, diseñadas con el mismo esquema (caso base, reducción, combinación).

| Función | Caso base | Reducción | Combinación |
| :--- | :--- | :--- | :--- |
| `buscarServicio(cat, nombre)` | El servicio está entre los propios de la categoría (se devuelve), o no hay subcategorías (`null`). | Buscar en cada subcategoría. | La **primera** respuesta distinta de `null` es la respuesta: **retorno temprano**, las demás ramas no se visitan. |
| `rutaDeServicio(cat, nombre)` | El servicio está en esta categoría: `[categoría, servicio]`. | Buscar la ruta en cada subcategoría. | Anteponer el nombre de esta categoría a la ruta de la subcategoría: `[cat.nombre, ...ruta]`. |
| `precioPaquete(cat)` | (usa `sumaServicios`) categoría sin subcategorías: suma de sus servicios. | Sumar cada subcategoría. | Suma total y **un único** 10 % de descuento al final. |
| `serviciosEnRango(cat, min, max)` | Categoría sin subcategorías: solo los propios en el rango. | Pedir el rango a cada subcategoría. | `concat` de los propios con los que devuelve cada subcategoría. |

### Resultados (`node pruebas/busquedas.js`, 19 comprobaciones OK)
- `buscarServicio`: encuentra servicios del primer nivel (Consulta general), del más profundo (Dermatología) y de otra rama (Gata); con uno inexistente devuelve `null`.
  Una prueba con una subcategoría "trampa" que lanza un error si se la toca confirma que la búsqueda **se detiene** al encontrar el servicio.
- `rutaDeServicio("Gata")` = `["Patitas", "Cirugías", "Esterilización", "Gata"]`; inexistente -> `null`.
- `precioPaquete(Cirugías)`: suma 280.000 + 350.000 + 150.000 = **780.000**, con 10 % de descuento = **702.000**.
- `serviciosEnRango(80.000, 150.000)` devuelve **5** servicios: Consulta a domicilio (90.000), Dermatología (110.000), Cardiología (130.000),
  Con anestesia (150.000) y Triple felina (85.000). Los límites son inclusivos.

### El error clásico del descuento
Si el 10 % se aplica **dentro** de cada llamada recursiva, el descuento se aplica una vez por cada nivel de categoría:
Esterilización (630.000 * 0,9 = 567.000), Limpieza dental (150.000 * 0,9 = 135.000) y, al subir, Cirugías vuelve a aplicar el 10 % sobre 702.000. Para Cirugías da **631.800** en lugar de **702.000**
(la prueba lo muestra). Por eso se separó una función auxiliar que **solo suma** (`sumaServicios`) y el descuento se aplica
**una sola vez** en `precioPaquete`, fuera de la recursión.

### Una corrección de mis pruebas
Dos valores esperados de mi primera versión de las pruebas estaban mal por un error de suma mía (no de las funciones): el total del
catálogo es 1.300.000 (no 1.585.000) y los servicios de hasta 100.000 son 4 (no 7). Verifiqué las cuentas a mano
(390.000 en Consultas + 780.000 en Cirugías + 130.000 en Vacunas) y se corrigieron las pruebas, no el código.

---

## 11. Recursión sobre la lista enlazada (MiniReto 11)

Una lista enlazada también es una estructura recursiva: **una lista es vacía (`null`) o es un nodo seguido de otra lista**.
Se agregaron a `ListaEnlazada` cuatro métodos recursivos, cada uno con una función interna que recibe el nodo:

| Método | Caso base | Reducción | Combinación |
| :--- | :--- | :--- | :--- |
| `contarRecursivo()` | `nodo === null` -> 0 | `nodo.siguiente` | `1 + contar(resto)` |
| `sumarRecursivo(obtenerValor)` | `nodo === null` -> 0 | `nodo.siguiente` | `valor(nodo.dato) + sumar(resto)` |
| `buscarRecursivo(condicion)` | `nodo === null` -> `null`, o el dato cumple (se devuelve) | `nodo.siguiente` | la respuesta del resto |
| `aArregloInversoRecursivo()` | `nodo === null` -> `[]` | `nodo.siguiente` | `[...inverso(resto), nodo.dato]` |

El orden inverso es lo que la recursión hace de forma natural: la lista es de un solo sentido, pero al volver de las llamadas
se recorre del último al primero, sin necesidad de una segunda lista ni de un arreglo auxiliar.
También se dejó `contarIterativo()` para comparar.

### El límite de la pila de llamadas (`node pruebas/recursionLista.js`, 10 comprobaciones OK)
Cada llamada recursiva deja un marco en la pila de llamadas hasta que las de más adentro terminan, así que la recursión gasta
memoria de pila proporcional al largo de la lista (O(n)). La pila tiene un tamaño limitado:

| Nodos | `contarRecursivo` | `contarIterativo` |
| ---: | :--- | :---: |
| 1.000 | OK | 1.000 |
| 5.000 | OK | 5.000 |
| 10.000 | OK | 10.000 |
| 20.000 | **RangeError: Maximum call stack size exceeded** | 20.000 |
| 50.000 | **RangeError** | 50.000 |
| 100.000 | **RangeError** | 100.000 |

(El umbral exacto depende de la versión de Node y del tamaño de cada marco; en esta máquina, con Node v26, el límite está entre 10.000 y 20.000 llamadas.)

Con 100.000 nodos la versión recursiva falla con `RangeError: Maximum call stack size exceeded` y la iterativa sigue funcionando; la lista
queda intacta después del error. El motor **no** optimiza la recursión de cola, así que no basta con escribirla "bien".

### Cuándo conviene cada una
| | Recursión | Iteración |
| :--- | :--- | :--- |
| Estructuras que son naturalmente anidadas (el catálogo de servicios, árboles) | **La mejor opción**: el código copia la forma de los datos y no necesita una pila propia. | Habría que manejar una pila a mano. |
| Una lista larga de largo desconocido (historiales, 100.000 turnos) | Riesgo de desbordar la pila. | **La más segura**: memoria constante. |
| Orden inverso o "al volver" | Muy corta. | Requiere una pila o un arreglo auxiliar. |

Regla práctica: la recursión es excelente para estructuras jerárquicas con profundidad pequeña (el catálogo tiene 3 niveles), pero
para recorrer secuencias que pueden crecer sin límite se usa un ciclo.

---

## 12. Patitas v1.0: cierre (MiniReto 12)

### Reorganización
Con `git mv` (para conservar el historial de cada archivo) se separó el código en dos carpetas:

- `src/estructuras/`: `Nodo`, `ListaEnlazada`, `Cola`, `Pila`. Son genéricas: no saben nada de mascotas.
- `src/dominio/`: `RegistroClinico`, `Recepcion`, `Editor`, `catalogo`, `datosClinicos`, `simulacion`, `reporte`. Usan las estructuras.

La regla es que **dominio usa estructuras, y nunca al revés**. Se corrigieron todos los `require` (de `./Pila` a `../estructuras/Pila`, etc.) y
las pruebas. Después de mover se volvieron a ejecutar las 11 baterías de pruebas, y todas pasaron igual que antes (sin cambios de comportamiento).
Las rutas de ejecución que se mencionan en los apartados anteriores de esta bitácora (`node src/reporte.js`) pasaron a ser `node src/dominio/reporte.js`.

### Demo y pruebas
- `node demo.js`: cinco secciones numeradas: 1) historiales (lista), 2) sala de espera (colas), 3) simulación y deshacer / rehacer (pilas),
  4) catálogo recursivo y 5) recursión sobre la lista y su límite.
- `node pruebas/todo.js`: ejecuta todas las baterías y escribe `OK` o `FALLA` por archivo: **11 baterías OK, 191 comprobaciones**. Falla con código de salida 1 si alguna falla.
  No incluye `comparacionCola.js` por ser una medición de más de un minuto.

### Qué aprendí en estas tres semanas de ejercicios
| Tema | Idea principal |
| :--- | :--- |
| Lista enlazada | Insertar al principio o al final es O(1) con `cabeza` y `cola`; para eliminar hace falta guardar el nodo **anterior**. Los casos borde (lista vacía, un solo nodo, la cola) son donde se rompen. |
| Cola | Con dos referencias (`frente`, `final`) todo es O(1); un arreglo con `shift` es O(n) y con 100.000 turnos tardó 54 s contra 74 ms. |
| Pila | Cada acción se guarda con lo necesario para revertirla; una acción nueva debe vaciar la pila de rehacer. |
| Recursión | Se diseña con caso base, reducción y combinación **antes** de programar; el descuento va fuera de la recursión. |
| Límites | La recursión gasta pila (O(n)); sobre secuencias largas se usa un ciclo. |
| Probar | Las pruebas también se equivocan: dos veces el error estaba en mi cuenta manual y no en el código (la espera de Simón y los totales del catálogo); la solución fue rehacer la cuenta, no ajustar el código. |

### Estado final
Los 12 MiniRetos están completos, con un commit por cada uno, y las versiones **v0.1** (MiniReto 4), **v0.2** (MiniReto 8) y **v1.0** (MiniReto 12) etiquetadas.
