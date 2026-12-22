---
title: Serve the Worker with the msw/vite Plugin
impact: HIGH
impactDescription: removes the copied worker script; with a DEV guard no MSW code reaches the production bundle
tags: setup, vite, worker, plugin, virtual-msw
---

## Serve the Worker with the msw/vite Plugin

In a Vite app, the `msw/vite` plugin serves `mockServiceWorker.js` from the installed package during development, so there is no copy in `public/` to commit or keep in sync. It also exposes a preconfigured `network` through the `virtual:msw` module that works in the browser and in SSR code. Guard the import with `import.meta.env.DEV`: a client bundle that imports `virtual:msw` without the guard ships MSW and the worker script to production.

**Incorrect (the copied worker goes stale when msw is upgraded, and the start call ships to production):**

```typescript
// public/mockServiceWorker.js was copied by `msw init`
import { setupWorker } from 'msw/browser'
import { handlers } from './mocks/handlers'

await setupWorker(...handlers).start()
```

**Correct (plugin + virtual:msw):**

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import { msw } from 'msw/vite'

export default defineConfig({
  plugins: [msw()],
})
```

```typescript
// src/vite-env.d.ts - types for import.meta.env and virtual:msw
/// <reference types="vite/client" />
/// <reference types="msw/vite/client" />

// src/main.ts - enable mocking before the app makes requests
if (import.meta.env.DEV) {
  const { network } = await import('virtual:msw')
  const { handlers } = await import('./mocks/handlers')

  network.configure({ handlers })
  await network.enable()
}

await import('./app')
```

**Keep your own setupWorker (`worker-only` mode):**

```typescript
import { defineConfig } from 'vite'
import { msw } from 'msw/vite'

// Plugin only serves the worker; virtual:msw is disabled
export default defineConfig({
  plugins: [msw({ mode: 'worker-only' })],
})
```

**Notes:**

- After adopting the plugin, delete `public/mockServiceWorker.js`.
- On the server, `virtual:msw` resolves to the Node.js defaults (same as `setupServer()`).
- For a deployed demo that must mock in production, drop the guard on purpose. The build then emits `mockServiceWorker.js` next to the bundle.
- `worker-only` mode emits the worker script into every production build, because the plugin cannot see whether you use it.
- In `worker-only` mode with a custom Vite `base`, pass `serviceWorker.url` to `worker.start()`.

Reference: [MSW Vite integration](https://mswjs.io/guides/integrations/vite)
