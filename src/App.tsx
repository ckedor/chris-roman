import { useEffect, useRef, useState } from 'react'
import { INFO } from './info'
import { PICTURES, changeSaved, wholeWidth, type Picture, type Place, type Saved } from './places'
import type { View } from './motion'
import { Scale } from './Scale'
import { createStage, type Stage } from './stage'

const ACTIONS = [
  { id: 'next', key: 'espaço', name: 'próximo lugar' },
  { id: 'whole', key: '0', name: 'imagem inteira' },
  { id: 'keep', key: 'g', name: 'guardar lugar' },
  { id: 'image', key: 's', name: 'salvar imagem' },
  { id: 'scale', key: 'e', name: 'escala' },
  { id: 'tour', key: 'p', name: 'passeio' },
] as const
type Action = (typeof ACTIONS)[number]['id']

/** As categorias, na ordem do menu, com a imagem que representa cada uma. */
const GROUPS: { name: Picture['group']; cover: string }[] = [
  { name: 'Roman', cover: 'centro' },
  { name: 'Hubble', cover: 'andromeda' },
  { name: 'Webb', cover: 'webb-pilares' },
  { name: 'Buracos negros', cover: 'm87' },
  { name: 'Sol', cover: 'sol' },
  { name: 'Planetas', cover: 'saturno' },
  { name: 'Lua', cover: 'terra-se-pondo' },
  { name: 'Luas', cover: 'io' },
  { name: 'Asteroides e cometas', cover: 'cometa' },
  { name: 'Globos 3D', cover: 'globo-lua' },
]
const inGroup = (group: string) => PICTURES.filter((p) => p.group === group)

const KEYS = [
  ['enter', 'menu'],
  ['backspace', 'voltar'],
  ['ctrl b', 'lugares'],
  ['i', 'informações'],
  ['+ -', 'zoom'],
  ['setas', 'andar'],
  ['1 a 9', 'voar'],
  ['ctrl ← →', 'outra imagem'],
  ['ctrl ↑ ↓', 'outro lugar'],
]

const HOLD: Record<string, string> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  h: 'left', l: 'right', k: 'up', j: 'down', '+': 'in', '=': 'in', '-': 'out', _: 'out',
}

/** Largura do menu lateral. */
const SIDE = 232

/** Quantas vezes mais perto do que a imagem inteira na tela. */
function zoom(p: Picture, w: number, aspect: number) {
  const z = wholeWidth(p, aspect) / w
  return `${z.toLocaleString('pt-BR', { maximumFractionDigits: z < 10 ? 1 : 0 })}×`
}

/** O que está aberto por cima. O menu tem dois níveis: as categorias (sem `group`) e as imagens de uma. */
type Panel = { kind: 'menu'; group: string | null; at: number } | { kind: 'name' } | null

export function App({ initial }: { initial: Saved[] }) {
  const stage = useRef<HTMLDivElement>(null)
  const sky = useRef<Stage | null>(null)
  const [picture, setPicture] = useState(0)
  const [view, setView] = useState<View>({ x: 0.5, y: 0.5, w: 1 })
  const [saved, setSaved] = useState<Saved[]>(initial)
  const [panel, setPanel] = useState<Panel>(() => (location.hash ? null : { kind: 'menu', group: null, at: 0 }))
  /** O menu lateral dos lugares, que fica como foi deixado. */
  const [side, setSide] = useState(() => localStorage.getItem('lugares') === 'sim')
  /** A ficha da imagem, que fica aberta enquanto se anda e troca de imagem. */
  const [info, setInfo] = useState(false)
  /** A régua, só quando pedida. */
  const [scale, setScale] = useState(false)
  /** O passeio: tela cheia, sem menus, andando sozinho. */
  const [tour, setTour] = useState(false)
  const [dark, setDark] = useState(false)
  /** O lugar guardado à espera do segundo toque para ser apagado. */
  const [dropping, setDropping] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [broken, setBroken] = useState(false)
  /** O último lugar visitado, de onde o espaço continua. */
  const visited = useRef(-1)

  const placesOf = (i: number): Place[] => [...PICTURES[i].places, ...saved.filter((p) => p.picture === PICTURES[i].id)]
  // O nome na tela sai da vista: chegar a um lugar andando também o mostra.
  const round = PICTURES[picture].source === 'globo'
  const here = placesOf(picture)
    .filter((p) => view.w < p.w * (round ? 1.6 : 3) && view.w > p.w / 12 && Math.abs(view.x - p.x) < p.w / 2 && Math.abs(view.y - p.y) < p.w / 3)
    .sort((a, b) => a.w - b.w)[0]

  const show = (p: Panel) => {
    setPanel(p)
    setDropping(null)
    setError('')
  }
  /** O menu na categoria da imagem que está na tela. */
  const browse = () => {
    const { group } = PICTURES[picture]
    show({ kind: 'menu', group, at: inGroup(group).indexOf(PICTURES[picture]) })
  }
  /** Os cards do nível aberto do menu, e o que cada um faz. */
  const cards = panel?.kind !== 'menu' ? [] : panel.group
    ? inGroup(panel.group).map((p) => ({ id: p.id, name: p.name, note: '', about: p.about, image: p.id, go: () => open(PICTURES.indexOf(p), 0) }))
    : [
        ...GROUPS.map((g) => ({ id: g.name as string, name: g.name as string, note: String(inGroup(g.name).length), about: '', image: g.cover, go: () => show({ kind: 'menu', group: g.name, at: 0 }) })),
        // Não são categorias: abrem os modelos 3D, que têm tela própria (main.tsx).
        { id: 'sistema', name: 'Sistema solar', note: '3D', about: 'Tamanhos, distâncias e cores de verdade', image: 'sistema', go: () => void (location.hash = 'sistema') },
        { id: 'fila', name: 'Em fila', note: '3D', about: 'Do Sol a Plutão, com as luas, na mesma escala', image: 'fila', go: () => void (location.hash = 'fila') },
      ]
  const back = () => {
    if (panel?.kind !== 'menu') browse()
    else if (panel.group) show({ kind: 'menu', group: null, at: GROUPS.findIndex((g) => g.name === panel.group) })
  }
  const toggleSide = () => {
    localStorage.setItem('lugares', side ? 'não' : 'sim')
    setSide(!side)
    setDropping(null)
  }
  /** `at` 0 é a imagem inteira; os lugares vêm depois. */
  const open = (i: number, at: number) => {
    show(null)
    setPicture(i)
    visited.current = at - 1
    sky.current?.open(PICTURES[i], placesOf(i)[at - 1])
  }
  const act = (id: Action) => {
    if (id === 'keep') return show({ kind: 'name' })
    show(null)
    if (id === 'whole') open(picture, 0)
    if (id === 'scale') setScale(!scale)
    if (id === 'tour') setTour(true)
    // Depois do último lugar, a próxima imagem.
    if (id === 'next') {
      if (visited.current + 1 < placesOf(picture).length) open(picture, visited.current + 2)
      else open((picture + 1) % PICTURES.length, 0)
    }
    if (id === 'image')
      sky.current?.canvas().toBlob((b) => {
        if (!b) return
        const a = document.createElement('a')
        a.href = URL.createObjectURL(b)
        a.download = `${PICTURES[picture].id}-${here?.id ?? view.w.toFixed(4)}.png`
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      })
  }
  const keep = async (name: string) => {
    const from = sky.current!.canvas()
    const small = document.createElement('canvas')
    ;[small.width, small.height] = [480, 300]
    const k = Math.max(480 / from.width, 300 / from.height)
    small.getContext('2d')!.drawImage(from, (480 - from.width * k) / 2, (300 - from.height * k) / 2, from.width * k, from.height * k)
    const made: Saved = { id: `meu-${Date.now().toString(36)}`, picture: PICTURES[picture].id, name, ...sky.current!.view(), image: small.toDataURL('image/webp', 0.8) }
    try {
      setSaved(await changeSaved((list) => [...list, made]))
      show(null)
    } catch {
      setError('Não consegui guardar')
    }
  }
  const drop = async (p: Place) => {
    if (dropping !== p.id) return setDropping(p.id)
    try {
      setSaved(await changeSaved((list) => list.filter((x) => x.id !== p.id)))
      setDropping(null)
    } catch {
      setError('Não consegui apagar')
    }
  }

  // Só quando a escolha muda: a cada desenho, ela puxaria de volta quem rola.
  useEffect(() => void document.querySelector('.cards .on')?.scrollIntoView({ block: 'nearest' }), [panel])
  useEffect(() => void document.querySelector('.side .on')?.scrollIntoView({ block: 'nearest' }), [here?.id, side])

  const steer = useRef<(e: KeyboardEvent) => boolean>(() => false)
  const onKey = (e: KeyboardEvent) => {
    if (tour) {
      setTour(false)
      return e.preventDefault()
    }
    const ctrl = e.ctrlKey && !e.metaKey && !e.altKey
    if (!ctrl && (e.ctrlKey || e.metaKey || e.altKey)) return
    // No campo do nome, só o esc é nosso.
    if (panel?.kind === 'name') return e.key === 'Escape' ? show(null) : undefined
    if (panel) {
      if (ctrl) return
      const cols = getComputedStyle(document.querySelector('.cards')!).gridTemplateColumns.split(' ').length
      const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols, h: -1, l: 1, k: -cols, j: cols }[e.key]
      if (by) {
        // Descer para uma fileira incompleta para no último card.
        const down = by === cols && Math.floor(panel.at / cols) < Math.floor((cards.length - 1) / cols)
        const to = down ? Math.min(panel.at + by, cards.length - 1) : panel.at + by
        if (cards[to]) show({ ...panel, at: to })
      } else if (e.key === 'Tab') {
        const to = GROUPS.findIndex((g) => g.name === panel.group) + (e.shiftKey ? -1 : 1) + GROUPS.length
        if (panel.group) show({ kind: 'menu', group: GROUPS[to % GROUPS.length].name, at: 0 })
      } else if (e.repeat) return
      else if (e.key === 'Enter' || e.key === ' ') cards[panel.at].go()
      else if (e.key === 'Backspace') back()
      else if (e.key === 'Escape') show(null)
      else return
      return e.preventDefault()
    }
    if (ctrl) {
      const picks = placesOf(picture).length + 1
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') open((picture + (e.key === 'ArrowLeft' ? -1 : 1) + PICTURES.length) % PICTURES.length, 0)
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') open(picture, (visited.current + 1 + (e.key === 'ArrowUp' ? -1 : 1) + picks) % picks)
      else if (e.key.toLowerCase() === 'b' && !e.repeat) toggleSide()
      else return
      return e.preventDefault()
    }
    if (steer.current(e)) return e.preventDefault()
    if (e.repeat) return
    const action = ACTIONS.find((a) => a.key === (e.key === ' ' ? 'espaço' : e.key))
    if (action) act(action.id)
    else if (e.key === 'i') setInfo(!info)
    else if (e.key === 'Escape' && info) setInfo(false)
    else if (e.key === 'Enter' || e.key === '/' || e.key === 'Backspace') browse()
    else if ((e.key === 'Delete' || e.key === 'x') && side && here && saved.some((p) => p.id === here.id)) void drop(here)
    else if (placesOf(picture)[+e.key - 1]) open(picture, +e.key)
    else return
    e.preventDefault()
  }
  useEffect(() => {
    if (!tour) return
    let over = false
    let awake: WakeLockSentinel | undefined
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
    const end = () => setTour(false)
    const left = () => document.fullscreenElement || end()
    // Sem tela cheia ou sem segurar o descanso de tela, o passeio segue assim mesmo.
    document.documentElement.requestFullscreen().catch(() => {})
    navigator.wakeLock?.request('screen').then((lock) => (over ? void lock.release() : (awake = lock)), () => {})
    addEventListener('pointerdown', end)
    addEventListener('wheel', end)
    document.addEventListener('fullscreenchange', left)
    const shuffle = <T,>(list: T[]) => list.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x)
    const arrive = async () => {
      do await wait(200)
      while (!over && sky.current?.flying())
    }
    void (async () => {
      for (;;)
        for (const i of shuffle(PICTURES.map((_, i) => i))) {
          setDark(true)
          await wait(1500)
          if (over) return
          setPicture(i)
          visited.current = -1
          await sky.current?.open(PICTURES[i], undefined, false)
          await wait(2000)
          if (over) return
          setDark(false)
          await wait(6000)
          for (const p of shuffle(PICTURES[i].places).slice(0, 3)) {
            if (over) return
            void sky.current?.open(PICTURES[i], p, true, 3)
            await arrive()
            if (over) return
            // Parado de vez cansa: aproxima bem devagar.
            void sky.current?.open(PICTURES[i], { ...p, w: p.w * 0.8 }, true, 14)
            await arrive()
          }
        }
    })()
    return () => {
      over = true
      void awake?.release()
      setDark(false)
      removeEventListener('pointerdown', end)
      removeEventListener('wheel', end)
      document.removeEventListener('fullscreenchange', left)
      if (document.fullscreenElement) void document.exitFullscreen()
    }
  }, [tour])

  // Os eventos são ligados uma vez e chamam sempre a versão de agora.
  const now = useRef({ onKey, picture })
  now.current = { onKey, picture }

  useEffect(() => {
    let timer = 0
    const s = (sky.current = createStage(
      stage.current!,
      () => {
        setView(s.view())
        clearTimeout(timer)
        timer = window.setTimeout(() => {
          const v = s.view()
          history.replaceState(null, '', `#${PICTURES[now.current.picture].id}@${[v.x, v.y, v.w].map((n) => n.toFixed(6)).join(',')}`)
        }, 300)
      },
      setBroken,
    ))
    // A vista cabe no endereço: #imagem@x,y,largura
    const [id, rest = ''] = location.hash.slice(1).split('@')
    const first = Math.max(0, PICTURES.findIndex((p) => p.id === id))
    const [x, y, w] = rest.split(',').map(Number)
    setPicture(first)
    void s.open(PICTURES[first], w > 0 && w < 10 && Number.isFinite(x + y) ? { x, y, w } : undefined, false)
    if (import.meta.env.DEV) Object.assign(window, { sky: s })

    // Teclas seguradas, por posição: com shift, "+" e "=" soltam diferente.
    const held = new Map<string, string>()
    const apply = () => {
      const on = (k: string) => ([...held.values()].includes(k) ? 1 : 0)
      const [dx, dy] = [on('right') - on('left'), on('down') - on('up')]
      const k = 1 / (Math.hypot(dx, dy) || 1)
      s.steer(dx * k, dy * k, on('in') - on('out'))
    }
    steer.current = (e) => {
      if (!HOLD[e.key]) return false
      if (!e.repeat) {
        held.set(e.code, HOLD[e.key])
        apply()
      }
      return true
    }
    const down = (e: KeyboardEvent) => now.current.onKey(e)
    const up = (e: KeyboardEvent) => held.delete(e.code) && apply()
    const release = () => {
      held.clear()
      apply()
    }
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    addEventListener('blur', release)
    return () => {
      removeEventListener('keydown', down)
      removeEventListener('keyup', up)
      removeEventListener('blur', release)
      clearTimeout(timer)
      s.close()
    }
  }, [])

  const { group, name, about, id, across } = PICTURES[picture]
  const wide = innerWidth - (side && !tour ? SIDE : 0)
  const aspect = wide / innerHeight
  // Com o globo inteiro à vista, o que se mede é o disco, cuja borda está mais longe que o meio.
  const farther = round ? 1 + 0.235 * Math.min(1, Math.max(0, (view.w / wholeWidth(PICTURES[picture], aspect) - 0.4) / 0.6)) : 1
  return (
    <>
      <div ref={stage} className={tour ? 'stage tour' : 'stage'} style={{ marginLeft: side && !tour ? SIDE : 0, opacity: dark ? 0 : 1 }} />
      {tour && !dark && (
        <div className="caption">
          <small>{here ? name : group}</small> {here ? here.name : name}
        </div>
      )}
      {scale && !panel && !tour && <Scale km={across ? (across * view.w * farther) / wide : null} room={Math.min(wide, innerHeight)} name={name} />}
      {side && !tour && (
        <aside className="side" style={{ width: SIDE }}>
          {[null, ...placesOf(picture)].map((p, i) => (
            <div key={`${id}-${p?.id ?? ''}`} className={p?.id === here?.id ? 'on' : ''}>
              <button tabIndex={-1} title={(p ?? PICTURES[picture]).about} onClick={(e) => (e.currentTarget.blur(), open(picture, i))}>
                <img src={p?.image ?? `/places/${id}${p ? `-${p.id}` : ''}.webp`} alt="" />
                <span>{p ? p.name : 'Inteira'}</span>
                {p && <span>{zoom(PICTURES[picture], p.w, aspect)}</span>}
              </button>
              {p && saved.some((s) => s.id === p.id) && (
                <button className="drop" tabIndex={-1} title="Apagar (x)" onClick={(e) => (e.currentTarget.blur(), drop(p))}>
                  {dropping === p.id ? error || 'Apagar?' : '×'}
                </button>
              )}
            </div>
          ))}
        </aside>
      )}
      {panel?.kind === 'menu' && (
        <div className="veil" onClick={() => show(null)}>
          <header onClick={(e) => e.stopPropagation()}>
            {panel.group && (
              <button tabIndex={-1} title="Voltar (backspace)" onClick={back}>
                ← {panel.group}
              </button>
            )}
          </header>
          <div className="scroll" key={panel.group}>
            <nav className={panel.group ? 'cards' : 'cards big'}>
              {cards.map((c, i) => (
                <button key={c.id} tabIndex={-1} title={c.about} className={i === panel.at ? 'on' : ''} onMouseMove={() => i !== panel.at && show({ ...panel, at: i })} onClick={(e) => (e.stopPropagation(), c.go())}>
                  <img src={`/places/${c.image}.webp`} alt="" />
                  <span>{c.name}</span>
                  <span>{c.note}</span>
                </button>
              ))}
            </nav>
          </div>
          <nav className="keys" onClick={(e) => e.stopPropagation()}>
            {ACTIONS.map((a) => (
              <button key={a.id} tabIndex={-1} onClick={() => act(a.id)}>
                <kbd>{a.key}</kbd> {a.name}
              </button>
            ))}
            {KEYS.map(([key, what]) => (
              <span key={key}>
                <kbd>{key}</kbd> {what}
              </span>
            ))}
          </nav>
        </div>
      )}
      {panel?.kind === 'name' && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault()
            const name = String(new FormData(e.currentTarget).get('name')).trim()
            if (name) void keep(name)
          }}
        >
          <input name="name" aria-label="Nome do lugar" autoFocus autoComplete="off" spellCheck={false} maxLength={40} defaultValue={`Lugar ${saved.length + 1}`} onFocus={(e) => e.currentTarget.select()} />
          <button className="on">
            <span>{error || 'Guardar'}</span>
            <kbd>enter</kbd>
          </button>
        </form>
      )}
      {info && !panel && !tour && (
        <section className="info">
          <button title="Fechar (i)" onClick={() => setInfo(false)}>×</button>
          <h1>{name}</h1>
          {here && (
            <p>
              <b>{here.name}.</b> {here.about}
            </p>
          )}
          <p>{INFO[id].text}</p>
          <dl>
            {[
              ['Câmera', INFO[id].camera],
              ['Quando', INFO[id].date],
              ['Distância', INFO[id].distance],
              ['Cores', INFO[id].colors],
              ['Tamanho', `${PICTURES[picture].width.toLocaleString('pt-BR')} × ${PICTURES[picture].height.toLocaleString('pt-BR')} pixels`],
              ['Crédito', INFO[id].credit],
            ].map(([what, value]) => value && (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <a href={INFO[id].url} target="_blank" rel="noreferrer">Página oficial</a>
        </section>
      )}
      <footer hidden={tour || panel?.kind === 'menu'} style={{ left: side ? SIDE : 0 }}>
        <button title="Menu (enter)" onClick={(e) => (e.currentTarget.blur(), browse())}>
          <small>{here ? `${group} ${name}` : group}</small> {here ? here.name : name}
          <em>{here ? here.about : about}</em>
        </button>
        <span>
          <button title="Mostrar ou esconder (ctrl b)" onClick={(e) => (e.currentTarget.blur(), toggleSide())}>
            <small>Lugares</small>
          </button>{' '}
          <button title="Informações (i)" onClick={(e) => (e.currentTarget.blur(), setInfo(!info))}>
            <small>Info</small>
          </button>{' '}
          <button title="Régua e comparação (e)" onClick={(e) => (e.currentTarget.blur(), setScale(!scale))}>
            <small>Escala</small>
          </button>{' '}
          {broken ? 'Sem conexão' : zoom(PICTURES[picture], view.w, aspect)}
        </span>
      </footer>
    </>
  )
}
