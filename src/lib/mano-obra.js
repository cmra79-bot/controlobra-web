// ---------------------------------------------------------------------------
// Datos de las páginas de MANO DE OBRA por oficio (/precios/mano-de-obra/…).
// Las reglas de qué precio va en qué oficio están en mano-obra-oficios.js.
// ---------------------------------------------------------------------------
import { fetchAll, fetchFamilias, agrupar, mediana, pesos, fmtHoy, ZONAS } from './precios.js'
import { OFICIOS, oficioDe, unidadTexto } from './mano-obra-oficios.js'

export { OFICIOS }

const anio = () => String(new Date().getFullYear())
const conAnio = (s) => (s || '').replaceAll('{anio}', anio())

// Todos los productos de mano de obra, agrupados por oficio (una sola vez por build).
let _porOficio = null
function porOficio() {
  _porOficio ??= (async () => {
    const [items, familias] = await Promise.all([fetchAll(), fetchFamilias()])
    const famNombre = new Map(familias.map((f) => [f.id, f.nombre]))
    const filas = items.filter((it) => it.tipo_recurso === 'MANO_OBRA')
    const mapa = new Map(OFICIOS.map((o) => [o.slug, []]))
    for (const it of filas) {
      const slug = oficioDe({ nombre: it.nombre, unidad: it.unidad, familia: famNombre.get(it.familia_id) })
      mapa.get(slug).push(it)
    }
    return mapa
  })()
  return _porOficio
}

// Un precio destacado: mediana de todos los precios (producto × zona) de los
// productos que coinciden, más la mediana por zona.
function calcularDestacado(d, productos) {
  const sel = productos.filter((p) => d.match.test(p.nombre || '') && (!d.unidad || (p.unidad || '').toUpperCase() === d.unidad))
  if (!sel.length) return null
  const vals = sel.flatMap((p) => Object.values(p.zonas))
  // Unidad más común entre los que coinciden (para la frase «por m²»).
  const cuenta = new Map()
  for (const p of sel) cuenta.set(p.unidad, (cuenta.get(p.unidad) || 0) + 1)
  const unidad = [...cuenta].sort((a, b) => b[1] - a[1])[0][0]
  return {
    etiqueta: d.etiqueta,
    precio: mediana(vals),
    min: Math.min(...vals),
    max: Math.max(...vals),
    unidad,
    unidadTexto: unidadTexto(unidad),
    n: sel.length,
    zonas: ZONAS.map((z) => ({ ...z, precio: mediana(sel.map((p) => p.zonas[z.id]).filter(Number.isFinite)) })),
  }
}

// Orden para mostrar (el de OFICIOS es el de las reglas, no el de interés).
const ORDEN = ['jornales', 'block', 'panete', 'pisos', 'pintura', 'plomeria', 'electricidad', 'acero',
  'encofrado', 'hormigon', 'techos-y-drywall', 'carpinteria', 'impermeabilizacion', 'excavacion',
  'exteriores', 'otros-trabajos']
const posicion = (slug) => { const i = ORDEN.indexOf(slug); return i < 0 ? ORDEN.length : i }

// Lista de oficios con su cantidad de precios (para el índice y los enlaces).
export async function getOficios() {
  const mapa = await porOficio()
  const out = []
  for (const o of OFICIOS) {
    const productos = agrupar(mapa.get(o.slug))
    if (!productos.length) continue
    const d1 = o.destacados.map((d) => calcularDestacado(d, productos)).find(Boolean) || null
    out.push({ slug: o.slug, nombre: o.nombre, emoji: o.emoji, n: productos.length, destacado: d1 })
  }
  return out.sort((a, b) => posicion(a.slug) - posicion(b.slug))
}

export async function getOficio(slug) {
  const def = OFICIOS.find((o) => o.slug === slug)
  if (!def) return null
  const mapa = await porOficio()
  const filas = mapa.get(slug)
  const productos = agrupar(filas).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  if (!productos.length) return null
  const destacados = def.destacados.map((d) => calcularDestacado(d, productos)).filter(Boolean)

  // Respuesta directa: los precios clave en una frase, con datos de este build.
  let respuesta = null
  if (destacados.length) {
    const partes = destacados.map((d) => `<strong>${d.etiqueta}</strong>, ${pesos(d.precio)} por ${d.unidadTexto}`)
    const lista = partes.length > 1 ? `${partes.slice(0, -1).join('; ')} y ${partes.at(-1)}` : partes[0]
    respuesta = `En República Dominicana, según la comunidad de Precios Obra: ${lista}.`
    if (def.porM2 && destacados[def.porM2.destacado]?.etiqueta === def.destacados[def.porM2.destacado].etiqueta) {
      const d = destacados[def.porM2.destacado]
      respuesta += ` Eso sale a unos <strong>${pesos(d.precio * def.porM2.factor)}</strong> ${def.porM2.texto}.`
    }
    respuesta += def.slug === 'jornales'
      ? ' Varía por zona y por la experiencia de cada persona.'
      : ' Es solo la mano de obra: los materiales van aparte.'
  }

  // Preguntas frecuentes: una por precio destacado, con la cifra viva.
  const faq = destacados.map((d) => {
    const zonas = d.zonas.filter((z) => Number.isFinite(z.precio)).map((z) => `${z.nombre} ${pesos(z.precio)}`).join(', ')
    const q = def.slug === 'jornales'
      ? `¿Cuánto cobra ${d.etiqueta} por ${d.unidadTexto} en RD?`
      : `¿Cuánto cobran por ${d.etiqueta.replace(/^(el|la|los|las) /, '')} en RD?`
    const rango = d.n > 1 && d.max > d.min ? ` El rango va de ${pesos(d.min)} a ${pesos(d.max)} según el tipo de trabajo.` : ''
    return { q, a: `Ronda <strong>${pesos(d.precio)} por ${d.unidadTexto}</strong> en República Dominicana (${zonas}).${rango}` }
  })

  // Otros oficios, para enlaces internos.
  const otros = (await getOficios()).filter((o) => o.slug !== slug)

  return {
    ...def,
    h1: conAnio(def.h1),
    seoTitle: conAnio(def.seoTitle),
    seoDesc: conAnio(def.seoDesc),
    productos,
    itemIds: filas.map((it) => it.id),
    destacados,
    respuesta,
    faq,
    otros,
    actualizado: fmtHoy(),
  }
}
