---
name: ATLAS-Pinterest-design
description: Design system skill for ATLAS-Pinterest. Activate when building UI components, pages, or any visual elements. Provides exact color tokens, typography scale, spacing grid, component patterns, and craft rules. Read references/DESIGN.md before writing any CSS or JSX.
---

# ATLAS-Pinterest Design System

You are building UI for **ATLAS-Pinterest**. Light-themed, warm palette, sans-serif typography (Pin Sans), compact density on a 4px grid.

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
- Creating new components, pages, or visual elements for ATLAS-Pinterest
- Writing CSS, Tailwind classes, styled-components, or inline styles
- Building page layouts, templates, or responsive designs
- Reviewing UI code for design consistency
- The user mentions "ATLAS-Pinterest" design, style, UI, or theme
- Generating mockups, wireframes, or visual prototypes

---

# Full Reference Files

> Every output file is embedded below. Claude has full design system context from /skills alone.

## Design System Tokens (DESIGN.md)

# ATLAS-Pinterest DESIGN.md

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

