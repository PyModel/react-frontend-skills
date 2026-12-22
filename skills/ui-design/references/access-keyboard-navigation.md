---
title: Ensure Full Keyboard Navigation
impact: CRITICAL
impactDescription: people who cannot use a mouse can reach and operate every control
tags: access, keyboard, focus, navigation, wcag
---

## Ensure Full Keyboard Navigation

Everything that a mouse can do must also work with the keyboard. Native buttons, links, `popover` and `<dialog>` give you this behavior. A `div` with a click handler does not.

**Incorrect (Tab skips it, and Enter does nothing):**

```html
<div class="dropdown" onmouseover="showMenu()">
  <span>Account</span>
  <div class="menu-items">
    <div onclick="openProfile()">Profile</div>
    <div onclick="openBilling()">Billing</div>
  </div>
</div>
```

**Correct (native button, popover and links):**

```html
<button type="button" popovertarget="account-links">Account</button>
<nav id="account-links" popover aria-label="Account">
  <a href="/profile">Profile</a>
  <a href="/billing">Billing</a>
</nav>
<!-- Enter or Space opens it, Tab moves to the links, Escape closes it and returns the focus -->
```

`popover` is Baseline newly available since January 2025. The browser shows a popover in the center of the page: place it with CSS, for example with anchor positioning (Baseline newly available since December 2026).

**Do not add `role="menu"` to a list of links.** The role promises arrow keys, Home, End and type-ahead, and you must then write them. For a real menu, listbox, combobox or tabs, use a tested primitive such as Radix or Base UI.

**Keys that users expect:**
- Tab and Shift+Tab: move between controls
- Enter: follow a link. Enter or Space: press a button
- Arrow keys: move inside one widget, such as tabs or a menu
- Escape: close the popup and return to the control that opened it

Reference: [WCAG 2.2 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) · [APG disclosure navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) · [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using)
