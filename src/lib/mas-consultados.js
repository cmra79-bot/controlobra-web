// «Lo más consultado»: enlaces internos hacia páginas con muchas impresiones
// que Google tiene entre la posición 5 y 10 (Search Console, 25-nov→22-dic-2026).
// Se muestran en las páginas que mejor posicionan (material, block por
// espesor, índice de precios) para pasarles fuerza. Plan Google fase 6, punto 4
// (decisión de Carlos, 24-dic). Revisar la lista con cada revisión de Console:
// si una página sube a top 4, se cambia por la siguiente.
export const MAS_CONSULTADOS = [
  { href: '/precios/zinc/', titulo: 'Precio del zinc para techo', emoji: '🏠' },
  { href: '/precios/piso/', titulo: 'Precio del porcelanato y la cerámica', emoji: '🔲' },
  { href: '/precios/tinaco/', titulo: 'Cuánto cuesta un tinaco', emoji: '💧' },
  { href: '/precios/block-de-8/', titulo: 'Precio del block de 8"', emoji: '🧱' },
  { href: '/precios/block-de-6/', titulo: 'Precio del block de 6"', emoji: '🧱' },
  { href: '/precios/categoria/cementos-morteros/', titulo: 'Cementos y morteros', emoji: '🪣' },
  { href: '/guias/cuanto-cuesta-una-pared-de-block/', titulo: 'Cuánto cuesta una pared de block', emoji: '📐' },
  { href: '/guias/cuanto-cuesta-pintar-una-casa/', titulo: 'Cuánto cuesta pintar una casa', emoji: '🎨' },
]

// La lista sin la página actual (no enlazarse a sí misma).
export const masConsultadosSin = (ruta) => MAS_CONSULTADOS.filter((m) => m.href !== ruta)
