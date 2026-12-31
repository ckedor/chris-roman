import react from '@vitejs/plugin-react'
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { defineConfig, type Plugin } from 'vite'

const DATA = new URL('./data/', import.meta.url)
const PLACES = new URL('places.json', DATA)

/** De onde vem cada pasta de tiles, pelo nome dela. */
const SOURCES: [RegExp, (id: string, tile: string) => string][] = [
  [/^STScI-[0-9A-Z]{26}$/, (id, tile) => `https://stsci-opo.org/${id}/manifest_files/${tile}`],
  [/^heic\d{4}[a-z]$/, (id, tile) => `https://cdn.esahubble.org/archives/images/zoomable/${id}/${tile}`],
  [/^(weic|potm)\d{4}[a-z]$/, (id, tile) => `https://cdn.esawebb.org/archives/images/zoomable/${id}/${tile}`],
  [/^eso\d{4}(a|-eht-mwa)$/, (id, tile) => `https://cdn.eso.org/images/zoomable/${id}/${tile}`],
  [/^lnpm_v2$/, (id, tile) => `https://lroc.im-ldi.com/data/support/${id}/${tile}`],
]

/**
 * Tiles salvos num espaço de cor largo, mas sem dizer qual: o navegador os toma
 * por sRGB e as cores saem erradas. Descobertos comparando com a foto oficial.
 */
const PROFILES: Record<string, string> = {
  weic2216b: 'prophoto', weic2208a: 'prophoto', weic2211a: 'prophoto', weic2212a: 'prophoto',
  heic0611b: 'adobe', weic2320a: 'adobe', weic2506a: 'adobe',
}

/** Escreve ao lado e troca: uma queda no meio não deixa arquivo pela metade. */
async function save(file: URL, body: string | Uint8Array) {
  await mkdir(new URL('.', file), { recursive: true })
  const next = new URL(`${file.href}.${randomUUID()}`)
  // Sem o flush, uma queda de energia logo depois da troca deixa o arquivo vazio.
  await writeFile(next, body, { flush: true })
  await rename(next, file)
}

/**
 * Os tiles vêm do site de cada telescópio e ficam em data/tiles: o que já foi visto abre na hora,
 * até sem internet. Servir daqui também deixa salvar a tela como PNG, que o
 * navegador proíbe com imagens de outro site.
 */
const tiles: Plugin = {
  name: 'tiles',
  configureServer(server) {
    server.middlewares.use('/tiles', async (req, res, next) => {
      const path = /^\/([\w-]+)\/([\w-]+(?:\/[\w-]+)?\.(jpg|png))$/.exec(req.url ?? '')
      const from = path && SOURCES.find(([name]) => name.test(path[1]))?.[1](path[1], path[2])
      if (!path) return next()
      const [, id, tile, type] = path
      const file = new URL(`tiles/${id}/${tile}`, DATA)
      try {
        let body: Uint8Array | null = await readFile(file).catch(() => null)
        if (!body?.length) {
          // Sem site de origem: os planetas, cortados aqui por scripts/planetas.sh, e a Artemis II, em public/.
          if (!from) return next()
          const get = () => fetch(from, { signal: AbortSignal.timeout(30_000) })
          let got = await get()
          // O site da ESA às vezes falha e responde bem logo depois.
          if (got.status >= 500) got = await get()
          if (!got.ok) return void ((res.statusCode = got.status), res.end())
          body = new Uint8Array(await got.arrayBuffer())
          await save(file, body)
        }
        if (PROFILES[id]) {
          // O perfil entra logo depois do marcador de início do JPEG, num bloco APP2.
          const icc = await readFile(new URL(`./profiles/${PROFILES[id]}.icc`, import.meta.url))
          const head = Buffer.from('\xff\xe2\0\0ICC_PROFILE\0\x01\x01', 'latin1')
          head.writeUInt16BE(head.length - 2 + icc.length, 2)
          body = Buffer.concat([body.subarray(0, 2), head, icc, body.subarray(2)])
        }
        res.setHeader('content-type', type === 'jpg' ? 'image/jpeg' : 'image/png')
        res.setHeader('cache-control', 'max-age=31536000, immutable')
        res.end(body)
      } catch (e) {
        console.error('tile:', tile, e)
        res.statusCode = 502
        res.end()
      }
    })
  },
}

/** Os lugares guardados ficam em arquivo, e não no navegador: iguais na aba e no atalho. */
const savedPlaces: Plugin = {
  name: 'saved-places',
  configureServer(server) {
    server.middlewares.use('/api/places', async (req, res) => {
      const answer = (status: number, body = '') => {
        res.statusCode = status
        res.setHeader('content-type', 'application/json')
        res.end(body)
      }
      try {
        if (req.method === 'GET') {
          const text = await readFile(PLACES, 'utf8').catch((e) => {
            if (e.code === 'ENOENT') return '[]'
            throw e
          })
          return answer(200, text)
        }
        // Exigir JSON impede que outro site aberto no navegador escreva aqui.
        if (req.method !== 'PUT' || !req.headers['content-type']?.startsWith('application/json')) return answer(405)
        let text = ''
        for await (const part of req) text += part
        const list = JSON.parse(text)
        if (!Array.isArray(list)) return answer(400)
        await save(PLACES, JSON.stringify(list, null, 2))
        answer(200, '{}')
      } catch (e) {
        console.error('lugares guardados:', e)
        answer(500)
      }
    })
  },
}

export default defineConfig({
  plugins: [react(), tiles, savedPlaces],
  server: { watch: { ignored: ['**/data/**'] } },
})
