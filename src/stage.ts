import type { View } from './motion'
import { createSky } from './sky'
import type { Picture } from './places'
import type { createGlobe } from './globe'

/** O palco: a foto e o globo, um por vez, com os mesmos comandos. */
export function createStage(element: HTMLElement, onView: () => void, onBroken: (broken: boolean) => void) {
  const [flat, round] = [0, 1].map(() => element.appendChild(document.createElement('div')))
  const sky = createSky(flat, () => active === sky && onView(), onBroken)
  let globe: ReturnType<typeof createGlobe> | null = null
  let active: typeof sky | NonNullable<typeof globe> = sky
  let wanted = 0
  let closed = false
  // Escondido, mas com tamanho: sem ele, o OpenSeadragon perde a vista.
  const show = () => {
    flat.style.visibility = active === sky ? '' : 'hidden'
    round.style.visibility = active === sky ? 'hidden' : ''
  }
  show()
  return {
    view: () => active.view(),
    flying: () => active.flying(),
    async open(p: Picture, to?: View, fluid = true, slow = 1) {
      const turn = ++wanted
      // O three só é baixado no primeiro globo.
      if (p.source === 'globo' && !globe) {
        const { createGlobe } = await import('./globe')
        if (closed) return
        globe ??= createGlobe(round, () => active === globe && onView(), onBroken)
        if (turn !== wanted) return
      }
      active.stop()
      active = p.source === 'globo' ? globe! : sky
      show()
      active.open(p, to, fluid, slow)
    },
    steer: (x: number, y: number, z: number) => active.steer(x, y, z),
    canvas: () => active.canvas(),
    close() {
      closed = true
      sky.close()
      globe?.close()
      element.replaceChildren()
    },
  }
}
export type Stage = ReturnType<typeof createStage>
