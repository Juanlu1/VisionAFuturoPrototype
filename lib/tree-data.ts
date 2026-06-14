export type NodeGroup = 'temporal' | 'lugar' | 'toolkit'

export interface TreeNodeDef {
  id: string
  label: string
  question: string
  group: NodeGroup
  parentId: string | null
  childrenIds: string[]
  // If set, this node appears in its row but stays locked (shown with a
  // padlock, darker) until the sibling with this id has been answered.
  lockedUntil?: string
}

// Level ordering — each sub-array is one "row" (mobile) / "column" (desktop).
// Sizes vary 1 / 2 / 3 (never more than 3 in one level, no pagination needed)
// and the rhythm differs from stage to stage so it doesn't feel repetitive:
//   Etapa 1 → 1,3,2,2,1,3
//   Etapa 2 → 1,2,3,1,2,3
//   Etapa 3 → 1,3,2,1
// Levels of size 2 sometimes converge into a single shared child; levels of
// size 3 sometimes contain a "dead-end" node (no children) that stays locked
// (padlock, darker) until a sibling is answered.
export const LEVELS: string[][] = [
  ['scene'],
  ['article', 'place-comfort', 'future-far'],
  ['childhood', 'place-work'],
  ['dont-want-to-be', 'legacy'],
  ['year-of-life'],
  ['talents', 'good-at', 'action'],
  ['steel-beam'],
  ['dont-want-to-do', 'stress'],
  ['good-death', 'inspiration', 'ambitions'],
  ['satisfaction'],
  ['top10', 'representation'],
  ['library', 'historical-figure', 'foundation'],
  ['lottery'],
  ['models', 'positive-influence', 'avoid-professionally'],
  ['fears', 'academic-weaknesses'],
  ['study-habits'],
]

export const QUESTIONS: Record<string, TreeNodeDef> = {
  scene: {
    id: 'scene',
    label: 'La Escena',
    question: 'Imaginate una escena de tu futuro (a 3, 5 o 10 años). Describila visualmente y explicá por escrito qué sucede en ella.',
    group: 'temporal',
    parentId: null,
    childrenIds: ['article', 'place-comfort', 'future-far'],
  },
  article: {
    id: 'article',
    label: 'El Artículo',
    question: 'Dentro de 7 años, el diario publica un artículo acerca de vos. Entrevistan a uno de tus padres, a un hermano/a y a un amigo. ¿Qué te gustaría que dijeran de vos?',
    group: 'temporal',
    parentId: 'scene',
    childrenIds: ['childhood'],
  },
  'place-comfort': {
    id: 'place-comfort',
    label: 'Lugar de agrado',
    question: 'Elegí un lugar en el que te sentís a gusto (cualquiera). Describilo.',
    group: 'lugar',
    parentId: 'scene',
    childrenIds: ['place-work'],
  },
  'future-far': {
    id: 'future-far',
    label: 'El Futuro Lejano',
    question: 'Imaginá a 20 años de hoy. Estás rodeado por las personas más importantes de tu vida. ¿Quiénes son y qué están haciendo?',
    group: 'temporal',
    parentId: 'scene',
    childrenIds: [],
    // Stays locked (shown with padlock) until its sibling "place-comfort" is answered
    lockedUntil: 'place-comfort',
  },
  childhood: {
    id: 'childhood',
    label: 'De chico...',
    question: 'Cuando eras chico, ¿qué querías ser de grande?',
    group: 'toolkit',
    parentId: 'article',
    childrenIds: ['dont-want-to-be'],
  },
  'place-work': {
    id: 'place-work',
    label: 'Lugar de trabajo',
    question: 'Ahora imaginá cómo te gustaría que fuese tu lugar de trabajo ideal (más allá de la actividad). Describí el entorno físico.',
    group: 'lugar',
    parentId: 'place-comfort',
    childrenIds: ['legacy'],
  },
  'dont-want-to-be': {
    id: 'dont-want-to-be',
    label: '¿Qué no querés ser?',
    question: '¿Qué no querés ser?',
    group: 'toolkit',
    parentId: 'childhood',
    // Shared with "legacy" — converges into "year-of-life"
    childrenIds: ['year-of-life'],
  },
  legacy: {
    id: 'legacy',
    label: 'El Legado',
    question: 'Imaginá que dentro de muchos años escriben una nota sobre vos basada en entrevistas a todas las personas con las que interactuaste (familia, amigos, trabajo). ¿Cómo te gustaría ser recordado?',
    group: 'temporal',
    parentId: 'place-work',
    // Shared with "dont-want-to-be" — converges into "year-of-life"
    childrenIds: ['year-of-life'],
  },
  'year-of-life': {
    id: 'year-of-life',
    label: 'Un año de vida',
    question: 'Si te dijeran que tenés un año más de vida, ¿qué harías los siguientes 12 meses?',
    group: 'toolkit',
    parentId: 'dont-want-to-be',
    childrenIds: ['talents', 'good-at', 'action'],
  },
  talents: {
    id: 'talents',
    label: 'Talentos',
    question: 'Todos tenemos uno o más talentos. Escribí algunos.',
    group: 'toolkit',
    parentId: 'year-of-life',
    childrenIds: ['steel-beam'],
  },
  'good-at': {
    id: 'good-at',
    label: '¿En qué sos bueno?',
    question: '¿En qué áreas o cosas te gusta ser realmente bueno?',
    group: 'toolkit',
    parentId: 'year-of-life',
    childrenIds: [],
    // Stays locked (shown with padlock) until its sibling "talents" is answered
    lockedUntil: 'talents',
  },
  action: {
    id: 'action',
    label: 'Acción',
    question: 'Ahora pensá, ¿qué podrías estar haciendo en ese lugar de trabajo ideal?',
    group: 'lugar',
    parentId: 'year-of-life',
    childrenIds: [],
  },
  'steel-beam': {
    id: 'steel-beam',
    label: 'La Viga de Acero',
    question: 'Si pusieran una viga de acero (15 cm de ancho) entre dos rascacielos, ¿qué es lo que te haría cruzarla? (¿Dinero, mascota, hermano, fama?). Pensalo con cuidado.',
    group: 'toolkit',
    parentId: 'talents',
    childrenIds: ['dont-want-to-do', 'stress'],
  },
  'dont-want-to-do': {
    id: 'dont-want-to-do',
    label: '¿Qué no querés hacer?',
    question: '¿Qué no querés hacer?',
    group: 'toolkit',
    parentId: 'steel-beam',
    // Shared with "stress" — converges into "inspiration"
    childrenIds: ['good-death', 'inspiration'],
  },
  stress: {
    id: 'stress',
    label: 'Estrés',
    question: '¿Qué es lo que más te estresa?',
    group: 'toolkit',
    parentId: 'steel-beam',
    // Shared with "dont-want-to-do" — converges into "inspiration"
    childrenIds: ['inspiration', 'ambitions'],
  },
  'good-death': {
    id: 'good-death',
    label: 'Buena muerte',
    question: '¿Cómo sería una buena muerte para vos?',
    group: 'toolkit',
    parentId: 'dont-want-to-do',
    childrenIds: ['satisfaction'],
  },
  inspiration: {
    id: 'inspiration',
    label: 'Inspiración',
    question: 'Describí un momento en el que te hayas sentido profundamente inspirado.',
    group: 'toolkit',
    parentId: 'dont-want-to-do',
    childrenIds: [],
  },
  ambitions: {
    id: 'ambitions',
    label: 'Ambiciones',
    question: '¿Por qué tenés las ambiciones que tenés?',
    group: 'toolkit',
    parentId: 'stress',
    childrenIds: [],
    // Stays locked (shown with padlock) until its sibling "inspiration" is answered
    lockedUntil: 'inspiration',
  },
  satisfaction: {
    id: 'satisfaction',
    label: 'Satisfacción actual',
    question: '¿Estás en donde quisieras estar en este momento de tu vida?',
    group: 'toolkit',
    parentId: 'good-death',
    childrenIds: ['top10', 'representation'],
  },
  top10: {
    id: 'top10',
    label: 'Top 10',
    question: 'Hacé una lista con las 10 cosas que más te gusta hacer (cantar, leer, soñar despierto, etc.).',
    group: 'toolkit',
    parentId: 'satisfaction',
    // Shared with "representation" — converges into "historical-figure"
    childrenIds: ['library', 'historical-figure'],
  },
  representation: {
    id: 'representation',
    label: 'Representación',
    question: 'Pensá en algo (un objeto o símbolo) que te represente. ¿Por qué te representa?',
    group: 'toolkit',
    parentId: 'satisfaction',
    // Shared with "top10" — converges into "historical-figure"
    childrenIds: ['historical-figure', 'foundation'],
  },
  library: {
    id: 'library',
    label: 'La Biblioteca',
    question: 'Si pudieras pasar un día en una gran biblioteca estudiando lo que te gustara, ¿qué sería?',
    group: 'toolkit',
    parentId: 'top10',
    childrenIds: ['lottery'],
  },
  'historical-figure': {
    id: 'historical-figure',
    label: 'Personaje histórico',
    question: 'Si pudieras pasar una hora con cualquier personaje que vivió alguna vez, ¿quién sería?, ¿por qué? y ¿qué le preguntarías?',
    group: 'toolkit',
    parentId: 'top10',
    childrenIds: [],
    // Stays locked (shown with padlock) until its sibling "foundation" is answered
    lockedUntil: 'foundation',
  },
  foundation: {
    id: 'foundation',
    label: 'La Fundación',
    question: 'Si estuvieras a cargo de una fundación muy importante y pudieses abordar una sola problemática, ¿cuál elegirías?',
    group: 'toolkit',
    parentId: 'representation',
    childrenIds: [],
  },
  lottery: {
    id: 'lottery',
    label: 'La Lotería',
    question: '¿Qué es lo primero que harías si ganaras la lotería?',
    group: 'toolkit',
    parentId: 'library',
    childrenIds: ['models', 'positive-influence', 'avoid-professionally'],
  },
  models: {
    id: 'models',
    label: 'Modelos',
    question: '¿A qué personas te quisieras parecer y en qué aspectos? Si no hay nadie, ¿cómo te gustaría ser y a qué dedicarías tu vida si pudieras elegir libremente (sin trabas económicas u obligaciones)?',
    group: 'toolkit',
    parentId: 'lottery',
    childrenIds: ['fears'],
  },
  'positive-influence': {
    id: 'positive-influence',
    label: 'Influencia positiva',
    question: 'Pensá en una persona que haya producido una diferencia positiva en tu vida. ¿Qué cualidades tiene esa persona que te gustaría desarrollar?',
    group: 'toolkit',
    parentId: 'lottery',
    childrenIds: ['academic-weaknesses'],
  },
  'avoid-professionally': {
    id: 'avoid-professionally',
    label: 'Evitar (laboral)',
    question: 'Profesionalmente hablando, ¿qué querés evitar?',
    group: 'toolkit',
    parentId: 'lottery',
    childrenIds: [],
    // Stays locked (shown with padlock) until its sibling "positive-influence" is answered
    lockedUntil: 'positive-influence',
  },
  fears: {
    id: 'fears',
    label: 'Mis miedos',
    question: 'Si pienso en mi futuro, lo que a veces me da miedo es...',
    group: 'toolkit',
    parentId: 'models',
    // Shared with "academic-weaknesses" — converges into "study-habits"
    childrenIds: ['study-habits'],
  },
  'academic-weaknesses': {
    id: 'academic-weaknesses',
    label: 'Debilidades',
    question: 'Académicamente, ¿cuáles son mis debilidades?',
    group: 'toolkit',
    parentId: 'positive-influence',
    // Shared with "fears" — converges into "study-habits"
    childrenIds: ['study-habits'],
  },
  'study-habits': {
    id: 'study-habits',
    label: 'Hábito de estudio',
    question: 'Seamos honestos, ¿qué tan difícil te resulta sentarte y ponerte a estudiar? ¿Cuántas horas seguidas podés hacerlo? Cuando decís que lo vas a hacer, ¿lo terminás haciendo o terminás pateándolo para más adelante?',
    group: 'toolkit',
    parentId: 'fears',
    childrenIds: [],
  },
}

export const ALL_IDS: string[] = LEVELS.flat()

export const TOTAL_QUESTIONS = ALL_IDS.length  // 31

export const GROUP_LABELS: Record<NodeGroup, string> = {
  temporal: 'Visualizaciones temporales',
  lugar: 'Lugar fantaseado ocupacional',
  toolkit: 'Profundidad y motivación',
}

// Map of nodeId -> ids of every node that lists it as a child. Nodes shared
// by 2 parents (the "convergence" nodes) only unlock once ALL of their
// parents have been answered.
export const PARENTS: Record<string, string[]> = {}
for (const id of ALL_IDS) {
  for (const child of QUESTIONS[id].childrenIds) {
    (PARENTS[child] ??= []).push(id)
  }
}

// Group the 16 depth-levels into "etapas" of up to 6 levels each, so each
// stage fits on screen without scrolling. Once a stage's questions are all
// answered, the view advances to the next stage and starts fresh.
export const PHASE_SIZE = 6
export const PHASES: string[][][] = []
for (let i = 0; i < LEVELS.length; i += PHASE_SIZE) {
  PHASES.push(LEVELS.slice(i, i + PHASE_SIZE))
}

// Pre-computed hues per node (oklch, chroma 0.09, lightness 0.5) — a smooth
// gradient from indigo (256) to amber (26) following the journey order.
export const NODE_HUES: Record<string, number> = {
  scene: 256,
  article: 248,
  'place-comfort': 241,
  'future-far': 233,
  childhood: 225,
  'place-work': 218,
  'dont-want-to-be': 210,
  legacy: 202,
  'year-of-life': 195,
  talents: 187,
  'good-at': 179,
  action: 172,
  'steel-beam': 164,
  'dont-want-to-do': 156,
  stress: 149,
  'good-death': 141,
  inspiration: 133,
  ambitions: 126,
  satisfaction: 118,
  top10: 110,
  representation: 103,
  library: 95,
  'historical-figure': 87,
  foundation: 80,
  lottery: 72,
  models: 64,
  'positive-influence': 57,
  'avoid-professionally': 49,
  fears: 41,
  'academic-weaknesses': 34,
  'study-habits': 26,
}

export function getNodeColor(id: string, alpha?: number): string {
  const hue = NODE_HUES[id] ?? 200
  return alpha !== undefined
    ? `oklch(0.5 0.09 ${hue} / ${alpha})`
    : `oklch(0.5 0.09 ${hue})`
}
