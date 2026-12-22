// Builds and starts throwaway Next.js apps inside verify/.cache, so they resolve the audited packages.
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { dirname, join, resolve } from 'node:path'

const WORKSPACE = resolve(import.meta.dirname, '..', '..')
const NEXT = join(WORKSPACE, 'node_modules', 'next', 'dist', 'bin', 'next')
const ENV = { ...process.env, NODE_ENV: undefined, NEXT_TELEMETRY_DISABLED: '1', CI: '1' }

const config = (options: string) => `export default {
  turbopack: { root: ${JSON.stringify(WORKSPACE)} },
  typescript: { ignoreBuildErrors: true },
  ${options}
}`

const BASE = {
  'package.json': '{ "name": "probe", "private": true }',
  'tsconfig.json': JSON.stringify({
    compilerOptions: { jsx: 'react-jsx', module: 'esnext', moduleResolution: 'bundler', strict: true, noEmit: true, paths: { '@/*': ['./*'] } },
    include: ['**/*.ts', '**/*.tsx'],
  }),
  'app/layout.tsx': `export default function Layout({ children }: { children: React.ReactNode }) {
    return <html><body>{children}</body></html>
  }`,
}

export function createApp(name: string, options: string, files: Record<string, string>) {
  const dir = join(WORKSPACE, '.cache', `probe-${process.pid}-${name}`)
  rmSync(dir, { recursive: true, force: true })
  for (const [path, code] of Object.entries({ ...BASE, 'next.config.ts': config(options), ...files })) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), code)
  }
  return dir
}

export const removeApp = (dir: string) => rmSync(dir, { recursive: true, force: true })

export function build(dir: string): Promise<{ code: number | null; output: string }> {
  return new Promise((done) => {
    let output = ''
    const child = spawn(process.execPath, [NEXT, 'build'], { cwd: dir, env: ENV })
    child.stdout.on('data', (chunk) => (output += chunk))
    child.stderr.on('data', (chunk) => (output += chunk))
    child.on('close', (code) => done({ code, output: output.replace(/\x1B\[\d+m/g, '') }))
  })
}

const freePort = () =>
  new Promise<number>((done) => {
    const server = createServer().listen(0, () => {
      const { port } = server.address() as { port: number }
      server.close(() => done(port))
    })
  })

export async function start(dir: string) {
  const port = await freePort()
  const child = spawn(process.execPath, [NEXT, 'start', '-p', String(port)], { cwd: dir, env: ENV })
  let output = ''
  await new Promise<void>((ready, fail) => {
    const read = (chunk: Buffer) => {
      output += chunk
      if (/Ready in/.test(output)) ready()
    }
    child.stdout.on('data', read)
    child.stderr.on('data', read)
    child.on('close', () => fail(new Error(output)))
  })
  return { url: `http://localhost:${port}`, log: () => output, stop: () => child.kill('SIGKILL') }
}
