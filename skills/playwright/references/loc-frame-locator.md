---
title: Locate Elements Inside iframes with frameLocator
impact: HIGH
impactDescription: page locators do not enter iframes; payment and embed widgets need a frame locator
tags: locators, iframe, frameLocator, third-party, embeds
---

## Locate Elements Inside iframes with frameLocator

`page.getByRole()` and the other page locators search the main document only. Content inside an `<iframe>`, such as a payment form or a video embed, needs a frame locator. It waits for the frame and its content like a normal locator.

**Incorrect (searching the main page, or reaching into frames by index):**

```typescript
// Times out: the card field lives inside the payment iframe
await page.getByLabel('Card number').fill('4242 4242 4242 4242');

// Brittle: depends on frame order and doesn't wait for the frame
await page.frames()[1].fill('input[name="cardnumber"]', '4242 4242 4242 4242');
```

**Correct (select the frame, then use normal locators):**

```typescript
const payment = page.frameLocator('iframe[title="Secure payment input frame"]');

await payment.getByLabel('Card number').fill('4242 4242 4242 4242');
await payment.getByLabel('Expiration date').fill('12 / 34');
```

**Without a frame selector (Playwright 1.63+):**

`page.frameLocator()` with no argument searches every frame on the page. It throws if the target matches in more than one frame, so add a selector when a second iframe could contain it.

```typescript
await page.frameLocator().getByRole('button', { name: 'Play video' }).click();
```

`locator.frameLocator()` and nested `frameLocator().frameLocator()` calls still require a selector.

**When NOT to use this pattern:**
- Modals and web components are part of the same document. Normal locators find them, also inside open shadow roots
- For a third-party frame that you don't control, mock the provider or use its test mode; its markup can change at any time

Reference: [Playwright FrameLocator](https://playwright.dev/docs/api/class-framelocator) · [Playwright 1.63 release](https://github.com/microsoft/playwright/releases/tag/v1.63.0)
