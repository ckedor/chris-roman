import { Matrix4, Mesh, PlaneGeometry, ShaderMaterial, Vector3, Vector4, type MeshLambertMaterial, type Texture } from 'three'
import { BODIES, body, facing, type Vec } from './system'

/** Saturno ocupa o lugar dos anéis. */
const RING = 141700
/** De onde vem a luz: do lado oposto ao Sol, para a sombra dele não cobrir os outros. */
export const LAMP = new Vector3(0.42, 0.8, 0.5).normalize()

/**
 * Os astros parados num chão, em km e na mesma escala: em fila a partir do Sol, com
 * as luas de cada planeta em outra fila na frente dele. O chão fica na altura zero.
 */
export const ROW = (() => {
  const spots = new Map<string, { spot: Vec; north: Vec; front: Vec }>()
  const put = (id: string, x: number, z: number) => {
    const b = body(id)
    // A inclinação de verdade, para o lado. Saturno um pouco menos: os anéis furariam o chão.
    let tilt = Math.acos(facing(b.moon ? body(b.moon.of) : b, 0).north[1])
    if (id === 'saturno') tilt = 0.4
    if (b.moon || id === 'sol') tilt = 0
    // A longitude que fica de frente: na Terra, a do Brasil.
    const turn = id === 'terra' ? -0.9 : 0
    const [s, c] = [Math.sin(tilt), Math.cos(tilt)]
    const high = b.radius * Math.hypot(c * (1 - (b.flat ?? 0)), s)
    spots.set(id, { spot: [x, high, z], north: [s, c, 0], front: [-Math.sin(turn) * c, Math.sin(turn) * s, Math.cos(turn)] })
  }
  put('sol', -body('sol').radius - 30000, 0)
  let x = 0
  for (const p of BODIES.filter((b) => b.planet)) {
    const half = p.id === 'saturno' ? RING : p.radius
    const gap = 3000 + half * 0.3
    x += gap + half
    put(p.id, x, 0)
    const moons = BODIES.filter((b) => b.moon?.of === p.id)
    const space = Math.max(1500, half * 0.16)
    let at = x - (moons.reduce((sum, m) => sum + m.radius * 2, 0) + space * (moons.length - 1)) / 2
    for (const m of moons) {
      put(m.id, at + m.radius, half * 1.12 + 2500)
      at += m.radius * 2 + space
    }
    x += half + gap
  }
  return { spots, end: x }
})()

/** As sombras saem da conta exata de cada bola, e não de uma imagem: servem de Mimas ao Sol, que é 3.500 vezes maior. */
const SHADE = `
  uniform vec4 balls[${BODIES.length}];
  uniform int count; uniform vec4 saturn; uniform vec3 lamp; uniform vec3 pole; uniform sampler2D rings;
  // Quanto da luz chega (x) e quanto do céu se vê (y), que faz a sombra mole embaixo de cada bola.
  vec2 seen(vec3 p, vec3 n, int me) {
    vec2 s = vec2(1.);
    for (int i = 0; i < count; i++) {
      if (i == me) continue;
      vec3 o = balls[i].xyz - p;
      float r = balls[i].w, b = dot(o, lamp), l = length(o);
      if (b > 0.) {
        // Quanto mais longe da bola, mais mole a borda.
        float soft = b * .07;
        s.x *= smoothstep(-soft, soft, length(o - lamp * b) - r);
      }
      if (l < r * 30.) {
        float h = max(1., l / r), c = clamp(.5 * (dot(n, o) / l * h + 1.) / (h * h), 0., 1.);
        s.y *= 1. - c * sqrt(c);
      }
    }
    float t = dot(saturn.xyz - p, pole) / dot(lamp, pole);
    float r = (length(p + lamp * t - saturn.xyz) - 68600.) / 73100.;
    if (t > 0. && r > 0. && r < 1.) s.x *= 1. - .85 * textureLod(rings, vec2(r, .5), clamp(log2(t / 400.), 1., 7.)).a;
    return s;
  }`

/** O chão e a luz. Tudo é medido a partir da câmera, como no resto da cena. */
export function createFloor(rings: { value: Texture | null }) {
  const shared = {
    balls: { value: BODIES.map(() => new Vector4()) },
    count: { value: 0 },
    saturn: { value: new Vector4() },
    lamp: { value: LAMP },
    pole: { value: new Vector3(...ROW.spots.get('saturno')!.north) },
    rings,
  }
  /** O lugar de cada astro na lista de bolas, que muda com a vista. */
  const index = BODIES.map(() => ({ value: 0 }))
  const own = {
    turn: { value: new Matrix4() }, slope: { value: 0.36 }, aspect: { value: 1 },
    high: { value: 1 }, far: { value: 1 }, cell: { value: 1 }, blend: { value: 0 }, base: { value: new Vector3() }, west: { value: 0 },
  }
  // O chão cobre a tela toda e cada ponto procura onde o olhar bate nele: não tem fim nem perde precisão.
  const mesh = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms: { ...shared, ...own },
      depthTest: false, depthWrite: false,
      vertexShader: `uniform mat4 turn; uniform float slope; varying vec3 ray; uniform float aspect;
        void main() { ray = mat3(turn) * vec3(position.x * aspect * slope, position.y * slope, -1.); gl_Position = vec4(position.xy, 1., 1.); }`,
      fragmentShader: `${SHADE}
        uniform float high; uniform float far; uniform float cell; uniform float blend; uniform float west; uniform vec3 base; varying vec3 ray;
        // Xadrez com a média já feita dentro de cada pixel: não cintila ao longe.
        float checks(vec2 p, vec2 w) {
          vec2 i = 2. * (abs(fract((p - .5 * w) * .5) - .5) - abs(fract((p + .5 * w) * .5) - .5)) / w;
          return .5 - .5 * i.x * i.y;
        }
        void main() {
          vec3 d = normalize(ray);
          vec3 sky = mix(vec3(.030, .034, .055), vec3(.004, .005, .010), pow(clamp(d.y * 2.2, 0., 1.), .6));
          vec3 c = sky;
          // Longe demais já é só céu, e a conta estouraria.
          if (d.y * (far * 40. + high * 24.) < -high) {
            vec3 p = d * (high / -d.y);
            float away = length(p);
            vec2 at = (p.xz + base.xz) / cell;
            // O tamanho de um pixel no chão, pela conta: a derivada falharia no horizonte.
            vec2 w = vec2(fwidth(ray.x) + fwidth(ray.y) + fwidth(ray.z)) * away / cell / vec2(1., max(.02, -d.y)) + 1e-4;
            float k = mix(checks(at, w), checks(at / 10., w / 10.), blend);
            // Quente perto do Sol, frio perto de Plutão.
            float x = clamp((p.x - west + 7e5) / ${(ROW.end * 1.5 + 7e5).toFixed(1)}, 0., 1.);
            vec3 warm = mix(vec3(.21, .12, .085), vec3(.14, .092, .135), smoothstep(0., .6, x));
            vec3 tone = mix(warm, vec3(.05, .10, .165), smoothstep(.4, 1., x));
            c = mix(tone * .42, tone * 1.5 + .03, k);
            vec2 s = seen(p, vec3(0., 1., 0.), -1);
            c *= s.x * lamp.y * 1.15 + .28 * s.y;
            c = mix(c, sky, 1. - exp(-pow(away / (far * 5. + high * 3.), 1.6)));
          }
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = -1

  return {
    mesh,
    /** Faz um astro receber a luz e as sombras do chão. */
    light(material: MeshLambertMaterial, me: number) {
      material.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, shared, { high: own.high, me: index[me], size: { value: BODIES[me].radius } })
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 spot; varying vec3 out_;').replace('#include <begin_vertex>', '#include <begin_vertex>\nspot = (modelMatrix * vec4(position, 1.)).xyz; out_ = mat3(modelMatrix) * normal;')
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 spot; varying vec3 out_; uniform float high; uniform int me; uniform float size;${SHADE}`).replace('#include <opaque_fragment>', `
          vec3 n = normalize(out_);
          vec2 s = seen(spot, n, me);
          float up = (spot.y + high) / size;
          // Por baixo chega a luz que volta do chão, menos junto de onde a bola encosta.
          float around = mix(.10 * smoothstep(0., 1., up), .22, .5 + .5 * n.y) * s.y;
          outgoingLight = diffuseColor.rgb * (max(0., dot(n, lamp)) * s.x * 1.1 + around);
          #include <opaque_fragment>`)
      }
      material.customProgramCacheKey = () => 'row'
    },
    update(from: Vec, turn: Matrix4, slope: number, aspect: number, far: number) {
      // Só entram na conta as bolas que dá para ver: a sombra das outras seria menor que um pixel.
      let count = 0
      BODIES.forEach((b, i) => {
        const [x, y, z] = ROW.spots.get(b.id)!.spot.map((v, k) => v - from[k])
        if (b.id === 'saturno') shared.saturn.value.set(x, y, z, b.radius)
        index[i].value = -1
        if (b.radius / Math.hypot(x, y, z) < 0.0012) return
        index[i].value = count
        shared.balls.value[count++].set(x, y, z, b.radius)
      })
      shared.count.value = count
      own.turn.value.copy(turn)
      own.slope.value = slope
      own.aspect.value = aspect
      own.high.value = from[1]
      own.far.value = far
      own.west.value = -from[0]
      // Os quadrados crescem dez vezes quando a câmera se afasta dez vezes.
      const size = Math.log10(far / 12)
      const cell = 10 ** Math.floor(size)
      own.cell.value = cell
      const k = Math.min(1, Math.max(0, (size - Math.floor(size) - 0.75) / 0.25))
      own.blend.value = k * k * (3 - 2 * k)
      const wrap = (v: number) => ((v % (cell * 20)) + cell * 20) % (cell * 20)
      own.base.value.set(wrap(from[0]), 0, wrap(from[2]))
    },
  }
}
