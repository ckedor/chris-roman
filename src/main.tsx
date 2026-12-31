import '@fontsource/silkscreen/latin.css'
import '@fontsource/silkscreen/latin-ext.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './app.css'
import { loadSaved } from './places'

const root = createRoot(document.getElementById('root')!)
/** As fotos; em #sistema, o sistema solar em 3D; em #fila, os astros lado a lado. */
async function show() {
  const row = location.hash.startsWith('#fila')
  if (row || location.hash.startsWith('#sistema')) {
    const { System } = await import('./System')
    root.render(<System key={String(row)} row={row} />)
  } else root.render(<App initial={await loadSaved().catch(() => [])} />)
}
addEventListener('hashchange', show)
await show()
