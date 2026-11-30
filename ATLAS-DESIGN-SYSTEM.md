# ATLAS-DESIGN-SYSTEM.md

Consolidated design-system **reference** for ATLAS (AI-powered visual research and discovery workspace).
Built from Mission #003 evidence only. Status: reference document, no product built.

## 0. How to read this document

**Confidence tiers** (every value below carries one):

| Tier | Meaning |
|---|---|
| **A: Verified** | Two independent sources agree (e.g. live-site measurement **and** official Gestalt docs/package). |
| **B: Single-source** | One credible source only: either measured on live pinterest.com by SkillUI, or documented in Gestalt. Usable, flagged. |
| **C: Uncertain / rejected** | SkillUI boilerplate, contradicted by evidence, or unreadable. **Do not build from these.** |

**Sources** (paths from repo root):
- **SK-D** = Default extraction `mission-003-atlas-pinterest/atlas-pinterest-design/` (`DESIGN.md`, `SKILL.md`, `CLAUDE.md`)
- **SK-U** = Ultra extraction `mission-003-atlas-pinterest-ultra/atlas-pinterest-ultra-design/`
- **GR** = `mission-003-atlas-pinterest/GESTALT-RESEARCH.md` (links to legacy Gestalt docs at `https://gestalt.pinterest.systems/v1/…` and the npm package `gestalt-design-tokens` v177.0.12)

**Scope guardrails**
- This is a token and principle reference. It is **not** a spec to recreate Pinterest's product UI (no Pin grid clone, no Pinterest logo or wordmark, no copy of its page layouts).
- Nothing here is invented. Where a value is missing, it is listed as **undefined** in section 11.
- Original extraction files are untouched.

## 1. Evidence quality at a glance

| Evidence | Quality | Why |
|---|---|---|
| SK-U `references/INTERACTIONS.md` (hover/focus CSS) | Good | Measured computed styles on 3 buttons, 3 links, 1 input |
| SK-U `references/ANIMATIONS.md` motion tokens and keyframes | Good | CSS variables read from the live site |
| SK-U `screens/pages/`, `screens/sections/`, `screens/states/` | Usable | Real screenshots; hero and collage images failed to load |
| SK-U `screens/scroll/*.png` (7 frames) | **Invalid** | Byte-identical blank white frames, all at scroll 0px |
| SK-U `references/LAYOUT.md`, `COMPONENTS.md` | **Empty** | "No … data extracted" |
| SK-D / SK-U colour roles | Unreliable | Role names are guesses (e.g. `#e60023` labelled "danger") |
| SK-D `SKILL.md` component snippets | **Template** | e.g. primary button `background:#b60c0c; color:#211922; border-radius:20px` contradicts live measurements |
| GR (Gestalt legacy docs + npm tokens) | Good, dated | Legacy banner; Gestalt 2.0 foundations are Okta-gated and unread |

## 2. Colour

### 2.1 Action colours
> **Reference vs. decision:** `#e60023` below is a verified fact about **Pinterest's** primary-action red. It is Pinterest's brand identity and is recorded here only as reference. It is **not** ATLAS's brand colour. ATLAS's brand/hero colour is an open decision (section 11).

| Role | Value | Tier | Evidence |
|---|---|---|---|
| Primary action background | `#e60023` | **A** | Live: Log in / Join buttons `rgb(230,0,35)` (SK-U INTERACTIONS). Gestalt: `color-background-primary-base`, Pushpin 450 ([palette](https://gestalt.pinterest.systems/v1/foundations/color/palette)) |
| Primary action hover | `#cc001f` (`rgb(204,0,31)`) | B | Live only. Not a Gestalt token (classic strong `#B60000`, vr-theme red-400 `#B2001A`) |
| Secondary action background | `#e5e5e0` | B | Live only ("Sign up", `rgb(229,229,224)`). Gestalt classic secondary is `#E9E9E9`; vr-theme has warm `#E8E7E1`. Warm value taken from live |
| Secondary action hover | `#dadad3` (`rgb(218,218,211)`) | B | Live only |
| Nav link hover background | `rgba(246,246,243,0.5)` | B | Live only |
| Shopping / info blue | `#0074E8` | B | Gestalt only ([usage](https://gestalt.pinterest.systems/v1/foundations/color/usage)) |

### 2.2 Neutrals and text
| Role | Value | Tier | Note |
|---|---|---|---|
| Page background | `#ffffff` | **A** | Live and Gestalt `color-background-default` |
| Text default | `#111111` | B | Gestalt classic. Live headings also use `#211922`; hero text *appears* pure black in `screens/pages/home.png` (visual estimate from a screenshot, not measured) |
| Text subtle | `#767676` | B | Documented in Gestalt classic as `color-text-subtle`. SkillUI captured `#767676` only as an unlabelled (`unknown`) palette colour on the live page, so its **use as subtle text on the live site has not been verified** |
| Text on live site (warm) | `#211922`, `#62625b` | B | Live only; no Gestalt token |
| Warm surface | `#f6f6f3` | B | Live only (section background in `home.png`) |
| Border / container | `#CDCDCD` | B | Gestalt `color-border-container` (Roboflow 300) |
| Disabled text | `#A5A5A5` | B | Gestalt |

Gestalt classic neutral ramp ("Roboflow", [palette](https://gestalt.pinterest.systems/v1/foundations/color/palette)), tier B: 50 `#F9F9F9`, 100 `#F1F1F1`, 200 `#E9E9E9`, 300 `#CDCDCD`, 400 `#A5A5A5`, 500 `#767676`, 550 `#5F5F5F`, 600 `#4A4A4A`, 700 `#2B2B2B`, 800 `#191919`, black `#111111`.

### 2.3 Status (Gestalt only, tier B)
Light-mode bases: info `#0074E8`, success `#008753`, warning `#BD5B00`, error `#CC0000`, recommendation `#812AE7`. Weak (tint) backgrounds: info `#D7EDFF`, success `#C3F9C2`, warning `#FFE4C1`, error `#FFE0E0`. Status text: success `#005F3E`, warning `#BD5B00`, error `#CC0000`. Source: [color usage](https://gestalt.pinterest.systems/v1/foundations/color/usage). Rule: never use colour as the only signal; pair with icon or text.

### 2.4 Conflicts resolved
| Conflict | Resolution | Basis |
|---|---|---|
| SK says accent `#b60c0c`, "danger" `#e60023` | **Reject `#b60c0c`.** Primary action is `#e60023` | Live buttons measure `#e60023`; Gestalt names it primary; `#b60c0c` is in no official theme |
| `#b60c0c` used as button background in SK-D `SKILL.md` | **Reject** | Template, contradicted by SK-U measurements |
| Error colour: SK `#e60023` vs Gestalt `#CC0000` | Use Gestalt `#CC0000` for error | `#e60023` is the brand/primary action, not an error token |
| Text `#111111` (Gestalt) vs `#211922` (live) | Keep both as observed; no single winner | Neither confirmed by a second source. ATLAS must choose (section 11) |
| Dark mode | Gestalt documents dark values; live not detected | Out of scope until ATLAS decides to ship dark mode |

## 3. Typography

| Item | Value | Tier | Source |
|---|---|---|---|
| Font on pinterest.com | **Pin Sans** | **A** | SK-D/SK-U; Gestalt `vr-theme` puts 'Pin Sans' first in `--base-font-family-default-latin` |
| Gestalt classic product font | System stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen-Sans, … Helvetica Neue, Helvetica, … Arial, sans-serif`; legacy docs say Pinterest Sans is "never for UI" | B | [typography](https://gestalt.pinterest.systems/v1/foundations/typography), [tokens](https://gestalt.pinterest.systems/v1/foundations/design_tokens/overview) |
| Size scale | 12 / 14 / 16 / 20 / 28 / 36 px | B | Agreement between Gestalt documentation (`font-size-100…600`, classic) and the Gestalt token package (`--base-font-size-*`, vr-theme) **only**. Not measured on the live site |
| Weights | 400 regular, 600 semibold, 700 bold | B | Gestalt classic. vr-theme package lists 400/500/700 |
| Roles | help 12/400; dense body 14/400; body 16/400; H3 20/600; mid heading 28/600; H1 36/600 | B | Gestalt hierarchy table |
| Line height | Browser default (`normal`); paragraph gap 75% of body size | B | Gestalt: deliberate, for multi-script support |
| Max text width | 664px (about 90 characters) | B | Gestalt |
| Minimum body size | 14px (16px preferred); avoid ALL CAPS | B | Gestalt |

**Conflicts resolved**
- SK type scale 48/32/24/16/12 (700/600/600/400/400): **tier C.** Does not match Gestalt; `lineHeight` was `null` in `tokens/typography.json`, so the scale is templated. Marketing hero text in `screens/pages/home.png` *looks* larger than 36px; that is a visual estimate from a screenshot, not a measured value.
- SK line-height 1.5 / 1.2: **rejected** (boilerplate; Gestalt uses browser default).
- "Pin Sans only" (SK): conflicts with legacy Gestalt ("never for UI"). Evidence says Pin Sans is the *current live* face (vr-theme + SK), so legacy guidance is likely outdated. For ATLAS this is moot, because Pin Sans is Pinterest's brand font (section 11).

## 4. Spacing

| Token | Value | Tier | Evidence |
|---|---|---|---|
| Base unit | 4px | B | Supported by Gestalt documentation (`space-100 = 4px`). **Not independently verified by live-site measurement.** SkillUI also reports a 4px grid, but it printed "Grid: 4px baseline" even in the first run, when nothing had been extracted, so that line is a SkillUI default and is not counted as corroboration |
| Scale | 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64 | B | Gestalt `space-100…1600`. SK-U `tokens/spacing.json` `multipliers` 1x–16x list the same values but look generated from the 4px base, so they are not independent evidence |
| 2px | exists as "token pending" | B | [Gestalt layout](https://gestalt.pinterest.systems/v1/foundations/layout); SK lists 2px |
| 6px, 10px | SK only | C | Not on the 4px grid, no Gestalt token. Do not use |

Usage (Gestalt layout page, written for mobile surfaces; tier B): text margins 16px; image-based margins and grid gutters 8px; between content blocks 32px; between items in a list 16px; between related elements 8px. The "Spacing as Meaning" table (4–8 tight, 12–16 medium, 24–32 wide, 48+ section breaks) is **SkillUI-generated boilerplate**, found in SK-D `DESIGN.md` §5 and SK-D `SKILL.md` ("Spacing as Meaning"). It is **not from Gestalt**: tier C.

## 5. Radius

| Token | Value | Tier |
|---|---|---|
| Scale | 0, 4, 8, 12, 16, 20, 24, 28, 32 px; `circle 50%`; `pill 999px` | B (all values). Gestalt documents `rounding-*` for all of them. SkillUI lists `8, 12, 16, 20, 24, 32, 999` (SK-D `DESIGN.md` §5), which fall within that scale, but how SkillUI derived its list is not documented, so this is consistency, **not independent live confirmation** |
| Rounding unit | 4px | B (vr-theme `--base-rounding-unit`) |
| Per-component radius (SK "20px" for button, input, card, nav link) | **C** | SK template, not measured. `screens/states/*.png` show soft-rounded controls but the pixel radius was not extracted |

## 6. Elevation and shadows

| Level | Value | Tier | Evidence |
|---|---|---|---|
| Floating (dropdown, popover, modal) | `rgba(0,0,0,0.2) 0px 3px 12px 0px` | B | Live-measured (SK-D `DESIGN.md` §6, SK-D `SKILL.md`) |
| Floating, Gestalt classic | 10% black, blur 8; dark mode uses a surface colour instead | B | [elevation](https://gestalt.pinterest.systems/v1/foundations/elevation) |
| Raised (sticky header/footer) | 12% black, Y 2, blur 8 (top), Y -2 (bottom) | B | Gestalt only |
| Colour elevation | `#F1F1F1` (Roboflow 100) | B | Gestalt `color-background-elevation-accent` |
| Border elevation | 1px `#CDCDCD` | B | Gestalt `color-border-container` |

**Conflict resolved:** the live value (20%, Y3, blur 12) and Gestalt classic (10%, blur 8) differ. Live is current production and the Gestalt page is flagged legacy, so use the live value as the floating reference, with the Gestalt values as documented alternatives. Confidence stays tier B. Note: an earlier line in GR claiming SkillUI says "flat, no shadows" came from the blocked first run; the current SK output defines a floating shadow and is superseded here.

**Other SK rules:** "no gradients, no blur, no zebra striping" are inferred from absence in one page snapshot: tier C, not rules.

## 7. Buttons

| Aspect | Value | Tier |
|---|---|---|
| Heights | sm 32px, md 40px (default), lg 48px | B (Gestalt [Button](https://gestalt.pinterest.systems/v1/web/button); not measured live) |
| Primary | bg `#e60023` (measured), text white (visual estimate from `screens/states/button-3-*.png`) | **A** for background colour; white text B |
| Primary hover | bg `#cc001f` | B |
| Secondary | bg `#e5e5e0`, hover `#dadad3` | B |
| Focus | see section 9 | **A** structure |
| Disabled | "Disabled buttons do not need to pass contrast guidelines"; they leave the tab order | B (Gestalt) |
| Hover transition | `transform 0.085s ease-out` | B (live only; matches no Gestalt token) |
| Rejected | SK "ghost" button `border:1px solid #cccccc`, `padding: 8px 16px`, `opacity:0.9` hover | C (template) |

State screenshots: `mission-003-atlas-pinterest-ultra/atlas-pinterest-ultra-design/screens/states/button-{1,2,3}-{default,hover,focus}.png`.

## 8. Inputs, cards, navigation

- **Input:** heights sm 32 / md 40 / lg 48 ([TextField](https://gestalt.pinterest.systems/v1/web/textfield)), tier B. In `screens/pages/home.png` the live search field *appears* as a filled light-grey pill (visual estimate from a screenshot; colour and radius not measured). No hover or focus change was detected on it, and its three state PNGs are identical, so input state styling is **unverified**. Form-field tokens (disabled border `#EFEFEF`, error `#CC0000`) are Gestalt only.
- **Cards:** no verified spec. Gestalt "Card" is `WashAnimated`, a hover highlight, not a bordered card. If ATLAS needs a card, derive it from the elevation and border tokens in section 6 (tier B) and treat dimensions as undefined.
- **Navigation:** live logged-out header has text links ("Explore", "Shop") with a hover fill `rgba(246,246,243,0.5)` (tier B). Gestalt offers Tabs (page-level navigation) and SideNavigation (vertical, for many items) ([Tabs](https://gestalt.pinterest.systems/v1/web/tabs), [SideNavigation](https://gestalt.pinterest.systems/v1/web/sidenavigation)); no dimensions or colour specs were extracted.

## 9. Interaction and accessibility

| Pattern | Value | Tier |
|---|---|---|
| Focus ring | 2px white inner border plus `outline: 2px solid rgb(67,94,229)` (`#435EE5`) | **A** structure (two rings: inner light, outer blue, matches Gestalt vr-theme `border-focus-inner/outer`); colour B (live only; Gestalt classic is `#0084FF`) |
| Focus applied to | buttons, links, nav links (SK-U INTERACTIONS) | B |
| Hover (links) | background fill, no underline change | B |
| States to design | default, hover, focus, focus+hover, active, selected, disabled, each visually distinct | B (Gestalt [accessibility](https://gestalt.pinterest.systems/v1/foundations/accessibility)) |
| Contrast target | 4.5:1 text; Gestalt cites WCAG 2.2 AA (colour page still says 2.1 AA) | B |
| Reduced motion | disable animation when `prefers-reduced-motion` | B | Gestalt motion principles ("Accessible": respect reduced motion; [Motion](https://gestalt.pinterest.systems/v1/foundations/motion/principles)). SkillUI's identical rule is generic boilerplate, so it is not counted as corroboration |
| Disabled handling | SK says "no opacity for disabled, use muted colours" | C (SK-only rule) |

## 10. Motion

Token easings (**tier A**: read from the live site's `--sema-motion-bezier-easing-*` variables in SK-U `references/ANIMATIONS.md` and also found in the Gestalt vr-theme package):
- ease-in / exit `cubic-bezier(0.3, 0, 0.8, 0.15)`
- ease-out / enter `cubic-bezier(0.05, 0.7, 0.1, 1)`
- ease-in-out / lateral `cubic-bezier(0.8, 0, 0.2, 1)`
- linear `cubic-bezier(0, 0, 1, 1)`

Additional easing **observed in keyframes only** (tier B): `cubic-bezier(0.31, 1, 0.34, 1)`. Source: SK-U `references/ANIMATIONS.md` lines 372–391, used by `@keyframes animate-in_1s` and `animate-in-rtl_1s` (0.2s, fill `forwards`). It is **not** one of the live `--sema-motion-bezier-easing-*` tokens and does **not** appear in the Gestalt package (`gestalt-design-tokens` v177.0.12, vr-theme easings: linear, enter, exit, lateral, expressive, bounce), so only one source supports it. Other keyframes in the same file use `ease-in-out`, `linear`, `ease-out` or the linear token.

Durations (tier B, live): 0, 50, 100, 150, 200, 300, 400, 500, 600, 700, 800, 900, 1000 ms; component motion in the extraction uses 150ms (checkbox colour, radio border), 200ms (checkbox icon), 300ms enter and 150ms exit (spinner). Gestalt vr-theme also defines bounce `(0,0.35,0,1.25)` and expressive `(0.55,0,0,1)` (package only, tier B).

Keyframes captured: 20 (spin, skeleton pulse, fade in/out, slide in/out, scale up/down, appear, pulse). Full CSS is in `…ultra-design/references/ANIMATIONS.md`. What each animates on screen was **not** verified (the scroll frames are blank). Principles (Gestalt, tier B): helpful, focused, accessible; soft, bouncy, physical.

## 11. Undefined, to be decided by ATLAS (not invented here)

| Gap | Why | Suggested next step |
|---|---|---|
| ATLAS brand colour | Pinterest red `#e60023` is Pinterest's brand identity | Decide whether ATLAS uses its own hero colour. Pinterest-derived tokens above are *reference*, not a mandate |
| ATLAS typeface | Pin Sans is Pinterest's brand font; no licence info found. Verified fallback: the Gestalt system font stack (tier B) | Pick an ATLAS font; system stack is the safe, documented default |
| Text colour pair (`#111111` vs `#211922`) | No second source | Choose one and verify contrast |
| Breakpoints | Gestalt screen-size tables are not in served HTML; only prefix names `sm…xxxl` known | Read Gestalt 2.0 (Okta-gated) or define ATLAS's own |
| Component dimensions (card, nav, input visuals, per-component radius) | Not extracted | Measure with a corrected Ultra run, or define during build |
| Layout grid, page max width | SK "1280px" is template (tier C); Gestalt gives mobile Pin grid and a 12-column prop only | Define for ATLAS's discovery/research layouts |
| Dark mode | Documented in Gestalt, not seen live | Decide scope |
| Icon set | "not detected" by SkillUI | Choose one |

## 12. Reference files

**Screenshots** (`mission-003-atlas-pinterest-ultra/atlas-pinterest-ultra-design/screens/`; read `INDEX.md` there first)
- `pages/home.png`, `pages/ideas.png`, `pages/shopping.png`, `pages/ideas-art-961238559656.png`, `pages/ideas-womens-fashion-948967005229.png`, `pages/pinterest-your-ultimate-holiday-starter-pack.png`: full pages (images missing in places)
- `sections/*.png`: 8 section crops
- `states/{button,link,input}-N-{default,hover,focus}.png`: interaction states (input states identical, not informative)
- `scroll/*.png`: **invalid**, do not use

**Reference docs (same Ultra folder)**: `references/INTERACTIONS.md` (hover/focus CSS), `references/ANIMATIONS.md` (keyframes, motion tokens), `references/VISUAL_GUIDE.md`, `tokens/{colors,spacing,typography}.json` (role labels unreliable), `references/LAYOUT.md` and `COMPONENTS.md` (empty).

**Default extraction**: `mission-003-atlas-pinterest/atlas-pinterest-design/DESIGN.md`, `SKILL.md` (component snippets are templates), `CLAUDE.md` (generic pointer file; references several files the Default run did not create).

**Gestalt**: `mission-003-atlas-pinterest/GESTALT-RESEARCH.md` plus the legacy docs at `https://gestalt.pinterest.systems/v1/foundations/{color/palette,color/usage,typography,layout,elevation,accessibility,motion/principles,design_tokens/overview}` and the package `gestalt-design-tokens`.

## 13. Verified-core summary

**Verified facts about Pinterest's system (tier A, two independent sources).** These describe what Pinterest does; they are reference points, not ATLAS decisions:
- Pinterest's primary-action red is `#e60023` (live measurement plus Gestalt `color-background-primary-base`).
- Page background `#ffffff`.
- Pin Sans is the font on pinterest.com (SkillUI plus Gestalt vr-theme).
- The four token easings: linear, ease-in, ease-out, ease-in-out (live variables plus Gestalt package).
- Focus-ring structure: white inner ring plus blue outer ring (live computed styles plus vr-theme focus tokens).

**Documented but not independently verified (tier B).** Usable with the source noted: 4px grid and 4–64px spacing scale; radius scale; font-size scale 12/14/16/20/28/36; `#767676` subtle text; reduced-motion support; floating shadow; hover colours; button and input heights; status colours; the `cubic-bezier(0.31, 1, 0.34, 1)` keyframe easing.

**Tier C (do not use):** SkillUI role labels, `#b60c0c`, templated type scale and line heights, per-component 20px radius, "Spacing as Meaning" table, scroll frames.

**Decisions ATLAS must still make (section 11):** brand colour (Pinterest's `#e60023` is not assumed), typeface, text colour, breakpoints, layout, component dimensions, dark mode, icons.
