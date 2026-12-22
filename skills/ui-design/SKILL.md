---
name: ui-design
description: Accessible, responsive frontend UI and UX design.
---

# UI/UX Best Practices Frontend Design

UI/UX and frontend design rules based on WCAG 2.2, Core Web Vitals and Baseline browser support. Contains 42 rules across 8 categories, prioritized by impact.

## When to Apply

Reference these guidelines when:
- Structuring HTML for accessibility and semantics
- Writing CSS for responsive layouts and visual hierarchy
- Optimizing images and fonts for Core Web Vitals
- Designing forms with proper validation and error handling
- Adding animations and interactive elements

## Rule Categories by Priority

| Priority | Category | Impact | Prefix |
|----------|----------|--------|--------|
| 1 | Accessibility & WCAG Compliance | CRITICAL | `access-` |
| 2 | Color & Contrast | HIGH | `color-` |
| 3 | Core Web Vitals Optimization | HIGH | `cwv-` |
| 4 | Forms & Validation UX | MEDIUM-HIGH | `form-` |
| 5 | Responsive & Mobile-First Design | MEDIUM-HIGH | `resp-` |
| 6 | Visual Hierarchy & Layout | MEDIUM | `layout-` |
| 7 | Typography & Font Loading | MEDIUM | `typo-` |
| 8 | Animation & Performance | MEDIUM | `anim-` |

## Quick Reference

### 1. Accessibility & WCAG Compliance (CRITICAL)

- `access-semantic-html` - Use semantic elements for landmarks, headings, links and buttons
- `access-keyboard-navigation` - Make every action work with the keyboard, with native elements first
- `access-focus-indicators` - Show the focus, and do not cover it with sticky content
- `access-alt-text` - Write the text that would replace the image
- `access-aria-labels` - Name icon-only controls
- `access-heading-hierarchy` - Choose heading levels from the structure
- `access-target-size` - Make targets at least 24×24px

### 2. Color & Contrast (HIGH)

- `color-contrast-ratio` - Meet the WCAG contrast ratios (4.5:1 for text)
- `color-not-only-indicator` - Never use color alone to convey information
- `color-dark-mode` - Support dark mode with color-scheme and light-dark()
- `color-semantic-palette` - Use semantic color names in design tokens

### 3. Core Web Vitals Optimization (HIGH)

- `cwv-optimize-lcp` - Load the LCP image early and with high priority
- `cwv-minimize-cls` - Reserve space for images, embeds and fonts
- `cwv-improve-inp` - Paint the feedback first and split long work
- `cwv-responsive-images` - Serve responsive images with srcset and sizes
- `cwv-lazy-load-offscreen` - Lazy load offscreen images and iframes
- `cwv-critical-css` - Keep render-blocking CSS small

### 4. Forms & Validation UX (MEDIUM-HIGH)

- `form-labels-above` - Give each field a visible label above it
- `form-error-messages` - Say what is wrong and how to correct it
- `form-autocomplete` - Add the standard autocomplete values
- `form-inline-validation` - Validate a field when the user leaves it
- `form-input-types` - Select the phone keyboard with type and inputmode

### 5. Responsive & Mobile-First Design (MEDIUM-HIGH)

- `resp-viewport-meta` - Set the viewport tag and allow zoom
- `resp-touch-targets` - Adapt controls to touch input and missing hover
- `resp-mobile-first` - Write the small layout first, then add min-width queries
- `resp-container-queries` - Use container queries for components
- `resp-fluid-typography` - Use clamp() for headings, with a limit that keeps zoom working

### 6. Visual Hierarchy & Layout (MEDIUM)

- `layout-visual-hierarchy` - Show importance with size, contrast and space
- `layout-single-cta` - Establish a clear primary action per task context
- `layout-proximity-grouping` - Group related elements with proximity
- `layout-scannable-content` - Format content for scanning
- `layout-grid-system` - Use CSS Grid tracks that adapt
- `layout-whitespace` - Take spacing from one scale

### 7. Typography & Font Loading (MEDIUM)

- `typo-font-display` - Use font-display to control loading behavior
- `typo-preload-fonts` - Preload only the most important web font
- `typo-readable-line-length` - Limit body text to 45-75 characters per line
- `typo-line-height` - Set a unitless line height
- `typo-system-font-stack` - Use the system font for UI text

### 8. Animation & Performance (MEDIUM)

- `anim-reduced-motion` - Respect user motion preferences
- `anim-gpu-properties` - Animate transform and opacity
- `anim-duration-easing` - Use appropriate duration and easing
- `anim-will-change` - Use will-change only for a measured problem

## How to Use

Read `references/<rule-id>.md` for each rule above that matches the task: why it matters, then incorrect vs. correct code.
