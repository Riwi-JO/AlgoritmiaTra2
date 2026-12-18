# Patitas - Motor de historias clínicas v0.1

Motor en JavaScript (Node.js) para la clínica veterinaria **Patitas** (Envigado). Las estructuras de datos se
implementan desde cero, sin usar estructuras ya hechas: nodos y listas enlazadas, y encima de ellas el registro clínico
de las mascotas.

## Qué es

Cada mascota tiene un **historial clínico**: una cadena de atenciones (`fecha`, `motivo`, `veterinario`, `costo`)
donde cada atención apunta a la siguiente. El motor permite registrar atenciones, corregir el historial sin romper la
cadena (buscar, insertar en medio, eliminar) y generar un reporte por mascota.

## Cómo ejecutarlo

Necesitas [Node.js](https://nodejs.org) (versión LTS). Desde la carpeta `patitas-motor`:

```bash
node src/reporte.js          # reporte de historiales de Lola, Toby y Mía
node pruebas/nodos.js        # nodos enlazados a mano
node pruebas/lista.js        # inserción y recorrido de la lista (6 casos)
node pruebas/casosBorde.js   # buscar, insertar en medio y eliminar (casos borde)
node pruebas/registro.js     # registro clínico y reporte
```

## Estructuras que contiene

| Archivo | Estructura | Para qué sirve |
| :--- | :--- | :--- |
| `src/Nodo.js` | `Nodo` | Pieza mínima: un dato y una referencia al siguiente. |
| `src/ListaEnlazada.js` | `ListaEnlazada` | Historial de una mascota: `cabeza`, `cola`, `tamanio`; agregar al inicio y al final en O(1), buscar, insertar después de, eliminar, recorrer. |
| `src/RegistroClinico.js` | `RegistroClinico` | Un historial (lista enlazada) por mascota, indexado con un `Map`. |
| `src/datosClinicos.js` | datos | Las atenciones digitalizadas hasta ahora. |
| `src/reporte.js` | reporte | Historiales, número de atenciones, costo total y última vacunación. |
| `bitacora.md` | documentación | Diagramas de nodos y flechas, casos borde, complejidades y tabla lista vs. arreglo. |
