import { useEffect, useReducer, useRef, useState } from 'react'
import { createCosmos, span, type Cosmos } from './cosmos'
import { Scale } from './Scale'
import { BODIES, body } from './system'

/** Os que têm número: 1 é Mercúrio, 9 é Plutão. */
const PLANETS = BODIES.filter((b) => b.planet)
/** Quanto o relógio anda mais rápido que o de verdade. */
const PACES = [
  { by: 1, name: 'agora' },
  { by: 600, name: '10 min por segundo' },
  { by: 3600 * 6, name: '6 h por segundo' },
  { by: 86400 * 5, name: '5 dias por segundo' },
  { by: 86400 * 60, name: '2 meses por segundo' },
  { by: 86400 * 730, name: '2 anos por segundo' },
]
const KEYS = [
  ['1 a 9', 'planetas'], ['0', 'tudo'], ['espaço', 'próximo'], ['setas', 'girar'], ['+ -', 'zoom'], [', .', 'tempo'], ['o', 'órbitas'], ['e', 'escala'], ['i', 'ficha'], ['ctrl b', 'lista'], ['backspace', 'voltar'],
]
const HOLD: Record<string, string> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  h: 'left', l: 'right', k: 'up', j: 'down', '+': 'in', '=': 'in', '-': 'out', _: 'out',
}
const SIDE = 232
const number = (n: number, digits = 0) => n.toLocaleString('pt-BR', { maximumFractionDigits: digits })
const millions = (km: number) => (km >= 1e6 ? `${number(km / 1e6, km < 1e7 ? 1 : 0)} milhões de km` : `${number(Math.round(km / 100) * 100)} km`)

/** O sistema solar em 3D, com os tamanhos e as distâncias de verdade; ou, com `row`, os astros em fila. */
export function System({ row = false }: { row?: boolean }) {
  const stage = useRef<HTMLDivElement>(null)
  const cosmos = useRef<Cosmos | null>(null)
  // O que está na tela mora no cosmos; aqui só se redesenha com ele.
  const [, frame] = useReducer((n: number) => n + 1, 0)
  const [side, setSide] = useState(() => localStorage.getItem('lugares') === 'sim')
  const [scale, setScale] = useState(false)
  const [info, setInfo] = useState(false)
  const [help, setHelp] = useState(false)

  const c = cosmos.current
  const look = c?.look()
  const focus = body(look?.focus ?? 'sol')
  const whole = c?.whole() ?? true
  // Na fila, a luz é a mesma para todos: a hora não conta.
  const about = row && focus.id === 'terra' ? 'O maior dos planetas de rocha' : focus.about
  const title = row ? 'Em fila' : 'Sistema solar'
  const pace = Math.max(0, PACES.findIndex((p) => p.by === c?.pace()))
  const toggleSide = () => {
    localStorage.setItem('lugares', side ? 'não' : 'sim')
    setSide(!side)
  }
  const go = (id: string) => c?.go(id)
  const back = () => void (location.hash = '')
  /** Um passo mais rápido ou mais devagar. Lê do cosmos: dois toques seguidos valem dois passos. */
  const setPace = (by: number) => {
    const to = PACES[PACES.findIndex((p) => p.by === c?.pace()) + by]
    if (to) c?.setPace(to.by)
  }

  const steer = useRef<(e: KeyboardEvent) => boolean>(() => false)
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'b') {
      if (!e.repeat) toggleSide()
      return e.preventDefault()
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (steer.current(e)) return e.preventDefault()
    if (e.repeat) return
    if (e.key === '0') c?.goHome()
    else if (PLANETS[+e.key - 1]) go(PLANETS[+e.key - 1].id)
    else if (e.key === ' ') go(BODIES[(BODIES.indexOf(focus) + (whole ? 0 : 1)) % BODIES.length].id)
    else if (e.key === '.' && !row) setPace(1)
    else if (e.key === ',' && !row) setPace(-1)
    else if (e.key === 'o' && !row) c?.togglePaths()
    else if (e.key === 'e') setScale(!scale)
    else if (e.key === 'i') setInfo(!info)
    else if (e.key === 'Escape' && (info || help)) (setInfo(false), setHelp(false))
    else if (e.key === 'Backspace') back()
    else if (e.key === 'Enter' || e.key === '/') setHelp(!help)
    else return
    e.preventDefault()
  }
  // Os eventos são ligados uma vez e chamam sempre a versão de agora.
  const now = useRef(onKey)
  now.current = onKey

  useEffect(() => {
    let timer = 0
    const s = (cosmos.current = createCosmos(stage.current!, () => {
      frame()
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        history.replaceState(null, '', `#${row ? 'fila' : 'sistema'}${s.whole() ? '' : `@${s.look().focus}`}`)
      }, 300)
    }, row))
    const first = BODIES.find((b) => b.id === location.hash.split('@')[1])
    if (first) s.go(first.id, undefined, false)
    else s.goHome(false)
    if (import.meta.env.DEV) Object.assign(window, { cosmos: s })

    // Teclas seguradas, por posição: com shift, "+" e "=" soltam diferente.
    const held = new Map<string, string>()
    const apply = () => {
      const on = (k: string) => ([...held.values()].includes(k) ? 1 : 0)
      s.steer(on('right') - on('left'), on('down') - on('up'), on('in') - on('out'))
    }
    steer.current = (e) => {
      if (!HOLD[e.key]) return false
      if (!e.repeat) {
        held.set(e.code, HOLD[e.key])
        apply()
      }
      return true
    }
    const down = (e: KeyboardEvent) => now.current(e)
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

  const wide = innerWidth - (side ? SIDE : 0)
  const mother = focus.moon ? body(focus.moon.of) : null
  const away = c && focus.id !== 'sol' ? c.distance(focus.id, mother?.id ?? 'sol') : 0
  const turn = focus.spin ? Math.abs(360 / focus.spin[1]) : focus.moon!.days
  const year = focus.planet ? 36525 * 360 / focus.planet.rate[3] : focus.moon?.days
  return (
    <>
      <div ref={stage} className="stage system" style={{ marginLeft: side ? SIDE : 0 }} />
      {side && (
        <aside className="side bodies" style={{ width: SIDE }}>
          <button tabIndex={-1} className={whole ? 'on' : ''} onClick={(e) => (e.currentTarget.blur(), c?.goHome())}>Tudo</button>
          {BODIES.map((b) => (
            <button key={b.id} tabIndex={-1} className={`${b.moon ? 'moon' : ''} ${!whole && b === focus ? 'on' : ''}`} onClick={(e) => (e.currentTarget.blur(), go(b.id))}>
              <i style={{ background: b.color }} />
              {b.name}
            </button>
          ))}
        </aside>
      )}
      {scale && c && <Scale km={c.perPixel()} room={Math.min(wide, innerHeight)} name={whole ? '' : focus.name} />}
      {info && (
        <section className="info">
          <button title="Fechar (i)" onClick={() => setInfo(false)}>×</button>
          <h1>{focus.name}</h1>
          <p>{about}.</p>
          <dl>
            {[
              ['Diâmetro', `${number(focus.radius * 2)} km`],
              ['Tamanho', focus.id === 'terra' ? '' : focus.radius > 6378 ? `${number(focus.radius / 6378.1, 1)} Terras de largura` : `Cabem ${number(6378.1 / focus.radius, 1)} na largura da Terra`],
              [mother ? `De ${mother.name}` : 'Do Sol', away ? `${millions(away)}, ${span(away).replace('-luz', '')} de luz` : ''],
              ['Volta', year ? (year > 1000 ? `${number(year / 365.25, 1)} anos` : `${number(year, year < 10 ? 2 : 0)} dias`) : ''],
              ['Gira em', turn < 3 ? `${number(turn * 24, 1)} horas` : `${number(turn, 1)} dias`],
            ].map(([what, value]) => value && (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <footer style={{ left: side ? SIDE : 0 }}>
        {help ? (
          <div className="keys">
            {KEYS.filter(([key]) => !row || (key !== 'o' && key !== ', .')).map(([key, what]) => (
              <span key={key}>
                <kbd>{key}</kbd> {what}
              </span>
            ))}
          </div>
        ) : (
          <>
            <button title="Voltar às fotos (backspace)" onClick={(e) => (e.currentTarget.blur(), back())}>
              <small>{title}</small> {whole ? '' : focus.name}
              <em>{whole ? row ? 'Do Sol a Plutão, todos na mesma escala' : 'Tudo no tamanho e na distância de verdade' : about}</em>
            </button>
            <span>
              <button title="Mostrar ou esconder (ctrl b)" onClick={(e) => (e.currentTarget.blur(), toggleSide())}>
                <small>Lista</small>
              </button>{' '}
              <button title="Ficha (i)" onClick={(e) => (e.currentTarget.blur(), setInfo(!info))}>
                <small>Ficha</small>
              </button>{' '}
              <button title="Régua e comparação (e)" onClick={(e) => (e.currentTarget.blur(), setScale(!scale))}>
                <small>Escala</small>
              </button>{' '}
              <button title="Teclas (enter)" onClick={(e) => (e.currentTarget.blur(), setHelp(true))}>
                <small>Teclas</small>
              </button>{' '}
              {!row && <>
              <button title="Mais devagar (,)" onClick={(e) => (e.currentTarget.blur(), setPace(-1))}>‹</button>{' '}
              {c && new Date(c.time()).toLocaleDateString('pt-BR')} <small>{PACES[pace].name}</small>
              <button title="Mais rápido (.)" onClick={(e) => (e.currentTarget.blur(), setPace(1))}>›</button>
              </>}
            </span>
          </>
        )}
      </footer>
    </>
  )
}
