---
title: Set color-scheme for Native Dark Mode
impact: MEDIUM
impactDescription: matches scrollbars and form controls to the dark theme
tags: theme, color-scheme, dark-mode, native, scrollbars
---

## Set color-scheme for Native Dark Mode

`dark:` utilities do not change what the browser draws itself. Set `scheme-dark` so that scrollbars, form controls and the default page canvas match your theme.

**Incorrect (mismatched native elements):**

```html
<html class="dark">
  <body class="bg-gray-900 text-white">
    <!-- Dark background, but scrollbars are still light -->
    <div class="overflow-auto h-screen">
      <!-- Light scrollbar on dark background -->
    </div>
  </body>
</html>
```

**Correct (coordinated color scheme):**

```html
<html class="dark scheme-dark">
  <body class="bg-gray-900 text-white">
    <!-- Scrollbars and native elements are dark -->
    <div class="overflow-auto h-screen">
      <!-- Dark scrollbar matches theme -->
    </div>
  </body>
</html>
```

**Dynamic color scheme:**

```html
<html class="scheme-light dark:scheme-dark">
  <body class="bg-white dark:bg-gray-900">
    <!-- Automatically switches native elements with theme -->
  </body>
</html>
```

**Affected native elements:**
- Scrollbars
- Form inputs (checkboxes, radios)
- `<select>` dropdowns
- `<input type="date">` pickers
- The canvas behind the page

With a `dark` variant that uses a class, `dark:scheme-dark` follows the class. If the site only follows the system setting, `scheme-light-dark` on `<html>` is enough.

Reference: [Tailwind CSS color-scheme](https://tailwindcss.com/docs/color-scheme)
