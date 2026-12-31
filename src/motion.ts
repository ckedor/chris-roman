/** Centro e largura da vista, em larguras da imagem (o y também). Num globo, a imagem é o mapa dele. */
export type View = { x: number; y: number; w: number }

/** O movimento da vista, igual na foto e no globo: o voo até um lugar e as teclas seguradas. */
export function createMotion(view: () => View, jump: (v: View) => void) {
  let flight = 0
  const stop = () => {
    cancelAnimationFrame(flight)
    flight = 0
  }

  /**
   * Voa pelo caminho de van Wijk e Nuij (2003): afasta, anda e aproxima numa
   * curva só, com a velocidade percebida constante. `slow` estica o tempo.
   */
  const fly = (to: View, slow = 1) => {
    stop()
    const from = view()
    const [dx, dy] = [to.x - from.x, to.y - from.y]
    const far = Math.hypot(dx, dy)
    const RHO = 1.4
    let length: number
    let at: (s: number) => [along: number, w: number]
    if (far < from.w * 1e-4) {
      const k = Math.sign(to.w - from.w)
      length = Math.abs(Math.log(to.w / from.w)) / RHO
      at = (s) => [s / (length || 1), from.w * Math.exp(k * RHO * s)]
    } else {
      const r = (w: number, sign: number) => {
        const b = (to.w ** 2 - from.w ** 2 + sign * RHO ** 4 * far ** 2) / (2 * w * RHO ** 2 * far)
        return -Math.asinh(b)
      }
      const r0 = r(from.w, 1)
      length = (r(to.w, -1) - r0) / RHO
      at = (s) => [
        (from.w * (Math.cosh(r0) * Math.tanh(RHO * s + r0) - Math.sinh(r0))) / (RHO ** 2 * far),
        (from.w * Math.cosh(r0)) / Math.cosh(RHO * s + r0),
      ]
    }
    const time = Math.min(9000, Math.max(900, length * 1300)) * slow
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / time))
      if (t === 1) {
        flight = 0
        return jump(to)
      }
      const [along, w] = at(length * t * t * (3 - 2 * t))
      jump({ x: from.x + dx * along, y: from.y + dy * along, w })
      flight = requestAnimationFrame(step)
    }
    flight = requestAnimationFrame(step)
  }

  // Teclas seguradas: a velocidade chega e some aos poucos.
  const want = { x: 0, y: 0, z: 0 }
  const speed = { x: 0, y: 0, z: 0 }
  let gliding = 0
  let last = 0
  return {
    fly,
    stop,
    flying: () => flight !== 0,
    /** Direções das teclas seguradas, de -1 a 1. `move` anda em larguras da vista e multiplica o zoom. */
    steer(x: number, y: number, z: number, move: (dx: number, dy: number, zoom: number) => void) {
      if (x || y || z) stop()
      Object.assign(want, { x: x * 0.7, y: y * 0.7, z: z * 1.4 })
      if (gliding) return
      const glide = (now: number) => {
        const dt = Math.min(0.1, (now - last) / 1000)
        last = now
        for (const k of ['x', 'y', 'z'] as const) speed[k] += (want[k] - speed[k]) * (1 - Math.exp(-dt * 9))
        move(speed.x * dt, speed.y * dt, Math.exp(speed.z * dt))
        const moving = Object.values(want).some(Boolean) || Object.values(speed).some((s) => Math.abs(s) > 0.004)
        gliding = moving ? requestAnimationFrame(glide) : 0
      }
      last = performance.now()
      gliding = requestAnimationFrame(glide)
    },
    close() {
      stop()
      cancelAnimationFrame(gliding)
    },
  }
}
