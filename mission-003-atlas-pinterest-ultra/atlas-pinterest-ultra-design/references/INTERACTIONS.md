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

