// The page under test. Started by the Playwright config with a free port.
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'

const { NEEDS, DELAY = '0', PORT } = process.env
await new Promise((done) => setTimeout(done, Number(DELAY)))
if (NEEDS) await fetch(NEEDS) // rejects, and ends the process, when the other server is not up

const html = (body) => `<!doctype html><title>Probe</title><body>${body}</body>`
const later = (ms, script) => `<script>setTimeout(() => { ${script} }, ${ms})</script>`

const pages = {
  '/': html('<h1>Home</h1>'),
  '/register': html('<label>Email <input name="email"></label><label>Password <input type="password"></label><label>Confirm Password <input type="password"></label>'),
  '/list': html('<nav><a href="/">About</a></nav><section aria-label="Featured"><button>Add</button></section><button>Add</button><p>One</p><p>Two</p>'),
  '/menu': html('<button hidden>Menu</button><button id="shown">Menu</button>'),
  '/table': html('<table><tr><td>1</td><td>2</td><td>Apple</td></tr><tr><td>3</td><td>4</td><td>Banana</td></tr></table>'),
  '/frames': html('<iframe srcdoc="<button>Play</button><button>Ok</button>"></iframe><iframe srcdoc="<button>Ok</button>"></iframe>'),
  '/shadow': html('<div id="host"></div><script>document.querySelector("#host").attachShadow({ mode: "open" }).innerHTML = "<button>Inside</button>"</script>'),
  '/refresh': html('<button onclick="fetch(\'/api/stats\').then(r => r.json()).then(d => { out.textContent = d.value })">Refresh</button><output id="out"></output>'),
  '/search': html('<label>Search <input oninput="clearTimeout(window.t); window.t = setTimeout(() => { results.hidden = false }, 300)"></label><div id="results" data-testid="results" hidden>Results</div>'),
  '/hydrate': html('<button id="b">Open</button><button id="gated" disabled>Save</button><p id="menu" hidden>Menu</p><p id="saved" hidden>Saved</p>' + later(600, 'b.onclick = () => { menu.hidden = false }; gated.onclick = () => { saved.hidden = false }; gated.disabled = false')),
  '/moving': html('<style>@keyframes m { to { transform: translateX(300px) } } #b, #i { animation: m 700ms linear } </style><input id="i" aria-label="Name"><button id="b">Go</button>'),
  '/inert': html('<div id="d" inert><button>Go</button></div>' + later(400, 'd.inert = false')),
  '/late': html('<p id="p" hidden>Saved</p>' + later(300, 'p.hidden = false')),
  '/dashboard': html('<main><h1>Dashboard</h1><ul><li>Revenue: $1,200</li><li>Active users: 42</li></ul></main>'),
  '/polling': html('<script>setInterval(() => fetch("/api/stats"), 200)</script>'),
  '/socket': html('<script>new WebSocket(`ws://${location.host}`).onopen = () => { document.title = "open" }</script>'),
  '/reveal': html('<button onclick="p.hidden = false">Save</button><p id="p" hidden>Saved</p>'),
  '/query': html('<output></output><script>fetch("/api/stats?page=1").then(r => r.json()).then(d => { document.querySelector("output").textContent = d.value })</script>'),
  '/me': html('<p id="who"></p><script>fetch("/api/me").then(r => r.json()).then(d => { who.textContent = d.name })</script>'),
}

createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost')
  const json = (value, headers = {}) => response.writeHead(200, { 'content-type': 'application/json', ...headers }).end(JSON.stringify(value))
  if (pathname === '/api/login') return json({ token: 'from-api' }, { 'set-cookie': 'session=abc; Path=/' })
  if (pathname === '/api/me') return json({ name: /session=abc/.test(request.headers.cookie ?? '') ? 'Ada' : 'guest' })
  if (pathname === '/api/stats') return json({ value: 'real', kept: true })
  if (pages[pathname]) return response.writeHead(200, { 'content-type': 'text/html' }).end(pages[pathname])
  response.writeHead(404).end()
})
  .on('upgrade', (request, socket) => {
    const accept = createHash('sha1').update(`${request.headers['sec-websocket-key']}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest('base64')
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`)
  })
  .listen(Number(PORT))
