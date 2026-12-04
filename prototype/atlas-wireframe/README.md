# ATLAS: low-fidelity wireframe prototype

A navigable, grayscale, desktop-first wireframe prototype of ATLAS. **Sample data only. No backend, no real AI, no real image provider.** Isolated from any production code.

Built from `ATLAS-PRODUCT-ARCHITECTURE.md` (v2.2), `ATLAS-UX-FLOWS.md` (v2.2), `ATLAS-WIREFRAME-PLAN.md`, `ATLAS-DESIGN-SYSTEM.md` and `GESTALT-RESEARCH.md`.

## Preview
- **Open `index.html` in any modern browser** (Chrome, Edge, Safari, Firefox). It is one self-contained file with no network requests and no dependencies.
- Or serve the folder locally: `python3 -m http.server` in this folder, then open `http://localhost:8000`.
- Use **Prototype controls** (dashed button, bottom-left in "Fit window" mode) to switch **viewport: Fit window, Desktop 1440, Tablet 834, Mobile 390**. Layouts use CSS container queries, so they adapt to the chosen frame, not just the browser width.
- State is kept in your browser's local storage. **Reset prototype** restores the sample workspace.

## Prototype controls (not part of ATLAS)
| Control | What it shows |
|---|---|
| Viewport | 1440 / 834 / 390 device frames, or fit the window |
| Workspace | Sample workspace (returning user) or New user (empty first-run) |
| Image provider status | Available, rate-limited, unavailable, error (search states; never makes AI output stale) |
| Provider colour metadata | Available or not permitted (Colour filter, palettes degrade gracefully, A18) |
| Provider images in AI | Allowed or excluded (exclusions notice, A2/A18) |
| Next AI run | Succeeds, fails, or partly fails |
| Sign-in service | Up or unavailable |
| Annotations | Tags elements with flow, component and decision IDs (F#, C#, UXD#) |

## Suggested walkthrough
1. **Home** → type a brief → **Start project** (or use the project switcher, the Projects page, or inline creation in a Save picker: the only four New Project entry points).
2. **Japanese Coffee → Inspiration → Find**: tap a suggestion, hover a result, **Save** (to this project) or **Save to…** a collection; open an image for **Reference Detail**.
3. **Upload** → *Use sample files* to see added, duplicate, unsupported, too large and failed-with-retry.
4. **Saved**: Source and Colour filters, **Select** for bulk actions, remove a used reference (consequences + Undo).
5. **Moodboard**: drag between sections or use the **⋯ → Move to section** menu; **Group for me**.
6. **AI Insights**: the sample is **stale** (references added, one image gone) → **Update insights** → **Review draft** (compare, Keep controls) → **Accept** or **Discard**; switch to the previous version.
7. **Creative Direction**: update → per-section **Keep current / Use draft** → accept; **Edit** a section; **Update section** proposal; **Export** with Credits.
8. **Explore** (8 placeholder categories), **global search** (top bar → results page), **Collections**, **Profile and settings**, **Sign out / Sign in / Create account**.

## Files
| Path | Purpose |
|---|---|
| `index.html` | **The prototype** (generated; open this) |
| `src/styles.css` | Grayscale styles, 4px spacing, responsive container queries |
| `src/data.js` | Sample data and simulated AI/search helpers |
| `src/app.js` | Views, routing and interactions |
| `src/shell.html` | HTML shell |
| `build.py` | Inlines `src/` into `index.html` (Python standard library; `python3 build.py`) |

## Limitations
- Everything is simulated locally: search results come from a fixed sample catalogue; AI output is rule-based placeholder text.
- Provider names, licences, attribution formats and category names are neutral placeholders until a provider is selected (A1, A20, UXD6).
- Real image uploads display in grayscale for the session only; they are not persisted across reloads.
- Copy, legal wording (rights confirmation, AI disclosure) and limits are placeholders (A2, A3, A14).
- Not a visual design: no brand colour, typeface or iconography (A11).
