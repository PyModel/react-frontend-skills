---
title: Give Jest an Environment MSW Can Run In
impact: HIGH
impactDescription: jest-environment-jsdom removes the Node.js globals that MSW needs, and Jest cannot load ESM by default
tags: test, jest, jsdom, environment, esm, configuration
---

## Give Jest an Environment MSW Can Run In

Vitest needs none of this; prefer it for new projects. In an existing Jest 30 project, MSW 3 needs three things: ESM support (MSW is ESM-only), the Node.js Fetch globals that `jest-environment-jsdom` removes, and `setImmediate`, which Jest's jsdom environment also removes.

**Incorrect (`ReferenceError: TextEncoder is not defined`, or `Request` if `msw/http` loads first):**

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
}
```

**Correct (jest-fixed-jsdom plus setImmediate):**

```javascript
// jest-environment.js
const FixedJSDOMEnvironment = require('jest-fixed-jsdom')

module.exports = class extends FixedJSDOMEnvironment {
  constructor(...args) {
    super(...args)
    // Without these, a mocked response never reaches fetch()
    this.global.setImmediate = setImmediate
    this.global.clearImmediate = clearImmediate
  }
}
```

```javascript
// jest.config.js
module.exports = {
  testEnvironment: './jest-environment.js',
}
```

```bash
npm install -D jest-fixed-jsdom jest-environment-jsdom
NODE_OPTIONS=--experimental-vm-modules npx jest
```

Tests without a DOM use `testEnvironment: 'node'` with the same `NODE_OPTIONS`.

Reference: [jest-fixed-jsdom](https://github.com/mswjs/jest-fixed-jsdom), [MSW debugging runbook](https://mswjs.io/docs/runbook)
