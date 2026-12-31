// Baixa, pelo app rodando, os tiles de todos os lugares numa tela de 1920 × 1080.
import { PICTURES, levels, tileUrl } from '../src/places.ts'

const [WIDE, HIGH] = [1920, 1080]
const urls = new Set<string>()
for (const p of PICTURES) {
  // Os da Artemis já estão no repo; os do sistema solar e os globos, scripts/planetas.sh prepara.
  if (/^(art|planeta-|globo-)/.test(p.tiles)) continue
  const { min, max: top } = levels(p)
  const high = p.height / p.width
  const whole = { x: 0.5, y: high / 2, w: Math.max(1, (high * WIDE) / HIGH) }
  for (const { x, y, w } of [whole, ...p.places])
    for (let level = min; level <= top; level++) {
      const width = p.width / 2 ** (top - level)
      // O primeiro nível com pixels bastantes para a tela é o último de que ela precisa.
      if (width * w > WIDE * 2) break
      const range = (from: number, to: number, size: number) => {
        const first = Math.max(0, Math.floor((from * width) / 256))
        const last = Math.min(Math.ceil(size / 2 ** (top - level) / 256) - 1, Math.floor((to * width) / 256))
        return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i)
      }
      const half = (w * HIGH) / WIDE / 2
      for (const column of range(x - w / 2, x + w / 2, p.width))
        for (const row of range(y - half, y + half, p.height)) urls.add(tileUrl(p, level, column, row))
    }
}

const queue = [...urls]
let failed = 0
await Promise.all(
  Array.from({ length: 16 }, async () => {
    for (let url; (url = queue.pop()); ) {
      const ok = await fetch(`http://localhost:5270${url}`).then(async (r) => (await r.arrayBuffer(), r.ok), () => false)
      if (!ok) failed++, console.error('falhou', url)
    }
  }),
)
console.log(`${urls.size} tiles, ${failed} falhas`)
