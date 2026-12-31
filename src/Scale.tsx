const LY = 9.4607e12
/** O que serve de comparação, em km. Com `face`, é um disco com foto; `round`, um círculo; o resto, uma linha. */
const THINGS: { name: string; km: number; face?: string; round?: boolean }[] = [
  { name: 'Campo de futebol', km: 0.105 },
  { name: 'Altura do Pão de Açúcar', km: 0.396 },
  { name: 'Ponte Rio-Niterói', km: 13.3 },
  { name: 'Rio a São Paulo', km: 360 },
  { name: 'Lua', km: 3474, round: true },
  { name: 'Terra', km: 12742, face: 'terra', round: true },
  { name: 'Terra à Lua', km: 384400 },
  { name: 'Sol', km: 1392700, face: 'sol', round: true },
  { name: 'Órbita de Mercúrio', km: 1.16e8, round: true },
  { name: 'Terra ao Sol', km: 1.496e8 },
  { name: 'Órbita de Netuno', km: 9e9, round: true },
  { name: 'Sol à estrela vizinha', km: 4.24 * LY },
  { name: 'Via Láctea', km: 100000 * LY, round: true },
]

function distance(km: number) {
  const say = (n: number, one: string, many: string) => {
    const [k, word] = n >= 1e9 ? [1e9, n < 2e9 ? 'bilhão' : 'bilhões'] : n >= 1e6 ? [1e6, n < 2e6 ? 'milhão' : 'milhões'] : n >= 1e4 ? [1e3, 'mil'] : [1, '']
    return `${(n / k).toLocaleString('pt-BR', { maximumSignificantDigits: 3 })} ${word}${k >= 1e6 ? ' de' : ''} ${n < 2 ? one : many}`.replace(/ +/g, ' ')
  }
  if (km >= 0.05 * LY) return say(km / LY, 'ano-luz', 'anos-luz')
  return km >= 1 ? say(km, 'km', 'km') : say(km * 1000, 'metro', 'metros')
}

/** A régua e algo conhecido no mesmo tamanho. `km` é o que um pixel da tela cobre; `room`, o menor lado da tela. */
export function Scale({ km, room, name }: { km: number | null; room: number; name: string }) {
  if (!km) return <div className="scale">Sem escala nesta imagem</div>
  // O maior de 1, 2 ou 5 vezes uma potência de dez que cabe em 200 pixels, na unidade em que será escrito.
  const unit = km * 200 >= 0.05 * LY ? LY : 1
  const most = (km * 200) / unit
  const ten = 10 ** Math.floor(Math.log10(most))
  const ruler = ([5, 2, 1].find((n) => n * ten <= most) ?? 1) * ten * unit

  const fits = THINGS.map((t) => ({ ...t, size: t.km / km })).filter((t) => t.size >= (t.face ? 4 : 8) && t.size <= room * 0.7 && !name.startsWith(t.name))
  // A Terra, sempre que couber; senão, o que ficar mais perto de um tamanho bom de ver.
  const thing = fits.find((t) => t.name === 'Terra') ?? fits.sort((a, b) => Math.abs(Math.log(a.size / 150)) - Math.abs(Math.log(b.size / 150)))[0]
  return (
    <div className="scale">
      {thing && (
        <figure>
          <div
            className={thing.round ? 'round' : 'line'}
            style={{ width: thing.size, height: thing.round ? thing.size : undefined, border: thing.face && 0, background: thing.face && `url(/places/_${thing.face}.webp) center / cover` }}
          />
          <figcaption>{thing.name}</figcaption>
        </figure>
      )}
      <figure>
        <div className="line" style={{ width: ruler / km }} />
        <figcaption>{distance(ruler)}</figcaption>
      </figure>
    </div>
  )
}
