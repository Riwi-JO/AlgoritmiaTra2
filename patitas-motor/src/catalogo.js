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

module.exports = { catalogo, contarServicios, listarCatalogo, profundidad };
