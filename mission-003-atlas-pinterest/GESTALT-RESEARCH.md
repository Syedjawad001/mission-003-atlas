# GESTALT-RESEARCH.md — Pinterest Gestalt vs. SkillUI extraction

Mission #003 · Stage 3 · Researched 2026-11-30 · Status: research only, nothing built, nothing committed.

Every finding carries a source link. Where I could not read a value, I say so instead of filling it in.

## 0. Source map and trust levels

| Label | Source | Status |
|---|---|---|
| **LEGACY** | Gestalt 1.0 docs under `https://gestalt.pinterest.systems/v1/…` | Readable. Banner on every page: "This is Gestalt's legacy documentation. Information might be outdated." |
| **NEW** | Gestalt 2.0 docs at `https://gestalt.pinterest.systems/` | Landing page is public. `/foundations/*` pages redirect to an Okta sign-in ("You need to sign in to access internal pages"). **Not readable.** Components paths such as `/web/button` landed on the LEGACY page for me. |
| **PKG** | Official npm package `gestalt-design-tokens` v177.0.12 (modified 2025-12-09), `npm view` + tarball inspected | Readable. Contains two themes, `classic` and `vr-theme`. |
| **SKILLUI-D / SKILLUI-U** | Our Default and Ultra extractions of pinterest.com | Our own artifacts. |

Links: [new root](https://gestalt.pinterest.systems/) · [legacy home](https://gestalt.pinterest.systems/v1/home) · [npm package](https://www.npmjs.com/package/gestalt-design-tokens) · [GitHub](https://github.com/pinterest/gestalt)

**Newer-version identification:** the legacy banner links to "Explore Gestalt 2.0", and the new root's header shows "Gestalt 1.0" as a link back to legacy. The `vr-theme` in PKG is the only newer-generation data I could actually read. I don't know if `vr-theme` is exactly what Gestalt 2.0 documents, only that it is the package's second theme. See 6.

## 1. Colour

**Documented (LEGACY, classic theme)** — [palette](https://gestalt.pinterest.systems/v1/foundations/color/palette), [usage](https://gestalt.pinterest.systems/v1/foundations/color/usage), [tokens](https://gestalt.pinterest.systems/v1/foundations/design_tokens/overview)
- Baseline light: Pushpin 450 `#E60023`, Cosmicore 900 `#111111`, Skycicle 500 `#0074E8`, Roboflow 500 `#767676`, Roboflow 200 `#E9E9E9`, Mochimalist 0 `#FFFFFF`.
- Dark-mode baseline swaps Skycicle to 300 `#75BFFF` and Roboflow to 300 `#CDCDCD`.
- Primary action: `color-background-primary-base` = `#E60023` (both modes). Primary strong `#B60000`, weak `#F47171`. Secondary base: `#E9E9E9` light / `#767676` dark. Shopping is blue (`#0074E8`), not red.
- Status bases (light): info `#0074E8`, success `#008753`, warning `#BD5B00`, error `#CC0000`, recommendation `#812AE7`.
- Text: default `#111111`, subtle `#767676`, disabled `#A5A5A5`. Focus border `#0084FF` (token page).
- Neutral ramp "Roboflow": 50 `#F9F9F9`, 100 `#F1F1F1`, 200 `#E9E9E9`, 300 `#CDCDCD`, 400 `#A5A5A5`, 500 `#767676`, 550 `#5F5F5F`, 600 `#4A4A4A`, 700 `#2B2B2B`, 800 `#191919`.
- Rule: the 450 shades are "reserved" for brand moments (they are among the least accessible), so only Pushpin 450 is the product hero. Colors outside the semantic tokens are an "anti-pattern."
- Naming pattern: `color-{common_name}-{pinterest_name}-{number}`, e.g. `var(--color-pink-flaminglow-400)`.

**Documented (PKG vr-theme)** — [npm](https://www.npmjs.com/package/gestalt-design-tokens)
- Uses a different warm "grayscale" ramp: 0 `#FFFFFF`, 25 `#FFFEF7`, 50 `#F5F4ED`, 100 `#E8E7E1`, 150 `#C7C6C1`, 200 `#969292`, 250 `#757570`, 300 `#636361`, 350 `#4C4C4A`, 400 `#2E2E2D`, 450 `#1C1B1B`, 500 `#000000`. `text-default` maps to grayscale-500 and `text-subtle` to grayscale-300.
- Reds in vr-theme include 400 `#B2001A` and 500 `#8A0F0F`; `#E60023` still appears once.

## 2. Typography

**Documented (LEGACY)** — [typography](https://gestalt.pinterest.systems/v1/foundations/typography), [tokens](https://gestalt.pinterest.systems/v1/foundations/design_tokens/overview)
- Product UI defaults to **system fonts** (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, …`). "Pinterest Sans … can be used occasionally for branded graphics … but **never for UI**."
- Size tokens: 100=12px, 200=14px, 300=16px, 400=20px, 500=28px, 600=36px. Weights: normal 400, semibold 600, bold 700.
- Hierarchy: help text 100 / regular; body dense 200; body default 300; heading sm 400 / semibold (usually H3); heading md 500 / semibold; heading lg 600 / semibold (usually H1).
- Line height: **browser default** on web ("normal", about 120% in Latin) so other scripts stay readable; paragraph spacing 75% of body size; letter-spacing at system default. Start-aligned by default; centred only for very short text such as buttons and tabs. Max line length 664px (about 90 characters).
- Guidance: avoid body text under 14px; avoid ALL CAPS; underline inline links.

**Documented (PKG vr-theme)**
- `--base-font-family-default-latin` begins with **'Pin Sans'**, then the system stack. Sizes 12/14/16/20/28/36px; weights 400/500/700 present.

## 3. Spacing, layout, grid, responsive

**Documented (LEGACY)** — [design tokens](https://gestalt.pinterest.systems/v1/foundations/design_tokens/overview), [layout](https://gestalt.pinterest.systems/v1/foundations/layout)
- Space tokens in 4px steps: space-100=4, 200=8, 300=12, 400=16, 500=20, 600=24, 700=28, … 1000=40, 1100=44, 1200=48, 1300=52, 1400=56, 1500=60, 1600=64 (and space-0=0px).
- Layout page (**mobile and tablet surfaces only**): margins for text 16px (`space-400`); image-based margins and gutters 8px (`space-200`); vertical gap between content blocks 32px; between Pin reps with metadata 24px.
- Pin grid columns per row — phone: 2 default, 2 compact, 1 wide; tablet portrait: 3/4/2; tablet landscape: 4/5/3. Tablet content width is 64% of screen, 8 of 12 columns.
- Box exposes a 12-column `column` prop and responsive prop prefixes `sm, md, lg, xl, xxl, xxxl` ([Box](https://gestalt.pinterest.systems/v1/web/box)).

**Not retrievable:** pixel values of the breakpoints. The [screen sizes page](https://gestalt.pinterest.systems/v1/foundations/screen_sizes) renders its Web/iOS/Android tables client-side and the tables are absent from the served HTML. The tokens package I read has no breakpoint variables.

## 4. Border radius and elevation

**Documented (LEGACY)** — [tokens](https://gestalt.pinterest.systems/v1/foundations/design_tokens/overview), [elevation](https://gestalt.pinterest.systems/v1/foundations/elevation)
- Rounding tokens: 0, 100=4px, 200=8px, 300=12px, 400=16px, 500=20px, 600=24px, 700=28px, 800=32px, circle=50%, pill=999px. PKG vr-theme sets `--base-rounding-unit: 4px`.
- Elevation has **real shadows**. Floating: 10% black, blur 8 (dark mode: no shadow, Roboflow 700 background). Raised-top: 12% black, Y 2, blur 8. Raised-bottom: Y -2. Also elevation by colour (`color-background-elevation-accent`: Roboflow 100 light / 800 dark) and by border (`color-border-container`: Roboflow 300 light / 600 dark).
- Opacity tokens: 0, 0.04, 0.2, 0.4, 0.8, 0.9.

## 5. Components and states

**Button** — [Button](https://gestalt.pinterest.systems/v1/web/button)
- Sizes: sm 32px, md 40px (default), lg 48px. Colours: gray (default), red, blue, transparent, white, dark, light and others. Props include `selected`, `disabled`, `fullWidth`, `iconStart/iconEnd`, `lineClamp`. "Disabled Buttons do not need to pass color contrast guidelines."

**Input** — [TextField](https://gestalt.pinterest.systems/v1/web/textfield)
- Heights match Button: sm 32, md 40 (default), lg 48. Supports label, helper text, error, tags. Form-field tokens exist for primary, selected, disabled and error (e.g. disabled border `#EFEFEF`).

**Card** — [WashAnimated](https://gestalt.pinterest.systems/v1/web/card)
- The "card" page documents **WashAnimated** ("also known as Card, Panel, Tile"), a hover highlight for grid content. It is not a generic bordered card. Card-like containers use the elevation and border tokens in section 4.

**Navigation** — [Tabs](https://gestalt.pinterest.systems/v1/web/tabs), [SideNavigation](https://gestalt.pinterest.systems/v1/web/sidenavigation)
- Tabs = page-level navigation between URLs. SideNavigation = vertical, start-aligned, for too many items for horizontal tabs. I did not extract dimensions or colour specs for either; a top navigation bar equivalent was not found.

**Interaction and accessibility** — [Accessibility](https://gestalt.pinterest.systems/v1/foundations/accessibility), [Motion](https://gestalt.pinterest.systems/v1/foundations/motion/principles)
- Goal: WCAG 2.2 AA (note: the legacy colour page still cites WCAG 2.1 AA, so the docs disagree internally). Design every state: focus, hover, focus+hover, active, selected, disabled; make each visually distinct. Do not rely on colour alone. Text contrast 4.5:1.
- Focus tokens: `color-border-focus` `#0084FF` (classic); vr-theme has separate inner and outer focus rings (inner white/black, outer blue-400 / blue-100).
- Motion principles: helpful, focused, accessible (respect reduced motion). PKG vr-theme defines easings (enter `cubic-bezier(0.05,0.7,0.1,1)`, exit `(0.3,0,0.8,0.15)`, bounce `(0,0.35,0,1.25)`, lateral, expressive, linear) and durations up to 900ms. Only radio-group-button and spinner `--comp-*` tokens appear in this package version.

## 6. Comparison with our extractions

### Reliable (SkillUI matches official sources)
| Finding | Evidence |
|---|---|
| Primary red `#e60023` is Pinterest's product primary | SKILLUI-U Log in button `rgb(230,0,35)`; = Pushpin 450 / `color-background-primary-base` ([palette](https://gestalt.pinterest.systems/v1/foundations/color/palette)) |
| `#767676` is a documented neutral | Roboflow 500 ([palette](https://gestalt.pinterest.systems/v1/foundations/color/palette)) |
| 4px spacing grid (Gestalt-sourced; see caveat) | space tokens step by 4 ([tokens](https://gestalt.pinterest.systems/v1/foundations/design_tokens/overview)). **Caveat:** SkillUI's "4px baseline" is a default it printed even when nothing was extracted, so this is documented by Gestalt, not independently confirmed on the live site |
| 8px radius exists in the system | rounding-200 = 8px |
| Pin Sans is used on the live site, and Gestalt ships it in a newer theme | PKG vr-theme `--base-font-family-default-latin` begins with 'Pin Sans' |
| `--comp-*` token naming is real Gestalt vocabulary | PKG contains `--comp-radiogroupbutton-*` and `--comp-spinner-*`; SKILLUI-D captured `--comp-button-*`, `--comp-avatar-*` |

### Inconsistencies
| SkillUI says | Official docs say | Verdict |
|---|---|---|
| Accent = `#b60c0c`; `#e60023` = "danger" | `#e60023` is the primary (`primary-base`); error is `#CC0000` | **SkillUI role labels are wrong.** `#b60c0c` is in neither theme. |
| Type scale 48/32/24/16/12, headings 700/600/600 | Scale 12/14/16/20/28/36; weights 400/600/700 | Doesn't match. The 48px may be a marketing hero outside Gestalt; not verified. |
| Line-height 1.5 body / 1.2 headings (SKILLUI-D rules) | Browser default, deliberately not fixed | SkillUI's `lineHeight` was `null`; these numbers are boilerplate, not extracted. |
| ~~"Flat, no shadows, don't add box-shadow"~~ **(Correction, later stage: this claim came from the first, network-blocked SkillUI run. The current Default/Ultra output instead defines one floating shadow, `rgba(0,0,0,0.2) 0 3px 12px 0`, versus Gestalt classic 10% / blur 8.)** | Documents floating and raised shadows plus colour and border elevation | Value differs, not absent. See `ATLAS-DESIGN-SYSTEM.md` section 6. SkillUI's "no gradients/blur" rules remain inferred from one snapshot. |
| Font = Pin Sans for all text | Classic docs: Pinterest Sans "never for UI"; system fonts for product | Conflict between legacy docs and the live site / vr-theme. Treat live site and vr-theme as current for marketing pages. |
| Hover `rgb(204,0,31)` (`#cc001f`) on primary button | Documented strong primary: classic `#B60000`, vr-theme red-400 `#B2001A` | Not matched by any documented token. |
| `transition: transform 0.085s ease-out` | PKG motion durations/easings don't list 85ms | Unverified. |
| Light surfaces `#f6f6f3`, `#e5e5e0`, text `#211922`, muted `#62625b`, `#91918c`, info `#2b48d4` | None appear in classic or vr-theme (v177.0.12). Nearest vr warm neutrals: `#F5F4ED`, `#E8E7E1`, `#636361` | Real on the live site per SkillUI, but **not backed by any official source I could read.** |

### Missing from SkillUI that Gestalt documents
Raised-elevation shadows (SkillUI has only one floating shadow), semantic status colours (success, warning), focus-ring spec, button/input heights (32/40/48), full radius scale, opacity scale, breakpoints and responsive prefixes (names only), form-field and disabled states, dark-mode palette, motion principles.

### Missing from Gestalt that SkillUI shows
Marketing-page patterns (hero, logged-out nav, section backgrounds), concrete page screenshots. Gestalt's docs say nothing about pinterest.com's logged-out marketing site.

## 7. Confidence summary

**Reliable (Gestalt-documented; only the primary red `#e60023` is also confirmed by live measurement):** primary red `#e60023`; 4px grid; spacing, rounding, opacity, size and weight scales; button and input heights; elevation shadow values (classic); focus colour `#0084FF` (classic); accessibility and motion principles.

**Uncertain or unreadable:**
1. Gestalt 2.0 foundations/tokens pages (Okta-gated). Which numbers apply to today's product vs. legacy is unknown.
2. Whether `vr-theme` equals what Gestalt 2.0 documents, and which theme pinterest.com serves.
3. Pixel breakpoints (page tables not in served HTML).
4. Where SkillUI's warm neutrals and `#b60c0c` / `#211922` come from.
5. Navigation, card and input visual specs (only API and usage text read).
6. Whether the 48px heading size is brand/marketing-only.
7. Package version 177.0.12 may lag the live site (no `--comp-button-*` found in it).
8. The SkillUI Ultra scroll frames and layout/component files are empty or invalid, so there is no layout ground truth to compare against.

## 8. Reproduction notes
- Legacy pages fetched with curl through the session proxy from `https://gestalt.pinterest.systems/v1/<path>`; text extracted from served HTML. The fetched copies are in the session scratchpad, not in the repo.
- Package fetched with `npm pack gestalt-design-tokens@177.0.12` into an isolated scratch directory (no install, no scripts run).
- No existing extraction file was modified. At the time of the original research pass this was the only file added in that stage. *(Updated in the correction pass: this file was later edited, once for the shadow correction and again for the 4px-grid caveats, and `ATLAS-DESIGN-SYSTEM.md` was added at the repo root in a later stage.)*
