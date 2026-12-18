# Patitas - Motor de historias clínicas v1.0

Motor en JavaScript (Node.js, sin dependencias) para la clínica veterinaria **Patitas**. Guarda los historiales clínicos de las
mascotas, ordena la sala de espera dando prioridad a las urgencias, permite deshacer y rehacer registros y organiza el catálogo
de servicios. Todas las estructuras (nodo, lista enlazada, cola y pila) están construidas a mano.

## Cómo ejecutarlo

Requiere Node.js. No hay que instalar nada.

```bash
node demo.js                   # demostración con cinco secciones numeradas
node pruebas/todo.js           # todas las pruebas, con OK / FALLA por archivo
node src/dominio/reporte.js    # reporte de historiales de Lola, Toby y Mía
node src/dominio/simulacion.js # simulación de la mañana del sábado, con error corregido
```

Pruebas individuales (cada una también se puede ejecutar sola): `pruebas/nodos.js`, `lista.js`, `casosBorde.js`, `registro.js`,
`cola.js`, `simulacion.js`, `pila.js`, `manana.js`, `catalogo.js`, `busquedas.js` y `recursionLista.js`.
`pruebas/comparacionCola.js` es una medición de rendimiento (cola contra `Array.shift`) y tarda más de un minuto con 100.000 turnos.

## Estructura del proyecto

```
patitas-motor/
├── demo.js                      demostración en cinco secciones
├── bitacora.md                  decisiones, diagramas, mediciones y errores (los 12 MiniRetos)
├── src/
│   ├── estructuras/             piezas genéricas, sin saber nada de veterinaria
│   │   ├── Nodo.js
│   │   ├── ListaEnlazada.js
│   │   ├── Cola.js
│   │   └── Pila.js
│   └── dominio/                 lo propio de la clínica
│       ├── RegistroClinico.js   un historial (lista enlazada) por mascota
│       ├── Recepcion.js         dos colas: urgencias y generales
│       ├── Editor.js            deshacer y rehacer con dos pilas
│       ├── catalogo.js          catálogo anidado y funciones recursivas
│       ├── datosClinicos.js     las 8 atenciones de ejemplo
│       ├── simulacion.js        la mañana del sábado
│       └── reporte.js           reporte de historiales
└── pruebas/
```

Las dependencias van en una sola dirección: `dominio` usa `estructuras`, nunca al revés.

## Qué estructura resuelve cada problema

| Problema | Estructura | Principio |
| :--- | :--- | :--- |
| Historial de una mascota, en orden cronológico | `ListaEnlazada` | Secuencial: insertar al inicio o al final en O(1) sin mover nada |
| Sala de espera | `Cola` (dos: urgencias y generales) | FIFO: el primero que llega es el primero que sale |
| Deshacer y rehacer | `Pila` (dos) | LIFO: lo último que se hizo es lo primero que se deshace |
| Servicios dentro de categorías dentro de categorías | Funciones **recursivas** | La estructura se contiene a sí misma |

## Complejidad de las operaciones

| Estructura | Operación | Tiempo |
| :--- | :--- | :---: |
| `ListaEnlazada` | `agregarAlInicio`, `agregarAlFinal` | O(1) |
| | `buscar`, `recorrer`, `aArreglo`, `indiceDe` | O(n) |
| | `insertarDespuesDe`, `insertarEnPosicion`, `eliminar` | O(n) (buscar el nodo anterior) |
| `Cola` | `encolar`, `desencolar`, `verFrente`, `estaVacia`, `tamanio` | O(1) |
| `Pila` | `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio`, `vaciar` | O(1) |
| `RegistroClinico` | `registrarAtencion`, `obtenerHistorial` | O(1) |
| | `costoTotal`, `ultimaVacunacion` | O(n) del historial |
| `Recepcion` | `registrarLlegada`, `llamarSiguiente` | O(1) |
| `Editor` | `agregar` | O(1) |
| | `eliminar`, `deshacer` / `rehacer` de una eliminación | O(n) |
| Catálogo | `contarServicios`, `profundidad`, `buscarServicio`, `rutaDeServicio`, `precioPaquete`, `serviciosEnRango` | O(s), con s = categorías y servicios del catálogo |
| Lista (recursivas) | `contarRecursivo`, `sumarRecursivo`, `buscarRecursivo`, `aArregloInversoRecursivo` | O(n) tiempo y **O(n) de pila** |

Comparación medida (bitácora, MiniReto 5): con 100.000 turnos, la `Cola` tarda unos 74 ms y un arreglo con `push` y `shift` más de 50 segundos,
porque `shift` mueve todos los elementos (O(n)) cada vez.

## Límites y supuestos

- **La recursión sobre listas se desborda** hacia los 10.000 - 20.000 nodos (`RangeError: Maximum call stack size exceeded`). Para
  secuencias largas se usan los métodos iterativos; la recursión se deja para estructuras anidadas poco profundas, como el catálogo.
- En la simulación del sábado los datos no traen el tutor, el veterinario ni el costo; se registran como `"Tutor de <mascota>"`, `"Por asignar"` y `$0`.
- Una urgencia que llega justo cuando termina una atención ya cuenta como llegada y pasa antes que las consultas generales.
- Los historiales se guardan en memoria: no hay persistencia en disco.

## Versiones

| Versión | MiniReto | Contenido |
| :--- | :---: | :--- |
| v0.1 | 4 | Nodo, lista enlazada y registro clínico con reporte |
| v0.2 | 8 | Cola, pila, recepción con urgencias, editor con deshacer y simulación |
| v1.0 | 12 | Catálogo recursivo, recursión sobre listas, reorganización en carpetas, demo y pruebas |
