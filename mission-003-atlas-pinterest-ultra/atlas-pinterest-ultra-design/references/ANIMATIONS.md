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

