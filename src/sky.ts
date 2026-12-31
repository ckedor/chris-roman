import OpenSeadragon from 'openseadragon'
import { createMotion, type View } from './motion'
import { levels, tileUrl, wholeWidth, type Picture } from './places'

/** A imagem na tela: arrastar e rolar são do OpenSeadragon; voo e teclado, do motion. */
export function createSky(element: HTMLElement, onView: () => void, onBroken: (broken: boolean) => void) {
  const viewer = OpenSeadragon({
    element,
    showNavigationControl: false,
    gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true },
    // Até 4 pixels de tela por pixel da foto: além disso só há borrão.
    maxZoomPixelRatio: 4,
    minZoomImageRatio: 0.8,
    visibilityRatio: 0.5,
    // O padrão pede um tile por quadro, e a chegada de um voo fica borrada.
    maxTilesPerFrame: 12,
    imageLoaderLimit: 12,
    maxImageCacheCount: 800,
  })
  const port = viewer.viewport
  // As teclas são todas do App.
  viewer.addHandler('canvas-key', (e) => void (e.preventDefaultAction = true))

  let picture: Picture | null = null
  const view = (): View => {
    const c = port.getCenter(true)
    return { x: c.x, y: c.y, w: 1 / port.getZoom(true) }
  }
  const jump = (v: View) => {
    port.zoomTo(1 / v.w, undefined, true)
    port.panTo(new OpenSeadragon.Point(v.x, v.y), true)
  }
  const { fly, stop, flying, steer, close } = createMotion(view, jump)
  /** O enquadramento pedido, enquanto ninguém mexe: mudou o tamanho da tela, ele é refeito. */
  let framed: (() => View) | null = null
  const loose = () => {
    stop()
    framed = null
  }
  viewer.addHandler('canvas-press', loose)
  viewer.addHandler('canvas-scroll', loose)
  viewer.addHandler('after-resize', () => {
    // Ele ainda ajusta a vista depois deste aviso; a nossa tem que ser a última.
    queueMicrotask(() => {
      if (!framed) return
      stop()
      jump(framed())
    })
  })
  viewer.addHandler('viewport-change', onView)
  viewer.addHandler('tile-load-failed', () => onBroken(true))
  viewer.addHandler('tile-loaded', () => onBroken(false))

  /** A vista que mostra a imagem inteira. */
  const whole = (): View => {
    return { x: 0.5, y: picture!.height / picture!.width / 2, w: wholeWidth(picture, port.getAspectRatio()) }
  }
  /** Um lugar é uma caixa 16:9: numa tela mais larga, a vista abre até caber a altura. */
  const fit = (v: View): View => ({ ...v, w: Math.max(v.w, ((v.w * 9) / 16) * port.getAspectRatio()) })

  return {
    view,
    stop,
    flying,
    /** Troca de imagem, se preciso, e vai ao lugar; sem lugar, mostra inteira. */
    open(p: Picture, to?: View, fluid = true, slow = 1) {
      stop()
      framed = () => (to ? fit(to) : whole())
      const go = () => {
        const end = to ? fit(to) : whole()
        fluid ? fly(end, slow) : jump(end)
      }
      if (picture === p) return go()
      picture = p
      viewer.addOnceHandler('open', () => {
        jump(whole())
        if (to) go()
        onView()
      })
      const { min, max } = levels(p)
      viewer.open({
        tileSource: {
          width: p.width,
          height: p.height,
          tileSize: 256,
          tileOverlap: p.source === 'deepzoom' ? 1 : 0,
          minLevel: min,
          maxLevel: max,
          getTileUrl: (level: number, column: number, row: number) => tileUrl(p, level, column, row),
        },
      })
    },
    /** Direções das teclas seguradas, de -1 a 1. */
    steer(x: number, y: number, z: number) {
      if (!picture) return
      if (x || y || z) framed = null
      steer(x, y, z, (dx, dy, zoom) => {
        const { w } = view()
        port.zoomBy(zoom, undefined, true)
        port.panBy(new OpenSeadragon.Point(dx * w, dy * w), true)
        port.applyConstraints(true)
      })
    },
    canvas: () => viewer.drawer.canvas as HTMLCanvasElement,
    close() {
      close()
      viewer.destroy()
    },
  }
}
