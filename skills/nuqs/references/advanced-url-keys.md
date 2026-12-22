---
title: Use urlKeys for Shorter URLs
impact: LOW
impactDescription: short keys in the URL, descriptive names in the code
tags: advanced, urlKeys, UrlKeys, serializer, url-length
---

## Use urlKeys for Shorter URLs

`urlKeys` maps the names in your code to shorter keys in the URL. Define the map beside the parsers and pass it to each hook, loader and serializer that uses them.

**Incorrect (the hook writes `?lat=`, the loader still reads `?latitude=`):**

```tsx
// lib/map-params.ts
import { createLoader, parseAsFloat } from 'nuqs/server'

export const mapParams = {
  latitude: parseAsFloat.withDefault(0),
  longitude: parseAsFloat.withDefault(0)
}
export const loadMapParams = createLoader(mapParams)

// components/map-view.tsx
'use client'
import { useQueryStates } from 'nuqs'

export function MapView() {
  const [coords] = useQueryStates(mapParams, {
    urlKeys: { latitude: 'lat', longitude: 'lng' }
  })
  return <StoreMap {...coords} zoomLevel={10} />
}
```

**Correct (one map for all of them):**

```tsx
// lib/map-params.ts
import { createLoader, parseAsFloat, type UrlKeys } from 'nuqs/server'

export const mapParams = {
  latitude: parseAsFloat.withDefault(0),
  longitude: parseAsFloat.withDefault(0)
}
export const mapUrlKeys: UrlKeys<typeof mapParams> = {
  latitude: 'lat',
  longitude: 'lng'
}
export const loadMapParams = createLoader(mapParams, { urlKeys: mapUrlKeys })

// components/map-view.tsx
'use client'
import { useQueryStates } from 'nuqs'

export function MapView() {
  const [coords] = useQueryStates(mapParams, { urlKeys: mapUrlKeys })
  // /stores?lat=48.8566&lng=2.3522
  return <StoreMap {...coords} zoomLevel={10} />
}
```

Reference: [nuqs urlKeys](https://nuqs.dev/docs/batching#shorter-search-params-keys)
