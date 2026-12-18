// Catálogo de servicios de Patitas: categorías dentro de categorías (estructura jerárquica).
// Cada categoría tiene: nombre, servicios [{ nombre, precio }] y subcategorias [categoría...].
// Las funciones son RECURSIVAS: para entender una categoría, primero se entienden sus subcategorías.

const catalogo = {
    nombre: "Patitas",
    servicios: [],
    subcategorias: [
        {
            nombre: "Consultas",
            servicios: [
                { nombre: "Consulta general", precio: 60000 },
                { nombre: "Consulta a domicilio", precio: 90000 }
            ],
            subcategorias: [
                {
                    nombre: "Especializada",
                    servicios: [
                        { nombre: "Dermatología", precio: 110000 },
                        { nombre: "Cardiología", precio: 130000 }
                    ],
                    subcategorias: []
                }
            ]
        },
        {
            nombre: "Cirugías",
            servicios: [],
            subcategorias: [
                {
                    nombre: "Esterilización",
                    servicios: [
                        { nombre: "Gata", precio: 280000 },
                        { nombre: "Perra", precio: 350000 }
                    ],
                    subcategorias: []
                },
                {
                    nombre: "Limpieza dental",
                    servicios: [{ nombre: "Con anestesia", precio: 150000 }],
                    subcategorias: []
                }
            ]
        },
        {
            nombre: "Vacunas",
            servicios: [
                { nombre: "Rabia", precio: 45000 },
                { nombre: "Triple felina", precio: 85000 }
            ],
            subcategorias: []
        }
    ]
};

// Cuenta todos los servicios de la categoría y de todas sus subcategorías, a cualquier profundidad.
//   Caso base:   una categoría SIN subcategorías (el ciclo no se ejecuta) -> solo cuenta sus servicios.
//   Reducción:   cada subcategoría es un problema más pequeño del mismo tipo.
//   Combinación: servicios propios + suma de lo que devuelve cada subcategoría.
function contarServicios(categoria) {
    let total = categoria.servicios.length;
    for (const sub of categoria.subcategorias) {
        total += contarServicios(sub);
    }
    return total;
}

// Imprime el catálogo con sangría según el nivel de profundidad, mostrando el precio de cada servicio.
//   Caso base:   categoría sin subcategorías (solo se imprime ella y sus servicios).
//   Reducción:   cada subcategoría se imprime con nivel + 1.
//   Combinación: no devuelve nada: la "combinación" es el orden en que se imprimen las líneas.
function listarCatalogo(categoria, nivel = 0, imprimir = console.log) {
    imprimir("  ".repeat(nivel) + categoria.nombre);
    for (const servicio of categoria.servicios) {
        imprimir("  ".repeat(nivel + 1) + "- " + servicio.nombre + " ($" + servicio.precio.toLocaleString("es-CO") + ")");
    }
    for (const sub of categoria.subcategorias) {
        listarCatalogo(sub, nivel + 1, imprimir);
    }
}

// Cuántos niveles de categorías tiene el catálogo (la categoría raíz cuenta como nivel 1).
//   Caso base:   sin subcategorías -> 1.
//   Reducción:   cada subcategoría.
//   Combinación: 1 + la profundidad MÁXIMA entre las subcategorías.
function profundidad(categoria) {
    let maxSub = 0;
    for (const sub of categoria.subcategorias) {
        maxSub = Math.max(maxSub, profundidad(sub));
    }
    return 1 + maxSub;
}

// ---------------------------------------------------------------------------
// MiniReto 10: búsquedas, rutas y paquetes
// ---------------------------------------------------------------------------

// Devuelve el servicio con ese nombre, o null si no existe. Se detiene en cuanto lo encuentra.
//   Caso base:   lo encontré en esta categoría (retorno temprano) o no hay más subcategorías (null).
//   Reducción:   buscar en cada subcategoría.
//   Combinación: la primera respuesta que no sea null es la respuesta (no se sigue recorriendo).
function buscarServicio(categoria, nombre) {
    for (const servicio of categoria.servicios) {
        if (servicio.nombre === nombre) {
            return servicio;
        }
    }
    for (const sub of categoria.subcategorias) {
        const encontrado = buscarServicio(sub, nombre);
        if (encontrado !== null) {
            return encontrado;          // retorno temprano: las demás subcategorías ni se visitan
        }
    }
    return null;
}

// Devuelve la ruta completa hasta el servicio, por ejemplo
// ["Patitas", "Cirugías", "Esterilización", "Gata"], o null si no existe.
//   Caso base:   el servicio está en esta categoría -> [esta categoría, servicio].
//   Reducción:   buscar la ruta en cada subcategoría.
//   Combinación: anteponer el nombre de esta categoría a la ruta que devolvió la subcategoría.
function rutaDeServicio(categoria, nombre) {
    for (const servicio of categoria.servicios) {
        if (servicio.nombre === nombre) {
            return [categoria.nombre, servicio.nombre];
        }
    }
    for (const sub of categoria.subcategorias) {
        const ruta = rutaDeServicio(sub, nombre);
        if (ruta !== null) {
            return [categoria.nombre, ...ruta];
        }
    }
    return null;
}

// Suma recursiva de TODOS los servicios de la categoría y sus subcategorías (sin descuento).
// Es la función auxiliar: solo suma. El descuento se aplica fuera, una única vez.
//   Caso base:   categoría sin subcategorías -> la suma de sus servicios.
//   Combinación: servicios propios + suma de cada subcategoría.
function sumaServicios(categoria) {
    let total = 0;
    for (const servicio of categoria.servicios) {
        total += servicio.precio;
    }
    for (const sub of categoria.subcategorias) {
        total += sumaServicios(sub);
    }
    return total;
}

const DESCUENTO_PAQUETE = 0.10;

// Precio del paquete completo de una categoría: todos sus servicios con 10 % de descuento.
// El descuento se aplica UNA sola vez, al final, sobre el total ya sumado.
function precioPaquete(categoria) {
    return sumaServicios(categoria) * (1 - DESCUENTO_PAQUETE);
}

// Todos los servicios con precio entre min y max (ambos incluidos), en cualquier nivel.
//   Caso base:   categoría sin subcategorías -> solo los propios que estén en el rango.
//   Combinación: propios en rango + los que devuelve cada subcategoría.
function serviciosEnRango(categoria, min, max) {
    let encontrados = categoria.servicios.filter((s) => s.precio >= min && s.precio <= max);
    for (const sub of categoria.subcategorias) {
        encontrados = encontrados.concat(serviciosEnRango(sub, min, max));
    }
    return encontrados;
}

module.exports = {
    catalogo, contarServicios, listarCatalogo, profundidad,
    buscarServicio, rutaDeServicio, sumaServicios, precioPaquete, serviciosEnRango
};
