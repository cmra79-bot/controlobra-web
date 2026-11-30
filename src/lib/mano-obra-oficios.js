// ---------------------------------------------------------------------------
// Oficios de MANO DE OBRA: una página por trabajo en /precios/mano-de-obra/<slug>/
// (pedido de Carlos, 30-nov-2026: «arma las páginas de todos los precios de
// mano de obra»).
//
// La BD agrupa la mano de obra en familias pensadas para presupuestar
// (TERMINACIONES, HORMIGONES, ENCOFRADOS…), que mezclan oficios y no coinciden
// con lo que la gente busca («cuánto cobra un albañil», «cuánto cobran por
// poner cerámica»). Cada producto de mano de obra cae en UN solo oficio:
// primero por palabras del nombre (en orden: la primera regla que coincide
// gana) y, si ninguna coincide, por su familia. Lo que no cae en ninguno va a
// «otros trabajos», así que TODOS los precios de mano de obra tienen página.
//
// Archivo sin imports a propósito: es lógica pura y se puede probar suelta.
// ---------------------------------------------------------------------------

// Unidades de la BD → cómo se dicen en una frase.
export const UNIDAD_TEXTO = {
  'UD': 'unidad', 'DIA': 'día', 'MES': 'mes', 'SEM': 'semana', 'HR': 'hora', 'M': 'metro lineal',
  'ML': 'metro lineal', 'M²': 'm²', 'M2': 'm²', 'M³': 'm³', 'M3': 'm³', 'M³N': 'm³', 'QQ': 'quintal',
  'P2': 'pie²', 'PT': 'pie tablar', 'LB': 'libra', 'PA': 'partida', 'GL': 'galón',
}
export const unidadTexto = (u) => UNIDAD_TEXTO[(u || '').toUpperCase()] || (u || '').toLowerCase()

// `palabras`: regex sobre el nombre. `unidades`: si se indica, además del nombre
// la unidad tiene que ser una de esas. `familias`: respaldo por familia de la BD.
// `destacados`: los precios que responden la pregunta de la página; cada uno es
// la mediana de los productos cuyo nombre coincide (todas las zonas).
export const OFICIOS = [
  {
    slug: 'jornales',
    buscar: 'ayudante',
    nombre: 'Jornales',
    emoji: '👷',
    palabras: /maestro|ayudante|pe[oó]n|obrero|trabajador|capataz|brigada|sereno|operador|salario|t[eé]cnico|plomero|electricista|carpintero|alba[ñn]il|varillero|pintor|operario|cuadrilla/i,
    unidades: ['DIA', 'MES', 'SEM', 'HR'],
    familias: ['JORNALES'],
    h1: '¿Cuánto cobra un maestro de obra, un albañil y un ayudante por día en RD?',
    seoTitle: '¿Cuánto cobra un maestro de obra por día en RD? Jornales {anio}',
    seoDesc: 'Jornal del maestro de obra, albañil, ayudante y peón en República Dominicana, por día y por zona (Norte, Sur, Este). Precios de mano de obra de la comunidad.',
    intro: 'El jornal (pago por día) del maestro de obra, el albañil, el ayudante, el peón y el resto del personal de una obra en República Dominicana, por zona, según los reportes de la comunidad de Precios Obra.',
    destacados: [
      { etiqueta: 'el maestro de obra', match: /^maestro( de obra)?( \(ma\))?$/i },
      { etiqueta: 'el capataz', match: /capataz/i },
      { etiqueta: 'el obrero calificado', match: /calificado \(tc\)|^trabajador de (2da|segunda)/i },
      { etiqueta: 'el ayudante', match: /^ayudante( de obra)?( \(ay\))?$/i },
      { etiqueta: 'el peón', match: /^pe[oó]n/i },
    ],
    nota: 'El <strong>jornal</strong> es lo que se le paga a cada persona por un día de trabajo (ocho horas). En obra se contrata así al personal de apoyo (ayudantes, peones) y, a veces, al maestro. Los oficios como pegar block, pañetar o poner cerámica casi siempre se pagan <strong>por ajuste</strong> (por unidad o por m²), no por día: búscalos en su oficio abajo.',
  },
  {
    slug: 'impermeabilizacion',
    buscar: 'impermeabilizante',
    nombre: 'Impermeabilización',
    emoji: '💧',
    palabras: /impermeabiliz|sellador|sellado|waterstop|pool coat|membrana/i,
    familias: ['IMPERMEABILIZACIÓN', 'IMPERMEABILIZACION'],
    h1: '¿Cuánto cobran por impermeabilizar un techo en RD? Mano de obra por m²',
    seoTitle: '¿Cuánto cobran por impermeabilizar un techo en RD? Precio m² {anio}',
    seoDesc: 'Precio de la mano de obra de impermeabilización por m² en RD: techos, sellador, piscinas. Por zona (Norte, Sur, Este), según la comunidad de Precios Obra.',
    intro: 'Lo que se cobra en República Dominicana por aplicar impermeabilizante, sellador y membranas en techos, muros y piscinas, por m² y por zona. Solo mano de obra, sin el material.',
    destacados: [
      { etiqueta: 'aplicar impermeabilizante', match: /aplicaci[oó]n (de )?impermeabilizante/i },
      { etiqueta: 'aplicar sellador', match: /aplicaci[oó]n de sellador/i },
      { etiqueta: 'impermeabilizar una piscina', match: /impermeabilizaci[oó]n de piscina/i },
    ],
  },
  {
    slug: 'pintura',
    buscar: 'pintura',
    nombre: 'Pintura',
    emoji: '🎨',
    palabras: /pintura|pintar|primer|barniz|masilla|lija|(primera|segunda) mano|empaste|cornisa|voluta/i,
    familias: ['PINTURAS'],
    h1: '¿Cuánto cobra un pintor por m² en RD? Precio de la mano de obra de pintura',
    seoTitle: '¿Cuánto cobra un pintor por metro cuadrado en RD? Precio {anio}',
    seoDesc: 'Lo que cobra un pintor en RD por m²: primera y segunda mano, primer, masilla, pintura industrial. Por zona (Norte, Sur, Este). Datos de la comunidad.',
    intro: 'Lo que cobra un pintor en República Dominicana por metro cuadrado de pared o techo, por mano y por tipo de trabajo (preparar la superficie, primer, acrílica, industrial), por zona. Solo mano de obra.',
    destacados: [
      { etiqueta: 'la segunda mano de pintura acrílica', match: /segunda mano acr[ií]lica/i },
      { etiqueta: 'aplicar primer', match: /aplicaci[oó]n primer/i },
      { etiqueta: 'pintura acrílica a dos manos', match: /acr[ií]lica en muros, 2 manos/i },
      { etiqueta: 'preparar la superficie (masilla y lija)', match: /preparaci[oó]n (de )?superficie/i },
    ],
    enlaceGuia: { href: '/guias/cuanto-cuesta-pintar-una-casa/', titulo: '¿Cuánto cuesta pintar una casa?' },
  },
  {
    slug: 'panete',
    buscar: 'pañete',
    nombre: 'Pañete y terminaciones',
    emoji: '🧽',
    palabras: /pa[ñn]ete|repello|enlucido|fraguache|\bcantos?\b(?! rodado)|zabaleta|gotero|resane|maestread|\bfino\b|vuelo/i,
    familias: ['TERMINACIONES'],
    h1: '¿Cuánto cobran por pañetar en RD? Precio del pañete por m² (mano de obra)',
    seoTitle: '¿Cuánto cobran por m² de pañete en RD? Mano de obra {anio}',
    seoDesc: 'Precio de la mano de obra de pañete por m² en RD: pañete maestreado, rateado, fraguache, cantos y goteros. Por zona (Norte, Sur, Este).',
    intro: 'Lo que cobra un albañil en República Dominicana por pañetar (repellar) muros y techos, por m², y por las terminaciones que lo acompañan (fraguache, cantos, goteros, fino), por zona. Solo mano de obra.',
    destacados: [
      { etiqueta: 'el pañete maestreado', match: /pa[ñn]ete maestreado/i },
      { etiqueta: 'el pañete rateado', match: /pa[ñn]ete.*rateado/i },
      { etiqueta: 'el fraguache', match: /fraguache/i },
      { etiqueta: 'los cantos', match: /\bcantos?\b(?! rodado)/i, unidad: 'M' },
    ],
  },
  {
    slug: 'block',
    buscar: 'bloques',
    nombre: 'Block y mampostería',
    emoji: '🧱',
    palabras: /bloque|block|mamposter|ladrillo|bnp/i,
    familias: ['MAMPOSTERIA', 'MAMPOSTERÍA'],
    h1: '¿Cuánto cobra un albañil por pegar block en RD? Mano de obra por unidad y m²',
    seoTitle: '¿Cuánto cobran por pegar un block en RD? Mano de obra {anio}',
    seoDesc: 'Lo que cobra un albañil por pegar block de 4, 6 y 8 en RD, por unidad y por m², más el vaciado de huecos y bastones. Por zona (Norte, Sur, Este).',
    intro: 'Lo que cobra un albañil en República Dominicana por pegar (colocar) block de 4", 6" y 8", por unidad, y por el vaciado de huecos y los bastones de varilla, por zona. Solo mano de obra, sin el block ni la mezcla.',
    destacados: [
      { etiqueta: 'pegar un block de 4"', match: /(colocaci[oó]n|instalaci[oó]n) (de )?bloques? (de )?4/i },
      { etiqueta: 'pegar un block de 6"', match: /(colocaci[oó]n|instalaci[oó]n) (de )?bloques? (de )?6/i },
      { etiqueta: 'pegar un block de 8"', match: /(colocaci[oó]n|instalaci[oó]n) (de )?bloques? (de )?8/i },
      { etiqueta: 'vaciar los huecos del block', match: /vaciado de huecos/i },
    ],
    // 12,5 blocks por m² de pared: el ajuste se cobra por block, la gente pregunta por m².
    porM2: { destacado: 1, factor: 12.5, texto: 'el m² de pared de block de 6" (12,5 blocks por m²)' },
    enlaceGuia: { href: '/guias/cuanto-cuesta-una-pared-de-block/', titulo: '¿Cuánto cuesta una pared de block?' },
  },
  {
    slug: 'pisos',
    buscar: 'colocación',
    nombre: 'Pisos y revestimientos',
    emoji: '🟫',
    palabras: /cer[aá]mic|porcelanato|m[aá]rmol|granito|z[oó]calo|coralina|baldosa|terrazo|quicio|huella|\bpisos?\b|travertino|revestimiento|azulejo/i,
    familias: ['PISOS', 'REVESTIMIENTOS'],
    h1: '¿Cuánto cobran por poner cerámica o porcelanato en RD? Mano de obra por m²',
    seoTitle: '¿Cuánto cobran por poner cerámica o porcelanato por m² en RD? {anio}',
    seoDesc: 'Lo que cobra un albañil por colocar cerámica, porcelanato, mármol y zócalos en RD, por m² y por metro, en piso y en pared. Por zona (Norte, Sur, Este).',
    intro: 'Lo que se cobra en República Dominicana por colocar cerámica, porcelanato, mármol, granito, coralina y zócalos, en piso y en pared, por m² o por metro lineal, por zona. Solo mano de obra, sin el material ni el pegamento.',
    destacados: [
      { etiqueta: 'poner cerámica de piso', match: /cer[aá]mica de piso/i },
      { etiqueta: 'poner porcelanato', match: /(colocaci[oó]n|instalaci[oó]n) (de )?porcelanato(?! escalera)/i },
      { etiqueta: 'poner zócalo', match: /z[oó]calo/i },
      { etiqueta: 'poner mármol', match: /(colocaci[oó]n|instalaci[oó]n) (de )?m[aá]rmol/i, unidad: 'M²' },
    ],
  },
  {
    slug: 'electricidad',
    buscar: 'salida',
    nombre: 'Electricidad',
    emoji: '💡',
    palabras: /el[eé]ctric|interruptor|tomacorriente|salidas? (de (?!agua|drenaje|desag)|al |sin )|panel|breaker|l[aá]mpara|luminaria|acometida|thhn|extractor|intercom|abanico|aterrizaje|voltaje/i,
    familias: ['ELECTRICOS', 'ELÉCTRICOS', 'ILUMINACIÓN', 'ILUMINACION'],
    h1: '¿Cuánto cobra un electricista por punto en RD? Precio de la mano de obra eléctrica',
    seoTitle: '¿Cuánto cobra un electricista por salida o punto en RD? {anio}',
    seoDesc: 'Lo que cobra un electricista en RD por salida (punto) de luz, interruptor y tomacorriente, por panel y por acometida. Por zona (Norte, Sur, Este).',
    intro: 'Lo que cobra un electricista en República Dominicana por cada salida (punto) de luz, interruptor o tomacorriente, por instalar paneles, acometidas y equipos, por zona. La mayoría es solo mano de obra; los que dicen «suministro e instalación» incluyen el material.',
    destacados: [
      { etiqueta: 'una salida de interruptor', match: /salida de interruptor simple/i },
      { etiqueta: 'una salida de tomacorriente', match: /salida de tomacorriente/i },
      { etiqueta: 'una salida de luz', match: /salida (de luces|el[eé]ctrica sencilla)/i },
      { etiqueta: 'instalar un panel de distribución', match: /panel de distribuci[oó]n/i },
    ],
  },
  {
    slug: 'plomeria',
    buscar: 'instalación',
    nombre: 'Plomería',
    emoji: '🚿',
    palabras: /inodoro|lavamanos|ducha|fregadero|lavaplato|orinal|tuber[ií]a|desag[uü]e|bajante|tinaco|cisterna|bomba|s[eé]ptico|filtrante|llave|v[aá]lvula|medidor(es)? de agua|agua potable|drenaje|registro|glp|\bgas\b|ba[ñn]era|lavadero|calentador|sanitari|plomer|ventilaci[oó]n de|rejilla|tubos?\b|conexi[oó]n de|abastecimiento de agua|hidrante/i,
    familias: ['HIDROSANITARIAS', 'APARATOS SANITARIOS', 'EQUIPOS SANITARIOS'],
    h1: '¿Cuánto cobra un plomero en RD? Precio de la mano de obra de plomería',
    seoTitle: '¿Cuánto cobra un plomero por instalar un inodoro en RD? {anio}',
    seoDesc: 'Lo que cobra un plomero en RD por instalar inodoro, lavamanos y ducha, por salida de agua y desagüe y por metro de tubería. Por zona (Norte, Sur, Este).',
    intro: 'Lo que cobra un plomero en República Dominicana por instalar aparatos sanitarios (inodoro, lavamanos, ducha, fregadero), por cada salida de agua o desagüe y por metro de tubería, por zona. Solo mano de obra.',
    destacados: [
      { etiqueta: 'instalar un inodoro', match: /instalaci[oó]n (de )?inodoro/i },
      { etiqueta: 'instalar un lavamanos', match: /instalaci[oó]n (de )?lavamanos/i },
      { etiqueta: 'instalar una ducha', match: /instalaci[oó]n (de )?(una )?ducha(?! exterior)/i },
      { etiqueta: 'instalar un desagüe', match: /instalaci[oó]n (de )?desag[uü]e/i },
    ],
  },
  {
    slug: 'encofrado',
    buscar: 'encofrado',
    nombre: 'Encofrado',
    emoji: '🪵',
    palabras: /encofrad|formaleta|desencofr|molde/i,
    familias: ['ENCOFRADOS'],
    h1: '¿Cuánto cobran por encofrar en RD? Mano de obra de encofrado de columnas, vigas y losas',
    seoTitle: 'Precio de la mano de obra de encofrado en RD: columnas, vigas, losa {anio}',
    seoDesc: 'Lo que se cobra en RD por encofrar columnas, vigas, muros y losas, por metro y por m². Por zona (Norte, Sur, Este). Datos de la comunidad de Precios Obra.',
    intro: 'Lo que cobra un carpintero de encofrado en República Dominicana por armar y desarmar el encofrado (formaleta) de columnas, vigas, muros y losas, por metro lineal o por m², por zona.',
    destacados: [
      { etiqueta: 'encofrar una columna', match: /encofrado (de |para )?columnas?/i, unidad: 'M' },
      { etiqueta: 'encofrar una viga', match: /encofrado (de |para )?vigas?/i, unidad: 'M' },
      { etiqueta: 'encofrar una losa', match: /losas? (planas?|inclinadas?)/i, unidad: 'M²' },
    ],
  },
  {
    slug: 'acero',
    buscar: 'colocación acero',
    nombre: 'Acero y armado',
    emoji: '🔩',
    palabras: /acero|varilla|malla electro|estribo|amarre|figurad/i,
    familias: ['ACEROS'],
    h1: '¿Cuánto cobran por armar acero en RD? Mano de obra de varilla por quintal',
    seoTitle: '¿Cuánto cobran por quintal de acero armado en RD? Mano de obra {anio}',
    seoDesc: 'Lo que cobra un varillero en RD por quintal de acero colocado, por metro de zapata, columna y viga, y por m² de malla electrosoldada. Por zona.',
    intro: 'Lo que cobra un varillero en República Dominicana por cortar, doblar, amarrar y colocar el acero de refuerzo, por quintal, por metro de elemento o por m² de malla, por zona. Solo mano de obra, sin la varilla.',
    destacados: [
      { etiqueta: 'el quintal de acero colocado', match: /(colocaci[oó]n|instalaci[oó]n).*(acero|varilla)/i, unidad: 'QQ' },
      { etiqueta: 'el m² de malla electrosoldada', match: /malla electrosoldada/i, unidad: 'M²' },
    ],
    enlaceGuia: { href: '/guias/cuanto-cuesta-un-quintal-de-varilla/', titulo: '¿Cuánto cuesta un quintal de varilla?' },
  },
  {
    slug: 'hormigon',
    buscar: 'hormigón',
    nombre: 'Hormigón y vaciado',
    emoji: '🏗️',
    palabras: /hormig|vaciado|losa|concreto|demolici|columna|viga|zapata|ciclópeo|ciclopeo|carpinter[ií]a por [aá]rea/i,
    familias: ['HORMIGONES'],
    h1: '¿Cuánto cobran por vaciar hormigón en RD? Mano de obra de vaciado y losa',
    seoTitle: '¿Cuánto cobran por vaciar hormigón en RD? Mano de obra {anio}',
    seoDesc: 'Lo que se cobra en RD por vaciar hormigón en losas, columnas, vigas y zapatas, por m³ y m², y por demoler. Por zona (Norte, Sur, Este).',
    intro: 'Lo que se cobra en República Dominicana por preparar y vaciar hormigón en losas, columnas, vigas y zapatas, por terminarlo y por demoler, por zona. Solo mano de obra, sin el cemento, la arena ni la grava.',
    destacados: [
      { etiqueta: 'vaciar una torta de hormigón', match: /vaciado de torta/i },
      { etiqueta: 'terminar el hormigón', match: /terminaci[oó]n (de )?hormig/i },
      { etiqueta: 'demoler hormigón armado', match: /demolici[oó]n.*hormig/i },
    ],
    enlaceGuia: { href: '/guias/cuanto-cuesta-echar-el-plato/', titulo: '¿Cuánto cuesta echar el plato?' },
  },
  {
    slug: 'techos-y-drywall',
    buscar: 'sheetrock',
    nombre: 'Techos y drywall',
    emoji: '🏠',
    palabras: /sheetrock|densglass|dens glass|plaf[oó]n|techo|zinc|aluzinc|asbesto|teja|cielo raso|fascia|drywall|gypsum|metaldeck|tablayeso|yeso|plywood/i,
    familias: ['SISTEMAS LIVIANOS'],
    h1: '¿Cuánto cobran por poner sheetrock o un techo de zinc en RD? Mano de obra',
    seoTitle: '¿Cuánto cobran por m² de sheetrock o techo de zinc en RD? {anio}',
    seoDesc: 'Lo que se cobra en RD por instalar sheetrock (drywall), plafones, techos de zinc, aluzinc y asbesto, por m² y por lámina. Por zona (Norte, Sur, Este).',
    intro: 'Lo que se cobra en República Dominicana por instalar sheetrock (drywall), Densglass, plafones y techos falsos, y por poner láminas de zinc, aluzinc o asbesto, por m², por metro o por lámina, por zona.',
    destacados: [
      { etiqueta: 'el m² de plafón de sheetrock', match: /plaf[oó]n.*sheetrock|sheetrock.*plaf[oó]n/i },
      { etiqueta: 'el m² de muro de Densglass', match: /muros? en.*densglass/i },
      { etiqueta: 'poner una lámina de zinc', match: /l[aá]minas? de zinc/i },
    ],
  },
  {
    slug: 'carpinteria',
    buscar: 'puerta',
    nombre: 'Carpintería y herrería',
    emoji: '🚪',
    palabras: /puerta|ventana|marco|closet|cl[oó]set|gabinete|mampara|carpinter|madera|aluminio|p[eé]rgola|louver|baranda|verja|perfil|herrer|tijerilla|pino/i,
    familias: ['CARPINTERIA MADERA', 'CARPINTERIA ALUMINIO', 'ESTRUCTURA METÁLICAS', 'ESTRUCTURA METÀLICAS', 'ESTRUCTURA METALICAS'],
    h1: '¿Cuánto cobran por instalar una puerta en RD? Mano de obra de carpintería',
    seoTitle: '¿Cuánto cobran por instalar una puerta en RD? Carpintería {anio}',
    seoDesc: 'Lo que se cobra en RD por instalar puertas, marcos, ventanas y closets, y por trabajos de herrería (verjas, barandas, estructuras). Por zona.',
    intro: 'Lo que se cobra en República Dominicana por instalar puertas, marcos, ventanas, mamparas y closets, y por trabajos de herrería y estructura (verjas, barandas, perfiles, tijerillas), por zona.',
    destacados: [
      { etiqueta: 'instalar una puerta', match: /instalaci[oó]n (de )?puerta/i, unidad: 'UD' },
      { etiqueta: 'montar un marco de madera', match: /montaje de marcos de madera/i },
      { etiqueta: 'una verja perimetral', match: /verja perimetral/i },
    ],
  },
  {
    slug: 'exteriores',
    buscar: 'malla ciclónica',
    nombre: 'Exteriores y urbanismo',
    emoji: '🌳',
    palabras: /cont[eé]n|bordillo|acera|bad[eé]n|cicl[oó]nica|p[uú]as|grama|[aá]rbol|siembra|asfalt|adoqu[ií]n|plantilla|jard[ií]n/i,
    familias: ['URBANISMO', 'JARDINERÍA', 'JARDINERIA', 'SEÑALIZACIÓN', 'SEÑALIZACION'],
    h1: 'Precio de la mano de obra de exteriores en RD: contenes, aceras, verjas y jardín',
    seoTitle: 'Mano de obra de contenes, aceras y exteriores en RD: precios {anio}',
    seoDesc: 'Lo que se cobra en RD por hacer contenes, bordillos, aceras, badenes, malla ciclónica y jardinería, por metro y por m². Por zona (Norte, Sur, Este).',
    intro: 'Lo que se cobra en República Dominicana por los trabajos de exterior y urbanismo: contenes, bordillos, aceras, badenes, malla ciclónica, sépticos y jardinería, por zona.',
    destacados: [
      { etiqueta: 'hacer un bordillo', match: /bordillo/i },
      { etiqueta: 'poner adoquines', match: /adoqu[ií]n/i, unidad: 'M²' },
      { etiqueta: 'poner malla ciclónica', match: /malla cicl[oó]nica/i },
      { etiqueta: 'sembrar grama', match: /grama/i },
    ],
  },
  {
    slug: 'excavacion',
    buscar: 'excavación',
    nombre: 'Excavación y movimiento de tierra',
    emoji: '⛏️',
    palabras: /excavaci|relleno|compact|compatac|\bbote\b|desmonte|retroexcav|motoniveladora|mototrailla|pata de cabra|vibrador|colch[oó]n de arena|grava|nivelaci[oó]n/i,
    familias: ['EXCAVACIONES', 'MOVIMIENTO DE TIERRAS', 'EQUIPOS', 'AGREGADOS'],
    h1: '¿Cuánto cobran por excavar en RD? Mano de obra de excavación y relleno por m³',
    seoTitle: '¿Cuánto cobran por m³ de excavación en RD? Mano de obra {anio}',
    seoDesc: 'Lo que se cobra en RD por excavar a mano en tierra, caliche o roca, por rellenar y compactar, por m³, y por hora de equipo. Por zona (Norte, Sur, Este).',
    intro: 'Lo que se cobra en República Dominicana por excavar a mano (en tierra, caliche o roca), rellenar y compactar, por m³, y por hora de los equipos de movimiento de tierra con su operador, por zona.',
    destacados: [
      { etiqueta: 'excavar a mano en tierra', match: /excavaci[oó]n.*(manual|a mano).*tierra|excavaci[oó]n de manual en tierra/i },
      { etiqueta: 'excavar a mano en roca', match: /excavaci[oó]n.*roca/i },
      { etiqueta: 'rellenar y compactar', match: /relleno/i },
    ],
  },
  {
    slug: 'otros-trabajos',
    buscar: '',
    nombre: 'Otros trabajos de obra',
    emoji: '🧰',
    palabras: null,
    familias: [],
    h1: 'Otros precios de mano de obra de construcción en RD',
    seoTitle: 'Otros precios de mano de obra de construcción en RD {anio}',
    seoDesc: 'Precios de mano de obra de preliminares, limpieza, replanteo, subcontratos y otros trabajos de obra en República Dominicana, por zona.',
    intro: 'El resto de los precios de mano de obra de construcción en República Dominicana: preliminares, replanteo, limpieza, almacén de obra, subidas de material y subcontratos varios, por zona.',
    destacados: [],
  },
]

const sinTilde = (s) => (s || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// Devuelve el slug del oficio de un producto de mano de obra.
export function oficioDe({ nombre, unidad, familia }) {
  const u = (unidad || '').toUpperCase()
  for (const o of OFICIOS) {
    if (!o.palabras || !o.palabras.test(nombre || '')) continue
    if (o.unidades && !o.unidades.includes(u)) continue
    return o.slug
  }
  const f = sinTilde(familia)
  for (const o of OFICIOS)
    if (o.familias.some((x) => sinTilde(x) === f)) {
      // Jornales por familia solo si se paga por tiempo; lo demás de esa
      // familia («Cámara de inspección…») no es un jornal.
      if (o.unidades && !o.unidades.includes(u)) continue
      return o.slug
    }
  return 'otros-trabajos'
}
