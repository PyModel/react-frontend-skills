// @vitest-environment node
import { expect, it } from 'vitest'

it('the root has neither setupServer, setupWorker nor graphql', async () => {
  const root = await import('msw')
  expect(root).not.toHaveProperty('setupServer')
  expect(root).not.toHaveProperty('setupWorker')
  expect(root).not.toHaveProperty('graphql')
  for (const name of ['http', 'HttpResponse', 'ws', 'sse', 'delay', 'bypass', 'passthrough', 'getResponse']) expect(root).toHaveProperty(name)
})

it('each namespace has its own entrypoint', async () => {
  expect(await import('msw/http')).toMatchObject({ http: expect.anything(), HttpResponse: expect.anything() })
  expect(await import('msw/graphql')).toHaveProperty('graphql.link')
  expect(await import('msw/ws')).toHaveProperty('ws.link')
  expect(await import('msw/sse')).toHaveProperty('sse')
  expect(await import('msw/node')).toHaveProperty('setupServer')
})

it('Node cannot resolve msw/browser', async () => {
  const { spawnSync } = await import('node:child_process')
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', "await import('msw/browser')"], { encoding: 'utf8' })
  expect(result.stderr).toContain('ERR_PACKAGE_PATH_NOT_EXPORTED')
})
