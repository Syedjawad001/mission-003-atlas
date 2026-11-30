---
name: ATLAS-Pinterest-Ultra-design
description: Design system skill for ATLAS-Pinterest-Ultra. Activate when building UI components, pages, or any visual elements. Provides exact color tokens, typography scale, spacing grid, component patterns, and craft rules. Read references/DESIGN.md before writing any CSS or JSX. Includes ultra-mode visual journey: read references/ANIMATIONS.md, references/LAYOUT.md, references/COMPONENTS.md, and references/INTERACTIONS.md for full motion and layout details.
---

# ATLAS-Pinterest-Ultra Design System

You are building UI for **ATLAS-Pinterest-Ultra**. Light-themed, warm palette, sans-serif typography (Pin Sans), compact density on a 4px grid.

## Visual Reference

**IMPORTANT**: Study ALL screenshots below before writing any UI. Match colors, typography, spacing, layout, and motion exactly as shown.

### Scroll Journey (Cinematic Visual States)

> These screenshots capture the website at different scroll depths. The design changes dramatically as you scroll — each frame shows a different cinematic state. Replicate these exact visual transitions.

#### 0% — Hero / Above the fold

![Scroll 0%](screens/scroll/scroll-000.png)

#### 17% — Mid-page at 17% scroll

![Scroll 17%](screens/scroll/scroll-017.png)

#### 33% — Mid-page at 33% scroll

![Scroll 33%](screens/scroll/scroll-033.png)

#### 50% — Mid-page at 50% scroll

![Scroll 50%](screens/scroll/scroll-050.png)

#### 67% — Mid-page at 67% scroll

![Scroll 67%](screens/scroll/scroll-067.png)

#### 83% — Mid-page at 83% scroll

![Scroll 83%](screens/scroll/scroll-083.png)

#### 100% — Footer / End of page

![Scroll 100%](screens/scroll/scroll-100.png)

> Read `references/DESIGN.md` for full token details. Read `references/ANIMATIONS.md` for motion specs. Read `references/LAYOUT.md` for layout structure. Read `references/COMPONENTS.md` for component patterns.

## Ultra Reference Files

This package includes extended documentation. **Read these files before implementing:**

| File | Contents |
|------|----------|
| `references/DESIGN.md` | Full design system tokens, colors, typography, spacing |
| `references/VISUAL_GUIDE.md` | **START HERE** — Master visual guide with all screenshots embedded |
| `references/ANIMATIONS.md` | CSS keyframes, scroll triggers, motion library stack, video specs |
| `references/LAYOUT.md` | Flex/grid containers, page structure, spacing relationships |
| `references/COMPONENTS.md` | DOM component patterns, HTML structure, class fingerprints |
| `references/INTERACTIONS.md` | Hover/focus states with before/after style diffs |
| `screens/scroll/` | 7 scroll journey screenshots showing cinematic states |

## Design Philosophy

- **Layered depth** — use shadow tokens to create a sense of physical layering. Each elevation level has a specific shadow.
- **Solid colors only** — no gradients anywhere. Every surface is a single flat color.
- **Single typeface** — Pin Sans carries all text. Hierarchy comes from size, weight, and color — never font mixing.
- **compact density** — 4px base grid. Every dimension is a multiple of 4.
- **warm palette** — the color temperature runs warm, matching the sans-serif typography.
- **Restrained accent** — `#b60c0c` is the only pop of color. Used exclusively for CTAs, links, focus rings, and active states.
- **Minimal motion** — prefer instant state changes. Only use transitions for loading and page transitions.

## Color System

### Core Palette

| Role | Token | Hex | Use |
|------|-------|-----|-----|
| Background | `--background` | `#ffffff` | Page/app background |
| Surface | `--surface` | `#f6f6f3` | Cards, panels, modals |
| Text Primary | `--text-primary` | `#211922` | Headings, body text |
| Text Muted | `--text-muted` | `#62625b` | Captions, placeholders |
| Accent | `--accent` | `#b60c0c` | CTAs, links, focus rings |

### Status Colors

| Status | Hex | Use |
|--------|-----|-----|
| Danger | `#e60023` | Errors, destructive actions |

### Extended Palette

- `#000000` — Deep background layer or shadow color
- `#2b48d4`
- `#e5e5e0` — Light surface or highlight color
- `#91918c`
- `#767676`

### CSS Variable Tokens

```css
--comp-avatar-border-width-container: 1px;
--comp-avatar-border-width-focus-inner: 2px;
--comp-avatar-border-width-focus-outer: 2px;
--comp-avatargroup-border-width-container: 1px;
--comp-avatargroup-border-width-focus-inner: 2px;
--comp-avatargroup-border-width-focus-outer: 2px;
--comp-badge-border-width-focus-inner: 2px;
--comp-badge-border-width-focus-outer: 2px;
--comp-button-border-width-primary-default: 0px;
--comp-button-border-width-primary-disabled: 0px;
--comp-button-border-width-primary-selected: 0px;
--comp-button-border-width-primary-selected-disabled: 0px;
--comp-button-border-width-secondary-default: 0px;
--comp-button-border-width-secondary-disabled: 0px;
--comp-button-border-width-secondary-selected: 0px;
--comp-button-border-width-secondary-selected-disabled: 0px;
--comp-button-border-width-tertiary-default: 0px;
--comp-button-border-width-tertiary-disabled: 0px;
--comp-button-border-width-tertiary-selected: 0px;
--comp-button-border-width-tertiary-selected-disabled: 0px;
```

## Typography

### Font Stack

- **Pin Sans** — Heading 1, Heading 2, Heading 3, Body, Caption

### Type Scale

| Role | Family | Size | Weight |
|------|--------|------|--------|
| Heading 1 | Pin Sans | 48px / 3rem | 700 |
| Heading 2 | Pin Sans | 32px / 2rem | 600 |
| Heading 3 | Pin Sans | 24px / 1.5rem | 600 |
| Body | Pin Sans | 16px / 1rem | 400 |
| Caption | Pin Sans | 12px / 0.75rem | 400 |

### Typography Rules

- All text uses **Pin Sans** — never add another font family
- Max 3-4 font sizes per screen
- Headings: weight 600-700, body: weight 400
- Use color and opacity for text hierarchy, not additional font sizes
- Line height: 1.5 for body, 1.2 for headings

## Spacing & Layout

### Base Grid: 4px

Every dimension (margin, padding, gap, width, height) must be a multiple of **4px**.

### Spacing Scale

`2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 36, 44` px

### Spacing as Meaning

| Spacing | Use |
|---------|-----|
| 4-8px | Tight: related items (icon + label, avatar + name) |
| 12-16px | Medium: between groups within a section |
| 24-32px | Wide: between distinct sections |
| 48px+ | Vast: major page section breaks |

### Border Radius

Scale: `8px, 12px, 16px, 20px, 24px, 32px, 999px`
Default: `20px`

## Component Patterns

### Card

```css
.card {
  background: #f6f6f3;
  border-radius: 20px;
  padding: 16px;
  box-shadow: rgba(0, 0, 0, 0.2) 0px 3px 12px 0px;
}
```

```html
<div class="card">
  <h3>Card Title</h3>
  <p>Card content goes here.</p>
</div>
```

### Button

```css
/* Primary */
.btn-primary {
  background: #b60c0c;
  color: #211922;
  border-radius: 20px;
  padding: 8px 16px;
  font-weight: 500;
  transition: opacity 150ms ease;
}
.btn-primary:hover { opacity: 0.9; }

/* Ghost */
.btn-ghost {
  background: transparent;
  border: 1px solid #cccccc;
  color: #211922;
  border-radius: 20px;
  padding: 8px 16px;
}
```

```html
<button class="btn-primary">Get Started</button>
<button class="btn-ghost">Learn More</button>
```

### Input

```css
.input {
  background: #ffffff;
  border: 1px solid #cccccc;
  border-radius: 20px;
  padding: 8px 12px;
  color: #211922;
  font-size: 14px;
}
.input:focus { border-color: #b60c0c; outline: none; }
```

```html
<input class="input" type="text" placeholder="Search..." />
```

### Badge / Chip

```css
.badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
  background: #f6f6f3;
  color: #62625b;
}
```

```html
<span class="badge">New</span>
<span class="badge">Beta</span>
```

### Modal / Dialog

```css
.modal-backdrop { background: rgba(0, 0, 0, 0.6); }
.modal {
  background: #f6f6f3;
  border-radius: 999px;
  padding: 24px;
  max-width: 480px;
  width: 90vw;
  box-shadow: rgba(0, 0, 0, 0.2) 0px 3px 12px 0px;
}
```

```html
<div class="modal-backdrop">
  <div class="modal">
    <h2>Dialog Title</h2>
    <p>Dialog content.</p>
    <button class="btn-primary">Confirm</button>
    <button class="btn-ghost">Cancel</button>
  </div>
</div>
```

### Table

```css
.table { width: 100%; border-collapse: collapse; }
.table th {
  text-align: left;
  padding: 8px 12px;
  font-weight: 500;
  font-size: 12px;
  color: #62625b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid #cccccc;
}
.table td {
  padding: 12px;
  border-bottom: 1px solid #cccccc;
}
```

```html
<table class="table">
  <thead><tr><th>Name</th><th>Status</th><th>Date</th></tr></thead>
  <tbody>
    <tr><td>Item One</td><td>Active</td><td>Jan 1</td></tr>
    <tr><td>Item Two</td><td>Pending</td><td>Jan 2</td></tr>
  </tbody>
</table>
```

### Navigation

```css
.nav {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
}
.nav-link {
  color: #62625b;
  padding: 8px 12px;
  border-radius: 20px;
  transition: color 150ms;
}
.nav-link:hover { color: #211922; }
.nav-link.active { color: #b60c0c; }
```

```html
<nav class="nav">
  <a href="/" class="nav-link active">Home</a>
  <a href="/about" class="nav-link">About</a>
  <a href="/pricing" class="nav-link">Pricing</a>
  <button class="btn-primary" style="margin-left: auto">Get Started</button>
</nav>
```

## Animation & Motion

This project uses **subtle motion**. Transitions smooth state changes without calling attention.

### Motion Guidelines

- **Duration:** 150-300ms for micro-interactions, 300-500ms for page transitions
- **Easing:** `ease-out` for enters, `ease-in` for exits
- **Direction:** Elements enter from bottom/right, exit to top/left
- **Reduced motion:** Always respect `prefers-reduced-motion` — disable animations when set

## Depth & Elevation

### Shadow Tokens

- Floating (dropdowns, popovers): `rgba(0, 0, 0, 0.2) 0px 3px 12px 0px`

## Anti-Patterns (Never Do)

- **No gradients** — solid colors only, everywhere
- **No blur effects** — no backdrop-blur, no filter: blur()
- **No zebra striping** — tables and lists use borders for separation
- **No invented colors** — every hex value must come from the palette above
- **No arbitrary spacing** — every dimension is a multiple of 4px
- **No extra fonts** — only Pin Sans are allowed
- **No arbitrary border-radius** — use the scale: 8px, 12px, 16px, 20px, 24px, 32px, 999px
- **No opacity for disabled states** — use muted colors instead

## Workflow

1. **Read** `references/DESIGN.md` before writing any UI code
2. **Pick colors** from the Color System section — never invent new ones
3. **Set typography** — Pin Sans only, using the type scale
4. **Build layout** on the 4px grid — check every margin, padding, gap
5. **Match components** to patterns above before creating new ones
6. **Apply elevation** — use shadow tokens
7. **Validate** — every value traces back to a design token. No magic numbers.

## Brand Spec

- **Site URL:** `https://www.pinterest.com`
- **Brand color:** `#b60c0c`
- **Brand typeface:** Pin Sans

## Quick Reference

```
Background:     #ffffff
Surface:        #f6f6f3
Text:           #211922 / #62625b
Accent:         #b60c0c
Border:         (not extracted)
Font:           Pin Sans
Spacing:        4px grid
Radius:         20px
Components:     0 detected
```

## When to Trigger

Activate this skill when:
- Creating new components, pages, or visual elements for ATLAS-Pinterest-Ultra
- Writing CSS, Tailwind classes, styled-components, or inline styles
- Building page layouts, templates, or responsive designs
- Reviewing UI code for design consistency
- The user mentions "ATLAS-Pinterest-Ultra" design, style, UI, or theme
- Generating mockups, wireframes, or visual prototypes

---

# Full Reference Files

> Every output file is embedded below. Claude has full design system context from /skills alone.

## Design System Tokens (DESIGN.md)

# ATLAS-Pinterest-Ultra DESIGN.md

> Auto-generated design system — reverse-engineered via static analysis by skillui.
> Frameworks: None detected
> Colors: 11 · Fonts: 1 · Components: 0
> Icon library: not detected · State: not detected
> Primary theme: light · Dark mode toggle: no · Motion: none

---

## 1. Visual Theme & Atmosphere

This is a **light-themed** interface with a warm, approachable feel. The light background emphasizes content clarity. Typography uses **Pin Sans** throughout — a clean, modern choice that maintains consistency. Spacing follows a **4px base grid** (compact density), with scale: 2, 4, 6, 8, 10, 12, 16, 20px. The palette is predominantly monochromatic with **#b60c0c** as the single accent color — used sparingly for interactive elements and emphasis.

---

## 2. Color Palette & Roles

| Token | Hex | Role | Use |
|---|---|---|---|
| background | `#ffffff` | background | Page background, darkest surface |
| surface | `#f6f6f3` | surface | Card and panel backgrounds |
| text-primary | `#211922` | text-primary | Headings and body text |
| text-muted | `#62625b` | text-muted | Captions, placeholders, secondary info |
| accent | `#b60c0c` | accent | CTAs, links, focus rings, active states |
| danger | `#e60023` | danger | Error states, destructive actions |
| info | `#2b48d4` | info | Informational highlights |
| unknown | `#000000` | unknown | Palette color |
| unknown | `#e5e5e0` | unknown | Palette color |
| unknown | `#91918c` | unknown | Palette color |
| unknown | `#767676` | unknown | Palette color |

### CSS Variable Tokens

```css
--comp-avatar-border-width-container: 1px;
--comp-avatar-border-width-focus-inner: 2px;
--comp-avatar-border-width-focus-outer: 2px;
--comp-avatargroup-border-width-container: 1px;
--comp-avatargroup-border-width-focus-inner: 2px;
--comp-avatargroup-border-width-focus-outer: 2px;
--comp-badge-border-width-focus-inner: 2px;
--comp-badge-border-width-focus-outer: 2px;
--comp-button-border-width-primary-default: 0px;
--comp-button-border-width-primary-disabled: 0px;
--comp-button-border-width-primary-selected: 0px;
--comp-button-border-width-primary-selected-disabled: 0px;
--comp-button-border-width-secondary-default: 0px;
--comp-button-border-width-secondary-disabled: 0px;
--comp-button-border-width-secondary-selected: 0px;
--comp-button-border-width-secondary-selected-disabled: 0px;
--comp-button-border-width-tertiary-default: 0px;
--comp-button-border-width-tertiary-disabled: 0px;
--comp-button-border-width-tertiary-selected: 0px;
--comp-button-border-width-tertiary-selected-disabled: 0px;
```


---

## 3. Typography Rules

**Font Stack:**
- **Pin Sans** — Heading 1, Heading 2, Heading 3, Body, Caption

| Role | Font | Size | Weight |
|---|---|---|---|
| Heading 1 | Pin Sans | 48px / 3rem | 700 |
| Heading 2 | Pin Sans | 32px / 2rem | 600 |
| Heading 3 | Pin Sans | 24px / 1.5rem | 600 |
| Body | Pin Sans | 16px / 1rem | 400 |
| Caption | Pin Sans | 12px / 0.75rem | 400 |

**Typographic Rules:**
- Use **Pin Sans** for all text — do not mix font families
- Maintain consistent hierarchy: no more than 3-4 font sizes per screen
- Headings use bold (600-700), body uses regular (400)
- Line height: 1.5 for body text, 1.2 for headings
- Use color and opacity for secondary hierarchy, not additional font sizes


---

## 4. Component Stylings

No components detected. Scan `src/components/` or `components/` to populate this section.

---

## 5. Layout Principles

- **Base spacing unit:** 4px
- **Spacing scale:** 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 36, 44
- **Border radius:** 8px, 12px, 16px, 20px, 24px, 32px, 999px

**Spacing as Meaning:**
| Spacing | Use |
|---|---|
| 4-8px | Tight: related items within a group |
| 12-16px | Medium: between groups |
| 24-32px | Wide: between sections |
| 48px+ | Vast: major section breaks |


---

## 6. Depth & Elevation

### Floating — dropdowns, popovers, modals

- `rgba(0, 0, 0, 0.2) 0px 3px 12px 0px`



---

## 8. Do's and Don'ts

### Do's

- Use `#b60c0c` for interactive elements (buttons, links, focus rings)
- Use `#ffffff` as the primary page background
- Use **Pin Sans** for all UI text
- Follow the **4px** spacing grid for all margins, padding, and gaps
- Use the defined shadow tokens for elevation — see Section 6
- Use border-radius from the scale: 8px, 12px, 16px, 20px, 24px

### Don'ts

- Don't introduce colors outside this palette — extend the design tokens first
- Don't mix font families — use Pin Sans consistently
- Don't use arbitrary spacing values — stick to multiples of 4px
- Don't create custom box-shadow values outside the system tokens
- Don't use gradients — the design uses solid colors only
- Don't use arbitrary border-radius values — pick from the defined scale
- Don't use backdrop-blur or blur effects

### Anti-Patterns (detected from codebase)

- No gradient backgrounds
- No blur or backdrop-blur effects
- No zebra striping on tables/lists


---

## 9. Responsive Behavior

No breakpoints detected. Consider adding responsive breakpoints to the design system.

---

## 10. Agent Prompt Guide

Use these as starting points when building new UI:

### Build a Card

```
Background: #f6f6f3
Border: 1px solid var(--border)
Radius: 20px
Padding: 16px
Font: Pin Sans
Use shadow tokens from Section 6.
```

### Build a Button

```
Primary: bg #b60c0c, text white
Ghost: bg transparent, border var(--border)
Padding: 8px 16px
Radius: 20px
Hover: opacity 0.9 or lighter shade
Focus: ring with #b60c0c
```

### Build a Page Layout

```
Background: #ffffff
Max-width: 1280px, centered
Grid: 4px base
Responsive: mobile-first, breakpoints from Section 9
```

### Build a Stats Card

```
Surface: #f6f6f3
Label: #62625b (muted, 12px, uppercase)
Value: #211922 (primary, 24-32px, bold)
Status: use success/warning/danger from Section 2
```

### Build a Form

```
Input bg: #ffffff
Input border: 1px solid var(--border)
Focus: border-color #b60c0c
Label: #62625b 12px
Spacing: 16px between fields
Radius: 20px
```

### General Component

```
1. Read DESIGN.md Sections 2-6 for tokens
2. Colors: only from palette
3. Font: Pin Sans, type scale from Section 3
4. Spacing: 4px grid
5. Components: match patterns from Section 4
6. Elevation: shadow tokens
```

## Visual Guide — Screenshots (VISUAL_GUIDE.md)

# ATLAS-Pinterest-Ultra — Visual Guide

> Master visual reference. Study every screenshot carefully before implementing any UI.
> Match colors, layout, typography, spacing, and motion states exactly.

## Scroll Journey

The page has cinematic scroll animations. Each screenshot below shows the exact visual state at that scroll depth.
**Replicate these transitions precisely** — the design changes dramatically as you scroll.

### Hero — Above the fold

*Scroll position: 0px of 900px total*

![Hero — Above the fold](../screens/scroll/scroll-000.png)

### 17% scroll depth

*Scroll position: 0px of 900px total*

![17% scroll depth](../screens/scroll/scroll-017.png)

### 33% scroll depth

*Scroll position: 0px of 900px total*

![33% scroll depth](../screens/scroll/scroll-033.png)

### 50% scroll depth

*Scroll position: 0px of 900px total*

![50% scroll depth](../screens/scroll/scroll-050.png)

### 67% scroll depth

*Scroll position: 0px of 900px total*

![67% scroll depth](../screens/scroll/scroll-067.png)

### 83% scroll depth

*Scroll position: 0px of 900px total*

![83% scroll depth](../screens/scroll/scroll-083.png)

### Footer — End of page

*Scroll position: 0px of 900px total*

![Footer — End of page](../screens/scroll/scroll-100.png)

## Full Page Screenshots

### Pinterest

*URL: `https://www.pinterest.com`*

![Pinterest](../screens/pages/home.png)

### Pinterest

*URL: `https://www.pinterest.com/ideas`*

![Pinterest](../screens/pages/ideas.png)

### Pinterest

*URL: `https://www.pinterest.com/shopping/`*

![Pinterest](../screens/pages/shopping.png)

### Christmas 2026 inspiration

*URL: `https://www.pinterest.com/pinterest/your-ultimate-holiday-starter-pack/`*

![Christmas 2026 inspiration](../screens/pages/pinterest-your-ultimate-holiday-starter-pack.png)

### Explore the best art ideas on Pinterest

*URL: `https://www.pinterest.com/ideas/art/961238559656/`*

![Explore the best art ideas on Pinterest](../screens/pages/ideas-art-961238559656.png)

### Refresh your look with women's fashion ideas on Pinterest

*URL: `https://www.pinterest.com/ideas/womens-fashion/948967005229/`*

![Refresh your look with women's fashion ideas on Pinterest](../screens/pages/ideas-womens-fashion-948967005229.png)

## Section Screenshots

Clipped sections showing individual components in context.

### Section 1 — `[class*="section"]`

*1440×1200px*

![Section 1](../screens/sections/home-section-1.png)

### Section 1 — `section`

*1248×490px*

![Section 1](../screens/sections/shopping-section-1.png)

### Section 1 — `section`

*1244×293px*

![Section 1](../screens/sections/ideas-art-961238559656-section-1.png)

### Section 2 — `section`

*1244×293px*

![Section 2](../screens/sections/ideas-art-961238559656-section-2.png)

### Section 3 — `section`

*1244×229px*

![Section 3](../screens/sections/ideas-art-961238559656-section-3.png)

### Section 1 — `section`

*1244×315px*

![Section 1](../screens/sections/ideas-womens-fashion-948967005229-section-1.png)

### Section 2 — `section`

*1244×293px*

![Section 2](../screens/sections/ideas-womens-fashion-948967005229-section-2.png)

### Section 3 — `section`

*1244×229px*

![Section 3](../screens/sections/ideas-womens-fashion-948967005229-section-3.png)

## Animations & Motion (ANIMATIONS.md)

# Animation Reference

> Cinematic motion design extracted from live DOM. Follow these specs exactly to recreate the experience.

## Motion Technology Stack

Pure CSS animations — no external animation libraries detected.

## Scroll Journey

The page is **900px** tall. Each frame below shows what the user sees at that scroll depth.

> **Use these screenshots to understand WHAT animates, WHEN it animates, and HOW it moves.**

### 0% — Top / Hero
Scroll position: 0px

![Scroll 0%](../screens/scroll/scroll-000.png)

### 17% — Opening Section
Scroll position: 0px

![Scroll 17%](../screens/scroll/scroll-017.png)

### 33% — First Feature Section
Scroll position: 0px

![Scroll 33%](../screens/scroll/scroll-033.png)

### 50% — Mid-Page
Scroll position: 0px

![Scroll 50%](../screens/scroll/scroll-050.png)

### 67% — Lower Content
Scroll position: 0px

![Scroll 67%](../screens/scroll/scroll-067.png)

### 83% — Near Footer
Scroll position: 0px

![Scroll 83%](../screens/scroll/scroll-083.png)

### 100% — Bottom / Footer
Scroll position: 0px

![Scroll 100%](../screens/scroll/scroll-100.png)

## CSS Keyframes (20 extracted)

### `@keyframes spin_17`

Duration: `1s,var(--comp-spinner-motion-exit-duration)` · Easing: `linear, ease-out` · Delay: `var(--g-enter-delay),0s` · Iteration: `infinite, 1` · Fill: `forwards`

Used by: `.spinner_17`, `.spinner_17.exit_17`

```css
@keyframes spin_17 {
  100% {
    transform: rotate(1turn);
  }
}
```

> Transform/motion animation

### `@keyframes skeleton-highlight-pulse_16`

Duration: `calc(var(--sema-motion-bezier-duration-600) + 2s)` · Easing: `var(--sema-motion-bezier-easing-linear)` · Iteration: `infinite`

Used by: `.skeleton_16.animated_16`

```css
@keyframes skeleton-highlight-pulse_16 {
  0% {
    background-color: var(--comp-skeleton-color-background-default);
  }
  11.5385% {
    background-color: var(--comp-skeleton-color-background-highlight);
  }
  23.0769%, 100% {
    background-color: var(--comp-skeleton-color-background-default);
  }
}
```

> Background color/gradient shift · Text color shift

### `@keyframes dot-intro_17`

Duration: `.8s,1.8s,var(--g-intro-duration)` · Easing: `linear, linear, ease-in-out` · Iteration: `infinite, infinite, 1` · Fill: `both`

Used by: `.spinner_17 circle`

```css
@keyframes dot-intro_17 {
  0% {
    transform: translate(var(--g-start-x),var(--g-start-y)) scale(0);
  }
  100% {
    transform: translate(0px) scale(1);
  }
}
```

> Transform/motion animation

### `@keyframes spinner-outro_17`

Used by: `.spinner_17.exit_17`

```css
@keyframes spinner-outro_17 {
  100% {
    transform: scale(0);
  }
}
```

> Transform/motion animation

### `@keyframes scale_17`

Duration: `.8s,1.8s,var(--g-intro-duration)` · Easing: `linear, linear, ease-in-out` · Iteration: `infinite, infinite, 1` · Fill: `both`

Used by: `.spinner_17 circle`

```css
@keyframes scale_17 {
  50% {
    transform: scale(0.666);
  }
  100% {
    transform: scale(1);
  }
}
```

> Transform/motion animation

### `@keyframes colors_17`

Duration: `.8s,1.8s,var(--g-intro-duration)` · Easing: `linear, linear, ease-in-out` · Iteration: `infinite, infinite, 1` · Fill: `both`

Used by: `.spinner_17 circle`

```css
@keyframes colors_17 {
  0% {
    fill: var(--comp-spinner-color-background-1);
  }
  33.333% {
    fill: var(--comp-spinner-color-background-2);
  }
  66.666% {
    fill: var(--comp-spinner-color-background-3);
  }
  100% {
    fill: var(--comp-spinner-color-background-1);
  }
}
```

### `@keyframes fade-in_d`

Duration: `0.4s` · Easing: `linear` · Delay: `0s` · Iteration: `1` · Fill: `none`

Used by: `.backdropAnimationIn_d`

```css
@keyframes fade-in_d {
  0% {
    opacity: var(--sema-opacity-0);
  }
  100% {
    opacity: var(--sema-opacity-90);
  }
}
```

> Opacity fade

### `@keyframes fade-out_d`

Duration: `0.4s` · Easing: `linear` · Delay: `0s` · Iteration: `1` · Fill: `none`

Used by: `.backdropAnimationOut_d`

```css
@keyframes fade-out_d {
  0% {
    opacity: var(--sema-opacity-90);
  }
  100% {
    opacity: var(--sema-opacity-0);
  }
}
```

> Opacity fade

### `@keyframes slide-in-ltr_1t`

Duration: `0.4s` · Easing: `ease-in-out` · Delay: `0s` · Iteration: `1` · Fill: `none`

Used by: `.animationInSide_1t`

```css
@keyframes slide-in-ltr_1t {
  0% {
    transform: translateX(100%);
  }
  100% {
    transform: translateX(0px);
  }
}
```

> Transform/motion animation

### `@keyframes slide-in-rtl_1t`

Duration: `0.4s` · Easing: `ease-in-out` · Delay: `0s` · Iteration: `1` · Fill: `none`

Used by: `html[dir="rtl"] .animationInSide_1t`

```css
@keyframes slide-in-rtl_1t {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(0px);
  }
}
```

> Transform/motion animation

### `@keyframes slide-out-ltr_1t`

Duration: `0.4s` · Easing: `ease-in-out` · Delay: `0s` · Iteration: `1` · Fill: `none`

Used by: `.animationOutSide_1t`

```css
@keyframes slide-out-ltr_1t {
  0% {
    transform: translateX(0px);
  }
  100% {
    transform: translateX(100%);
  }
}
```

> Transform/motion animation

### `@keyframes slide-out-rtl_1t`

Duration: `0.4s` · Easing: `ease-in-out` · Delay: `0s` · Iteration: `1` · Fill: `none`

Used by: `html[dir="rtl"] .animationOutSide_1t`

```css
@keyframes slide-out-rtl_1t {
  0% {
    transform: translateX(0px);
  }
  100% {
    transform: translateX(-100%);
  }
}
```

> Transform/motion animation

### `@keyframes slide-up_1t`

Duration: `0.4s` · Easing: `ease-in-out` · Delay: `0s` · Iteration: `1` · Fill: `none`

Used by: `.animationInBottom_1t`

```css
@keyframes slide-up_1t {
  0% {
    transform: translateY(100%);
  }
  100% {
    transform: translateY(0px);
  }
}
```

> Transform/motion animation

### `@keyframes slide-down_1t`

Duration: `0.4s` · Easing: `ease-in-out` · Delay: `0s` · Iteration: `1` · Fill: `none`

Used by: `.animationOutBottom_1t`

```css
@keyframes slide-down_1t {
  0% {
    transform: translateY(0px);
  }
  100% {
    transform: translateY(100%);
  }
}
```

> Transform/motion animation

### `@keyframes appear-animation_X`

Duration: `1s` · Delay: `0.8s` · Iteration: `1` · Fill: `forwards`

Used by: `.outerCircle_X`

```css
@keyframes appear-animation_X {
  0% {
    opacity: var(--sema-opacity-0);
  }
  100% {
    opacity: var(--sema-opacity-100);
  }
}
```

> Opacity fade

### `@keyframes pulse-animation_X`

Duration: `5s` · Iteration: `inherit`

Used by: `.innerCircle_X`

```css
@keyframes pulse-animation_X {
  0% {
    opacity: var(--sema-opacity-0);
    transform: scale(0.8);
  }
  20% {
    opacity: var(--sema-opacity-100);
    transform: scale(1);
  }
  40% {
    opacity: var(--sema-opacity-100);
    transform: scale(0.8);
  }
  60% {
    opacity: var(--sema-opacity-100);
    transform: scale(1);
  }
  80% {
    opacity: var(--sema-opacity-0);
    transform: scale(0.8);
  }
  100% {
    opacity: var(--sema-opacity-0);
  }
}
```

> Fade + motion enter animation

### `@keyframes animate-in_1s`

Duration: `0.2s` · Easing: `cubic-bezier(0.31, 1, 0.34, 1)` · Delay: `0s` · Iteration: `1` · Fill: `forwards`

Used by: `.hover_1s`

```css
@keyframes animate-in_1s {
  100% {
    opacity: var(--sema-opacity-100);
    transform: translateY(-8px) translateX(-8px);
  }
}
```

> Fade + motion enter animation

### `@keyframes animate-in-rtl_1s`

Duration: `0.2s` · Easing: `cubic-bezier(0.31, 1, 0.34, 1)` · Delay: `0s` · Iteration: `1` · Fill: `forwards`

Used by: `html[dir="rtl"] .hover_1s`

```css
@keyframes animate-in-rtl_1s {
  100% {
    opacity: var(--sema-opacity-100);
    transform: translateY(-8px) translateX(8px);
  }
}
```

> Fade + motion enter animation

### `@keyframes scale-down_1z`

```css
@keyframes scale-down_1z {
  0% {
    transform: scale(1);
  }
  100% {
    transform: scale(0.95);
  }
}
```

> Transform/motion animation

### `@keyframes scale-up_1z`

```css
@keyframes scale-up_1z {
  0% {
    transform: scale(0.95);
  }
  100% {
    transform: scale(1);
  }
}
```

> Transform/motion animation

## Motion Tokens (CSS Variables)

### Duration Tokens

```css
--sema-motion-bezier-duration-0: 0ms;
--sema-motion-bezier-duration-50: 50ms;
--sema-motion-bezier-duration-100: 100ms;
--sema-motion-bezier-duration-150: 150ms;
--sema-motion-bezier-duration-200: 200ms;
--sema-motion-bezier-duration-300: 300ms;
--sema-motion-bezier-duration-400: 400ms;
--sema-motion-bezier-duration-500: 500ms;
--sema-motion-bezier-duration-600: 600ms;
--sema-motion-bezier-duration-700: 700ms;
--sema-motion-bezier-duration-800: 800ms;
--sema-motion-bezier-duration-900: 900ms;
--sema-motion-bezier-duration-1000: 1000ms;
--comp-checkbox-motion-background-colorchange-duration: var(
    --sema-motion-bezier-duration-150
  );
--comp-checkbox-motion-icon-collapse-in-duration: var(
    --sema-motion-bezier-duration-200
  );
--comp-checkbox-motion-icon-collapse-out-duration: var(
    --sema-motion-bezier-duration-150
  );
--comp-radiogroupbutton-motion-border-scale-duration: var(
    --sema-motion-bezier-duration-150
  );
--comp-radiogroupbutton-motion-border-fade-duration: var(
    --sema-motion-bezier-duration-150
  );
--comp-spinner-motion-enter-duration: var(--sema-motion-bezier-duration-300);
--comp-spinner-motion-exit-duration: var(--sema-motion-bezier-duration-150);
--comp-checkbox-icon-motion-collapse-in-duration: var(
    --comp-checkbox-motion-icon-collapse-in-duration
  );
--comp-checkbox-icon-motion-collapse-out-duration: var(
    --comp-checkbox-motion-icon-collapse-out-duration
  );
```

### Easing Tokens

```css
--sema-motion-bezier-easing-linear: cubic-bezier(0,0,1,1);
--sema-motion-bezier-easing-ease-in: cubic-bezier(0.3,0,0.8,0.15);
--sema-motion-bezier-easing-ease-out: cubic-bezier(0.05,0.7,0.1,1);
--sema-motion-bezier-easing-ease-in-out: cubic-bezier(0.8,0,0.2,1);
```

### Other Tokens

```css
--sema-motion-spring-spatial-slow: linear(0 0%,0.18 2%,0.487 4%,0.84 6%,1.163 8%,1.4 10%,1.521 12%,1.521 14%,1.422 16%,1.259 18%,1.074 20%,0.906 22%,0.785 24%,0.725 26%,0.728 28%,0.783 30%,0.87 32%,0.967 34%,1.053 36%,1.115 38%,1.145 40%,1.141 42%,1.112 44%,1.066 46%,1.015 48%,0.97 50%,0.938 52%,0.924 54%,0.926 56%,0.943 58%,0.967 60%,0.994 62%,1.017 64%,1.033 66%,1.04 68%,1.038 70%,1.029 72%,1.016 74%,1.003 76%,0.991 78%,0.982 80%,0.979 82%,0.98 84%,0.985 86%,0.992 88%,0.999 90%,1.005 92%,1.009 94%,1.011 96%,1.01 98%,1.008 100%);
--sema-motion-spring-spatial-medium: linear(0 0%,0.333 2%,0.947 4%,1.488 6%,1.695 8%,1.518 10%,1.11 12%,0.713 14%,0.525 16%,0.607 18%,0.873 20%,1.16 22%,1.32 24%,1.292 26%,1.122 28%,0.919 30%,0.789 32%,0.787 34%,0.892 36%,1.035 38%,1.136 40%,1.153 42%,1.09 44%,0.992 46%,0.914 48%,0.892 50%,0.928 52%,0.994 54%,1.053 56%,1.075 58%,1.056 60%,1.012 62%,0.969 64%,0.949 66%,0.957 68%,0.986 70%,1.017 72%,1.035 74%,1.032 76%,1.013 78%,0.991 80%,0.977 82%,0.977 84%,0.988 86%,1.004 88%,1.015 90%,1.017 92%,1.01 94%,0.999 96%,0.991 98%,0.988 100%);
--sema-motion-spring-spatial-fast: linear(0 0%,1.171 2%,1.775 4%,0.592 6%,0.493 8%,1.513 10%,1.247 12%,0.488 14%,0.97 16%,1.437 18%,0.876 20%,0.678 22%,1.214 24%,1.195 26%,0.755 28%,0.921 30%,1.231 32%,0.987 34%,0.812 36%,1.076 38%,1.131 40%,0.892 42%,0.928 44%,1.115 46%,1.021 48%,0.897 50%,1.018 52%,1.08 54%,0.958 56%,0.948 58%,1.053 60%,1.025 62%,0.947 64%,0.997 66%,1.045 68%,0.987 70%,0.967 72%,1.022 74%,1.02 76%,0.975 78%,0.992 80%,1.024 82%,0.999 84%,0.981 86%,1.008 88%,1.013 90%,0.989 92%,0.993 94%,1.012 96%,1.002 98%,0.989 100%);
--comp-checkbox-motion-background-colorchange-easing: var(
    --sema-motion-bezier-easing-linear
  );
--comp-checkbox-motion-icon-collapse-in-easing: var(
    --sema-motion-bezier-easing-ease-in-out
  );
--comp-checkbox-motion-icon-collapse-out-easing: var(
    --sema-motion-bezier-easing-ease-in
  );
--comp-radiogroupbutton-motion-border-scale-easing: var(
    --sema-motion-bezier-easing-ease-out
  );
--comp-radiogroupbutton-motion-border-fade-easing: var(
    --sema-motion-bezier-easing-ease-in
  );
--comp-spinner-motion-enter-easing: var(--sema-motion-bezier-easing-ease-out);
--comp-spinner-motion-exit-easing: var(--sema-motion-bezier-easing-ease-out);
--comp-checkbox-icon-motion-collapse-in-easing: var(
    --comp-checkbox-motion-icon-collapse-in-easing
  );
--comp-checkbox-icon-motion-collapse-out-easing: var(
    --comp-checkbox-motion-icon-collapse-out-easing
  );
```

## Global Transition Declarations

These `transition` values were extracted from CSS rules across the site:

```css
transition: transform 85ms ease-out;
transition: width 0.2s;
transition: width var(--comp-checkbox-icon-motion-collapse-in-duration) var(--comp-checkbox-motion-icon-collapse-in-easing);
transition: width var(--comp-checkbox-icon-motion-collapse-out-duration) var(--comp-checkbox-motion-icon-collapse-out-easing);
transition: grid-template-rows var(--sema-motion-bezier-duration-300) var(--sema-motion-bezier-easing-ease-in-out);
transition: color var(--sema-motion-bezier-duration-300) var(--sema-motion-bezier-easing-ease-in-out);
transition: transform var(--sema-motion-bezier-duration-300) var(--sema-motion-bezier-easing-ease-in-out);
transition: border-bottom-right-radius var(--sema-motion-bezier-duration-300) var(--sema-motion-bezier-easing-ease-in-out),border-top-right-radius var(--sema-motion-bezier-duration-300) var(--sema-motion-bezier-easing-ease-in-out);
transition: border-bottom-left-radius var(--sema-motion-bezier-duration-300) var(--sema-motion-bezier-easing-ease-in-out),border-top-left-radius var(--sema-motion-bezier-duration-300) var(--sema-motion-bezier-easing-ease-in-out);
transition: width var(--sema-motion-bezier-duration-300) var(--sema-motion-bezier-easing-ease-in-out);
transition: transform 0.2s;
transition: border var(--comp-radiogroupbutton-motion-border-scale-duration) var(--comp-radiogroupbutton-motion-border-scale-easing) var(--comp-radiogroupbutton-motion-border-scale-duration);
```

## How to Recreate This Motion Design

### Step 2 — Scroll-Reveal Pattern

Elements that animate into view follow this pattern:

```css
/* Initial hidden state */
.reveal {
  opacity: 0;
  transform: translateY(40px);
  transition: opacity 0ms cubic-bezier(0,0,1,1),
              transform 0ms cubic-bezier(0,0,1,1);
}
.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}
```

### Step 3 — Key Motion Principles

- **Duration scale:** `0ms` · `50ms` · `100ms` · `150ms` · `200ms` · `300ms` · `400ms` · `500ms` · `600ms` · `700ms` · `800ms` · `900ms` · `1000ms` · `var(
    --sema-motion-bezier-duration-150
  )` · `var(
    --sema-motion-bezier-duration-200
  )` · `var(--sema-motion-bezier-duration-300)` · `var(--sema-motion-bezier-duration-150)` · `var(
    --comp-checkbox-motion-icon-collapse-in-duration
  )` · `var(
    --comp-checkbox-motion-icon-collapse-out-duration
  )` · `85ms` · `0.2s` — use these values, never invent new durations
- **Always add** `@media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }`

### Step 4 — Scroll Journey Reference

Match what happens at each scroll position:

- **0%** (`0px`) → `screens/scroll/scroll-000.png`
- **17%** (`0px`) → `screens/scroll/scroll-017.png`
- **33%** (`0px`) → `screens/scroll/scroll-033.png`
- **50%** (`0px`) → `screens/scroll/scroll-050.png`
- **67%** (`0px`) → `screens/scroll/scroll-067.png`
- **83%** (`0px`) → `screens/scroll/scroll-083.png`
- **100%** (`0px`) → `screens/scroll/scroll-100.png`

## Layout & Grid (LAYOUT.md)

# Layout Reference

> Auto-extracted from live DOM. Use this to understand how the site is structured spatially.

No layout data extracted (Playwright required).

## Component Patterns (COMPONENTS.md)

# Component Reference

> Repeated DOM patterns detected by structural analysis. Each component appeared 3+ times.

No repeated components detected (Playwright required).

## Interactions & States (INTERACTIONS.md)

# Interaction Reference

> Micro-interactions extracted from live DOM. Recreate these exactly for authentic feel.

## Coverage

| Component Type | Count | States Captured |
|----------------|-------|----------------|
| Button | 3 | default, hover, focus |
| Link | 3 | default, hover, focus |
| Input | 1 | default, hover, focus |

## Transition System

These transition declarations were extracted from interactive elements:

```css
transition: transform 0.085s ease-out;
transition: all;
```

Apply these to all interactive elements. Never invent new durations or easings.

## Button Interactions

### Button 1 — `Log in`

**States:**

- Default: `../screens/states/button-1-default.png`
- Hover: `../screens/states/button-1-hover.png`
- Focus: `../screens/states/button-1-focus.png`

**On hover:**

```css
/* background-color: rgb(230, 0, 35) → */ background-color: rgb(204, 0, 31);
```

**On focus:**

```css
/* border-color: rgba(255, 255, 255, 0) → */ border-color: rgb(255, 255, 255);
/* border-width: 0px → */ border-width: 2px;
/* outline: rgb(0, 0, 0) none 3px → */ outline: rgb(67, 94, 229) solid 2px;
/* outline-color: rgb(0, 0, 0) → */ outline-color: rgb(67, 94, 229);
```

**Transition:** `transform 0.085s ease-out`

### Button 2 — `Sign up`

**States:**

- Default: `../screens/states/button-2-default.png`
- Hover: `../screens/states/button-2-hover.png`
- Focus: `../screens/states/button-2-focus.png`

**On hover:**

```css
/* background-color: rgb(229, 229, 224) → */ background-color: rgb(218, 218, 211);
```

**On focus:**

```css
/* border-color: rgba(255, 255, 255, 0) → */ border-color: rgb(255, 255, 255);
/* border-width: 0px → */ border-width: 2px;
/* outline: rgb(0, 0, 0) none 3px → */ outline: rgb(67, 94, 229) solid 2px;
/* outline-color: rgb(0, 0, 0) → */ outline-color: rgb(67, 94, 229);
```

**Transition:** `transform 0.085s ease-out`

### Button 3 — `Join Pinterest for free`

**States:**

- Default: `../screens/states/button-3-default.png`
- Hover: `../screens/states/button-3-hover.png`
- Focus: `../screens/states/button-3-focus.png`

**On hover:**

```css
/* background-color: rgb(230, 0, 35) → */ background-color: rgb(204, 0, 31);
```

**On focus:**

```css
/* border-color: rgba(255, 255, 255, 0) → */ border-color: rgb(255, 255, 255);
/* border-width: 0px → */ border-width: 2px;
/* outline: rgb(0, 0, 0) none 3px → */ outline: rgb(67, 94, 229) solid 2px;
/* outline-color: rgb(0, 0, 0) → */ outline-color: rgb(67, 94, 229);
```

**Transition:** `transform 0.085s ease-out`

## Link Interactions

### Link 1 — `Pinterest home`

**States:**

- Default: `../screens/states/link-1-default.png`
- Hover: `../screens/states/link-1-hover.png`
- Focus: `../screens/states/link-1-focus.png`

**On hover:**

```css
/* outline: rgb(33, 25, 34) none 3px → */ outline: rgb(33, 25, 34) none 0px;
```

**On focus:**

```css
/* outline: rgb(33, 25, 34) none 3px → */ outline: rgb(67, 94, 229) solid 2px;
/* outline-color: rgb(33, 25, 34) → */ outline-color: rgb(67, 94, 229);
```

**Transition:** `transform 0.085s ease-out`

### Link 2 — `Explore`

**States:**

- Default: `../screens/states/link-2-default.png`
- Hover: `../screens/states/link-2-hover.png`
- Focus: `../screens/states/link-2-focus.png`

**On hover:**

```css
/* background-color: rgba(255, 255, 255, 0) → */ background-color: rgba(246, 246, 243, 0.5);
/* outline: rgb(33, 25, 34) none 3px → */ outline: rgb(33, 25, 34) none 0px;
```

**On focus:**

```css
/* border-color: rgba(255, 255, 255, 0) → */ border-color: rgb(255, 255, 255);
/* border-width: 0px → */ border-width: 2px;
/* outline: rgb(33, 25, 34) none 3px → */ outline: rgb(67, 94, 229) solid 2px;
/* outline-color: rgb(33, 25, 34) → */ outline-color: rgb(67, 94, 229);
```

**Transition:** `transform 0.085s ease-out`

### Link 3 — `Shop`

**States:**

- Default: `../screens/states/link-3-default.png`
- Hover: `../screens/states/link-3-hover.png`
- Focus: `../screens/states/link-3-focus.png`

**On hover:**

```css
/* background-color: rgba(255, 255, 255, 0) → */ background-color: rgba(246, 246, 243, 0.5);
/* outline: rgb(33, 25, 34) none 3px → */ outline: rgb(33, 25, 34) none 0px;
```

**On focus:**

```css
/* border-color: rgba(255, 255, 255, 0) → */ border-color: rgb(255, 255, 255);
/* border-width: 0px → */ border-width: 2px;
/* outline: rgb(33, 25, 34) none 3px → */ outline: rgb(67, 94, 229) solid 2px;
/* outline-color: rgb(33, 25, 34) → */ outline-color: rgb(67, 94, 229);
```

**Transition:** `transform 0.085s ease-out`

## Input Interactions

### Input 1 — `Search`

**States:**

- Default: `../screens/states/input-1-default.png`
- Hover: `../screens/states/input-1-hover.png`
- Focus: `../screens/states/input-1-focus.png`

**Transition:** `all`

_No visible style changes detected for this element._

## Interaction Rules

- Accent color `#b60c0c` is used for focus rings, active states, and hover highlights
- Hover effects include **color transitions** — use the extracted values, not approximations
- Focus states use **outline** (not box-shadow) — always match the extracted focus ring
- Transition durations in use: `0.085s`
- Always respect `prefers-reduced-motion` — set all transitions to `0s` when enabled

## Design Tokens — JSON Files

### tokens/colors.json
```json
{
  "$schema": "https://design-tokens.github.io/community-group/format/",
  "core": {
    "text-primary": {
      "value": "#211922",
      "role": "text-primary"
    },
    "background": {
      "value": "#ffffff",
      "role": "background"
    },
    "text-muted": {
      "value": "#62625b",
      "role": "text-muted"
    },
    "surface": {
      "value": "#f6f6f3",
      "role": "surface"
    },
    "accent": {
      "value": "#b60c0c",
      "role": "accent"
    }
  },
  "status": {
    "danger": {
      "value": "#e60023",
      "role": "danger"
    }
  },
  "extended": {
    "color-000000": {
      "value": "#000000",
      "role": "unknown"
    },
    "color-2b48d4": {
      "value": "#2b48d4",
      "role": "info"
    },
    "color-e5e5e0": {
      "value": "#e5e5e0",
      "role": "unknown"
    },
    "color-91918c": {
      "value": "#91918c",
      "role": "unknown"
    },
    "color-767676": {
      "value": "#767676",
      "role": "unknown"
    }
  },
  "meta": {
    "theme": "light",
    "extracted": "2026-11-30"
  }
}
```

### tokens/spacing.json
```json
{
  "base": {
    "value": "4px",
    "description": "Grid unit — all spacing must be multiples of this"
  },
  "unit": "px",
  "scale": {
    "xs": {
      "value": "2px",
      "px": 2
    },
    "sm": {
      "value": "4px",
      "px": 4
    },
    "md": {
      "value": "6px",
      "px": 6
    },
    "lg": {
      "value": "8px",
      "px": 8
    },
    "xl": {
      "value": "10px",
      "px": 10
    },
    "2xl": {
      "value": "12px",
      "px": 12
    },
    "3xl": {
      "value": "16px",
      "px": 16
    },
    "4xl": {
      "value": "20px",
      "px": 20
    },
    "5xl": {
      "value": "24px",
      "px": 24
    },
    "6xl": {
      "value": "32px",
      "px": 32
    }
  },
  "multipliers": {
    "1x": {
      "value": "4px",
      "raw": 4
    },
    "2x": {
      "value": "8px",
      "raw": 8
    },
    "3x": {
      "value": "12px",
      "raw": 12
    },
    "4x": {
      "value": "16px",
      "raw": 16
    },
    "5x": {
      "value": "20px",
      "raw": 20
    },
    "6x": {
      "value": "24px",
      "raw": 24
    },
    "7x": {
      "value": "28px",
      "raw": 28
    },
    "8x": {
      "value": "32px",
      "raw": 32
    },
    "9x": {
      "value": "36px",
      "raw": 36
    },
    "10x": {
      "value": "40px",
      "raw": 40
    },
    "11x": {
      "value": "44px",
      "raw": 44
    },
    "12x": {
      "value": "48px",
      "raw": 48
    },
    "13x": {
      "value": "52px",
      "raw": 52
    },
    "14x": {
      "value": "56px",
      "raw": 56
    },
    "15x": {
      "value": "60px",
      "raw": 60
    },
    "16x": {
      "value": "64px",
      "raw": 64
    }
  },
  "meta": {
    "totalValues": 15,
    "min": 2,
    "max": 64
  }
}
```

### tokens/typography.json
```json
{
  "families": [
    "Pin Sans"
  ],
  "scale": {
    "heading-1": {
      "fontFamily": "Pin Sans",
      "fontSize": "48px / 3rem",
      "fontWeight": "700",
      "lineHeight": null,
      "source": "computed"
    },
    "heading-2": {
      "fontFamily": "Pin Sans",
      "fontSize": "32px / 2rem",
      "fontWeight": "600",
      "lineHeight": null,
      "source": "computed"
    },
    "heading-3": {
      "fontFamily": "Pin Sans",
      "fontSize": "24px / 1.5rem",
      "fontWeight": "600",
      "lineHeight": null,
      "source": "computed"
    },
    "body": {
      "fontFamily": "Pin Sans",
      "fontSize": "16px / 1rem",
      "fontWeight": "400",
      "lineHeight": null,
      "source": "computed"
    },
    "caption": {
      "fontFamily": "Pin Sans",
      "fontSize": "12px / 0.75rem",
      "fontWeight": "400",
      "lineHeight": null,
      "source": "computed"
    }
  },
  "fontFaces": [],
  "rules": {
    "maxSizesPerScreen": 4,
    "headingWeightRange": "600-700",
    "bodyWeight": 400,
    "lineHeightBody": 1.5,
    "lineHeightHeading": 1.2
  }
}
```

## Screenshots Inventory (screens/)

> Study all screenshots carefully before implementing any UI. Match every visual detail exactly.

### Scroll Journey (screens/scroll/)

*Cinematic scroll states — page visual at each scroll depth*

![scroll-000.png](screens/scroll/scroll-000.png)

![scroll-017.png](screens/scroll/scroll-017.png)

![scroll-033.png](screens/scroll/scroll-033.png)

![scroll-050.png](screens/scroll/scroll-050.png)

![scroll-067.png](screens/scroll/scroll-067.png)

![scroll-083.png](screens/scroll/scroll-083.png)

![scroll-100.png](screens/scroll/scroll-100.png)

### Full Page Screenshots (screens/pages/)

*Full-page screenshots of each crawled URL*

![home.png](screens/pages/home.png)

![ideas-art-961238559656.png](screens/pages/ideas-art-961238559656.png)

![ideas-womens-fashion-948967005229.png](screens/pages/ideas-womens-fashion-948967005229.png)

![ideas.png](screens/pages/ideas.png)

![pinterest-your-ultimate-holiday-starter-pack.png](screens/pages/pinterest-your-ultimate-holiday-starter-pack.png)

![shopping.png](screens/pages/shopping.png)

### Section Clips (screens/sections/)

*Clipped individual sections and components*

![home-section-1.png](screens/sections/home-section-1.png)

![ideas-art-961238559656-section-1.png](screens/sections/ideas-art-961238559656-section-1.png)

![ideas-art-961238559656-section-2.png](screens/sections/ideas-art-961238559656-section-2.png)

![ideas-art-961238559656-section-3.png](screens/sections/ideas-art-961238559656-section-3.png)

![ideas-womens-fashion-948967005229-section-1.png](screens/sections/ideas-womens-fashion-948967005229-section-1.png)

![ideas-womens-fashion-948967005229-section-2.png](screens/sections/ideas-womens-fashion-948967005229-section-2.png)

![ideas-womens-fashion-948967005229-section-3.png](screens/sections/ideas-womens-fashion-948967005229-section-3.png)

![shopping-section-1.png](screens/sections/shopping-section-1.png)

### Interaction States (screens/states/)

*Hover, focus, and active state captures*

![button-1-default.png](screens/states/button-1-default.png)

![button-1-focus.png](screens/states/button-1-focus.png)

![button-1-hover.png](screens/states/button-1-hover.png)

![button-2-default.png](screens/states/button-2-default.png)

![button-2-focus.png](screens/states/button-2-focus.png)

![button-2-hover.png](screens/states/button-2-hover.png)

![button-3-default.png](screens/states/button-3-default.png)

![button-3-focus.png](screens/states/button-3-focus.png)

![button-3-hover.png](screens/states/button-3-hover.png)

![input-1-default.png](screens/states/input-1-default.png)

![input-1-focus.png](screens/states/input-1-focus.png)

![input-1-hover.png](screens/states/input-1-hover.png)

![link-1-default.png](screens/states/link-1-default.png)

![link-1-focus.png](screens/states/link-1-focus.png)

![link-1-hover.png](screens/states/link-1-hover.png)

![link-2-default.png](screens/states/link-2-default.png)

![link-2-focus.png](screens/states/link-2-focus.png)

![link-2-hover.png](screens/states/link-2-hover.png)

![link-3-default.png](screens/states/link-3-default.png)

![link-3-focus.png](screens/states/link-3-focus.png)

![link-3-hover.png](screens/states/link-3-hover.png)

### Screenshot Index (screens/INDEX.md)

# Screenshot Index

## Scroll Journey

> Shows the cinematic state at each point of the page

| Scroll | Y Position | File |
|--------|-----------|------|
| 0% | 0px | `screens/scroll/scroll-000.png` |
| 17% | 0px | `screens/scroll/scroll-017.png` |
| 33% | 0px | `screens/scroll/scroll-033.png` |
| 50% | 0px | `screens/scroll/scroll-050.png` |
| 67% | 0px | `screens/scroll/scroll-067.png` |
| 83% | 0px | `screens/scroll/scroll-083.png` |
| 100% | 0px | `screens/scroll/scroll-100.png` |

## Pages

| Page | URL | File |
|------|-----|------|
| Pinterest | `https://www.pinterest.com` | `screens/pages/home.png` |
| Pinterest | `https://www.pinterest.com/ideas` | `screens/pages/ideas.png` |
| Pinterest | `https://www.pinterest.com/shopping/` | `screens/pages/shopping.png` |
| Christmas 2026 inspiration | `https://www.pinterest.com/pinterest/your-ultimate-holiday-starter-pack/` | `screens/pages/pinterest-your-ultimate-holiday-starter-pack.png` |
| Explore the best art ideas on Pinterest | `https://www.pinterest.com/ideas/art/961238559656/` | `screens/pages/ideas-art-961238559656.png` |
| Refresh your look with women's fashion ideas on Pinterest | `https://www.pinterest.com/ideas/womens-fashion/948967005229/` | `screens/pages/ideas-womens-fashion-948967005229.png` |

## Sections

| Page | Section | File |
|------|---------|------|
| home | #1 ([class*="section"]) | `screens/sections/home-section-1.png` |
| shopping | #1 (section) | `screens/sections/shopping-section-1.png` |
| ideas-art-961238559656 | #1 (section) | `screens/sections/ideas-art-961238559656-section-1.png` |
| ideas-art-961238559656 | #2 (section) | `screens/sections/ideas-art-961238559656-section-2.png` |
| ideas-art-961238559656 | #3 (section) | `screens/sections/ideas-art-961238559656-section-3.png` |
| ideas-womens-fashion-948967005229 | #1 (section) | `screens/sections/ideas-womens-fashion-948967005229-section-1.png` |
| ideas-womens-fashion-948967005229 | #2 (section) | `screens/sections/ideas-womens-fashion-948967005229-section-2.png` |
| ideas-womens-fashion-948967005229 | #3 (section) | `screens/sections/ideas-womens-fashion-948967005229-section-3.png` |

