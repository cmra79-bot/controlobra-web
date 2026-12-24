// ---------------------------------------------------------------------------
// Fuente de datos de las páginas de precios (SEO) de controlobra.ai
//
// LEE la API pública del ERP (app.controlobra.ai) en tiempo de BUILD y agrega
// los precios por producto y por zona. No escribe nada; el ERP no se modifica.
// Una sola fuente de verdad: la BD de Precios Obra.
// ---------------------------------------------------------------------------

const API_BASE = 'https://app.controlobra.ai/api/precios-obra'

// Desde el 4-nov-2026 el catálogo exige sesión (`/items`, `/proveedores`,
// `/calculadora-config`). El build entra con la clave `SEO_BUILD_KEY`: la misma
// variable que tiene el backend en DigitalOcean, cargada en Cloudflare Pages →
// Settings → Variables and Secrets (Production y Preview).
const CLAVE_SEO = (process.env.SEO_BUILD_KEY || '').trim()

// En el build de producción, quedarse sin datos tiene que ROMPER el build, no
// publicar páginas vacías. Cada lectura de abajo traga sus errores y devuelve
// `[]` — pensado para un mal momento de la red —, y eso hizo que entre el 4 y
// el 12-nov-2026 el sitio publicara "Todavía no hay precios…" en todas las
// páginas de material y borrara las 28 de categoría, sin que ningún build
// fallara. Con el build en rojo, Cloudflare Pages deja en línea el último
// deploy bueno. `CF_PAGES` lo define Cloudflare; en local solo se avisa.
const EN_BUILD_REAL = !!(process.env.CF_PAGES || process.env.CI)
function sinDatos(motivo) {
  console.error(`\n[precios] ✖ ${motivo}`)
  if (EN_BUILD_REAL) {
    console.error('[precios]   Build abortado para no publicar páginas sin precios.\n')
    process.exit(1)
  }
  console.error('[precios]   (build local: sigue, pero las páginas van a salir vacías)\n')
}

let _avisoAcceso = false
async function apiFetch(url) {
  const res = await fetch(url, CLAVE_SEO ? { headers: { 'x-seo-key': CLAVE_SEO } } : undefined)
  if ((res.status === 401 || res.status === 403) && !_avisoAcceso) {
    _avisoAcceso = true
    sinDatos(`HTTP ${res.status} en ${url} — ${CLAVE_SEO
      ? 'la SEO_BUILD_KEY de Cloudflare Pages no coincide con la del backend'
      : 'falta la variable SEO_BUILD_KEY en Cloudflare Pages'}`)
  }
  return res
}

// Zonas (ids fijos en la BD). Colores y nombres cortos para la UI.
export const ZONAS = [
  { id: 1, label: 'Norte', nombre: 'Cibao Norte', color: '#2A4FA0' },
  { id: 2, label: 'Sur', nombre: 'Sur', color: '#C24545' },
  { id: 3, label: 'Este', nombre: 'Este', color: '#1F8A5B' },
]

// Catálogo de materiales que tendrán página propia. Cada uno define cómo
// consultar el catálogo real (uno o varios términos de búsqueda) y su copy SEO.
// El slug es la URL: /precios/<slug>.
export const MATERIALES = [
  {
    slug: 'cemento',
    nombre: 'Cemento',
    queries: ['cemento gris', 'cemento blanco'],
    variantes: [
      { key: 'gris', match: /gris/i, etiqueta: 'Cemento gris (94 lb)' },
      { key: 'blanco', match: /blanco/i, etiqueta: 'Cemento blanco (40 kg)' },
    ],
    emoji: '🧱',
    unidad: 'funda',
    // 18-oct-2026 · misma lógica que block: vender la herramienta, no el dato.
    h1: 'Calculadora de cemento: cuántas fundas necesitas y precio por zona en RD',
    // 12-dic-2026 · Plan Google fase 6 (CTR), segunda página tras block.
    // Base 22-nov→11-dic: 6,24k impresiones, CTR 0,5 %, posición 5,2.
    // Revisar ~2-ene-2027 en Search Console (coincidencia exacta de la página).
    seoTitle: 'Precio del cemento en RD: funda gris y blanco por zona | Precios Obra',
    seoDesc: 'Cuánto cuesta la funda de cemento gris (94 lb) y blanco hoy en cada zona de RD, cuántas fundas lleva 1 m³ de concreto y cuánto te sale. Compara suplidores gratis. Actualizado {mes}.',
    intro: 'Precio de la funda de cemento gris y blanco en República Dominicana, por zona (Cibao Norte, Sur y Este) y por presentación, según los reportes de la comunidad de Precios Obra. El cemento es el material líder de toda obra: representa más del 90% del uso en construcción.',
    porque: 'El precio de la funda de cemento en RD depende de la zona (el flete lo encarece lejos de las plantas del Cibao y el Gran Santo Domingo), la presentación (gris de 94 lb, blanco de 40 kg) y el volumen de compra: comprar por palé o camión baja el precio por funda entre 5% y 12%.',
    // "cuanto cuesta una funda de cemento en rd" — 26 impresiones, posición 10.9
    // (a un puesto de página 1).
    preguntaClave: '¿Cuánto cuesta una funda de cemento en RD?',
    rendimiento: {
      pregunta: '¿Cuántos m³ de concreto vas a vaciar?',
      unidadEntrada: 'm³', porUnidad: 8, nombreSalida: 'fundas', decimales: 0,
      nota: 'Estimado con 8 fundas por m³ de concreto estructural. No incluye arena, grava ni mano de obra.',
    },
    respuesta: 'Una <strong>funda de cemento</strong> cuesta <strong>{tipico}</strong> en República Dominicana, en un rango de {min} a {max} según sea gris (94 lb) o blanco (40 kg), la zona y el volumen de compra. Comprando por <strong>palé</strong> el precio por funda baja entre un 5% y un 12%.',
    notaTitulo: 'Precio del cemento por funda y por palé',
    // {v_gris}/{v_blanco} se interpolan con la mediana real del build.
    nota: 'El <strong>cemento</strong> es el material líder de toda obra en RD: representa más del <strong>90% del uso</strong> en construcción. Se vende por <strong>funda (saco)</strong>: el <strong>cemento gris</strong> viene en fundas de <strong>94 libras (~42.6 kg)</strong> y el <strong>cemento blanco</strong> en fundas de <strong>40 kg</strong>. Según la comunidad, la funda de <strong>cemento gris</strong> ronda {v_gris} y la de <strong>cemento blanco</strong>, {v_blanco}. Comprar por <strong>palé</strong> baja el precio por funda entre 5% y 12%.',
    faq: [
      { q: '¿A cómo está la funda de cemento gris en RD?', a: 'La funda de <strong>cemento gris de 94 lb</strong> ronda {v_gris} en República Dominicana, según los reportes de la comunidad. El precio varía por zona, marca y volumen (por palé sale más barato).' },
      // Estas tres van con la frase EXACTA que la gente busca. Search
      // Console (14-sep-2026): "cuánto cuesta una funda de cemento" 248+145
      // impresiones y "precio del cemento en RD" 242, ambas en posición
      // 9-10, sin la frase literal en el FAQ (solo teníamos "a cómo está").
      { q: '¿Cuánto cuesta una funda de cemento en RD?', a: 'Una funda de cemento cuesta {tipico} en República Dominicana, entre {min} y {max} según sea gris (94 lb) o blanco (40 kg), la zona y el volumen de compra.' },
      { q: '¿Cuál es el precio del cemento en RD?', a: 'El precio de la funda de cemento en RD ronda {tipico}, entre {min} (gris) y {max} (blanco), según la zona y si comprás por unidad o por palé.' },
      { q: '¿Cuántas libras tiene una funda de cemento?', a: 'La funda de <strong>cemento gris</strong> tiene <strong>94 libras</strong> (~42.6 kg), y la de <strong>cemento blanco</strong>, <strong>40 kg</strong> (unas 88 libras). Es la presentación estándar en RD.' },
      { q: '¿Cuánto pesa una funda de cemento?', a: 'La funda de <strong>cemento gris</strong> pesa <strong>94 libras (~42.6 kg)</strong> y la de <strong>cemento blanco</strong>, <strong>40 kg</strong>. Es la presentación estándar en RD.' },
      { q: '¿Cuál es la diferencia entre cemento gris y blanco?', a: 'El <strong>cemento gris</strong> es el de uso estructural general (concreto, morteros) y el más económico. El <strong>cemento blanco</strong> se usa para acabados, juntas y decoración, y cuesta bastante más por funda.' },
      { q: '¿Cuántas fundas de cemento lleva 1 m³ de concreto?', a: 'Un m³ de concreto estructural lleva aproximadamente <strong>7 a 9 fundas</strong> de cemento gris, más arena y grava.' },
    ],
  },
  {
    slug: 'varilla',
    nombre: 'Varilla de acero',
    queries: ['varilla'],
    emoji: '🔩',
    unidad: 'quintal',
    // 18-oct-2026 · misma lógica: la IA ya da el precio, el h1 vende la herramienta.
    h1: 'Varilla de acero en RD: precio por quintal y calculadora de cuánto acero lleva tu obra',
    // 24-dic-2026 · Plan Google fase 6 (CTR), decisión de Carlos (puntos 1–4).
    // Base 25-nov→22-dic: 10.800 impr., CTR 1,3 %, pos 4,0. Casi todas las
    // consultas son por QUINTAL («precio del quintal de varilla en rd» 162
    // impr. a 0,6 %), así que el título arranca con esa palabra.
    seoTitle: 'Quintal de varilla en RD: precio de 3/8", 1/2" y 5/8" hoy | Precios Obra',
    seoDesc: 'A cómo está el quintal de varilla hoy en cada zona de RD: precio por qq, libra y unidad de 3/8", 1/2" y 5/8", y cuánto acero lleva tu obra. Compara suplidores gratis. Actualizado {mes}.',
    intro: 'Precio de la varilla de acero de refuerzo en República Dominicana, por quintal (qq), por libra y por unidad, y por zona (Cibao Norte, Sur y Este). La varilla de acero es uno de los insumos que más pesa en el costo de una estructura, y en RD se cotiza sobre todo por quintal.',
    porque: 'El precio de la varilla de acero en RD sigue de cerca el acero internacional y el dólar, y varía por calibre (3/8", 1/2", 5/8"), por grado (40 o 60), por zona y por cantidad. La varilla se vende por quintal (peso) y por unidad (varillas de 20 pies), así que conviene comparar el precio por quintal y por libra antes de comprar. Además de la varilla, el acero incluye las mallas electrosoldadas (para losas de techo y pisos) y los perfiles metálicos.',
    // "a cómo está el quintal de varilla" (31, pos 11.1) y "precio del quintal
    // de varilla" (30, pos 11.4): ambas en página 2, a un empujón de la 1.
    preguntaClave: '¿A cómo está el quintal de varilla en RD?',
    respuesta: 'El <strong>quintal (qq) de varilla de acero</strong> está en <strong>{tipico}</strong> en República Dominicana, con un rango de {min} a {max} según el calibre (3/8", 1/2", 5/8"), el grado (40 o 60) y la zona. Como un <strong>quintal son 100 libras</strong>, la libra de acero sale a la centésima parte de ese precio.',
    notaTitulo: 'Precio de la varilla de acero por quintal (qq) y por libra',
    nota: 'En República Dominicana el <strong>acero</strong> y la <strong>varilla</strong> se cotizan sobre todo por <strong>quintal (qq)</strong> —una medida de peso— y también por <strong>unidad</strong> (varillas de 20 pies). Un <strong>quintal equivale a 100 libras (lb)</strong> y a unos <strong>45.4 kg</strong>. Con el precio reportado por la comunidad —alrededor de <strong>RD$3,300 por quintal</strong> para la varilla de acero grado 40-60— la <strong>libra de acero</strong> sale a unos <strong>RD$33</strong>. Los calibres más usados en RD son 3/8", 1/2" y 5/8", en grado 40 y 60.',
    faq: [
      { q: '¿A cómo está el quintal de varilla de acero en RD?', a: 'La varilla de acero grado 40-60 se cotiza alrededor de <strong>RD$3,300 por quintal (qq)</strong> en República Dominicana, según los reportes de la comunidad de Precios Obra. Como un quintal tiene 100 libras, la <strong>libra de acero</strong> sale a unos <strong>RD$33</strong>.' },
      { q: '¿Cuántas libras tiene un quintal de acero?', a: 'Un <strong>quintal (qq)</strong> equivale a <strong>100 libras (lb)</strong> y a aproximadamente <strong>45.36 kg</strong>. Es la unidad de peso más usada para vender el acero y la varilla en República Dominicana.' },
      { q: '¿Cómo se vende la varilla de acero en República Dominicana?', a: 'La varilla de acero en RD se vende por <strong>quintal</strong> (por peso) y por <strong>unidad</strong> (varillas de 20 pies). Los calibres más usados son <strong>3/8", 1/2" y 5/8"</strong>, en grado 40 y 60. El precio varía por calibre, grado, zona y cantidad.' },
      { q: '¿Cuánto pesa una varilla de acero?', a: 'El peso depende del calibre: una varilla de 3/8" de 20 pies pesa alrededor de <strong>7.5 libras</strong>; una de 1/2", unas <strong>13.4 libras</strong>; y una de 5/8", cerca de <strong>20.9 libras</strong>. Por eso el acero se compra por quintal (100 libras).' },
      { q: '¿A cómo está la malla electrosoldada en RD?', a: 'La <strong>malla electrosoldada de acero</strong> (para losas y contrapisos) va desde unos <strong>RD$17,000 hasta RD$30,000 por rollo</strong>, según el calibre (D2.90, D2.70…) y el tamaño del rollo. Se usa en la <strong>losa de techo</strong> y en pisos.' },
    ],
  },
  {
    slug: 'arena',
    nombre: 'Arena',
    queries: ['arena'],
    // "lavada" apunta específicamente a la arena de banco/río (Itabo, grano
    // grueso) — no a "arena azul lavada triturada", que es otro producto y
    // casi el doble de precio; mezclarlas inflaba la variante sin avisar.
    variantes: [
      { key: 'lavada', match: /itabo|grano grueso/i, etiqueta: 'Arena lavada (banco/río)' },
      { key: 'fina', match: /pa[ñn]ete|fina/i, etiqueta: 'Arena fina de pañete' },
    ],
    emoji: '⛰️',
    unidad: 'm³',
    // 18-oct-2026 · herramienta > dato.
    h1: 'Arena en RD: precio por m³ y calculadora de cuánta arena lleva tu concreto',
    seoTitle: '¿A cómo está el metro de arena en RD? Calculadora + precio · {mes}',
    seoDesc: 'Calcula cuántos m³ de arena necesitas para tu concreto y cuánto te sale en RD$. Precio de arena lavada y fina por zona, con comparador. Datos de la comunidad.',
    intro: 'Precio de la arena de construcción en RD por tipo (lavada, fina, gruesa) y por zona, según los reportes de la comunidad. La arena es la base para preparar el concreto y los morteros en obra; se cotiza por metro cúbico (m³) puesto en sitio.',
    porque: 'El precio de la arena en RD lo define sobre todo el transporte: mientras más lejos esté la obra del banco de arena o del río, más sube el flete. También cambia por tipo (fina, gruesa, de río o lavada) y por el volumen del pedido.',
    // "precio del metro de arena en república dominicana" — 31 impr, pos 7.7, 0 clics.
    preguntaClave: '¿A cómo está el metro de arena en República Dominicana?',
    rendimiento: {
      pregunta: '¿Cuántos m³ de concreto vas a vaciar?',
      unidadEntrada: 'm³', porUnidad: 0.5, nombreSalida: 'm³ de arena', decimales: 1,
      nota: 'Estimado con 0.5 m³ de arena por m³ de concreto. No incluye cemento, grava ni flete.',
    },
    respuesta: 'El <strong>metro cúbico (m³) de arena</strong> está en <strong>{tipico}</strong> puesto en obra en República Dominicana, entre {min} y {max} según el tipo (lavada, fina de pañete o gruesa), la zona y sobre todo el flete desde el banco de arena. Para <strong>1 m³ de concreto</strong> se usan unos <strong>0.5 m³ de arena</strong>.',
    notaTitulo: 'Precio de la arena lavada por m³ y cuánta lleva el concreto',
    // {v_lavada}/{v_fina} se interpolan con la mediana real del build.
    nota: 'La <strong>arena</strong> es la base para preparar el <strong>concreto</strong> y los morteros en obra. Se vende por <strong>metro cúbico (m³)</strong> puesto en obra. Según la comunidad, la <strong>arena lavada</strong> ronda {v_lavada} el m³ y la <strong>arena fina de pañete</strong>, {v_fina}. Para <strong>1 m³ de concreto</strong> se usa aproximadamente <strong>0.5 m³ de arena</strong>, más grava y cemento.',
    faq: [
      { q: '¿A cómo está el metro cúbico de arena en RD?', a: 'El m³ de <strong>arena lavada</strong> ronda {v_lavada} en República Dominicana, según la comunidad. La arena fina de pañete cuesta un poco más ({v_fina}/m³). Varía por zona y por el flete.' },
      { q: '¿Qué arena se usa para el concreto?', a: 'Para <strong>concreto</strong> se usa <strong>arena lavada o gruesa</strong>; para <strong>pañete y acabados</strong>, arena fina. La arena de río lavada da mejor resistencia al concreto.' },
      { q: '¿Cuánta arena lleva 1 m³ de concreto?', a: 'Un m³ de concreto estructural lleva aproximadamente <strong>0.5 m³ de arena</strong> y <strong>0.8 m³ de grava</strong>, más 7 a 9 fundas de cemento.' },
    ],
  },
  {
    slug: 'gravilla',
    nombre: 'Grava y gravilla',
    queries: ['grava', 'gravilla'],
    variantes: [
      { key: 'g38', match: /3\/8/, etiqueta: 'Grava/gravilla de 3/8"' },
      { key: 'g34', match: /3\/4/, etiqueta: 'Grava de 3/4"' },
    ],
    emoji: '🪨',
    unidad: 'm³',
    // 18-oct-2026 · herramienta > dato.
    h1: 'Grava y gravilla en RD: precio por m³ y calculadora para tu concreto',
    seoTitle: '¿A cómo está el metro de grava en RD? Calculadora + precio · {mes}',
    seoDesc: 'Calcula cuántos m³ de grava necesitas para tu concreto y cuánto te sale en RD$. Precio de grava 3/8", 1/2" y 3/4" por zona. Datos de la comunidad.',
    intro: 'Precio de la grava y gravilla para concreto en RD por tipo y por zona, según los reportes de la comunidad. Son el agregado grueso base del concreto; se cotizan por metro cúbico (m³) puesto en obra.',
    porque: 'Como todo agregado pétreo, el precio de la grava en RD depende del transporte desde la cantera, del tamaño del árido y del volumen del pedido. En zonas turísticas del Este suele ser algo más alto por la demanda.',
    // "precio del metro de grava en república dominicana" — 27 impr, pos 4.2,
    // y de las pocas que sí convierten (2 clics).
    preguntaClave: '¿A cómo está el metro de grava en República Dominicana?',
    rendimiento: {
      pregunta: '¿Cuántos m³ de concreto vas a vaciar?',
      unidadEntrada: 'm³', porUnidad: 0.8, nombreSalida: 'm³ de grava', decimales: 1,
      nota: 'Estimado con 0.8 m³ de grava por m³ de concreto. No incluye cemento, arena ni flete.',
    },
    respuesta: 'El <strong>metro cúbico (m³) de grava</strong> está en <strong>{tipico}</strong> puesto en obra en República Dominicana, entre {min} y {max} según el tamaño del árido (3/8" para gravilla, 1/2" a 3/4" para grava), la zona y el flete desde la cantera. Para <strong>1 m³ de concreto</strong> se usan unos <strong>0.8 m³ de grava</strong>.',
    notaTitulo: 'Precio de la grava por m³ y cuánta lleva el concreto',
    // {v_g38}/{v_g34} se interpolan con la mediana real del build.
    nota: 'La <strong>grava y gravilla</strong> son el <strong>agregado grueso</strong> para el <strong>concreto</strong>. Se venden por <strong>metro cúbico (m³)</strong>. Según la comunidad, la grava triturada de 3/8" ronda {v_g38} el m³ y la de 3/4", {v_g34}. Para <strong>1 m³ de concreto</strong> se usa aproximadamente <strong>0.8 m³ de grava</strong>, más arena y cemento.',
    faq: [
      { q: '¿A cómo está el metro cúbico de grava en RD?', a: 'El m³ de <strong>grava triturada</strong> ronda {v_g38} (3/8") a {v_g34} (3/4") en RD, según la comunidad. Varía por tamaño del árido, zona y flete.' },
      { q: '¿Qué diferencia hay entre grava y gravilla?', a: 'La <strong>gravilla</strong> es de menor tamaño (3/8"), ideal para concretos finos y losas; la <strong>grava</strong> (1/2" a 3/4") se usa en concreto estructural. Ambas son agregado grueso.' },
      { q: '¿Cuánta grava lleva 1 m³ de concreto?', a: 'Un m³ de concreto lleva aproximadamente <strong>0.8 m³ de grava</strong>, junto a 0.5 m³ de arena y 7 a 9 fundas de cemento.' },
    ],
  },
  {
    slug: 'block',
    nombre: 'Block de hormigón',
    queries: ['block', 'bloque'],
    emoji: '🧱',
    unidad: 'unidad',
    // 18-oct-2026 · h1 + title + desc reescritos.
    //
    // PROBLEMA: 472 impresiones → 3 clics (0.6%) en 24h. Google AI Overview
    // ya da el precio por espesor con rangos, usando NUESTROS datos. El snippet
    // orgánico dice lo mismo que la IA de arriba → no hay razón para hacer clic.
    //
    // CAMBIO: el h1 ahora vende la HERRAMIENTA (calculadora + comparador por
    // zona), no el dato. Google suele usar el h1 como title del snippet cuando
    // lo considera más relevante que el <title>. Si muestra "Calculadora de
    // blocks" en vez de "Precio del block", el usuario ve algo que la IA NO le
    // dio y tiene razón para entrar.
    //
    // El seoTitle mantiene la pregunta clave ("¿A cómo está el block?") para
    // que Google la use si prefiere el <title>, pero ahora agrega "calculadora"
    // como gancho. El seoDesc promete la herramienta interactiva.
    h1: 'Calculadora de blocks: cuántos necesitas y cuánto te cuestan en RD',
    // 22-nov-2026 · plan Google Fase 6 (CTR), primera página de la lista.
    // Base (Search Console, 20-ago a 19-nov): 55.332 impresiones, CTR 0,6%.
    // El título anterior pasaba de 90 caracteres con la marca y Google lo
    // cortaba: ahora entra entero (~60) y nombra los tres espesores, que es lo
    // que la gente compara. La descripción promete lo que el resultado de
    // Google no da: la cuenta de la pared y el precio por zona y suplidor.
    // Medir 2–3 semanas sin tocar nada más de esta página (revisar ~12-dic).
    seoTitle: 'Precio del block en RD: 4", 6" y 8" por zona | Precios Obra',
    seoDesc: 'Cuánto cuesta el block de 4, 6 y 8 pulgadas hoy en cada zona de RD, cuántos lleva 1 m² de pared y cuánto te sale. Compara suplidores gratis. Actualizado {mes}.',
    intro: 'Precio del block de hormigón en RD por espesor (4", 6", 8") y por zona, según los reportes de la comunidad. El block es el material principal para levantar muros y paredes; se cotiza por unidad puesto en obra o en fábrica.',
    porque: 'El precio del block en RD varía por espesor (4", 6", 8"), por resistencia y por zona. El transporte pesa mucho porque es un material voluminoso; comprar en la bloquera más cercana suele salir más barato que traerlo de lejos.',
    // Consultas reales que traen el volumen (Search Console, 3 meses):
    // "cuanto cuesta un block en rd" 209 · "a como esta el block en rd" 125 ·
    // "precio del block de 6 en rd" 185 · "de 4" 42 · "de 8" 32.
    preguntaClave: '¿Cuánto cuesta un block en República Dominicana?',
    factorM2: 12.5,   // blocks de 8"x16" por m² de pared
    // Mini-calculadora de la página. Los rendimientos son los que el propio
    // contenido ya afirma (no se inventa ninguno nuevo).
    rendimiento: {
      pregunta: '¿Cuántos m² de pared vas a levantar?',
      unidadEntrada: 'm²', porUnidad: 12.5, nombreSalida: 'blocks', decimales: 0,
      nota: 'Incluye un 5% extra por roturas. No incluye el mortero de pega ni la mano de obra.',
      extra: 1.05,
    },
    respuesta: 'Un <strong>block de hormigón</strong> cuesta <strong>{tipico} por unidad</strong> en República Dominicana, con precios que van de {min} a {max} según el espesor (4", 6" u 8"), la zona y la cantidad que compres. Para <strong>1 m² de pared</strong> se necesitan unos <strong>12.5 blocks</strong>, así que el metro cuadrado de pared en block sale alrededor de <strong>{m2}</strong> solo en material.',
    notaTitulo: 'Precio del block de 4", 6" y 8" y cuántos por m²',
    // Sin números fijos: {espesor4}/{espesor5}/{espesor6}/{espesor8} se
    // interpolan con la mediana real del build (ver interpolarEspesor()).
    nota: 'El <strong>block de hormigón</strong> es el material principal para levantar <strong>muros y paredes</strong> en RD. Los espesores más usados son <strong>4", 6" y 8"</strong>. Según la comunidad, el block industrial ronda {espesor4} (4"), {espesor6} (6") y {espesor8} (8") por unidad — más abajo está el desglose completo. Para levantar <strong>1 m² de pared</strong> se necesitan aproximadamente <strong>12.5 blocks</strong> de 8"x16", más el mortero de pega.',
    // {espesorN} se interpolan con la mediana real del build (interpolarEspesor()).
    faq: [
      { q: '¿A cómo está el block en RD?', a: 'El block de hormigón está entre <strong>RD$45 y RD$65 pesos dominicanos</strong> por unidad en República Dominicana según el espesor, la zona y la cantidad. En la tabla de abajo está el precio actualizado de cada medida por zona.' },
      { q: '¿A cómo está el block de 6" en RD?', a: 'El block industrial de 6" ronda {espesor6} <strong>pesos dominicanos</strong> por unidad en República Dominicana, según la comunidad. El de 4" ronda {espesor4} y el de 8", {espesor8}. Varía por zona, resistencia y cantidad.' },
      { q: '¿A cómo está el block de 4" en RD?', a: 'El block de 4" x 8" x 16" es el más económico: ronda {espesor4} por unidad. Se usa sobre todo para <strong>divisiones internas</strong>, no para muros de carga.' },
      { q: '¿A cómo está el block de 8" en RD?', a: 'El block de 8" x 8" x 16" es el de mayor espesor de uso común y por eso el más caro de los tres: ronda {espesor8} por unidad. Se usa en <strong>muros de carga, contención y linderos</strong>.' },
      // "cuánto cuesta un ciento de block" 132 impresiones (Search Console
      // 14-sep-2026, 9 variantes), sin cubrir — la gente cotiza por ciento
      // (así vende la bloquera), no solo por unidad.
      { q: '¿Cuánto cuesta un ciento de block en RD?', a: 'Un ciento (100 unidades) de block cuesta aproximadamente {ciento} en República Dominicana, según el espesor y la zona — es el precio por unidad ({tipico}) multiplicado por 100. Comprando al por mayor en la bloquera suele salir más barato.' },
      { q: '¿Cuántos blocks se necesitan por metro cuadrado de pared?', a: 'Para <strong>1 m² de pared</strong> con block de 8"x16" se necesitan aproximadamente <strong>12.5 blocks</strong>, más el mortero de pega. Conviene sumar un 5% extra por roturas.' },
      { q: '¿Qué espesor de block conviene usar?', a: 'El <strong>block de 6"</strong> es el más usado para muros de carga y fachadas; el de <strong>4"</strong> para divisiones internas; y el de <strong>8"</strong> para muros de mayor resistencia o de contención.' },
      { q: '¿Se escribe "block" o "blok"?', a: 'La forma correcta en español es <strong>block</strong> (del inglés "block"), aunque también se ve escrito "blok" o "bloc". Es el mismo material: el bloque de hormigón para levantar paredes.' },
      // Estas tres van con la frase EXACTA que la gente escribe. Search Console
      // (10-sep-2026): "cuánto cuesta/vale block" son 1.269 impresiones y "a
      // cómo está block" 1.146 —2.415 en total— en posición ~8 con casi cero
      // clics, y el FAQ solo tenía la variante "a cómo está". Un buscador real
      // mostró una caja "¿Qué precio tiene un bloque?" para esta familia que
      // hoy gana OTRA página, no la nuestra: la pregunta no estaba escrita acá
      // con esas palabras. El FAQ no baja el CTR como Product/Offer —solo
      // Product reveló el precio en el resultado—, así que no hay riesgo en
      // sumar cobertura.
      { q: '¿Cuánto cuesta un block en RD?', a: 'Un block de hormigón cuesta <strong>{tipico} por unidad</strong> en República Dominicana, en un rango de {min} a {max} según el espesor (4", 6" u 8"), la zona y la cantidad. En la tabla de abajo está el precio actualizado de cada medida.' },
      { q: '¿Cuánto vale un block?', a: 'Un block de hormigón vale <strong>{tipico}</strong> en República Dominicana, según la comunidad de Precios Obra. El precio va de {min} (4") a {max} (8") según el espesor, la zona y si comprás por unidad o al por mayor.' },
      { q: '¿Qué precio tiene un block?', a: 'El precio de un block de hormigón en RD ronda <strong>{tipico}</strong> por unidad, entre {min} y {max} según el espesor (4", 6" u 8"), la zona y la cantidad que compres.' },
    ],
  },
  {
    slug: 'pintura',
    nombre: 'Pintura',
    queries: ['pintura'],
    emoji: '🎨',
    unidad: 'galón',
    h1: 'Precio de la pintura en República Dominicana',
    seoTitle: 'Precio de la pintura en RD 2026 · galón de pintura acrílica por zona',
    seoDesc: 'Precio de la pintura acrílica en República Dominicana por galón y por zona. Cuánto rinde y cuánta necesitás. Datos de Precios Obra.',
    intro: 'Precio de la pintura de construcción en RD por tipo (acrílica, esmalte, selladores) y por zona, según los reportes de la comunidad. La pintura es uno de los acabados más cotizados para paredes y fachadas; se cotiza por galón o cubeta.',
    porque: 'El precio de la pintura en RD depende del tipo (acrílica, esmalte, selladora), la calidad y el rendimiento por galón. Una pintura más cara suele rendir más metros cuadrados por galón, así que conviene comparar el costo por m² pintado, no solo el del envase.',
    notaTitulo: 'Precio del galón de pintura y cuánto rinde',
    // {min}/{max} salen del rango real del build (todosLosPrecios de esta
    // página), no de un rango fijo que envejece.
    nota: 'La <strong>pintura</strong> es uno de los acabados más cotizados para <strong>paredes y fachadas</strong> en RD. Se vende por <strong>galón</strong> y por <strong>cubeta (5 galones)</strong>. Según la comunidad, el galón de <strong>pintura acrílica</strong> ronda entre {min} y {max}. Un galón rinde aproximadamente <strong>30 a 40 m² por mano</strong>; para dos manos (lo recomendado), calculá un galón cada 15 a 20 m².',
    faq: [
      { q: '¿A cómo está el galón de pintura acrílica en RD?', a: 'El galón de <strong>pintura acrílica</strong> ronda entre {min} y {max} en RD, según la comunidad. Las líneas premium y las de fachada cuestan más.' },
      { q: '¿Cuánto rinde un galón de pintura?', a: 'Un galón rinde aproximadamente <strong>30 a 40 m² por mano</strong>. Para dos manos (lo recomendado), un galón cubre unos <strong>15 a 20 m²</strong>.' },
      { q: '¿Cuánta pintura necesito para una casa?', a: 'Depende del área de pared. Como referencia, para dos manos calculá 1 galón cada 15 a 20 m² de pared, y sumá un 10% extra para retoques.' },
    ],
  },
  {
    slug: 'madera',
    nombre: 'Madera',
    queries: ['madera', 'tablon', 'plywood'],
    emoji: '🪵',
    unidad: 'unidad',
    h1: 'Precio de la madera en República Dominicana',
    seoTitle: 'Precio de la madera en República Dominicana 2026 · por zona',
    seoDesc: 'Precio actualizado de la madera de construcción (tablones, plywood, listones) en RD por zona. Datos de la comunidad de Precios Obra.',
    intro: 'Precio de la madera de construcción en RD por tipo (tablones, plywood, listones para encofrado) y por zona, según los reportes de la comunidad.',
    porque: 'El precio de la madera en RD depende del tipo y la escuadría, de si es nacional o importada, y de la zona. La madera de encofrado se cotiza aparte de la de terminación.',
  },
  {
    slug: 'zinc',
    nombre: 'Zinc y techado',
    queries: ['zinc'],
    emoji: '🏠',
    unidad: 'unidad',
    h1: 'Precio del zinc para techos en República Dominicana',
    seoTitle: 'Precio del zinc para techos en RD 2026 · láminas por zona',
    seoDesc: 'Precio actualizado de las láminas de zinc para techo en República Dominicana por calibre y por zona. Datos de la comunidad de Precios Obra.',
    intro: 'Precio de las láminas de zinc para techo en RD por calibre y largo, y por zona, según los reportes de la comunidad de Precios Obra.',
    porque: 'El precio del zinc en RD varía por calibre (a menor número, más grueso y más caro), por el largo de la lámina y por la zona. El zinc más grueso dura más pero cuesta más por lámina.',
  },
  {
    slug: 'tuberia',
    nombre: 'Tubería PVC',
    queries: ['tubo', 'tubería'],
    emoji: '🚰',
    unidad: 'unidad',
    h1: 'Precio de la tubería PVC en República Dominicana',
    seoTitle: 'Precio de la tubería PVC en RD 2026 · por diámetro y zona',
    seoDesc: 'Precio actualizado de la tubería PVC (hidrosanitaria y eléctrica) en República Dominicana por diámetro y por zona. Datos de la comunidad de Precios Obra.',
    intro: 'Precio de la tubería PVC en RD por diámetro y uso (drenaje, agua potable, eléctrica), y por zona, según los reportes de la comunidad de Precios Obra.',
    porque: 'El precio de la tubería PVC en RD depende del diámetro, del tipo (sanitaria, presión o eléctrica), del espesor de pared (SDR) y de la marca. A mayor diámetro y presión, mayor precio por tramo.',
  },
  {
    slug: 'cable',
    nombre: 'Cable eléctrico',
    queries: ['cable'],
    emoji: '🔌',
    unidad: 'unidad',
    h1: 'Precio del cable eléctrico en República Dominicana',
    seoTitle: 'Precio del cable eléctrico en RD 2026 · por calibre y zona',
    seoDesc: 'Precio actualizado del cable eléctrico (THHN, dúplex) en República Dominicana por calibre (AWG) y por zona. Datos de la comunidad de Precios Obra.',
    intro: 'Precio del cable eléctrico en RD por calibre (AWG) y tipo (THHN, dúplex, encauchetado), y por zona, según los reportes de la comunidad de Precios Obra.',
    porque: 'El precio del cable eléctrico en RD sigue de cerca el cobre internacional y varía por calibre (a menor número AWG, más grueso y más caro), por tipo de aislamiento y por la longitud del rollo.',
  },
  {
    slug: 'piso',
    nombre: 'Piso y porcelanato',
    queries: ['piso', 'porcelanato', 'cerámica'],
    // Por nombre de línea, no por dimensión: "60x60" solo también matchea
    // "Instalación de porcelanato... 60x60cm" (mano de obra, no material),
    // que contaminaría la mediana con un precio mucho más bajo.
    variantes: [
      { key: 'chico', match: /chino/i, etiqueta: 'Porcelanato chino de 50x50' },
      { key: 'romano', match: /romano/i, etiqueta: 'Porcelanato romano de 60x60' },
    ],
    emoji: '◻️',
    unidad: 'm²',
    // 18-oct-2026 · herramienta > dato.
    h1: 'Porcelanato y cerámica en RD: precio por m² y comparador por zona',
    seoTitle: '¿A cómo está el porcelanato en RD? Comparador + precio por m² · {mes}',
    seoDesc: 'Precio del porcelanato y la cerámica para piso en RD$ por m² y por zona, con comparador. Formatos 50x50 y 60x60. Datos de la comunidad, actualizados a diario.',
    intro: 'Precio del porcelanato y piso cerámico en RD por formato y calidad, y por zona, según los reportes de la comunidad de Precios Obra. El porcelanato y la cerámica son los acabados más cotizados para pisos y fachadas; se cotizan por metro cuadrado (m²).',
    porque: 'El precio del piso en RD depende del tipo (cerámica nacional, porcelanato importado), el formato de la pieza, el acabado (mate, pulido, rectificado) y la marca. El porcelanato de gran formato suele ser el más caro por m².',
    notaTitulo: 'Precio del porcelanato por m² para pisos y fachadas',
    // {v_chico}/{v_romano} se interpolan con la mediana real del build.
    nota: 'El <strong>porcelanato</strong> y la <strong>cerámica</strong> son los acabados más cotizados para <strong>pisos y fachadas</strong> en RD. Se venden por <strong>metro cuadrado (m²)</strong>. Según la comunidad, el porcelanato chino de 50x50 ronda {v_chico} el m² y el romano de 60x60, {v_romano}. Conviene comprar un <strong>10% extra</strong> por cortes y roturas.',
    faq: [
      { q: '¿A cómo está el metro cuadrado de porcelanato en RD?', a: 'El m² de <strong>porcelanato</strong> ronda {v_chico} (50x50) a {v_romano} (60x60) en RD, según la comunidad. El formato grande y el importado cuestan más.' },
      // Estas tres van con la frase EXACTA que la gente busca. Search Console
      // (14-sep-2026): "porcelanato 60x60" 180 impresiones, "cerámica para
      // piso" 72, "metro de cerámica" ~100 entre variantes — todas en
      // posición 8-11 con el FAQ solo hablando de "porcelanato" genérico.
      { q: '¿Cuánto cuesta el porcelanato 60x60 en RD?', a: 'El porcelanato de <strong>60x60</strong> ronda {v_romano} el m² en República Dominicana, según la comunidad. Varía por marca, si es importado y la zona.' },
      { q: '¿A cómo está el metro de cerámica en RD?', a: 'El metro cuadrado de <strong>cerámica para piso</strong> ronda {v_chico} en República Dominicana, según la comunidad. El porcelanato de mayor formato cuesta más, {v_romano} el m².' },
      { q: '¿Cuánto cuesta la cerámica para piso en República Dominicana?', a: 'La cerámica para piso cuesta desde {v_chico} el m² en República Dominicana, y el porcelanato de mayor formato (60x60) desde {v_romano}. Varía por marca y zona.' },
      { q: '¿Qué es mejor, cerámica o porcelanato?', a: 'El <strong>porcelanato</strong> es más resistente, menos poroso y dura más, ideal para pisos de alto tránsito y fachadas. La <strong>cerámica</strong> es más económica, buena para áreas de menor uso.' },
      { q: '¿Cuánto porcelanato comprar por m²?', a: 'Comprá siempre un <strong>10% extra</strong> sobre el área a cubrir, para cortes, roturas y reposición futura.' },
    ],
  },
  {
    slug: 'sanitarios',
    nombre: 'Aparatos sanitarios',
    queries: ['inodoro', 'lavamanos', 'sanitario'],
    emoji: '🚽',
    unidad: 'unidad',
    h1: 'Precio de los aparatos sanitarios en República Dominicana',
    seoTitle: 'Precio de inodoros y lavamanos en RD 2026 · por zona',
    seoDesc: 'Precio actualizado de aparatos sanitarios (inodoros, lavamanos) en República Dominicana por zona. Datos de la comunidad de Precios Obra.',
    intro: 'Precio de los aparatos sanitarios en RD —inodoros, lavamanos y accesorios de baño— por tipo y por zona, según los reportes de la comunidad de Precios Obra.',
    porque: 'El precio de los aparatos sanitarios en RD depende de la marca, el tipo (one-piece, dos piezas, colgado), el acabado y si incluye grifería. Las líneas importadas de alta gama elevan bastante el precio por pieza.',
  },
  {
    slug: 'puertas',
    nombre: 'Puertas',
    queries: ['puerta'],
    emoji: '🚪',
    unidad: 'unidad',
    h1: 'Precio de las puertas en República Dominicana',
    seoTitle: 'Precio de las puertas en RD 2026 · madera y metal por zona',
    seoDesc: 'Precio actualizado de puertas (madera, metálicas, de baño) en República Dominicana por tipo y por zona. Datos de la comunidad de Precios Obra.',
    intro: 'Precio de las puertas en RD por material (madera, metálica, PVC) y tipo (principal, interior, de baño), y por zona, según los reportes de la comunidad de Precios Obra.',
    porque: 'El precio de una puerta en RD depende del material (madera maciza, MDF, metálica), del tamaño, del tipo (principal, interior, closet) y de si viene con marco y herrajes.',
  },
  {
    // 14-sep-2026: no había NINGUNA impresión de "tinaco" en Search Console
    // porque el sitio no tenía página — no es que falte demanda. Búsqueda real
    // en Google encontró DOS blogs con el título exacto "¿Cuánto cuesta un
    // tinaco en Santo Domingo, República Dominicana?", compitiendo solo
    // contra blogs chicos y ferreterías, sin ningún gigante de por medio — el
    // mismo patrón que funcionó con block. El catálogo tiene 5 capacidades
    // limpias (265 a 1.100 galones), ideal para variantes.
    slug: 'tinaco',
    nombre: 'Tinaco de agua',
    queries: ['tinaco'],
    variantes: [
      { key: 'c265', match: /265\s*gl/i, etiqueta: '265 galones' },
      { key: 'c400', match: /400\s*gl/i, etiqueta: '400 galones' },
      { key: 'c530', match: /530\s*gl/i, etiqueta: '530 galones' },
      { key: 'c700', match: /700\s*gl/i, etiqueta: '700 galones' },
      { key: 'c1100', match: /1[.,]?100\s*gl/i, etiqueta: '1,100 galones' },
    ],
    emoji: '💧',
    unidad: 'unidad',
    h1: 'Precio del tinaco de agua en República Dominicana',
    seoTitle: '¿Cuánto cuesta un tinaco en RD? Precio por capacidad · {mes}',
    seoDesc: 'Precio del tinaco de agua hoy en RD, en pesos dominicanos (RD$), por capacidad (265 a 1,100 galones) y por zona. Datos de la comunidad, actualizados a diario.',
    intro: 'Precio del tinaco de agua en República Dominicana por capacidad (265 a 1,100 galones) y por zona, según los reportes de la comunidad de Precios Obra. El tinaco es la reserva de agua de la casa ante los cortes del servicio.',
    porque: 'El precio de un tinaco en RD depende sobre todo de la capacidad en galones, y también de la marca (Tinacom, Tinagua, Rotoplas…) y de si es de plástico virgen o reciclado. A mayor capacidad, menor precio por galón.',
    preguntaClave: '¿Cuánto cuesta un tinaco en RD?',
    respuesta: 'Un tinaco de agua cuesta <strong>{tipico}</strong> en República Dominicana, en un rango de {min} a {max} según la capacidad (265 a 1,100 galones), la marca y la zona. A mayor capacidad, el precio por galón sale más barato.',
    notaTitulo: 'Precio del tinaco por capacidad',
    // {v_cKEY} se interpolan con la mediana real del build.
    nota: 'El <strong>tinaco</strong> es el depósito de agua de la casa, clave en RD por los cortes frecuentes del servicio. Se vende por <strong>capacidad en galones</strong>. Según la comunidad, el de <strong>265 gl</strong> ronda {v_c265}, el de <strong>400 gl</strong> {v_c400}, el de <strong>530 gl</strong> {v_c530}, el de <strong>700 gl</strong> {v_c700} y el de <strong>1,100 gl</strong> {v_c1100}.',
    faq: [
      { q: '¿Cuánto cuesta un tinaco en RD?', a: 'Un tinaco de agua cuesta {tipico} en República Dominicana, según la capacidad y la marca. Va de {min} (265 gl) a {max} (1,100 gl) aproximadamente.' },
      { q: '¿Cuánto cuesta un tinaco de 400 galones?', a: 'Un tinaco de 400 galones ronda {v_c400} en República Dominicana, según la comunidad de Precios Obra.' },
      { q: '¿Qué tamaño de tinaco necesito para mi casa?', a: 'Como referencia general: 265-400 gl para 1-3 personas, 530-700 gl para una familia de 4-6, y 1,100 gl o más para casas grandes o con cisterna de respaldo. Conviene sumar margen para los días de corte de agua.' },
      { q: '¿Cuál es la diferencia entre tinaco y cisterna?', a: 'El <strong>tinaco</strong> va elevado (en el techo o en una torre) y reparte agua por gravedad; la <strong>cisterna</strong> va enterrada o a nivel de piso y necesita una bomba para subir el agua. Muchas casas en RD usan las dos juntas.' },
    ],
  },
  {
    // 14-sep-2026: mismo patrón — el catálogo tiene 12 productos reales por
    // calibre (D2.30 a D2.90) que hoy solo se mencionan de pasada en la nota
    // de varilla, sin página propia. IMPORTANTE: "Instalación de acero malla
    // electrosoldada" es MANO DE OBRA (RD$ 64-68 el rollo instalado en una
    // medida, no el material) y aparece en la misma búsqueda "malla
    // electrosoldada" — si no se excluye, arruina el rango de precio igual
    // que pasó con el block de 12" mezclado en el de 8".
    slug: 'malla-electrosoldada',
    nombre: 'Malla electrosoldada',
    queries: ['malla electrosoldada'],
    variantes: [
      { key: 'd230', match: /D2\.30/i, etiqueta: 'Calibre D2.30' },
      { key: 'd250', match: /D2\.50/i, etiqueta: 'Calibre D2.50' },
      { key: 'd270', match: /D2\.70/i, etiqueta: 'Calibre D2.70' },
      { key: 'd290', match: /D2\.90/i, etiqueta: 'Calibre D2.90' },
    ],
    emoji: '🕸️',
    unidad: 'rollo',
    h1: 'Precio de la malla electrosoldada en República Dominicana',
    seoTitle: '¿A cómo está la malla electrosoldada en RD? Precio por rollo · {mes}',
    seoDesc: 'Precio de la malla electrosoldada de acero hoy en RD, en pesos dominicanos (RD$), por calibre (D2.30 a D2.90) y por zona. Datos de la comunidad, actualizados a diario.',
    intro: 'Precio de la malla electrosoldada de acero en República Dominicana por calibre (D2.30 a D2.90) y por zona, según los reportes de la comunidad de Precios Obra. Se usa para reforzar losas de techo y contrapisos.',
    porque: 'El precio de la malla electrosoldada en RD depende del calibre del alambre (D2.30 a D2.90, más grueso es más caro) y de la separación de la cuadrícula (10x10, 15x15, 20x20 — más cerrada lleva más acero y cuesta más).',
    preguntaClave: '¿A cómo está la malla electrosoldada en RD?',
    respuesta: 'La malla electrosoldada de acero está en <strong>{tipico} por rollo</strong> en República Dominicana, entre {min} y {max} según el calibre (D2.30 a D2.90) y la separación de la cuadrícula. Se usa en losas de techo y contrapisos.',
    notaTitulo: 'Precio de la malla electrosoldada por calibre',
    nota: 'La <strong>malla electrosoldada de acero</strong> refuerza <strong>losas de techo y contrapisos</strong>. Se vende por <strong>rollo</strong>. Según la comunidad, el calibre <strong>D2.30</strong> ronda {v_d230}, el <strong>D2.50</strong> {v_d250}, el <strong>D2.70</strong> {v_d270} y el <strong>D2.90</strong> {v_d290}, según la separación de la cuadrícula (10x10, 15x15, 20x20).',
    faq: [
      { q: '¿A cómo está la malla electrosoldada en RD?', a: 'La malla electrosoldada de acero ronda {tipico} por rollo en República Dominicana, entre {min} y {max} según el calibre. Varía por zona y separación de cuadrícula.' },
      { q: '¿Para qué se usa la malla electrosoldada?', a: 'La malla electrosoldada refuerza <strong>losas de techo, contrapisos y pisos de concreto</strong>. Evita el agrietamiento y reparte mejor las cargas que el acero suelto en esas aplicaciones.' },
      { q: '¿Qué calibre de malla electrosoldada usar?', a: 'Para losas de techo residenciales se usa sobre todo <strong>D2.30 o D2.50</strong>; calibres más gruesos (D2.70, D2.90) se usan en losas de mayor carga o pisos industriales. Consultá con tu ingeniero para tu caso específico.' },
    ],
  },
]

// Filtros de calidad por material: la búsqueda por palabra clave arrastra ruido
// (accesorios, ítems de otra categoría, servicios). Se limpia por slug:
//   soloUnidad: solo estas unidades  ·  incluir: el nombre debe contener alguno
//   excluir: descarta si el nombre contiene alguno (todo en minúsculas)
const FILTROS = {
  varilla:    { excluir: ['roscada'] },
  arena:      { excluir: ['acrílica', 'acrilica', 'pintura', 'spray'] },
  // "adoblock" (adoquín de piso) y el bloque decorativo de forma irregular no
  // son block de pared: metían un precio de RD$ 681 que disparaba el rango a
  // "RD$ 45 – 681" y viajaba al JSON-LD como highPrice. Un block no cuesta eso,
  // y el rango absurdo le quitaba credibilidad a la página entera.
  // 21-nov-2026: la búsqueda "bloque" trae también "bloqueo" (una sierra
  // circular de RD$ 8.675, un interruptor de pie) y "block" trae "blockaid" (un
  // sellador): el rango llegó a "RD$ 42 – 8,675". Ahora la palabra tiene que
  // estar entera y el precio ser por unidad.
  block:      { soloUnidad: ['UD'], test: esBlockDePared, excluir: ['mortero', 'adoblock', 'forma irregular'] },
  pintura:    { test: esGalonSuelto },
  madera:     { excluir: ['clip', 'pincel', 'formaleta', 'tornillo', 'brocha', 'sierra', 'lija', 'espátula', 'espatula', 'llana', 'regla', 'mango', 'nivel', 'flexómetro'] },
  zinc:       { excluir: ['rejilla', 'puntilla', 'desagüe', 'tornillo'] },
  tuberia:    { incluir: ['pvc'], excluir: ['destupidor'] },
  cable:      { excluir: ['acero', 'coaxial', ' tv', 'utp', 'sujetador', 'tensor', 'conector', 'salida'] },
  piso:       { soloUnidad: ['M²', 'M2'], excluir: ['lavado', 'cristalizado', 'pulido'] },
  sanitarios: { incluir: ['inodoro', 'lavamanos'], excluir: ['arandela', 'cera', 'mueble', 'tornillo', 'asiento', 'llave', 'grifo', 'desagüe', 'sifón', 'sifon', 'abrazadera', 'cola de', 'manguera', 'flexible', 'tapón', 'limpiador', 'pera'] },
  puertas:    { incluir: ['puerta'], excluir: ['alarma', 'tirador', 'guia', 'guía', 'bisagra', 'cerradura', 'pomo', 'breaker', 'caja', 'circuito', 'gabinete', 'sensor', 'brazo', 'rueda', 'tope', 'riel', 'fuelle', 'burlete'] },
  // "Instalación de acero malla electrosoldada" es MANO DE OBRA (RD$ 64-68
  // el rollo instalado), no el material — sin excluirlo, ese precio se
  // mezclaba con los RD$ 12.800-30.600 del rollo real y arruinaba min/max,
  // el mismo tipo de bug que tuvo el block de 12" mezclado en el de 8".
  'malla-electrosoldada': { excluir: ['instalación', 'instalacion'] },
}

// "block"/"blocks"/"bloque"/"bloques" como palabra entera: deja afuera
// "bloqueo", "blockaid" y cualquier nombre que solo contenga esas letras.
function esBlockDePared(nombre) {
  return /(^|[^a-záéíóúñ])(blocks?|bloques?)([^a-záéíóúñ]|$)/i.test(nombre || '')
}

function pasaFiltro(it, f) {
  if (!f) return true
  const n = (it.nombre || '').toLowerCase()
  const u = (it.unidad || '').toUpperCase()
  if (f.soloUnidad && !f.soloUnidad.some((x) => x.toUpperCase() === u)) return false
  if (f.incluir && !f.incluir.some((t) => n.includes(t))) return false
  if (f.excluir && f.excluir.some((t) => n.includes(t))) return false
  if (f.test && !f.test(it.nombre)) return false
  return true
}

// Solo galón SUELTO de pintura ACRÍLICA (la de pared). El catálogo mezcla
// cuartos (1/4gl), cubetas (5gl) y otros acabados (esmalte, alkyd,
// anticorrosivo — para metal y madera, no pared) bajo el mismo término
// "pintura", y promediarlos todos daba un rango absurdo (RD$ 513 a 11,790,
// cuarto de lata contra cubeta de 5 galones) tanto en /precios/pintura/
// como en la guía de pintar una casa. Usada por ambas: FILTROS.pintura
// (abajo) y getPintura().
function esGalonSuelto(nombre) {
  const n = (nombre || '').toLowerCase()
  if (/1\/4\s*gl|1\/4gl|cuarto|750\s*ml/.test(n)) return false   // cuartos y latas chicas
  if (/5\s*gl|5gl|cubeta/.test(n)) return false                    // cubetas
  if (!/acr[ií]lic/.test(n)) return false                          // esmalte, alkyd, anticorrosivo…
  return /1\s*gl|1gl/.test(n)
}

export const fmtHoy = () => {
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
    'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
  const d = new Date()
  return `${d.getDate()} de ${meses[d.getMonth()]} de ${d.getFullYear()}`
}

// "agosto 2026" — para el {mes} de títulos y descripciones. Escrito a mano
// envejecería en el peor lugar posible (el resultado de búsqueda); con el
// rebuild diario se mantiene solo.
export const mesAno = () => {
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
    'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
  const d = new Date()
  return `${meses[d.getMonth()]} ${d.getFullYear()}`
}

// La misma fecha del build en ISO, para `dateModified` del JSON-LD. Es la señal
// estructurada de frescura: en búsquedas de precio ("... en RD 2026") Google
// favorece el dato reciente, y sin esto no tiene cómo saber que el nuestro lo es.
// Depende del rebuild diario (.github/workflows/rebuild-diario.yml) — si el sitio
// deja de reconstruirse, esta fecha envejece junto con los precios, como debe ser.
export const isoHoy = () => new Date().toISOString().slice(0, 10)

// Trae items del catálogo (solo MATERIAL) para un término de búsqueda.
async function fetchItems(query) {
  const url = `${API_BASE}/items?q=${encodeURIComponent(query)}&tipo_recurso=MATERIAL&limit=1000`
  try {
    const res = await apiFetch(url)
    if (!res.ok) return []
    return await res.json()
  } catch (e) {
    console.warn(`[precios] no se pudo leer "${query}":`, e.message)
    return []
  }
}

// Agrupa las filas (una por zona) en productos con precio por zona.
export function agrupar(filas) {
  const byProd = new Map()
  for (const it of filas) {
    const key = it.codigo || `${it.nombre}|${it.familia_id}|${it.unidad}`
    if (!byProd.has(key)) {
      byProd.set(key, {
        codigo: it.codigo || null,
        nombre: it.nombre,
        unidad: it.unidad || '',
        marca: it.marca || '',
        familia_id: it.familia_id,
        fecha: (it.fecha_actualizacion || '').slice(0, 10),
        zonas: {},
      })
    }
    const p = byProd.get(key)
    const precio = Number(it.precio_actual)
    if (Number.isFinite(precio) && precio > 0) p.zonas[it.zona_id] = precio
    const f = (it.fecha_actualizacion || '').slice(0, 10)
    if (f > p.fecha) p.fecha = f
  }
  // Promedio del producto entre las zonas con precio.
  for (const p of byProd.values()) {
    const vals = Object.values(p.zonas)
    p.prom = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null
  }
  return [...byProd.values()]
    .filter((p) => p.prom != null)
    .sort((a, b) => (a.prom || 0) - (b.prom || 0))
}

// Mediana: valor típico robusto a extremos (mejor que el promedio cuando el
// material mezcla sub-tipos de precio muy distinto, ej. cemento gris vs blanco).
// Extrae el espesor (4", 5", 6", 8") del nombre de un producto de block, p.ej.
// "Block 6\" x8\"x16\" industrial" -> "6". Se usa para armar el desglose por
// espesor con datos REALES en vez de los números escritos a mano que se
// desactualizaban (el FAQ decía RD$ 51 cuando la tabla ya iba en 58).
function extraerEspesor(nombre) {
  // Ancla a "de N<comillas>": el nombre siempre es "Bloques ... de {espesor}"
  // x 8" x 16"" — la cara (8"x16") es FIJA en todo el catálogo, así que un
  // regex sin ancla encuentra ese "8" de la cara en vez del espesor real.
  // Bug real, en producción desde ago-2026: "Bloques industriales de 12" x
  // 8" x 16"" no matcheaba el "12" (no está en [4568]) y seguía buscando,
  // encontraba el "8" de la cara y clasificaba el block de 12" como si fuera
  // de 8" — mezclando dos productos distintos en la misma mediana. Con la
  // ancla, "de 12"" no matchea nada (12 no es un espesor que manejamos) y
  // "de 8"" sigue matcheando bien.
  const m = (nombre || '').match(/\bde\s+([4568])\s*(?:"|''|pulg)/i)
  return m ? m[1] : null
}

export function mediana(vals) {
  const s = vals.filter(Number.isFinite).slice().sort((a, b) => a - b)
  if (!s.length) return null
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

// Estadísticas por zona (mediana de todos los productos en esa zona).
function statsPorZona(productos) {
  return ZONAS.map((z) => {
    const vals = productos.map((p) => p.zonas[z.id]).filter((v) => Number.isFinite(v))
    return { ...z, prom: mediana(vals), n: vals.length }
  })
}

// Rellena {tipico}, {min} y {max} de una plantilla con los precios REALES del
// build. Los números de `nota` y `faq` están escritos a mano y envejecen (hoy el
// FAQ del block dice RD$ 51 mientras la tabla ya va en 58); la respuesta directa
// se arma desde el dato vivo justamente para no contradecir a la tabla de arriba.
// Sin espacio entre "RD$" y el número, a propósito, desde el 13-oct-2026.
// Google arma la insignia de precio del resultado leyendo el TEXTO de la
// página, no el dato estructurado: con "RD$ 51" tokeniza el "$" por separado,
// no reconoce el "RD" y lo resuelve como USD. El resultado seguía anunciando
// "USD 51.00" un mes después de declarar priceCurrency DOP en el Offer y con
// "pesos dominicanos" escrito en la misma frase — ninguna de las dos señales
// pesó (el Offer ni lo mira, por eso se retiró; ver [material].astro).
// "RD$51" pega el símbolo al prefijo, que es la grafía dominicana habitual y
// el único token que queda por probar. Si Google insiste con USD, el paso
// siguiente es sacar el "$" del todo en respuesta/FAQ/meta y escribir
// "51 pesos dominicanos". Ver bug-google-precios-como-usd.md.
export const pesos = (v) => Number.isFinite(v)
  ? `RD$${Math.round(v).toLocaleString('es-DO')}`
  : '—'
// {m2} = precio típico × unidades por m² (ej. 12.5 blocks por m² de pared).
// Responder "cuánto sale el m²" es lo que un resumen del buscador no da y es
// justo el paso siguiente que la persona necesita.
const interpolar = (tpl, d, factorM2) => (tpl || '')
  .replaceAll('{tipico}', pesos(d.tipico))
  .replaceAll('{min}', pesos(d.minPrecio))
  .replaceAll('{max}', pesos(d.maxPrecio))
  .replaceAll('{m2}', factorM2 && Number.isFinite(d.tipico) ? pesos(d.tipico * factorM2) : '—')
  // {ciento} = precio × 100. Para materiales que se cotizan por unidad pero
  // la gente pregunta por el ciento (ej. "cuánto cuesta un ciento de block",
  // 132 impresiones en Search Console 14-sep-2026, sin cubrir).
  .replaceAll('{ciento}', Number.isFinite(d.tipico) ? pesos(d.tipico * 100) : '—')
  .replaceAll('{mes}', mesAno())

// Reemplaza {v_KEY} con la mediana real de esa variante (def.variantes),
// o '—' si el catálogo no tiene esa variante todavía.
const interpolarVariante = (tpl, porVariante) => {
  if (!tpl || !porVariante) return tpl
  let out = tpl
  for (const key of Object.keys(porVariante))
    out = out.replaceAll(`{v_${key}}`, pesos(porVariante[key].precio))
  return out
}

// Reemplaza {espesor4}/{espesor5}/{espesor6}/{espesor8} con la mediana real
// de ese espesor (o '—' si el catálogo no tiene ese espesor todavía).
const interpolarEspesor = (tpl, porEspesor) => {
  if (!tpl) return tpl
  let out = tpl
  for (const e of ['4', '5', '6', '8']) {
    const item = porEspesor?.find((x) => x.espesor === e)
    out = out.replaceAll(`{espesor${e}}`, pesos(item?.precio))
  }
  return out
}

// Devuelve todos los datos agregados de un material por su slug.
const _matMemo = new Map()
export function getMaterial(slug) {
  if (!_matMemo.has(slug)) _matMemo.set(slug, _getMaterial(slug))
  return _matMemo.get(slug)
}
async function _getMaterial(slug) {
  const def = MATERIALES.find((m) => m.slug === slug)
  if (!def) return null

  // Varias búsquedas → se unen deduplicando por id de fila, y se limpia el ruido.
  const listas = await Promise.all(def.queries.map(fetchItems))
  const filtro = FILTROS[slug]
  const byId = new Map()
  for (const lista of listas)
    for (const it of lista)
      if (pasaFiltro(it, filtro)) byId.set(it.id, it)
  const productos = agrupar([...byId.values()])

  // Todos los precios individuales (producto × zona) para rango + mediana.
  const todosLosPrecios = productos.flatMap((p) => Object.values(p.zonas)).filter((v) => Number.isFinite(v))
  const tipico = mediana(todosLosPrecios)
  const minPrecio = todosLosPrecios.length ? Math.min(...todosLosPrecios) : null
  const maxPrecio = todosLosPrecios.length ? Math.max(...todosLosPrecios) : null

  // Desglose por espesor (solo aplica a block: 4", 5", 6", 8"). Mediana real
  // de todos los precios (producto × zona) de cada espesor, no un número fijo.
  let porEspesor = null
  if (slug === 'block') {
    const porE = new Map()
    for (const p of productos) {
      const e = extraerEspesor(p.nombre)
      if (!e) continue
      if (!porE.has(e)) porE.set(e, [])
      porE.get(e).push(...Object.values(p.zonas).filter(Number.isFinite))
    }
    porEspesor = ['4', '5', '6', '8']
      .map((e) => ({ espesor: e, precio: porE.has(e) ? mediana(porE.get(e)) : null, n: porE.get(e)?.length || 0 }))
      .filter((e) => e.n > 0)
  }

  // Desglose por variante (def.variantes): mediana real de cada variante,
  // para no escribir a mano números que la tabla de arriba ya desmiente al
  // rato (ver interpolarVariante()). Genérico: cualquier material puede
  // declarar `variantes` con un regex sobre el nombre del producto.
  let porVariante = null
  if (def.variantes?.length) {
    porVariante = {}
    for (const v of def.variantes) {
      const vals = productos
        .filter((p) => v.match.test(p.nombre || ''))
        .flatMap((p) => Object.values(p.zonas).filter(Number.isFinite))
      porVariante[v.key] = { precio: vals.length ? mediana(vals) : null, n: vals.length, etiqueta: v.etiqueta }
    }
  }

  const base = { tipico, minPrecio, maxPrecio }
  return {
    ...def,
    productos,
    // Ids de las filas (producto × zona): enlazan el material con los análisis
    // que lo usan (plan Google, Fase 3).
    itemIds: [...byId.keys()],
    zonaStats: statsPorZona(productos),
    ...base,
    nProductos: productos.length,
    porEspesor,
    actualizado: fmtHoy(),
    // Respuesta directa con los precios de este build, lista para renderizar.
    respuesta: def.respuesta ? interpolar(def.respuesta, base, def.factorM2) : null,
    // El {mes} del título/descripción también se resuelve en cada build, para
    // que el resultado de búsqueda nunca muestre un mes viejo.
    seoTitle: interpolar(def.seoTitle, base, def.factorM2),
    seoDesc: interpolar(def.seoDesc, base, def.factorM2),
    // nota/faq pueden llevar {min}/{max}/{tipico}, {espesorN} o {v_KEY}: se
    // resuelven con datos reales del build, nunca a mano.
    porVariante,
    nota: interpolarVariante(interpolarEspesor(interpolar(def.nota, base, def.factorM2), porEspesor), porVariante),
    faq: def.faq?.map((f) => ({
      ...f,
      a: interpolarVariante(interpolarEspesor(interpolar(f.a, base, def.factorM2), porEspesor), porVariante),
    })),
  }
}

// ---------------------------------------------------------------------------
// PÁGINAS POR ESPESOR — /precios/block-de-4/, -6/, -8/
//
// El 13-sep-2026 se confirmó que "precio del block de 6 en RD" (1.958
// impresiones/45 días, posición ~9.5) NO le gana ni a ferreterías individuales
// (Ferretería Gigante, Sumer) ni aparece controlobra.ai en el top 10 — pese a
// que la página de block ya tiene una SECCIÓN "por espesor" desde el 19-ago.
// Una sección dentro de una página general no es lo mismo que una URL propia
// con su propio título exacto: Google prioriza la coincidencia de intención
// con una página dedicada, y acá los que ganan son fichas sueltas de una sola
// ferretería, no gigantes de autoridad — a diferencia de "precio del block"
// a secas, donde compite MercadoLibre y SIDIP.gob.do.
//
// Reusa getMaterial('block') en vez de volver a pegarle a la API: el filtro
// de calidad (excluye adoblock, mortero...) y la deduplicación ya están
// resueltos ahí.
export async function getBlockPorEspesor(espesor) {
  const base = await getMaterial('block')
  if (!base) return null

  const productos = base.productos.filter((p) => extraerEspesor(p.nombre) === espesor)
  if (!productos.length) return null

  const todosLosPrecios = productos.flatMap((p) => Object.values(p.zonas)).filter(Number.isFinite)
  const tipico = mediana(todosLosPrecios)
  const minPrecio = todosLosPrecios.length ? Math.min(...todosLosPrecios) : null
  const maxPrecio = todosLosPrecios.length ? Math.max(...todosLosPrecios) : null
  const zonaStats = statsPorZona(productos)

  const USOS = {
    '4': 'divisiones internas, tabiques y paredes que no cargan peso',
    '6': 'muros de carga y fachadas — es el espesor más usado en RD',
    '8': 'muros de carga pesada, contención y linderos',
  }
  const uso = USOS[espesor] || 'muros y paredes'
  const mes = mesAno()

  const base_ = { tipico, minPrecio, maxPrecio }
  const respuesta = interpolar(
    `El block de {espesor}" ronda {tipico} por unidad en República Dominicana, entre {min} y {max} según la zona, la resistencia y la cantidad que compres. Se usa sobre todo en ${uso}.`.replace('{espesor}', espesor),
    base_,
  )

  return {
    slug: `block-de-${espesor}`,
    espesor,
    nombre: `Block de ${espesor}"`,
    unidad: 'unidad',
    h1: `Precio del block de ${espesor}" en República Dominicana`,
    // 24-dic-2026 · Plan Google fase 6 (CTR), decisión de Carlos (puntos 1–4).
    // Base 25-nov→22-dic: block de 8 2.349 impr., CTR 0,4 %, pos 6,3; block
    // de 6 1.443 / 0,7 % / 5,1; block de 4 672 / 0,1 % / 6,8. El precio en el
    // título responde la consulta («a cómo está el block de 8») desde Google.
    seoTitle: Number.isFinite(tipico)
      ? `Precio del block de ${espesor}" en RD hoy: ${pesos(tipico)} por zona | Precios Obra`
      : `Precio del block de ${espesor}" en RD hoy, por zona | Precios Obra`,
    seoDesc: Number.isFinite(minPrecio)
      ? `Cuánto cuesta el block de ${espesor}" hoy en cada zona de RD (desde ${pesos(minPrecio)}), cuántos lleva 1 m² de pared y cuánto te sale. Compara suplidores gratis. Actualizado ${mes}.`
      : `Cuánto cuesta el block de ${espesor}" hoy en cada zona de RD, cuántos lleva 1 m² de pared y cuánto te sale. Compara suplidores gratis. Actualizado ${mes}.`,
    intro: `Precio del block de ${espesor}" en República Dominicana por zona, según los reportes de la comunidad de Precios Obra. Se usa principalmente en ${uso}.`,
    porque: `El precio del block de ${espesor}" en RD varía por resistencia, por zona y por cantidad — comprar al por mayor o en la bloquera más cercana suele salir más barato que traerlo de lejos.`,
    tipico, minPrecio, maxPrecio, nProductos: productos.length,
    productos, zonaStats,
    actualizado: fmtHoy(),
    respuesta,
    preguntaClave: `¿Cuánto cuesta un block de ${espesor}" en RD?`,
    rendimiento: {
      pregunta: '¿Cuántos m² de pared vas a levantar?',
      unidadEntrada: 'm²', porUnidad: 12.5, nombreSalida: 'blocks', decimales: 0,
      extra: 1.05,
    },
    faq: [
      { q: `¿A cómo está el block de ${espesor}" en RD?`, a: interpolar(`El block industrial de ${espesor}" ronda {tipico} <strong>pesos dominicanos</strong> por unidad en República Dominicana, según la comunidad. Varía por zona, resistencia y cantidad.`, base_) },
      { q: `¿Cuánto cuesta un block de ${espesor}" en RD?`, a: interpolar(`Un block de ${espesor}" cuesta {tipico} por unidad en República Dominicana, en un rango de {min} a {max} según la zona.`, base_) },
      { q: `¿Cuánto vale un block de ${espesor}"?`, a: interpolar(`Un block de ${espesor}" vale {tipico} en República Dominicana, según la comunidad de Precios Obra.`, base_) },
      { q: `¿Para qué se usa el block de ${espesor}"?`, a: `El block de ${espesor}" se usa en ${uso}.` },
      { q: '¿Cuántos blocks se necesitan por metro cuadrado de pared?', a: 'Para <strong>1 m² de pared</strong> con block de 8"x16" se necesitan aproximadamente <strong>12.5 blocks</strong>, más el mortero de pega. Conviene sumar un 5% extra por roturas.' },
    ],
  }
}

// ---------------------------------------------------------------------------
// GUÍA "cuánto cuesta una pared de block" — la consulta con más volumen del
// sitio es sobre block ("cuanto cuesta un block en rd", 209 impresiones), pero
// nadie quiere saber el precio de UN block: quiere el de su pared. Esto lo
// calcula por espesor con el precio real de cada medida, que es algo que
// ningún competidor publica.
// ---------------------------------------------------------------------------
const BLOCKS_POR_M2 = 12.5   // block de cara 8"x16" — todos los del catálogo lo son
const EXTRA_ROTURAS = 1.05

export async function getParedBlock() {
  const data = await getMaterial('block')
  const prom = (zonas) => {
    const v = Object.values(zonas || {}).filter((x) => Number.isFinite(x))
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
  }
  // El espesor sale del nombre ('Bloques industriales de 6" x 8" x 16"').
  const espesores = data.productos
    .map((p) => {
      const m = /(\d+)\s*"/.exec(p.nombre || '')
      const precio = prom(p.zonas)
      if (!m || !Number.isFinite(precio)) return null
      const pulg = Number(m[1])
      return {
        pulgadas: pulg,
        nombre: `Block de ${pulg}"`,
        precio,
        costoM2: precio * BLOCKS_POR_M2 * EXTRA_ROTURAS,
        uso: { 4: 'Divisiones internas', 5: 'Divisiones y cerramientos livianos', 6: 'Muros de carga y fachadas',
               8: 'Muros de carga, contención y linderos', 12: 'Muros de contención y grandes cargas' }[pulg] || null,
      }
    })
    .filter(Boolean)
    .sort((a, b) => a.pulgadas - b.pulgadas)

  // El de 6" es el de uso más común en RD, así que es el que ancla los ejemplos.
  const ref = espesores.find((e) => e.pulgadas === 6) || espesores[0] || null
  const ejemplos = ref
    ? [10, 20, 40, 80].map((m2) => ({
        m2,
        blocks: Math.round(m2 * BLOCKS_POR_M2 * EXTRA_ROTURAS),
        costo: m2 * ref.costoM2,
      }))
    : []

  return {
    blocksPorM2: BLOCKS_POR_M2,
    extraRoturas: EXTRA_ROTURAS,
    espesores,
    referencia: ref,
    ejemplos,
    actualizado: fmtHoy(),
  }
}

// ---------------------------------------------------------------------------
// GUÍA "cuánto cuesta pintar una casa"
//
// Ojo con la trampa del dato: el catálogo mezcla 1/4 de galón, galón y cubeta
// de 5 galones en la misma familia, así que la mediana global (RD$ 1,953) no
// es el precio de nada real. Acá se separa por presentación y se usa SOLO el
// galón, que es la unidad con la que se cotiza pintar.
//
// Rendimiento: un galón cubre ~32 m² por mano. Lo estándar son dos manos, así
// que rinde ~16 m² terminados. Es un promedio de fabricante; sobre pañete nuevo
// (que chupa más) rinde menos.
// ---------------------------------------------------------------------------
const M2_POR_GALON_UNA_MANO = 32
const MANOS = 2
export const M2_POR_GALON = M2_POR_GALON_UNA_MANO / MANOS   // 16 m² terminados

export async function getPintura() {
  const data = await getMaterial('pintura')
  const prom = (z) => {
    const v = Object.values(z || {}).filter((x) => Number.isFinite(x))
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
  }
  // data.productos ya viene filtrado por esGalonSuelto (FILTROS.pintura en
  // getMaterial), así que acá solo se ordena — un solo lugar define "qué
  // cuenta como galón suelto de pintura acrílica".
  const galones = data.productos
    .map((p) => ({ nombre: p.nombre, precio: prom(p.zonas) }))
    .filter((p) => Number.isFinite(p.precio))
    .sort((a, b) => a.precio - b.precio)

  const precioGalon = galones.length ? galones[Math.floor(galones.length / 2)].precio : null
  const min = galones.length ? galones[0].precio : null
  const max = galones.length ? galones[galones.length - 1].precio : null

  const costoM2 = Number.isFinite(precioGalon) ? precioGalon / M2_POR_GALON : null

  // Ojo: la acrílica de pared del catálogo varía poco entre sí (~20% del más
  // barato al más caro), así que una tabla de "gamas" daba tres filas casi
  // idénticas —RD$ 86 vs 87 el m²— que no le sirven a nadie. La variable que
  // de verdad mueve el costo del material es CUÁNTAS MANOS se dan.
  const escenarios = Number.isFinite(precioGalon)
    ? [
        { manos: 1, nombre: 'Una mano', detalle: 'Repintado del mismo color sobre pintura sana' },
        { manos: 2, nombre: 'Dos manos', detalle: 'Lo estándar, y lo que asume esta guía' },
        { manos: 3, nombre: 'Tres manos', detalle: 'Pared nueva, o de un color oscuro a uno claro' },
      ].map((e) => ({
        ...e,
        m2PorGalon: M2_POR_GALON_UNA_MANO / e.manos,
        costoM2: precioGalon / (M2_POR_GALON_UNA_MANO / e.manos),
      }))
    : []

  const ejemplos = Number.isFinite(costoM2)
    ? [
        { nombre: 'Una habitación', m2: 45 },
        { nombre: 'Un apartamento chico', m2: 120 },
        { nombre: 'Una casa mediana', m2: 300 },
        { nombre: 'Una casa grande', m2: 550 },
      ].map((e) => ({ ...e, galones: e.m2 / M2_POR_GALON, costo: e.m2 * costoM2 }))
    : []

  return {
    precioGalon, min, max, nGalones: galones.length,
    m2PorGalon: M2_POR_GALON, m2PorGalonUnaMano: M2_POR_GALON_UNA_MANO, manos: MANOS,
    costoM2, escenarios, ejemplos, actualizado: fmtHoy(),
  }
}

// Lista para el índice /precios y para getStaticPaths.
export function listarMateriales() {
  return MATERIALES.map(({ slug, nombre, emoji, h1 }) => ({ slug, nombre, emoji, h1 }))
}

// ---------------------------------------------------------------------------
// SISTEMA DE CATEGORÍAS — cubre TODA la base (7.6k ítems) con ~30 páginas, una
// por familia, en vez de una por ítem (que penalizaría SEO). Materiales, mano
// de obra, equipos, encofrados, aceros, tubería, etc.
// ---------------------------------------------------------------------------

// Estilo por tipo de recurso (idéntico a la app pública).
export const TIPOS = {
  MATERIAL:   { label: 'Material',      color: 'var(--t-material)',   bg: 'var(--t-material-bg)' },
  MANO_OBRA:  { label: 'Mano de obra',  color: 'var(--t-mo)',         bg: 'var(--t-mo-bg)' },
  EQUIPOS:    { label: 'Equipos',       color: 'var(--t-equipos)',    bg: 'var(--t-equipos-bg)' },
  TODO_COSTO: { label: 'Subcontratos',  color: 'var(--t-todo)',       bg: 'var(--t-todo-bg)' },
  TRANSPORTE: { label: 'Transporte',    color: 'var(--t-transporte)', bg: 'var(--t-transporte-bg)' },
}
export const ORDEN_TIPOS = ['MATERIAL', 'MANO_OBRA', 'EQUIPOS', 'TODO_COSTO', 'TRANSPORTE']

// Nombres SEO amigables por familia de la BD (mayúsculas técnicas → legible).
const CAT_NOMBRES = {
  'HIDROSANITARIAS': 'Plomería e hidrosanitario',
  'ELECTRICOS': 'Instalación eléctrica',
  'ACCESORIOS': 'Accesorios de construcción',
  'PINTURAS': 'Pintura (mano de obra)',
  'SISTEMAS LIVIANOS': 'Sistemas livianos y drywall',
  'EQUIPOS SANITARIOS': 'Equipos sanitarios',
  'PISOS': 'Colocación de pisos',
  'CARPINTERIA MADERA': 'Carpintería en madera',
  'HERRAMIENTA MENOR': 'Herramienta menor',
  'EQUIPOS': 'Equipos y maquinaria',
  'ENCOFRADOS': 'Encofrados',
  'ESTRUCTURA METÀLICAS': 'Estructuras metálicas',
  'ACEROS': 'Aceros y armado',
  'APARATOS SANITARIOS': 'Aparatos sanitarios (instalación)',
  'TERMINACIONES': 'Terminaciones',
  'REVESTIMIENTOS': 'Revestimientos',
  'URBANISMO': 'Urbanismo',
  'HORMIGONES': 'Hormigones',
  'JARDINERÍA': 'Jardinería',
  'ILUMINACIÓN': 'Iluminación',
  'SEÑALIZACIÓN': 'Señalización',
  'TRANSPORTE': 'Transporte y fletes',
  'MAMPOSTERIA': 'Mampostería',
  'CEMENTOS - MORTEROS': 'Cementos y morteros',
  'AGREGADOS': 'Agregados (arena y grava)',
  'ADITIVOS': 'Aditivos para hormigón',
  'DOTACION': 'Dotación y seguridad',
  'CARPINTERIA ALUMINIO': 'Carpintería de aluminio',
  'PRELIMINARES': 'Preliminares de obra',
  'JORNALES': 'Jornales',
}

function slugify(s) {
  const CM = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g')
  return (s || '')
    .toLowerCase()
    .normalize('NFD').replace(CM, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
function titulizar(s) {
  const t = (s || '').toLowerCase()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

// Mínimo de productos para que una categoría tenga página propia. Era 12;
// bajó a 3 el 21-nov-2026 (plan Google, Fase 2): las categorías chicas que solo
// tenían página en la app (excavaciones, pavimento…) se mudan acá, y las de la
// app redirigen con 301 a estas.
const MIN_CAT = 3

// El código manda sobre el tipo cuando se contradicen: «M» es material y «O»
// mano de obra. En la BD hay un material (M0136, «Alambre dulce picado
// cal.18») marcado como MANO_OBRA, y salía en el resumen y en las páginas de
// mano de obra como si fuera un trabajo (30-nov-2026). Solo se corrige ese
// sentido: un «O» marcado como material (O0551, «Cemento Gris») es un código
// mal puesto, no un tipo mal puesto, y se queda como material.
function tipoReal(it) {
  if (it.tipo_recurso === 'MANO_OBRA' && /^M\d/.test(it.codigo || '')) return 'MATERIAL'
  return it.tipo_recurso
}

// Memo del catálogo completo (una sola descarga por build).
let _allPromise = null
export function fetchAll() {
  if (!_allPromise) {
    _allPromise = (async () => {
      const out = []
      // El tope era 12.000 filas y el catálogo ya pasa de 22.000 (nov-2026):
      // se estaba leyendo poco más de la mitad. Corta solo, en el primer lote
      // incompleto; el tope queda como freno ante un endpoint que no pagine.
      for (let off = 0; off < 200000; off += 1000) {
        let batch = []
        try {
          const res = await apiFetch(`${API_BASE}/items?limit=1000&offset=${off}`)
          if (res.ok) batch = await res.json()
        } catch { batch = [] }
        out.push(...batch)
        if (batch.length < 1000) break
      }
      if (!out.length) sinDatos('el catálogo vino vacío (API caída o sin acceso)')
      for (const it of out) it.tipo_recurso = tipoReal(it)
      return out
    })()
  }
  return _allPromise
}

let _famPromise = null
export function fetchFamilias() {
  if (!_famPromise) {
    _famPromise = (async () => {
      try {
        const res = await apiFetch(`${API_BASE}/familias`)
        return res.ok ? await res.json() : []
      } catch { return [] }
    })()
  }
  return _famPromise
}

// Lista de categorías con datos (para el índice y getStaticPaths).
export async function getCategorias() {
  const [items, familias] = await Promise.all([fetchAll(), fetchFamilias()])
  const famById = Object.fromEntries(familias.map((f) => [f.id, f]))
  const conteo = new Map()
  for (const it of items) {
    const key = it.familia_id
    if (!conteo.has(key)) conteo.set(key, { productos: new Set(), porTipo: new Map() })
    const c = conteo.get(key)
    const prod = it.codigo || it.nombre
    c.productos.add(prod)
    if (!c.porTipo.has(it.tipo_recurso)) c.porTipo.set(it.tipo_recurso, new Set())
    c.porTipo.get(it.tipo_recurso).add(prod)
  }
  const cats = []
  for (const [famId, { productos, porTipo }] of conteo) {
    // El tipo de la categoría es el de la MAYORÍA de sus productos. Antes era
    // el de la primera fila que llegaba, y como las familias mezclan tipos,
    // «Equipos y maquinaria» (837 filas de material, 178 de equipos y 42 de
    // mano de obra) salía etiquetada «Mano de obra» (30-nov-2026).
    const tipo = [...porTipo].sort((a, b) => b[1].size - a[1].size)[0]?.[0]
    const fam = famById[famId]
    if (!fam) continue
    const n = productos.size
    if (n < MIN_CAT) continue
    const nombre = CAT_NOMBRES[fam.nombre] || titulizar(fam.nombre)
    cats.push({
      slug: slugify(fam.nombre),
      famId,
      nombre,
      tipo: tipo || fam.tipo_recurso || 'MATERIAL',
      nProductos: n,
    })
  }
  // Dos familias con el mismo nombre (distinto tipo) darían la misma URL: queda
  // la de más productos, para no generar dos páginas con un mismo slug.
  const porSlug = new Map()
  for (const c of cats) if (!porSlug.has(c.slug) || porSlug.get(c.slug).nProductos < c.nProductos) porSlug.set(c.slug, c)
  return [...porSlug.values()].sort((a, b) => b.nProductos - a.nProductos)
}

// Datos completos de una categoría por slug.
export async function getCategoria(slug) {
  const cats = await getCategorias()
  const def = cats.find((c) => c.slug === slug)
  if (!def) return null
  const items = await fetchAll()
  const filas = items.filter((it) => it.familia_id === def.famId)
  const todos = agrupar(filas)
  // Orden alfabético para catálogo; cap para no generar páginas gigantes.
  const MAX = 140
  const ordenados = [...todos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  return {
    ...def,
    itemIds: filas.map((it) => it.id),
    productos: ordenados.slice(0, MAX),
    total: todos.length,
    truncado: todos.length > MAX,
    tipoLabel: (TIPOS[def.tipo] || TIPOS.MATERIAL).label,
    actualizado: fmtHoy(),
  }
}

// Páginas-resumen "los 30 principales por tipo" (materiales, equipos, mano de
// obra, subcontratos). Selección: productos con más cobertura de zonas y más
// recientes (no hay señal de popularidad en la BD).
export const TIPO_RESUMEN = {
  MATERIAL:   { slug: 'materiales',   nombre: 'materiales de construcción', emoji: '🧱',
                seoTitle: 'Precios de los materiales de construcción más usados en RD 2026',
                intro: 'Los precios de los principales materiales de construcción en República Dominicana, por zona, según los reportes de la comunidad de Precios Obra.' },
  EQUIPOS:    { slug: 'equipos',      nombre: 'equipos y maquinaria', emoji: '🚜',
                seoTitle: 'Precios de equipos y maquinaria de construcción en RD 2026',
                intro: 'Los precios de alquiler y compra de equipos y maquinaria de construcción en RD, por zona, según los reportes de la comunidad de Precios Obra.' },
  MANO_OBRA:  { slug: 'mano-de-obra', nombre: 'mano de obra', emoji: '👷',
                seoTitle: 'Precios de mano de obra de construcción en RD 2026',
                intro: 'Los precios de la mano de obra de construcción en República Dominicana (por partida y actividad), por zona, según los reportes de la comunidad de Precios Obra.' },
  TODO_COSTO: { slug: 'subcontratos', nombre: 'subcontratos', emoji: '📋',
                seoTitle: 'Precios de subcontratos de construcción en RD 2026',
                intro: 'Los precios de subcontratos de construcción en RD (partidas a todo costo: material + mano de obra), por zona, según los reportes de la comunidad de Precios Obra.' },
}

// Materiales reconocibles que la gente busca (para que lideren, no accesorios).
const MAT_RELEVANTES = ['cemento', 'varilla', 'cabilla', 'block', 'bloque', 'arena', 'grava', 'gravilla',
  'cerámica', 'ceramica', 'porcelanato', 'pintura', 'tubo', 'tubería', 'tuberia', 'cable', 'zinc', 'aluzinc',
  'madera', 'plywood', 'tablon', 'tablón', 'inodoro', 'lavamanos', 'alambre', 'clavo', 'mortero', 'acero',
  'hierro', 'pega', 'impermeabilizante', 'tinaco', 'breaker', 'lámina', 'lamina', 'perfil', 'canaleta',
  'sellador', 'aditivo', 'estribo', 'malla', 'polietileno', 'silicon']

export async function getTopPorTipo(slug, n = 30) {
  const entry = Object.entries(TIPO_RESUMEN).find(([, v]) => v.slug === slug)
  if (!entry) return null
  const [tipo, def] = entry
  const items = await fetchAll()
  const productos = agrupar(items.filter((it) => it.tipo_recurso === tipo))
  const zc = (p) => Object.keys(p.zonas).length
  // Para materiales, priorizar los reconocibles (cemento, varilla…) sobre
  // accesorios (abrazaderas, adaptadores) que inundan por cobertura.
  const rel = (p) => {
    if (tipo !== 'MATERIAL') return 0
    const nombre = (p.nombre || '').toLowerCase()
    return MAT_RELEVANTES.some((k) => nombre.includes(k)) ? 1 : 0
  }
  const ranked = [...productos].sort((a, b) =>
    rel(b) - rel(a) || zc(b) - zc(a) || (b.fecha || '').localeCompare(a.fecha || ''))
  // Dedup por familia de nombre (1ª palabra): máx 2 variantes por tipo de
  // producto, para que la tabla sea diversa y no 8 "alambre …".
  const vistos = {}
  const sel = []
  for (const p of ranked) {
    const clave = (p.nombre || '').toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').trim().split(' ')[0]
    vistos[clave] = (vistos[clave] || 0) + 1
    if (vistos[clave] <= 2) sel.push(p)
    if (sel.length >= n) break
  }
  const top = sel.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  return {
    tipo, ...def,
    productos: top,
    total: productos.length,
    mostrados: top.length,
    actualizado: fmtHoy(),
  }
}

// ---------------------------------------------------------------------------
// PÁGINAS POR PROVINCIA — cobertura de búsquedas locales ("precio del cemento
// en Santiago"). Cada provincia se mapea a su zona (Norte/Sur/Este) y muestra
// los precios de esa zona con marco local propio.
// ---------------------------------------------------------------------------

// Ciudades/apodos conocidos por provincia, para el copy (SEO local).
const CIUDAD_PROV = {
  'Distrito Nacional': 'Santo Domingo', 'La Altagracia': 'Higüey y Punta Cana',
  'La Vega': 'La Vega y Jarabacoa', 'Espaillat': 'Moca', 'Duarte': 'San Francisco de Macorís',
  'Peravia': 'Baní', 'Monseñor Nouel': 'Bonao', 'Sánchez Ramírez': 'Cotuí',
  'Hermanas Mirabal': 'Salcedo', 'Valverde': 'Mao', 'María Trinidad Sánchez': 'Nagua',
}

// Suplidores reales del directorio, para dar a cada provincia contenido PROPIO.
// Sin esto las 32 páginas eran calcadas: mismos precios (los datos son por zona,
// no por provincia) y solo cambiaba el nombre — Azua y Barahona diferían en 18
// palabras sobre 384, que es el patrón de contenido duplicado que Google castiga.
// Las ferreterías de cada provincia sí son distintas, y de paso es justo lo que
// busca alguien que quiere comprar cerca.
const _norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

let _provsPromise = null
function fetchProveedores() {
  if (!_provsPromise) {
    _provsPromise = (async () => {
      try {
        const res = await apiFetch(`${API_BASE}/proveedores?limit=5000`)
        if (!res.ok) return []
        const d = await res.json()
        return Array.isArray(d) ? d : (d.items || [])
      } catch { return [] }
    })()
  }
  return _provsPromise
}

// El campo ciudad es texto libre, pero sigue un formato estable:
// "barrio, municipio PROVINCIA CÓDIGO" — "Bella Vista, Boca Chica SD".
// Buscar el nombre de la provincia por contención (lo que se hacía antes)
// dejaba sin ubicar a 1.093 de 2.945 suplidores: los que se escriben con la
// localidad y el código pero sin la provincia ("Punta Cana, Higüey LA").
// Estas dos tablas recuperan esos casos.
const COD_PROVINCIA = {
  SD: 'Santo Domingo', DN: 'Distrito Nacional', LA: 'La Altagracia', LV: 'La Vega',
  SP: 'San Pedro de Macorís', SC: 'San Cristóbal', DU: 'Duarte', LR: 'La Romana',
  SJ: 'San Juan', AZ: 'Azua', PV: 'Peravia', ET: 'Espaillat', BR: 'Barahona',
  SA: 'Samaná', MN: 'Monseñor Nouel', MT: 'María Trinidad Sánchez',
}
// Localidades que la gente escribe sin provincia ni código.
const LOCALIDAD_PROVINCIA = {
  'punta cana': 'La Altagracia', 'bavaro': 'La Altagracia', 'veron': 'La Altagracia',
  'higuey': 'La Altagracia', 'bayahibe': 'La Altagracia',
  'boca chica': 'Santo Domingo', 'los alcarrizos': 'Santo Domingo',
  'las terrenas': 'Samaná', 'sosua': 'Puerto Plata', 'cabarete': 'Puerto Plata',
  'jarabacoa': 'La Vega', 'constanza': 'La Vega', 'bonao': 'Monseñor Nouel',
  'nagua': 'María Trinidad Sánchez', 'moca': 'Espaillat', 'bani': 'Peravia',
  'san francisco de macoris': 'Duarte',
}

// Cada suplidor va a UNA sola provincia, resuelto una vez para todo el build.
let _mapaProvPromise = null
function suplidoresPorProvincia() {
  if (!_mapaProvPromise) {
    _mapaProvPromise = (async () => {
      const [todos, provincias] = await Promise.all([fetchProveedores(), getProvincias()])
      const nombres = provincias.map((p) => ({ nombre: p.nombre, clave: _norm(p.nombre) }))
      const mapa = new Map()
      for (const p of todos) {
        if (p.activo === false) continue
        const bruto = (p.ciudad || '').trim()
        const c = _norm(bruto)
        let elegido = null

        // 1) Nombre de provincia dentro del texto. Gana la coincidencia MÁS A
        //    LA DERECHA, porque la provincia va al final: "Ensanche
        //    Independencia, Distrito Nacional SD" es del Distrito Nacional, no
        //    de la provincia Independencia (que queda en el suroeste).
        let mejorPos = -1
        let mejorLargo = 0
        for (const n of nombres) {
          const i = c.lastIndexOf(n.clave)
          if (i < 0) continue
          if (i > mejorPos || (i === mejorPos && n.clave.length > mejorLargo)) {
            mejorPos = i
            mejorLargo = n.clave.length
            elegido = n.nombre
          }
        }
        // 2) Código de dos letras al final.
        if (!elegido) {
          const m = bruto.match(/\b([A-Z]{2})$/)
          if (m && COD_PROVINCIA[m[1]]) elegido = COD_PROVINCIA[m[1]]
        }
        // 3) Localidad conocida.
        if (!elegido) {
          for (const [loc, prov] of Object.entries(LOCALIDAD_PROVINCIA)) {
            if (c.includes(loc)) { elegido = prov; break }
          }
        }
        if (!elegido) continue
        if (!mapa.has(elegido)) mapa.set(elegido, [])
        mapa.get(elegido).push(p)
      }
      return mapa
    })()
  }
  return _mapaProvPromise
}

async function proveedoresDe(nombreProvincia) {
  const mapa = await suplidoresPorProvincia()
  return [...(mapa.get(nombreProvincia) || [])]
    .sort((a, b) => (b.verificado === true) - (a.verificado === true) || (a.nombre || '').localeCompare(b.nombre || '', 'es'))
    .slice(0, 40)
    .map((p) => ({
      nombre: p.nombre, rubro: p.rubro || null, ciudad: p.ciudad || null,
      telefono: p.telefono || null, whatsapp: p.whatsapp || null, verificado: p.verificado === true,
    }))
}

let _zonasPromise = null
function fetchZonas() {
  if (!_zonasPromise) {
    _zonasPromise = (async () => {
      try {
        const res = await apiFetch(`${API_BASE}/zonas`)
        return res.ok ? await res.json() : []
      } catch { return [] }
    })()
  }
  return _zonasPromise
}

export async function getProvincias() {
  const zonas = await fetchZonas()
  const out = []
  for (const z of zonas) {
    const provs = (z.provincias || '').split(',').map((p) => p.trim()).filter(Boolean)
    for (const nombre of provs) {
      out.push({
        slug: slugify(nombre),
        nombre,
        ciudad: CIUDAD_PROV[nombre] || nombre,
        zonaId: z.id,
        zonaLabel: (ZONAS.find((zz) => zz.id === z.id) || {}).label || z.nombre,
        zonaColor: z.color || '#F0691E',
        provinciasZona: provs,
      })
    }
  }
  return out
}

// Resumen de los materiales curados (cemento, varilla…) con su precio típico
// por zona. Memoizado: se calcula una vez y sirve a las 32 provincias.
let _matResumenPromise = null
function getMaterialesResumen() {
  if (!_matResumenPromise) {
    _matResumenPromise = (async () => {
      const lista = await Promise.all(MATERIALES.map((m) => getMaterial(m.slug)))
      return lista.filter(Boolean).map((d) => ({
        slug: d.slug,
        nombre: d.nombre,
        unidad: d.unidad,
        // precio típico por zona (mediana ya calculada en zonaStats)
        zonas: Object.fromEntries(d.zonaStats.map((z) => [z.id, z.prom])),
      }))
    })()
  }
  return _matResumenPromise
}

export async function getProvincia(slug) {
  const provincias = await getProvincias()
  const def = provincias.find((p) => p.slug === slug)
  if (!def) return null
  // Materiales curados (recognizables) con el precio de la zona de la provincia.
  const resumen = await getMaterialesResumen()
  const productos = resumen
    .filter((m) => Number.isFinite(m.zonas[def.zonaId]))
    .map((m) => ({ slug: m.slug, nombre: m.nombre, unidad: m.unidad, precio: m.zonas[def.zonaId] }))
  const hermanas = provincias.filter((p) => p.zonaId === def.zonaId && p.slug !== slug)
  // Lo único realmente propio de esta provincia (los precios son de la zona).
  const proveedores = await proveedoresDe(def.nombre)
  return { ...def, productos, hermanas, proveedores, actualizado: fmtHoy() }
}

// Categoría real a la que pertenece un material, derivada de los datos: se
// cuenta la familia de la BD de sus propios productos y gana la mayoritaria.
// No es un mapa escrito a mano porque el catálogo cambia y un mapa fijo se
// desactualiza en silencio; así, si mañana el block se reclasifica, el enlace
// sigue apuntando a donde corresponde.
//
// Para qué: las páginas de material concentran el 84% de las impresiones del
// sitio y convierten al 0,63% (Search Console, 45 días a ago-2026), mientras
// que las de categoría y las de resumen convierten al 3,06% y 4,40%. Hoy una
// página de material solo enlaza a otras páginas de material, así que todo el
// tráfico circula por el tipo de página que peor convierte. Esto abre la
// puerta al que sí convierte.
const _catMatCache = new Map()
export async function categoriaDeMaterial(slug) {
  if (_catMatCache.has(slug)) return _catMatCache.get(slug)
  const promesa = (async () => {
    const def = MATERIALES.find((m) => m.slug === slug)
    if (!def) return null
    const listas = await Promise.all(def.queries.map(fetchItems))
    const filtro = FILTROS[slug]
    const conteo = new Map()
    const vistos = new Set()
    for (const lista of listas)
      for (const it of lista) {
        if (vistos.has(it.id) || !pasaFiltro(it, filtro) || !it.familia_id) continue
        vistos.add(it.id)
        conteo.set(it.familia_id, (conteo.get(it.familia_id) || 0) + 1)
      }
    if (!conteo.size) return null
    const [famId] = [...conteo.entries()].sort((a, b) => b[1] - a[1])[0]
    const cats = await getCategorias()
    return cats.find((c) => c.famId === famId) || null
  })()
  _catMatCache.set(slug, promesa)
  return promesa
}

// Mínimo de suplidores propios para que una provincia valga como página
// indexable. Los precios son POR ZONA (3 zonas para 32 provincias), así que lo
// único que distingue una provincia de otra es su directorio de ferreterías.
// Por debajo de este umbral la página es, en la práctica, la de su zona con
// otro nombre: Google la descubre y no la indexa ("Descubierta: actualmente sin
// indexar"), y de paso se lleva rastreo que necesitan las páginas que sí valen.
// Esas provincias siguen navegables, pero van con noindex y fuera del sitemap.
export const MIN_PROVEEDORES_INDEXABLE = 10

// Slugs de las provincias que superan el umbral. Se recalcula en cada build, así
// que una provincia entra sola al índice cuando su directorio crece.
let _indexablesPromise = null
export function provinciasIndexables() {
  if (!_indexablesPromise) {
    _indexablesPromise = (async () => {
      const provincias = await getProvincias()
      const pares = await Promise.all(
        provincias.map(async (p) => [p.slug, (await proveedoresDe(p.nombre)).length]),
      )
      return new Set(pares.filter(([, n]) => n >= MIN_PROVEEDORES_INDEXABLE).map(([s]) => s))
    })()
  }
  return _indexablesPromise
}

// Estadísticas del catálogo para la tarjeta "Estado del catálogo".
export async function getStats() {
  try {
    const res = await apiFetch(`${API_BASE}/stats`)
    if (!res.ok) return null
    const s = await res.json()
    const act30 = (s.zonas || []).reduce((a, z) => a + (z.actualizados_30d || 0), 0)
    return { total: s.items_total || 0, act30, contribuidores: s.contribuidores_activos || 0 }
  } catch { return null }
}

// ---------------------------------------------------------------------------
// Costo de construcción — alimenta la guía "cuánto cuesta construir una casa".
// Usa la MISMA configuración que la calculadora pública (bases, factores,
// indirectos, ITBIS), leída en build, para que los números coincidan exactos.
// ---------------------------------------------------------------------------

// Valores de respaldo si la API no responde en build (mismos que la config real).
const CALC_FALLBACK = {
  bases: [{ nombre: 'Casa 1 nivel', precio: 54000 }],
  niveles: [
    { nombre: 'Básico', factor: 0.85 },
    { nombre: 'Estándar', factor: 1 },
    { nombre: 'Premium', factor: 1.35 },
  ],
  zonas: [{ nombre: 'Norte', factor: 1 }],
  indirectos: [
    { nombre: 'Dirección técnica', pct: 5 },
    { nombre: 'Gastos administrativos', pct: 4 },
    { nombre: 'Seguros y fianzas', pct: 2 },
    { nombre: 'Imprevistos', pct: 5 },
    { nombre: 'Utilidad', pct: 8 },
  ],
}

async function fetchCalcConfig() {
  try {
    const res = await apiFetch(`${API_BASE}/calculadora-config`)
    if (!res.ok) return CALC_FALLBACK
    const r = await res.json()
    const d = r?.data
    return d && d.bases?.length ? d : CALC_FALLBACK
  } catch {
    return CALC_FALLBACK
  }
}

// Costo por m² con el mismo modelo de la calculadora:
//   directo = base × factorNivel × factorZona
//   indirecto = directo × (Σ indirectos %)
//   ITBIS = (directo + indirecto) × 10% × 18%
function costoM2(cfg, { basePrecio, factorNivel, factorZona }) {
  const directo = basePrecio * factorNivel * factorZona
  const indPct = (cfg.indirectos || []).reduce((s, i) => s + (Number(i.pct) || 0), 0) / 100
  const indirecto = directo * indPct
  const itbis = (directo + indirecto) * 0.1 * 0.18
  return { directo, indirecto, itbis, total: directo + indirecto + itbis }
}

// ---------------------------------------------------------------------------
// GUÍA "cuánto cuesta un quintal de varilla" — el segundo tema en volumen del
// sitio (542 imp) con conversión prácticamente nula (0.55% CTR). El patrón de
// búsqueda no es "precio de la varilla" (ya cubierto en /precios/varilla/):
// es la unidad — quintal, libra, calibre — que el fragmento de producto de
// Google no explica.
//
// Peso por varilla (20 pies) por calibre: NO es un promedio de mercado, es
// geometría pura (área de la sección × densidad del acero, 0.2836 lb/in³) —
// el mismo cálculo de cualquier tabla de acero de refuerzo (ASTM A615).
// ---------------------------------------------------------------------------
const DENSIDAD_ACERO_LB_IN3 = 0.2836
const LARGO_VARILLA_FT = 20
const CALIBRES = [
  { pulgadas: '3/8', decimal: 3 / 8, uso: 'Estribos, columnas y vigas pequeñas' },
  { pulgadas: '1/2', decimal: 1 / 2, uso: 'El más usado: columnas, vigas y losas' },
  { pulgadas: '5/8', decimal: 5 / 8, uso: 'Columnas y vigas de mayor carga' },
]

export async function getVarilla() {
  const data = await getMaterial('varilla')
  const precioQq = data.tipico

  const calibres = CALIBRES.map((c) => {
    const areaIn2 = Math.PI * (c.decimal / 2) ** 2
    const lbPorPie = areaIn2 * 12 * DENSIDAD_ACERO_LB_IN3
    const lbPorVarilla = lbPorPie * LARGO_VARILLA_FT
    const qqPorVarilla = lbPorVarilla / 100
    return {
      ...c,
      lbPorVarilla,
      qqPorVarilla,
      costoPorVarilla: Number.isFinite(precioQq) ? qqPorVarilla * precioQq : null,
    }
  })

  // Calibre de referencia para el ejemplo de la calculadora: 1/2" es el de
  // mayor uso general en estructuras residenciales de RD.
  const ref = calibres.find((c) => c.pulgadas === '1/2') || calibres[0]

  return {
    precioQq,
    precioLb: Number.isFinite(precioQq) ? precioQq / 100 : null,
    calibres,
    referencia: ref,
    actualizado: fmtHoy(),
  }
}

// ---------------------------------------------------------------------------
// GUÍA "cuánto cuesta echar el plato" (losa de techo) — así llama la
// comunidad dominicana a vaciar la losa. Sin competencia real en RD y con
// CTR altísimo en las pocas búsquedas que ya llegan (11-18%), pero volumen
// bajo: hay que verlo como cobertura de intención, no como el próximo block.
//
// A diferencia de block/pintura/varilla, ACÁ NO SE INVENTA NINGÚN
// RENDIMIENTO (kg de acero por m², espesor de losa…) porque esos varían por
// diseño estructural y publicar un número fijo sería fabricar un dato. En
// cambio, el catálogo YA tiene el precio real: "Losas planas…" es
// tipo_recurso TODO_COSTO —subcontrato llave en mano que incluye
// formaleta, desencofrado, malla y colocación— así que el precio por m² es
// un dato real de mercado, no una estimación armada acá.
// ---------------------------------------------------------------------------
export async function getLosaTecho() {
  const items = await fetchAll()
  const planas = items.filter((it) =>
    it.tipo_recurso === 'TODO_COSTO' &&
    /^losas planas/i.test(it.nombre || '') &&
    (it.unidad === 'M²' || it.unidad === 'M2'))

  const productos = agrupar(planas)
  const prom = (zonas) => {
    const v = Object.values(zonas || {}).filter(Number.isFinite)
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
  }
  const alturas = productos
    .map((p) => ({ nombre: p.nombre, precio: prom(p.zonas) }))
    .filter((a) => Number.isFinite(a.precio))
    // Orden por altura: "hasta 3.00m" primero (el caso más común, 1 nivel).
    .sort((a, b) => {
      const orden = ['hasta 3.00m', 'menor de 2.60m', 'mayor de 3.00m', 'mayor de 3.50m']
      const ia = orden.findIndex((o) => a.nombre.toLowerCase().includes(o))
      const ib = orden.findIndex((o) => b.nombre.toLowerCase().includes(o))
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
    })

  const ref = alturas.find((a) => /hasta 3\.00m/i.test(a.nombre)) || alturas[0] || null

  return { alturas, referencia: ref, actualizado: fmtHoy() }
}

// Devuelve los datos de la guía: costo/m² por terminación (Casa 1 nivel, zona
// Norte de referencia) + totales de ejemplo para tamaños de casa comunes.
export async function getCostoConstruccion() {
  const cfg = await fetchCalcConfig()
  const casa = (cfg.bases || []).find((b) => /casa\s*1|casa\s*un/i.test(b.nombre)) || cfg.bases[0]
  const norte = (cfg.zonas || []).find((z) => /norte/i.test(z.nombre)) || { factor: 1 }
  const indPct = (cfg.indirectos || []).reduce((s, i) => s + (Number(i.pct) || 0), 0)

  const porTerminacion = (cfg.niveles || []).map((n) => ({
    nombre: n.nombre,
    factor: Number(n.factor) || 1,
    ...costoM2(cfg, { basePrecio: casa.precio, factorNivel: Number(n.factor) || 1, factorZona: norte.factor }),
  }))

  const estandar = porTerminacion.find((t) => /est[aá]ndar/i.test(t.nombre)) || porTerminacion[0]
  const tamanos = [80, 120, 150, 200, 300].map((m2) => ({ m2, total: estandar.total * m2 }))

  return {
    baseNombre: casa.nombre,
    basePrecio: casa.precio,
    indirectoPct: indPct,
    porTerminacion,
    estandar,
    tamanos,
    actualizado: fmtHoy(),
  }
}

// ---------------------------------------------------------------------------
// Enlaces insumo → página de precio (plan Google, Fase 3)
//
// Cada fila del catálogo (id) → la página de este sitio donde está su precio:
// la del material si la tiene (cemento, block…), si no la de su categoría. Lo
// usan los análisis para enlazar sus insumos.
// ---------------------------------------------------------------------------
let _mapaItems = null
export function paginaDeItems() {
  _mapaItems ??= (async () => {
    const mapa = new Map()
    const [items, cats] = await Promise.all([fetchAll(), getCategorias()])
    const catPorFam = new Map(cats.map((c) => [c.famId, c]))
    for (const it of items) {
      const c = catPorFam.get(it.familia_id)
      if (c) mapa.set(it.id, { url: `/precios/categoria/${c.slug}/`, nombre: c.nombre })
    }
    for (const def of MATERIALES) {
      const d = await getMaterial(def.slug)
      for (const id of d?.itemIds || []) mapa.set(id, { url: `/precios/${def.slug}/`, nombre: def.nombre })
    }
    return mapa
  })()
  return _mapaItems
}
