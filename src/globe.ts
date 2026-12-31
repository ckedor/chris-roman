import {
  AmbientLight, DirectionalLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
  type Texture,
} from 'three'
import { createMotion, type View } from './motion'
import { wholeWidth, type Picture } from './places'

const FOV = 30
const TURN = 2 * Math.PI
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

/**
 * Um astro em 3D, coberto pelo mapa da superfície. A vista é a mesma da foto,
 * medida em larguras do mapa: x é a volta em torno do astro, y vai de um polo (0) ao outro (0,5).
 */
export function createGlobe(element: HTMLElement, onView: () => void, onBroken: (broken: boolean) => void) {
  const renderer = new WebGLRenderer({ antialias: true })
  const canvas = renderer.domElement
  element.append(canvas)
  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.01, 50)
  const sun = new DirectionalLight(0xffffff, 3)
  const ambient = new AmbientLight(0xffffff, 0.2)
  scene.add(sun, ambient)
  const material = new MeshStandardMaterial({ roughness: 1 })
  const ball = new Mesh(new SphereGeometry(1, 256, 128), material)
  ball.visible = false
  scene.add(ball)

  let picture: Picture | null = null
  let now: View = { x: 0.5, y: 0.25, w: 0.6 }
  /** Metade da largura vista à distância 1. */
  const half = () => Math.tan((FOV * Math.PI) / 360) * camera.aspect
  let drawing = 0
  const render = () => {
    drawing = 0
    const [turn, down] = [now.x * TURN, now.y * TURN]
    const out = new Vector3(-Math.cos(turn) * Math.sin(down), Math.cos(down), Math.sin(turn) * Math.sin(down))
    camera.position.copy(out).multiplyScalar(1 + (now.w * TURN) / (2 * half()))
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    // De longe a luz vem de lado e dá volume; de perto vem de frente, para nada sumir na sombra.
    const near = clamp(1.3 - now.w / 0.35, 0, 1)
    sun.position.set(-1 + near, 0.7 * (1 - near), 1).applyQuaternion(camera.quaternion)
    ambient.intensity = 0.2 + near * 0.5
    renderer.render(scene, camera)
  }
  const jump = (v: View) => {
    // Quatro pixels de tela por pixel do mapa, como nas fotos.
    const closest = picture ? canvas.clientWidth / picture.width / 4 : 0.01
    now = { x: v.x - Math.floor(v.x), y: clamp(v.y, 0.004, 0.496), w: clamp(v.w, closest, 1.6 * wholeWidth(picture, camera.aspect)) }
    drawing ||= requestAnimationFrame(render)
    onView()
  }
  const { fly, stop, flying, steer, close } = createMotion(() => now, jump)
  // Perto do polo, a mesma distância na tela é um giro maior.
  const pan = (dx: number, dy: number) => jump({ ...now, x: now.x + (dx * now.w) / Math.max(0.15, Math.sin(now.y * TURN)), y: now.y + dy * now.w })

  const whole = (): View => ({ x: picture!.face ?? 0.5, y: picture!.tilt ?? 0.23, w: wholeWidth(picture, camera.aspect) })
  const fit = (v: View): View => ({ ...v, w: Math.max(v.w, ((v.w * 9) / 16) * camera.aspect) })
  /** O enquadramento pedido, enquanto ninguém mexe: mudou o tamanho da tela, ele é refeito. */
  let framed: (() => View) | null = null
  const loose = () => {
    stop()
    framed = null
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = element
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    renderer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    if (framed) stop()
    if (picture) jump(framed ? framed() : now)
    // Já, e não no próximo quadro: mudar o tamanho apaga o canvas.
    render()
  })
  resize.observe(element)

  // Arrastar gira o astro, que segue rodando um pouco depois de solto.
  let speed = { x: 0, y: 0 }
  let last = 0
  let coasting = 0
  canvas.addEventListener('pointerdown', (e) => {
    loose()
    cancelAnimationFrame(coasting)
    canvas.setPointerCapture(e.pointerId)
    speed = { x: 0, y: 0 }
    last = e.timeStamp
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return
    const [dx, dy] = [-e.movementX / canvas.clientWidth, -e.movementY / canvas.clientWidth]
    const dt = Math.max(1, e.timeStamp - last)
    speed = { x: speed.x * 0.6 + (dx / dt) * 0.4, y: speed.y * 0.6 + (dy / dt) * 0.4 }
    last = e.timeStamp
    pan(dx, dy)
  })
  canvas.addEventListener('pointerup', (e) => {
    // Parou antes de soltar: fica onde está.
    if (e.timeStamp - last > 60) return
    let before = performance.now()
    const coast = (time: number) => {
      const dt = Math.min(50, Math.max(0, time - before))
      before = time
      const k = Math.exp(-dt / 350)
      speed = { x: speed.x * k, y: speed.y * k }
      pan(speed.x * dt, speed.y * dt)
      if (Math.hypot(speed.x, speed.y) > 1e-5) coasting = requestAnimationFrame(coast)
    }
    coasting = requestAnimationFrame(coast)
  })
  const zoomAt = (e: MouseEvent, k: number) => {
    loose()
    cancelAnimationFrame(coasting)
    const before = now.w
    jump({ ...now, w: now.w * k })
    // O ponto debaixo do mouse fica debaixo do mouse.
    const moved = before / now.w - 1
    pan(clamp(e.offsetX / canvas.clientWidth - 0.5, -0.3, 0.3) * moved, clamp((e.offsetY - canvas.clientHeight / 2) / canvas.clientWidth, -0.2, 0.2) * moved)
  }
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault()
    zoomAt(e, Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -150, 150) * 0.0018))
  }, { passive: false })
  canvas.addEventListener('dblclick', (e) => zoomAt(e, 0.5))

  const loader = new TextureLoader()
  const load = (p: Picture, file: string) => loader.loadAsync(`/tiles/${p.tiles}/${file}`)
  const show = async (p: Picture) => {
    ball.visible = false
    let map: Texture
    try {
      map = await load(p, 'mapa.jpg')
    } catch {
      if (picture === p) onBroken(true)
      return
    }
    // A forma guarda o raio de cada ponto em 16 bits: o vermelho é o byte alto e o verde, o baixo.
    const shape = p.shape && (await loader.loadAsync(p.shape)).image
    if (picture !== p) return map.dispose()
    onBroken(false)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = renderer.capabilities.getMaxAnisotropy()
    material.map?.dispose()
    material.map = map
    material.needsUpdate = true
    ball.geometry.dispose()
    if (shape) {
      const { width, height } = shape as HTMLImageElement
      const small = new OffscreenCanvas(width, height).getContext('2d')!
      small.drawImage(shape as HTMLImageElement, 0, 0)
      const { data } = small.getImageData(0, 0, width, height)
      // Um vértice por pixel; a última coluna repete a primeira.
      const geometry = new SphereGeometry(1, width, height - 1)
      const at = geometry.getAttribute('position')
      for (let row = 0, i = 0; row < height; row++)
        for (let column = 0; column <= width; column++, i++) {
          const k = (row * width + (column % width)) * 4
          const radius = (data[k] * 256 + data[k + 1]) / 32768
          at.setXYZ(i, at.getX(i) * radius, at.getY(i) * radius, at.getZ(i) * radius)
        }
      geometry.computeVertexNormals()
      ball.geometry = geometry
    } else ball.geometry = new SphereGeometry(1, 256, 128)
    ball.visible = true
    drawing ||= requestAnimationFrame(render)
  }

  return {
    view: () => now,
    /** Troca de astro, se preciso, e vai ao lugar; sem lugar, mostra inteiro. */
    open(p: Picture, to?: View, fluid = true, slow = 1) {
      loose()
      cancelAnimationFrame(coasting)
      const fresh = picture !== p
      picture = p
      framed = () => (to ? fit(to) : whole())
      if (fresh) {
        jump(whole())
        void show(p)
        if (!to) return
      }
      const end = framed()
      // Pelo lado mais curto.
      fluid ? fly({ ...end, x: end.x + Math.round(now.x - end.x) }, slow) : jump(end)
    },
    steer(x: number, y: number, z: number) {
      if (!picture) return
      if (x || y || z) framed = null
      steer(x, y, z, (dx, dy, zoom) => {
        now = { ...now, w: now.w / zoom }
        pan(dx, dy)
      })
    },
    stop,
    flying,
    canvas: () => {
      // O WebGL só guarda o desenho até o fim do quadro.
      render()
      return canvas
    },
    close() {
      close()
      cancelAnimationFrame(coasting)
      cancelAnimationFrame(drawing)
      resize.disconnect()
      renderer.dispose()
    },
  }
}
