/**
 * O sistema solar em números: tamanhos em km e onde cada astro está num instante.
 * Os eixos são os da cena: x para o equinócio, y para o norte da eclíptica.
 */
export type Vec = [x: number, y: number, z: number]
export type Body = {
  id: string
  name: string
  /** Raio no equador e achatamento, em km. */
  radius: number
  flat?: number
  /** Cor média, em sRGB: a do ponto visto de longe e a de quem não tem mapa. */
  color: string
  map?: boolean
  /** Longitude no meio do mapa. */
  middle?: number
  /** Polo norte (ascensão reta e declinação, J2000), ângulo do meridiano em J2000 e quanto gira por dia. Fonte: IAU. */
  pole?: [ra: number, dec: number]
  spin?: [at: number, perDay: number]
  /** Elementos do JPL (1800 a 2050): a, e, I, L, periélio, nodo, e a variação de cada um por século. */
  planet?: { at: number[]; rate: number[] }
  /** Órbita de uma lua: em torno de quem, raio, dias por volta, longitude em J2000 e inclinação sobre o equador do planeta. */
  moon?: { of: string; a: number; days: number; at: number; tilt?: number }
  about: string
}

const AU = 149597870.7
const DEG = Math.PI / 180
export const LIGHT = 299792.458

const p = (...n: number[]) => ({ at: n.slice(0, 6), rate: n.slice(6) })
// As fases das luas de Saturno, Urano, Netuno e Plutão são de faz de conta; as das outras são as de verdade, com alguns graus de erro.
export const BODIES: Body[] = [
  { id: 'sol', name: 'Sol', radius: 695700, color: '#fffcf6', map: true, pole: [286.13, 63.87], spin: [84.176, 14.1844], about: 'Branco, visto do espaço; é o ar da Terra que o deixa amarelo' },
  { id: 'mercurio', name: 'Mercúrio', radius: 2439.7, color: '#928b84', map: true, pole: [281.01, 61.414], spin: [329.547, 6.1385025], planet: p(0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081), about: 'Cinza, quase da cor da Lua' },
  { id: 'venus', name: 'Vênus', radius: 6051.8, color: '#ece0c4', map: true, pole: [272.76, 67.16], spin: [160.2, -1.4813688], planet: p(0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418), about: 'Só se vê a nuvem, clara e sem marcas' },
  { id: 'terra', name: 'Terra', radius: 6378.1, flat: 0.00335, color: '#6f86a8', map: true, pole: [0, 90], spin: [190.147, 360.9856235], planet: p(1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0), about: 'O dia e a noite estão onde estão agora' },
  { id: 'lua', name: 'Lua', radius: 1737.4, color: '#8e8a84', map: true, pole: [269.995, 66.539], spin: [38.321, 13.17635815], moon: { of: 'terra', a: 384748, days: 27.321661, at: 218.316 }, about: 'Entre ela e a Terra cabem 30 Terras' },
  { id: 'marte', name: 'Marte', radius: 3396.2, flat: 0.00589, color: '#b88662', map: true, pole: [317.681, 52.887], spin: [176.63, 350.89198226], planet: p(1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343), about: 'Mais para caramelo do que para vermelho' },
  { id: 'jupiter', name: 'Júpiter', radius: 71492, flat: 0.06487, color: '#ccbca4', map: true, pole: [268.057, 64.495], spin: [284.95, 870.536], planet: p(5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106), about: 'Gira em 10 horas e por isso é achatado' },
  { id: 'io', name: 'Io', radius: 1821.6, color: '#ccc096', map: true, moon: { of: 'jupiter', a: 421800, days: 1.769137786, at: 106.1 + 203.4889558 * 8544.5 }, about: 'Coberta de enxofre' },
  { id: 'europa', name: 'Europa', radius: 1560.8, color: '#cec4b2', map: true, middle: 180, moon: { of: 'jupiter', a: 671100, days: 3.551181041, at: 175.7 + 101.3747247 * 8544.5 }, about: 'Gelo, com um oceano por baixo' },
  { id: 'ganimedes', name: 'Ganimedes', radius: 2634.1, color: '#988f84', map: true, moon: { of: 'jupiter', a: 1070400, days: 7.15455296, at: 120.6 + 50.3176092 * 8544.5 }, about: 'A maior lua, maior que Mercúrio' },
  { id: 'calisto', name: 'Calisto', radius: 2410.3, color: '#746a60', map: true, moon: { of: 'jupiter', a: 1882700, days: 16.6890184, at: 84.4 + 21.5710712 * 8544.5 }, about: 'A mais craterada' },
  { id: 'saturno', name: 'Saturno', radius: 60268, flat: 0.09796, color: '#dcc9a4', map: true, pole: [40.589, 83.537], spin: [38.9, 810.7939024], planet: p(9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794), about: 'Os anéis vão a 280 mil km de ponta a ponta, com uns 10 metros de espessura' },
  { id: 'mimas', name: 'Mimas', radius: 198.2, color: '#c4c2be', map: true, middle: 180, moon: { of: 'saturno', a: 185539, days: 0.942, at: 20 }, about: 'A lua da cratera enorme' },
  { id: 'encelado', name: 'Encélado', radius: 252.1, color: '#e8e9ea', map: true, middle: 180, moon: { of: 'saturno', a: 237948, days: 1.370218, at: 140 }, about: 'Reflete quase toda a luz que recebe' },
  { id: 'tetis', name: 'Tétis', radius: 531.1, color: '#d8d6d2', map: true, middle: 180, moon: { of: 'saturno', a: 294619, days: 1.887802, at: 260 }, about: 'Quase só gelo de água' },
  { id: 'dione', name: 'Dione', radius: 561.4, color: '#c4c2be', map: true, middle: 180, moon: { of: 'saturno', a: 377396, days: 2.736915, at: 50 }, about: 'Com penhascos de gelo' },
  { id: 'reia', name: 'Reia', radius: 763.8, color: '#c0bcb6', map: true, middle: 180, moon: { of: 'saturno', a: 527108, days: 4.518212, at: 200 }, about: 'A segunda maior de Saturno' },
  { id: 'tita', name: 'Titã', radius: 2574.7, color: '#d2a45a', moon: { of: 'saturno', a: 1221870, days: 15.945, at: 310 }, about: 'A névoa laranja esconde tudo' },
  { id: 'japeto', name: 'Jápeto', radius: 734.5, color: '#80766a', map: true, middle: 180, moon: { of: 'saturno', a: 3560820, days: 79.3215, at: 100, tilt: 15.47 }, about: 'Metade escura, metade clara' },
  { id: 'urano', name: 'Urano', radius: 25559, flat: 0.02293, color: '#bcdee2', map: true, pole: [257.311, -15.175], spin: [203.81, -501.1600928], planet: p(19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503, -0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589), about: 'Gira deitado' },
  { id: 'miranda', name: 'Miranda', radius: 235.8, color: '#a5a3a0', moon: { of: 'urano', a: 129390, days: 1.413479, at: 30, tilt: 4.2 }, about: 'Sem mapa inteiro: só a Voyager 2 passou por aqui' },
  { id: 'ariel', name: 'Ariel', radius: 578.9, color: '#aeaca8', moon: { of: 'urano', a: 191020, days: 2.520379, at: 150 }, about: 'A mais clara de Urano; sem mapa inteiro' },
  { id: 'umbriel', name: 'Umbriel', radius: 584.7, color: '#6e6c6a', moon: { of: 'urano', a: 266300, days: 4.144177, at: 280 }, about: 'A mais escura de Urano; sem mapa inteiro' },
  { id: 'titania', name: 'Titânia', radius: 788.4, color: '#968e86', moon: { of: 'urano', a: 435910, days: 8.705872, at: 60 }, about: 'A maior de Urano; sem mapa inteiro' },
  { id: 'oberon', name: 'Oberon', radius: 761.4, color: '#8a827a', moon: { of: 'urano', a: 583520, days: 13.463239, at: 210 }, about: 'A mais afastada das grandes; sem mapa inteiro' },
  { id: 'netuno', name: 'Netuno', radius: 24764, flat: 0.01708, color: '#a6c8de', map: true, pole: [299.36, 43.46], spin: [249.978, 541.1397757], planet: p(30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664), about: 'Quase da cor de Urano; o azul forte das fotos da Voyager era realçado' },
  { id: 'tritao', name: 'Tritão', radius: 1353.4, color: '#d0c4bc', map: true, moon: { of: 'netuno', a: 354759, days: 5.876854, at: 120, tilt: 156.9 }, about: 'Gira ao contrário do planeta' },
  { id: 'plutao', name: 'Plutão', radius: 1188.3, color: '#c4aa8e', map: true, middle: 180, pole: [132.993, -6.163], spin: [302.695, 56.3625225], planet: p(39.48211675, 0.2488273, 17.14001206, 238.92903833, 224.06891629, 110.30393684, -0.00031596, 0.0000517, 0.00004818, 145.20780515, -0.04062942, -0.01183482), about: 'Menor que a Lua, numa órbita inclinada' },
  { id: 'caronte', name: 'Caronte', radius: 606, color: '#96908a', map: true, moon: { of: 'plutao', a: 19596, days: 6.38723, at: 75 }, about: 'Tem metade do tamanho de Plutão e mostra sempre o mesmo lado a ele' },
]
const ALL = new Map(BODIES.map((b) => [b.id, b]))
export const body = (id: string) => ALL.get(id)!

export const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const length = (a: Vec) => Math.hypot(...a)
const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k]
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: Vec) => scale(a, 1 / length(a))
/** De um eixo da astronomia (z para o norte) para o da cena (y para o norte). */
const scene = (x: number, y: number, z: number): Vec => [x, z, -y]
const TILT = 23.43928 * DEG
/** Uma direção do céu, em ascensão reta e declinação, nos eixos da cena. */
export const sky = (ra: number, dec: number): Vec => {
  const [x, y, z] = [Math.cos(dec * DEG) * Math.cos(ra * DEG), Math.cos(dec * DEG) * Math.sin(ra * DEG), Math.sin(dec * DEG)]
  return scene(x, y * Math.cos(TILT) + z * Math.sin(TILT), z * Math.cos(TILT) - y * Math.sin(TILT))
}

/** Dias desde J2000, no tempo das efemérides, que anda 69 segundos à frente do relógio. */
export const days = (time: number) => time / 86400000 + 2440587.5 - 2451545 + 69.2 / 86400

/** Os eixos da órbita de um planeta (periélio e perpendicular), em km, e em que ponto dela ele está. */
function ellipse(b: Body, day: number) {
  const [a, e, I, L, peri, node] = b.planet!.at.map((v, i) => v + (b.planet!.rate[i] * day) / 36525)
  const [w, O, i] = [(peri - node) * DEG, node * DEG, I * DEG]
  const mean = (((L - peri) % 360) * DEG)
  let E = mean + e * Math.sin(mean)
  for (let n = 0; n < 8; n++) E -= (E - e * Math.sin(E) - mean) / (1 - e * Math.cos(E))
  const [cw, sw, cO, sO, ci, si] = [Math.cos(w), Math.sin(w), Math.cos(O), Math.sin(O), Math.cos(i), Math.sin(i)]
  const u = scale(scene(cw * cO - sw * sO * ci, cw * sO + sw * cO * ci, sw * si), a * AU)
  const v = scale(scene(-sw * cO - cw * sO * ci, -sw * sO + cw * cO * ci, cw * si), a * AU * Math.sqrt(1 - e * e))
  return { E, at: (E: number) => add(scale(u, Math.cos(E) - e), v, Math.sin(E)) }
}

/** O mesmo para uma lua, em torno do planeta: um círculo, no plano do equador dele. */
function circle(b: Body, day: number) {
  const { of, a, days, at, tilt = 0 } = b.moon!
  let north = sky(...body(of).pole!)
  let angle = (at + (360 * day) / days) * DEG
  let far = a
  if (b.id === 'lua') {
    // A da Lua acompanha a eclíptica, com 5 graus, e é a única em que a excentricidade se nota.
    const node = (125.04 - 0.05295377 * day) * DEG
    const mean = (134.963 + 13.064993 * day) * DEG
    north = scene(Math.sin(node) * Math.sin(5.145 * DEG), -Math.cos(node) * Math.sin(5.145 * DEG), Math.cos(5.145 * DEG))
    angle = (218.316 + 13.176396 * day + 6.289 * Math.sin(mean)) * DEG
    far = 385001 - 20905 * Math.cos(mean)
  }
  // A longitude conta do equinócio, projetado no plano da órbita.
  let x = unit(add([1, 0, 0], north, -north[0]))
  if (tilt) {
    const side = cross(north, x)
    north = add(scale(north, Math.cos(tilt * DEG)), side, Math.sin(tilt * DEG))
  }
  const y = cross(north, x)
  return { E: angle, at: (E: number) => add(scale(x, Math.cos(E) * far), y, Math.sin(E) * far) }
}

/** A curva da órbita, em torno do Sol ou do planeta, e o ângulo em que o astro está nela. */
export const orbit = (b: Body, day: number) => (b.planet ? ellipse(b, day) : circle(b, day))

/** Onde o astro está, em km a partir do Sol. */
export function place(b: Body, day: number): Vec {
  if (b.id === 'sol') return [0, 0, 0]
  const { E, at } = orbit(b, day)
  if (b.moon) return add(place(body(b.moon.of), day), at(E))
  // Os elementos dão o centro de massa da Terra com a Lua, que fica fora do centro da Terra.
  if (b.id !== 'terra') return at(E)
  const moon = circle(body('lua'), day)
  return add(at(E), moon.at(moon.E), -0.01215)
}

/** Para onde apontam o polo norte e o meio do mapa. Uma lua sem giro próprio mostra sempre a mesma face ao planeta. */
export function facing(b: Body, day: number): { north: Vec; front: Vec } {
  if (b.moon && !b.spin) {
    const { E, at } = circle(b, day)
    const front = unit(scale(at(E), b.middle ? 1 : -1))
    return { north: unit(cross(at(E), at(E + 1))), front }
  }
  const north = sky(...b.pole!)
  const node = unit(cross(sky(0, 90), north).map((v, i) => (b.pole![1] === 90 ? sky(90, 0)[i] : v)) as Vec)
  const turn = ((b.spin![0] + ((b.spin![1] * day) % 360) + (b.middle ?? 0)) % 360) * DEG
  return { north, front: add(scale(node, Math.cos(turn)), cross(north, node), Math.sin(turn)) }
}
