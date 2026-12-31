import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, LineBasicMaterial, LineLoop, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, BackSide,
  PerspectiveCamera, PointLight, Points, AmbientLight, RingGeometry, Scene, ShaderMaterial, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Texture, TextureLoader, Vector3, WebGLRenderer,
} from 'three'
import { createMotion } from './motion'
import { createFloor, LAMP, ROW } from './row'
import { BODIES, add, body, days, facing, length, orbit, place, sky, type Vec } from './system'

const FOV = 40
const HALF = Math.tan((FOV * Math.PI) / 360)
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))
/** De onde a textura dos anéis começa e onde acaba, em km a partir do centro de Saturno. */
const RINGS = [68600, 141700]
const POINTS = 400
/** A vista de tudo: até a órbita de Plutão. */
const WHOLE = 1.6e10

/** A vista: um astro no meio, de que lado se olha e a que distância do centro dele, em km. */
export type Look = { focus: string; turn: number; lift: number; far: number }

/**
 * O sistema solar inteiro, em km de verdade. As contas são feitas em números de
 * precisão dupla e a câmera fica sempre na origem da cena: a placa de vídeo só
 * recebe distâncias até a câmera, e nada treme mesmo a bilhões de km do Sol.
 *
 * Com `row`, os mesmos astros parados em fila num chão (row.ts), sem céu nem órbitas.
 */
export function createCosmos(element: HTMLElement, onFrame: () => void, row = false) {
  const renderer = new WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true })
  const canvas = renderer.domElement
  const tags = document.createElement('div')
  tags.className = 'tags'
  element.append(canvas, tags)
  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 1, 1e12)
  // Sem perder força com a distância: em Netuno o Sol é 900 vezes mais fraco, mas o olho se acostuma.
  const sun = new PointLight(0xffffff, Math.PI, 0, 0)
  scene.add(sun, new AmbientLight(0xffffff, 0.04))

  const loader = new TextureLoader()
  const texture = async (name: string) => {
    const map = await loader.loadAsync(`/tiles/sistema-${name}`)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = renderer.capabilities.getMaxAnisotropy()
    redraw()
    return map
  }

  // O céu, com a Via Láctea no plano dela: o meio da imagem é o centro da galáxia, e o alto dela, o sul.
  // Pequeno e desenhado antes de tudo: do tamanho certo, a placa perde a conta e ele sai em quadrados.
  const heaven = new Mesh(new SphereGeometry(1000, 64, 32), new MeshBasicMaterial({ side: BackSide, depthWrite: false, depthTest: false, visible: false }))
  {
    // O centro e o polo norte da galáxia, em longitude e latitude da eclíptica.
    const at = (lon: number, lat: number) => new Vector3().setFromSphericalCoords(1, ((90 - lat) * Math.PI) / 180, ((lon + 90) * Math.PI) / 180)
    const [center, north] = [at(266.84, -5.536), at(180.023, 29.811).negate()]
    heaven.setRotationFromMatrix(new Matrix4().makeBasis(center, north, new Vector3().crossVectors(center, north)))
  }
  heaven.renderOrder = -1
  if (!row) scene.add(heaven)
  if (!row) void texture('ceu/mapa.jpg').then((map) => {
    heaven.material.map = map
    heaven.material.visible = true
    heaven.material.needsUpdate = true
  }, () => {})

  // As estrelas que se veem a olho nu, no lugar, no brilho e na cor de cada uma.
  if (!row) void fetch('/globos/estrelas.json').then((r) => r.json()).then((list: number[]) => {
    const [spots, colors] = [new Float32Array((list.length / 4) * 3), new Float32Array(list.length)]
    for (let i = 0; i < list.length / 4; i++) {
      const [ra, dec, mag, bv] = list.slice(i * 4, i * 4 + 4)
      spots.set(sky(ra, dec).map((v) => v * 4e11), i * 3)
      const t = clamp((bv + 0.3) / 1.9, 0, 1)
      // Do azul ao laranja, bem de leve; o quarto número é o tamanho.
      colors.set([0.72 + 0.28 * Math.min(1, t * 2.2), 0.82 + 0.14 * Math.sin(t * Math.PI), 1 - 0.42 * t, clamp(4.4 - mag * 0.5, 1.2, 6)], i * 4)
    }
    const stars = new Points(
      new BufferGeometry().setAttribute('position', new BufferAttribute(spots, 3)).setAttribute('star', new BufferAttribute(colors, 4)),
      new ShaderMaterial({
        transparent: true, depthWrite: false, blending: AdditiveBlending,
        uniforms: { dense: { value: renderer.getPixelRatio() } },
        vertexShader: `#include <common>
          #include <logdepthbuf_pars_vertex>
          attribute vec4 star; uniform float dense; varying vec4 tint;
          void main() { tint = vec4(star.rgb, clamp(star.a / 3., .22, 1.)); gl_PointSize = max(1.6, star.a) * dense; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
          #include <logdepthbuf_vertex>
          }`,
        fragmentShader: `#include <common>
          #include <logdepthbuf_pars_fragment>
          varying vec4 tint;
          void main() {
            #include <logdepthbuf_fragment>
            gl_FragColor = vec4(tint.rgb, tint.a * smoothstep(.5, .15, length(gl_PointCoord - .5)));
          }`,
      }),
    )
    stars.frustumCulled = false
    stars.renderOrder = -1
    scene.add(stars)
    redraw()
  })

  // Para a sombra dos anéis em Saturno e a de Saturno nos anéis.
  const rings = { map: { value: null as Texture | null }, light: { value: new Vector3() } }
  const floor = row ? createFloor(rings.map) : null
  if (floor) scene.add(floor.mesh)
  const spotOf = (b: (typeof BODIES)[number], day: number) => (row ? ROW.spots.get(b.id)!.spot : place(b, day))
  const things = BODIES.map((b, i) => {
    const color = new Color(b.color)
    const material = b.id === 'sol' ? sunlight(color) : new MeshLambertMaterial({ color })
    const ball = new Mesh(new SphereGeometry(1, 128, 64), material)
    ball.scale.set(b.radius, b.radius * (1 - (b.flat ?? 0)), b.radius)
    ball.matrixAutoUpdate = false
    ball.frustumCulled = false
    scene.add(ball)
    if (floor && material instanceof MeshLambertMaterial) floor.light(material, i)
    else if (b.id === 'saturno' && material instanceof MeshLambertMaterial) {
      material.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, { rings: rings.map, light: rings.light })
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 spot;').replace('#include <begin_vertex>', `#include <begin_vertex>\nspot = position * vec3(1., ${1 - b.flat!}, 1.);`)
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 spot;\nuniform sampler2D rings;\nuniform vec3 light;').replace('#include <map_fragment>', `#include <map_fragment>
          float up = -spot.y / light.y;
          float ring = (length((spot + light * up).xz) * ${b.radius.toFixed(1)} - ${RINGS[0].toFixed(1)}) / ${(RINGS[1] - RINGS[0]).toFixed(1)};
          if (up > 0. && ring > 0. && ring < 1.) diffuseColor.rgb *= 1. - 0.85 * texture2D(rings, vec2(ring, .5), 2.).a;`)
      }
    }
    // A órbita, com os pontos mais juntos perto do astro: senão, de perto, a curva passaria longe dele.
    const path = row || b.id === 'sol' ? null : new LineLoop(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(POINTS * 3), 3)), new LineBasicMaterial({ color, transparent: true, depthWrite: false }))
    if (path) {
      path.frustumCulled = false
      scene.add(path)
    }
    const tag = document.createElement('button')
    tag.tabIndex = -1
    tag.innerHTML = `<i style="background:${b.color}"></i><span>${b.name}</span><small></small>`
    tag.onclick = () => go(b.id)
    tags.append(tag)
    return { b, ball, material, path, tag, loading: false, spot: [0, 0, 0] as Vec, size: 0, x: 0, y: 0, deep: 0 }
  })
  const thing = new Map(things.map((t) => [t.b.id, t]))

  const saturn = thing.get('saturno')!
  const disc = new Mesh(
    new RingGeometry(RINGS[0] / saturn.b.radius, RINGS[1] / saturn.b.radius, 256, 1).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      uniforms: { rings: rings.map, light: rings.light, view: { value: new Vector3() } },
      side: DoubleSide, transparent: true, depthWrite: false,
      vertexShader: `#include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 spot;
        void main() { spot = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); 
        #include <logdepthbuf_vertex>
        }`,
      fragmentShader: `#include <common>
        #include <logdepthbuf_pars_fragment>
        uniform sampler2D rings; uniform vec3 light; uniform vec3 view; varying vec3 spot;
        void main() {
          #include <logdepthbuf_fragment>
          vec4 c = texture2D(rings, vec2((length(spot) * ${saturn.b.radius.toFixed(1)} - ${RINGS[0].toFixed(1)}) / ${(RINGS[1] - RINGS[0]).toFixed(1)}, .5));
          // A sombra do planeta, e o lado de trás, que só recebe a luz que passa.
          float along = dot(spot, light);
          float near = length((spot - light * along) * vec3(1., ${(1 / (1 - saturn.b.flat!)).toFixed(4)}, 1.));
          float lit = along < 0. ? smoothstep(.99, 1.01, near) : 1.;
          lit *= light.y * view.y > 0. ? 2.8 : .7;
          gl_FragColor = vec4(c.rgb * lit, c.a);
          #include <colorspace_fragment>
        }`,
    }),
  )
  disc.matrixAutoUpdate = false
  disc.frustumCulled = false
  disc.visible = false
  scene.add(disc)

  // O brilho do Sol, do mesmo tamanho na tela a qualquer distância, como na foto de uma câmera.
  const glare = new Sprite(
    new SpriteMaterial({
      map: (() => {
        const c = document.createElement('canvas')
        c.width = c.height = 256
        const g = c.getContext('2d')!
        const light = g.createRadialGradient(128, 128, 0, 128, 128, 128)
        for (const [at, a] of [[0, 1], [0.04, 0.9], [0.09, 0.35], [0.25, 0.1], [0.6, 0.02], [1, 0]]) light.addColorStop(at, `rgba(255,250,240,${a})`)
        g.fillStyle = light
        g.fillRect(0, 0, 256, 256)
        return new CanvasTexture(c)
      })(),
      blending: AdditiveBlending, depthWrite: false, transparent: true,
    }),
  )
  if (!row) scene.add(glare)

  let look: Look = { focus: 'sol', turn: 0.6, lift: 0.6, far: WHOLE }
  /** A viagem entre dois astros: de onde se saiu e quanto do caminho já foi. */
  let trip: { from: Vec; long: number; along: number; turn: [number, number]; lift: [number, number] } | null = null
  let paths = true
  let time = Date.now()
  let pace = 1
  let last = performance.now()
  let drawing = 0

  const middle = (day: number): Vec => {
    const to = spotOf(body(look.focus), day)
    if (!trip) return to
    return add(trip.from, add(to, trip.from, -1), trip.long ? trip.along / trip.long : 1)
  }
  const eye = (): Vec => {
    const { turn, far } = look
    // Na fila, a câmera não desce abaixo do chão.
    const { radius } = body(look.focus)
    const lift = row ? Math.max(look.lift, Math.asin(clamp((radius * 0.1 - ROW.spots.get(look.focus)!.spot[1]) / far, -1, 1))) : look.lift
    return [Math.cos(turn) * Math.cos(lift) * far, Math.sin(lift) * far, Math.sin(turn) * Math.cos(lift) * far]
  }

  const draw = (now: number) => {
    drawing = 0
    time += Math.min(1000, now - last) * pace
    if (pace === 1) time = Date.now()
    last = now
    const day = days(time)
    const { clientWidth: wide, clientHeight: high } = canvas
    const from = add(middle(day), eye())
    camera.position.set(0, 0, 0)
    const [ex, ey, ez] = eye()
    camera.lookAt(-ex, -ey, -ez)
    camera.updateMatrixWorld()
    const pixel = high / 2 / HALF
    floor?.update(from, camera.matrixWorld, HALF, wide / high, look.far)
    const at = new Vector3()

    for (const t of things) {
      const { b, ball } = t
      t.spot = add(spotOf(b, day), from, -1)
      t.deep = length(t.spot)
      t.size = (b.radius / t.deep) * pixel
      const { north, front } = row ? ROW.spots.get(b.id)! : facing(b, day)
      const [x, y] = [new Vector3(...front), new Vector3(...north)]
      ball.visible = t.size > 0.05
      ball.matrix.makeBasis(x, y, new Vector3().crossVectors(x, y)).scale(ball.scale).setPosition(...t.spot)
      ball.matrixWorldNeedsUpdate = true
      // O mapa só vem de perto e vai embora de longe: todos juntos não cabem na placa de vídeo.
      if (b.map && t.size > 3 && !t.loading) {
        t.loading = true
        texture(`${b.id}/mapa.jpg`).then((map) => {
          if (t.material instanceof MeshLambertMaterial) {
            t.material.map = map
            t.material.color.set(0xffffff)
          } else t.material.uniforms.map.value = map
          t.material.needsUpdate = true
        }, () => {})
      } else if (t.loading && t.size < 1 && t.material instanceof MeshLambertMaterial && t.material.map) {
        t.material.map.dispose()
        t.material.map = null
        t.material.color.set(b.color)
        t.material.needsUpdate = true
        t.loading = false
      }
      at.set(...t.spot).project(camera)
      t.x = ((at.x + 1) / 2) * wide
      t.y = ((1 - at.y) / 2) * high

      if (t.path) {
        const round = b.moon ? thing.get(b.moon.of)! : thing.get('sol')!
        const { E, at: point } = orbit(b, day)
        const wideOrbit = (length(point(E)) / round.deep) * pixel
        // Some de perto do próprio astro, e quando a órbita toda é pequena demais.
        const fade = clamp((t.deep / b.radius - 15) / 60, 0, 1) * clamp((wideOrbit - 12) / 30, 0, 1)
        t.path.visible = paths && fade > 0
        if (t.path.visible) {
          t.path.material.opacity = 0.45 * fade
          const spots = t.path.geometry.getAttribute('position') as BufferAttribute
          const center = add(t.spot, point(E), -1)
          for (let i = 0; i < POINTS; i++) {
            const s = (2 * i) / POINTS - 1
            spots.setXYZ(i, ...add(center, point(E + Math.PI * Math.sign(s) * Math.abs(s) ** 3)))
          }
          spots.needsUpdate = true
        }
      }
    }

    const star = thing.get('sol')!
    sun.position.set(...star.spot)
    // De perto, o disco já ofusca sozinho.
    const bright = Math.max(110, star.size * 5) / pixel
    glare.position.set(...star.spot)
    glare.scale.setScalar(star.deep * bright)
    glare.material.opacity = clamp(1.2 - star.size / 200, 0.35, 1)

    disc.visible = saturn.size > 1 && !!rings.map.value
    if (saturn.size > 1 && !rings.map.value && !disc.userData.asked) {
      disc.userData.asked = true
      texture('aneis/mapa.png').then((map) => void ((rings.map.value = map), (saturn.material.needsUpdate = true)), () => {})
    }
    const back = saturn.ball.matrix.clone().setPosition(0, 0, 0).transpose()
    const local = (v: Vec) => new Vector3(...v).applyMatrix4(back)
    // A base tem escala: aqui só interessa a direção, medida nos eixos de Saturno.
    const squash = new Vector3(1 / saturn.b.radius, 1 / saturn.b.radius / (1 - saturn.b.flat!), 1 / saturn.b.radius)
    rings.light.value.copy(local(row ? [LAMP.x, LAMP.y, LAMP.z] : add(star.spot, saturn.spot, -1))).multiply(squash).normalize()
    disc.material.uniforms.view.value.copy(local(add([0, 0, 0], saturn.spot, -1)))
    disc.matrix.copy(saturn.ball.matrix).scale(new Vector3(1, 1 / (1 - saturn.b.flat!), 1))
    disc.matrixWorldNeedsUpdate = true

    // Os nomes, do mais importante para o menos: quem cairia em cima de outro não aparece.
    const taken: [number, number][] = []
    const rank = (t: (typeof things)[number]) => (t.b.id === look.focus ? 0 : t.b.id === 'sol' ? 1 : t.b.planet ? 2 : 3)
    for (const t of [...things].sort((a, b) => rank(a) - rank(b))) {
      const ahead = new Vector3(...t.spot).applyMatrix4(camera.matrixWorldInverse).z < 0
      const mother = t.b.moon && thing.get(t.b.moon.of)!
      const free = !taken.some(([x, y]) => Math.abs(x - t.x) < 90 && Math.abs(y - t.y) < 18)
      const hidden = things.some((o) => o !== t && o.size > 3 && o.deep < t.deep && Math.hypot(o.x - t.x, o.y - t.y) < o.size)
      // Um astro que já enche a tela não precisa de nome em cima.
      const on = ahead && free && !hidden && t.size < high / 6 && t.x > 0 && t.x < wide && t.y > 0 && t.y < high && (!mother || Math.hypot(mother.x - t.x, mother.y - t.y) > mother.size + 24)
      t.tag.hidden = !on
      if (!on) continue
      taken.push([t.x, t.y])
      t.tag.style.transform = `translate(${t.x}px, ${t.y}px)`
      t.tag.style.setProperty('--gap', `${Math.max(10, t.size + 8)}px`)
      t.tag.classList.toggle('small', t.size < 2.5)
      t.tag.lastElementChild!.textContent = row ? `${(t.b.radius * 2).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} km` : span(t.deep)
    }
    renderer.render(scene, camera)
    onFrame()
    if (pace > 1) redraw()
  }
  const redraw = () => void (drawing ||= requestAnimationFrame(draw))
  // Em tempo real quase nada anda: um quadro por segundo chega.
  const tick = row ? 0 : setInterval(redraw, 1000)

  const nearest = (id = look.focus) => body(id).radius * 1.15
  const motion = createMotion(
    () => ({ x: trip?.along ?? 0, y: 0, w: look.far }),
    ({ x, w }) => {
      look = { ...look, far: clamp(w, nearest(), 4e10) }
      if (trip) {
        trip.along = x
        const k = trip.long ? clamp(x / trip.long, 0, 1) : 1
        const mix = ([a, b]: [number, number]) => a + (b - a) * k * k * (3 - 2 * k)
        look = { ...look, turn: mix(trip.turn), lift: mix(trip.lift) }
        if (x === trip.long) trip = null
      }
      redraw()
    },
  )
  /** Viaja até um astro. O caminho afasta até caber tudo, anda e aproxima: dá para sentir a distância. */
  function go(id: string, far?: number, fluid = true) {
    motion.stop()
    const day = days(time)
    const from = middle(day)
    const to = spotOf(body(id), day)
    const long = length(add(to, from, -1))
    // Chega pelo lado do dia, um pouco de lado para se ver a sombra.
    const lit = row ? (far ? 0.95 : 1.4) : id === 'sol' ? look.turn : Math.atan2(-to[2], -to[0]) + 0.75
    const near = Math.round((look.turn - lit) / (2 * Math.PI)) * 2 * Math.PI + lit
    const lift = far ? (row ? 0.2 : 0.6) : 0.22
    const end = far ?? body(id).radius * (id === 'saturno' ? 13 : 6.5)
    look = { ...look, focus: id }
    if (!fluid || !long) {
      trip = null
      if (!fluid) look = { ...look, turn: near, lift, far: end }
      else motion.fly({ x: 0, y: 0, w: end })
      return redraw()
    }
    trip = { from, long, along: 0, turn: [look.turn, near], lift: [look.lift, lift] }
    motion.fly({ x: long, y: 0, w: end })
  }
  const loose = () => {
    motion.stop()
    if (!trip) return
    // Parou no meio do caminho: volta a mandar quem está no centro, de onde a vista estiver.
    const day = days(time)
    const to = spotOf(body(look.focus), day)
    const [x, y, z] = add(add(middle(day), eye()), to, -1)
    trip = null
    const far = Math.hypot(x, y, z)
    look = { ...look, far: Math.max(far, nearest()), lift: Math.asin(y / far), turn: Math.atan2(z, x) }
  }
  const pan = (dx: number, dy: number) => {
    // Rente ao chão, o mesmo gesto gira menos.
    const k = clamp((look.far - body(look.focus).radius) / look.far, 0.02, 1)
    look = { ...look, turn: look.turn + dx * k * 4, lift: clamp(look.lift + dy * k * 4, -1.55, 1.55) }
    redraw()
  }
  const zoom = (k: number) => {
    // Conta a partir do chão, para a chegada não bater nele.
    const floor = body(look.focus).radius
    look = { ...look, far: clamp(floor + (look.far - floor) * k, nearest(), 4e10) }
    redraw()
  }

  let press: { x: number; y: number } | null = null
  canvas.addEventListener('pointerdown', (e) => {
    loose()
    canvas.setPointerCapture(e.pointerId)
    press = { x: e.clientX, y: e.clientY }
  })
  canvas.addEventListener('pointermove', (e) => press && pan(e.movementX / canvas.clientWidth, e.movementY / canvas.clientWidth))
  canvas.addEventListener('pointerup', (e) => {
    const still = press && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 4
    press = null
    if (!still) return
    const hit = things.filter((t) => !t.tag.hidden || t.size > 3).filter((t) => Math.hypot(t.x - e.offsetX, t.y - e.offsetY) < Math.max(8, t.size)).sort((a, b) => a.deep - b.deep)[0]
    if (hit && hit.b.id !== look.focus) go(hit.b.id)
  })
  element.addEventListener('wheel', (e) => {
    e.preventDefault()
    loose()
    zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -150, 150) * 0.0025))
  }, { passive: false })

  const resize = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = element
    if (!clientWidth || !clientHeight) return
    // O chão da fila faz a conta das sombras em cada pixel: em tela densa, menos pixels.
    renderer.setPixelRatio(Math.min(row ? 1.25 : 2, devicePixelRatio))
    renderer.setSize(clientWidth, clientHeight)
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    cancelAnimationFrame(drawing)
    draw(performance.now())
  })
  resize.observe(element)

  /** Tudo de uma vez: no sistema, a partir do Sol; na fila, com Plutão perto e o Sol ao fundo. */
  const home = row ? { id: 'saturno', far: 1.1e6 } : { id: 'sol', far: WHOLE }

  return {
    go,
    goHome: (fluid = true) => go(home.id, home.far, fluid),
    whole: () => look.focus === home.id && look.far > home.far / 100 && (!row || look.far > home.far * 0.9),
    look: () => look,
    time: () => time,
    pace: () => pace,
    setPace(to: number) {
      pace = to
      if (to === 1) time = Date.now()
      last = performance.now()
      redraw()
    },
    togglePaths() {
      paths = !paths
      redraw()
    },
    steer(x: number, y: number, z: number) {
      if (x || y || z) loose()
      motion.steer(x, y, z, (dx, dy, k) => {
        if (dx || dy) pan(-dx * 0.5, dy * 0.5)
        if (k !== 1) zoom(k ** -1.6)
      })
    },
    /** Quantos km um pixel cobre, na distância do astro do meio. */
    perPixel: () => (look.far * HALF * 2) / canvas.clientHeight,
    distance: (a: string, b: string) => length(add(place(body(a), days(time)), place(body(b), days(time)), -1)),
    close() {
      motion.close()
      clearInterval(tick)
      cancelAnimationFrame(drawing)
      resize.disconnect()
      renderer.dispose()
      element.replaceChildren()
    },
  }
}
export type Cosmos = ReturnType<typeof createCosmos>

/** O disco do Sol: não recebe luz, e escurece um pouco na borda. */
function sunlight(color: Color) {
  return new ShaderMaterial({
    uniforms: { map: { value: null as Texture | null }, tint: { value: color } },
    vertexShader: `#include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 at; varying vec3 out_; varying vec3 eye;
      void main() { at = uv; out_ = normalize(mat3(modelMatrix) * normal); vec4 p = modelMatrix * vec4(position, 1.); eye = -normalize(p.xyz); gl_Position = projectionMatrix * viewMatrix * p;
      #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D map; uniform vec3 tint; varying vec2 at; varying vec3 out_; varying vec3 eye;
      void main() {
        #include <logdepthbuf_fragment>
        vec3 c = texture2D(map, at).rgb;
        gl_FragColor = vec4((c.r + c.g > .01 ? c : tint) * mix(.45, 1., sqrt(max(0., dot(normalize(out_), normalize(eye))))), 1.);
        #include <colorspace_fragment>
      }`,
  })
}

/** Uma distância, em km ou em tempo de luz. */
export function span(km: number) {
  const s = km / 299792.458
  const say = (n: number, unit: string) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: n < 10 ? 1 : 0 })} ${unit}`
  return s < 1 ? say(Math.round(km), 'km') : s < 60 ? say(s, 's-luz') : s < 3600 ? say(s / 60, 'min-luz') : say(s / 3600, 'h-luz')
}
