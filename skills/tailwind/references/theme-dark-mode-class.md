---
title: Use Class-Based Dark Mode for Control
impact: MEDIUM
impactDescription: enables manual theme switching that still respects the system setting
tags: theme, dark-mode, class, selector, preferences
---

## Use Class-Based Dark Mode for Control

By default `dark:` follows `prefers-color-scheme`. If users can switch the theme in the app, override the `dark` variant with a selector. If they can't, keep the default.

**Incorrect (a toggle with no effect, because `dark:` still follows the OS):**

```css
@import "tailwindcss";
```

```html
<html class="dark">
  <body class="bg-white dark:bg-gray-900">...</body>
</html>
```

**Correct (class-based control):**

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));
```

```html
<html class="dark">
  <body class="bg-white dark:bg-gray-900">...</body>
</html>
```

**Theme toggle** (light, dark, or follow the system):

```typescript
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme() {
  const saved = localStorage.getItem("theme");
  document.documentElement.classList.toggle("dark", saved ? saved === "dark" : systemDark.matches);
}

// Follow the system while the page is open
systemDark.addEventListener("change", applyTheme);

function setTheme(theme: "light" | "dark" | "system") {
  if (theme === "system") localStorage.removeItem("theme");
  else localStorage.setItem("theme", theme);
  applyTheme();
}
```

Run `applyTheme()` in an inline script in `<head>`. In a bundle or an effect it runs after the first paint, and the page flashes in the wrong theme.

Reference: [Toggling dark mode manually](https://tailwindcss.com/docs/dark-mode#toggling-dark-mode-manually)
