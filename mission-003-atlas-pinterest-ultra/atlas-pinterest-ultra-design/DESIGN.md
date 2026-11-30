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
