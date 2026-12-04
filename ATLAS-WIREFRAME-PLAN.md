# ATLAS-WIREFRAME-PLAN.md

Plan for the **low-fidelity wireframing stage** of ATLAS, an AI-powered visual research and discovery workspace.
*Discover ideas. Connect inspiration. Create visual directions.*

Status: **plan for review, updated for Milestone 2.1** (UX validation decisions UXD13–UXD18 applied; see 7.5). This document defines *what* will be wireframed, *in what order* and *to what standard*. **No wireframes, no application code, no packages** are produced here.
Sources of truth: `ATLAS-PRODUCT-ARCHITECTURE.md` (**v2.3**, "Arch §x.y") and `ATLAS-UX-FLOWS.md` (**v2.3**, "UX §x.y", flows **F1–F11**, components **C1–C38**, edge cases **EC1–EC17**). UX validation findings: `ATLAS-UX-AUDIT.md`. Visual tokens, where relevant, come from `ATLAS-DESIGN-SYSTEM.md` (reference only; ATLAS brand colour and typeface are undecided, A11).

---

## 0. How to read this document

| Tag | Meaning |
|---|---|
| **[D]** | Decided in the architecture or UX flows (including **UXD1–UXD18**). Wireframes must follow it. |
| **[R]** | My recommendation for the wireframing process. Adopt, change or reject. |
| **[A]** | Unresolved. Plan-level assumptions are **WP-A1…** (section 7.2). Architecture and flow assumptions keep their IDs (**A1–A20**, **UX-A1…UX-A48**). |

**Constraints [D].** Pinterest is a visual and interaction reference only, never a content source. **No image provider and no AI provider are named or assumed** (D14, A2). No licensing or AI-processing permission is assumed. **Colour extraction for provider images is an unresolved dependency until provider evaluation (A1, A18).** No social features, no public sharing, no pasted URLs, no tags, no region pins in the MVP.

---

## 1. Wireframing scope and objectives

### 1.1 Objectives
Low-fidelity wireframes exist to **test structure, hierarchy, flow continuity and state completeness before visual design**. Each wireframe set must let a reviewer answer:

| # | Question | Source |
|---|---|---|
| 1 | Can a newcomer reach a first moodboard with one obvious next step, and can an experienced creative reach every control without a mode switch? | Arch §2.5, D12 |
| 2 | Is **where an image will go** always clear before and after a Save or upload? | UXD4, UXD10, UXD11 |
| 3 | Is **provenance** (Uploaded vs [Provider], attribution, usage information, "usage information missing") always visible and never implying "cleared"? | Arch §3.4, principle 7 |
| 4 | Does every screen handle **empty, loading, populated, error and success** states, plus the edge cases (EC1–EC17)? | UX §4 |
| 5 | Is the **stale / draft / compare / keep / accept** pattern for AI output understandable, and does it never imply silent overwriting? | UXD1, UXD9, UX §1.5 |
| 6 | Does the product keep working when **provider data is missing** (colours, attribution details, categories, availability) and when **AI is unavailable**? | UXD12, A1, A2, A18 |
| 7 | Are the **11 screens** and their **navigation** coherent as one product (rail, top bar, project header, project switcher, tabs)? | Arch §2, §6 |

### 1.2 In scope
- The **11 screens** of Arch §6 (6.1 to 6.11), the **Reference Detail panel** (Arch §6.0) and the shared overlays listed in 2.3.
- **Desktop-first** frames for every screen and every state in section 4; a **responsive pass** (tablet and mobile) for the priority screens and the shared kit (section 3).
- **Annotations** tying each frame to a flow step, component, edge case and tagged assumption.

### 1.3 Out of scope
| Item | Why |
|---|---|
| Visual design: brand colour, typeface, tokens, imagery, iconography | Undecided (A11). Wireframes are greyscale with system placeholder text |
| Final copy and legal wording (rights confirmation, usage text, AI disclosure) | Needs legal review (A14, A2, UX-A3). Wireframes use flow copy as **working placeholders** |
| Real provider names, real categories, real images | No provider selected (D14). Use "[Provider]", "Category 1 to 8", image placeholders |
| Interactive prototype, motion, transitions | Later stage |
| Post-MVP features: pasted URLs, region pins, custom tags, free-form canvas, sharing, PDF export, dark mode | Arch §5.2 and UXD2, UXD8 |
| Application code, packages | Not part of this stage |

### 1.4 Fidelity and conventions [R]
- **Greyscale boxes**; one neutral accent allowed only to show selection, focus and status (not a brand colour).
- **Image placeholders:** boxes with a cross; **sources shown by Source Badge**, never by real branding.
- **Placeholder tokens:** "[Provider]", "*Category 1* to *Category 8*", "N of M", "Japanese Coffee" (the **coffee-brand scenario** is the demo project [D: brief]).
- **Annotation legend:** callouts use `F#` (flow step), `C#` (component), `EC#` (edge case), `D/R/A` (tag) so every frame is traceable.
- **Frame naming:** `Screen / Mode / State` (e.g. "Project Inspiration / Find / No results"). Variants driven by unresolved items carry a suffix such as `(A18 colour data: available)` or `(A18: unavailable)`.
- **One flow per frame set:** a frame shows one state; transitions are listed in the annotation, not animated.

---

## 2. Screen inventory and priority

### 2.1 The 11 screens (Arch §6) and the Reference Detail panel
Priority follows **your stated order for the first five**, then my recommended order **[R]** based on risk and reuse.

| Pri | ID | Screen | Arch | Flows | Why this priority |
|---|---|---|---|---|---|
| **P1** | W06 | **Project Inspiration** (Find / Upload / Saved references) | §6.6 | F3, F4, F5, F6 | **[D: your priority 1.]** Most complex screen; introduces the Save control, destination picker, upload queue, filters, provider and uploaded sources, and the most edge cases |
| **P2** | W-RD | **Reference Detail** (shared panel, 3 variants) | §6.0 | F5, F6, F8, F9, F11, search | **[D: your priority 2.]** Carries provenance, attribution, usage, notes; reused everywhere |
| **P3** | W07 | **Moodboard** | §6.7 | F7 | **[D: your priority 3.]** Drag/drop plus keyboard alternative; AI "Group for me" proposal pattern |
| **P4** | W08 | **AI Insights** | §6.8 | F8 | **[D: your priority 4.]** Staleness, persisted drafts, compare, keep controls, exclusions |
| **P5** | W09 | **Creative Direction** | §6.9 | F9 | **[D: your priority 5.]** Reuses the draft-review pattern per section; export with Credits |
| P6 | W05 | **Project Overview** (project header, switcher, stepper) | §6.5 | F2, F10 | Hub that ties tabs together; Next-step logic and alerts |
| P7 | W03 | **Explore** | §6.3 | F3 | Reuses Find; adds categories and the "no project" picker |
| P8 | W11 | **Search results** | §6.11 | F1, F10, F11 | New page decided in UXD7; small |
| P9 | W10 | **Collections** (list and detail) | §6.10 | F11 | Reuses the grid, filters and picker |
| P10 | W04 | **Projects** | §6.4 | F10 | Simple directory; Projects-page New Project entry point |
| P11 | W02 | **Home** (+ guided-start layer) | §6.2 | F1, F2 | First impression; entry point to F2; low structural risk |
| P12 | W01 | **Login** | §6.1 | F1 | Method undecided (A5); generic |

**Count check [D]:** Arch §6 specifies **eleven screens** (W01 to W11 above); the Reference Detail panel is a shared component (Arch §6.0), not a twelfth screen **[A WP-A7]**.

### 2.2 Screen modes and sub-views
| Screen | Modes / sub-views to wireframe |
|---|---|
| Project Inspiration | **Find**, **Upload**, **Saved references** (segmented control with count) [D UXD15] |
| Reference Detail | **Provider preview** (from Find), **Full in-project** (from Saved), **Library view** (from search or Collection) |
| Moodboard | Tray and sections; **Group-for-me proposal review** overlay |
| AI Insights | **Current**, **Draft review** (compare, keep), **Previous** (version selector) |
| Creative Direction | **First draft awaiting acceptance** [D UXD13], **Current**, **Draft review** (per-section keep/use), **Section proposal**, **Export** |
| Explore | **Global, open-ended** (categories; link to a project's Find; **no brief suggestions**) [D UXD14] |
| Collections | **List**, **Detail** |
| Home | **First-time**, **Returning** |

### 2.3 Shared overlays and panels (wireframed once, reused)
| ID | Overlay | Used by |
|---|---|---|
| O1 | **Destination picker** (three contexts, 3.4) with inline creation | Explore, Find ("Save to…"), Saved ("Add to Collection"), Collections ("Add to project"), "Upload instead" |
| O2 | **Rights confirmation dialog** (C14) | Upload |
| O3 | **Upload queue panel** (C13) | Upload, persistent across tabs |
| O4 | **Draft review panel** (C33) with Keep controls and **Version selector** (C23) | AI Insights, Creative Direction, Overview alerts |
| O5 | **Confirm dialogs** (C28): remove a used reference; replace a waiting draft; delete project/collection; delete section | Saved, Moodboard, Insights, Direction, Projects, Collections |
| O6 | **AI disclosure notice** (C30), **inline beside the first AI action offered, before it is pressed** [D UXD16] | Suggested searches (normally first), Group for me (inline only if not yet seen), Insights, Direction |
| O7 | **Export dialog** (C24) with pre-export attribution warning | Creative Direction |
| O8 | **Project switcher menu** (C36) | Project header |
| O9 | **Toasts** (C12): saved, added, removed, undo, open | Everywhere |
| O10 | **Stale banner** (C31) and "Draft ready" badge | Insights, Direction, Overview |
| O11 | **Guided-start layer** (C4) | Home, Overview, Inspiration, Moodboard, Insights |

---

## 3. Desktop-first responsive approach

### 3.1 Principle [D: Arch §2.2, A4]
ATLAS is **web-first and responsive**; native apps are out of scope. Wireframes are **desktop-first**: every screen and every state is drawn on desktop first. Tablet and mobile are drawn **only where layout genuinely changes** and only after the desktop set of a priority screen is reviewed.

### 3.2 Working frame sizes [A WP-A2]
These are **frame sizes for wireframing convenience only, not breakpoints or design tokens**. ATLAS breakpoints are undefined (`ATLAS-DESIGN-SYSTEM.md` §11; Gestalt screen-size tables were not retrievable).

| Frame | Working size | Used for |
|---|---|---|
| Desktop | **1440 x 900** | All screens and states |
| Tablet (portrait) | **834 x 1112** | P1 to P5 key states, app shell, pickers, Reference Detail |
| Mobile | **390 x 844** | P1 to P5 key states, app shell, pickers, Reference Detail |

### 3.3 Adaptation rules [R]
| Desktop pattern | Tablet / mobile adaptation | Source |
|---|---|---|
| **Left rail** (Home, Explore, Projects, Collections) | Collapses to a bottom bar or menu | Arch §2.2 |
| **Project header** (name, switcher, tabs) | Switcher stays; tabs become scrollable or a compact selector | Arch §6.5 |
| **Reference grids** (Find results, Saved, Collections) | Fewer columns; same tile content; **column counts are placeholders** (no grid defined, A gap) | Arch §8 |
| **Side panels** (Reference Detail, draft review) | Full-screen sheet with a clear close and focus return | UX §1.5 |
| **Compare Current vs Draft** | Stacked with a **switch** (the minimum pattern is already a switch) | UX §1.5 rule 4 |
| **Moodboard drag and drop** | Tap **Move to section…** (the keyboard alternative doubles as the touch alternative) | UX F7 |
| **Hover-revealed controls** (Source Badge, Save control) | **Always visible on touch** | Arch §6.0 |
| **Toasts** | Above the bottom bar | UX §1.3 |
| **Destination picker** | Bottom sheet | UX §1.6 |

### 3.4 Scope of the responsive pass [R]
After the desktop frames of P1 to P5 are reviewed: tablet and mobile for **app shell**, **Find and Saved**, **Upload queue**, **Reference Detail**, **destination picker**, **Moodboard (with Move-to)**, **AI Insights (stale and draft review)** and **Creative Direction (draft review)**. Other screens follow the same adaptations and are checked in the consistency pass (8, step 11).

---

## 4. Key states per screen

Legend: **E** empty, **L** loading, **P** populated, **X** error, **S** success; "special" lists flow-specific states. Flow and edge-case references point to `ATLAS-UX-FLOWS.md`. Frame counts are **planning estimates [R]** (many frames are small variants of one layout).

### 4.1 P1: Project Inspiration (W06), about 30 desktop frames

Shared frame: project header (name, **project switcher**, tabs) and the **Find | Upload | Saved references (n)** control; the destination is always named ("Save to *Japanese Coffee*"); **threshold progress (C38)** "*N* of 6 usable references" with **What counts?** until the threshold is met [D UXD18].

**Find** (F3, F5)
| State | Content |
|---|---|
| E / initial | Header "Find images for *Japanese Coffee*" with the brief in one line [D UXD14]; **validated suggested-search chips** (3–5 visual phrases, no isolated generic words, **scoped to this project [D UXD3, UXD5, UXD17]**); **Upload instead**; "Images from [Provider]"; **no category chips** (categories are Explore-only, UX-A24) |
| Suggestions | **Not yet generated** (Suggest searches, with the **AI disclosure inline** the first time [D UXD16]); **generating**; **validated chips**; **unchecked** (provider unavailable during validation); **none valid** (search bar and Upload) [D UXD17] |
| L | Skeleton tiles; "Already saved" row computed |
| P | Result grid with Source Badge on hover or focus; **"Already saved" row (C37)** above results **[D UXD5]** (variants with and without matches) |
| Special | Tile **hover/focus** with Save control "Save to *Japanese Coffee*"; **"Save to…"** menu (existing Collections + inline **New collection**); **Already saved** feedback |
| S | Toast "Saved to *Japanese Coffee*" with **Undo** and **Open**; tile marked "Saved"; **C38** updates ("4 of 6 usable references") |
| X | **No results** (**validated alternatives**: broader query and suggested searches; Upload) [D UXD17]; **Provider unavailable** (banner, Upload prominent, Retry, "Already saved" row still works); **Rate-limited** ("Search is busy"); **Transient error** with Retry (query kept); **next-page error**; **end of results** |

**Upload** (F4)
| State | Content |
|---|---|
| E | Drop zone; destination stated ("Adding to *Japanese Coffee*"); accepted formats and limits (placeholders, A14) |
| Special | **Rights confirmation** dialog (first upload only); **leave warning** (UX-A14) |
| L / P | **Upload queue** with per-file rows: uploading, processing, added, **duplicate**, **unsupported format**, **too large**, **failed with Retry** |
| X | **Partial batch** summary ("4 of 5 added") with Review; destination-creation failure (variant from Explore) |
| S | Toast "5 images added to *Japanese Coffee*" with **Undo** and **Open** |

**Saved references** (F6) [D UXD15]
| State | Content |
|---|---|
| E | "No saved references yet. Everything you find or upload for this project is kept here." with **Find images**, **Upload**, and a one-line "why references matter" |
| L | Grid skeleton |
| P | **All** references collected for the project; mixed-source grid with Source Badges and an **"On the moodboard"** marker; header "Saved references (n)"; subtitle "Everything you've collected for this project. Arrange your favourites on the Moodboard." |
| Threshold | **C38 below threshold** ("3 of 6 usable references", What counts?, why more are needed); **with exclusions** ("5 of 6 usable · 2 excluded from analysis"); **reached** nudge [D UXD18] |
| Filters | **Source** filter applied; **Colour** filter in three variants: **colour data available**, **mixed ("covers N of M")**, **unavailable (hidden or disabled with explanation)** **[D UXD12; A18]**; **no matches** with Clear |
| Special | **Selection mode** with bulk toolbar (add to Collection, remove); **provider image unavailable** tile; **usage information missing** marker; **threshold-reached nudge** ("You have 6 usable references, enough to start. Adding more usually helps." with **Go to Moodboard**, D UXD18); **remove confirm** listing consequences (used on moodboard or cited by insights); **Undo toast** |
| X | Load error with Retry; note save failure; bulk partial failure |

### 4.2 P2: Reference Detail (W-RD), about 12 frames
Three variants share one layout: large image; **Source Badge**; **attribution line**; **source link**; **usage panel**; colours; **text note**; "Used in"; actions. **No tags, no region pins [D UXD2, UXD8].**

| Variant / state | Notes |
|---|---|
| **Provider preview** (from Find) | Attribution, source link and usage from the search result; Save control; no note field |
| **Provider, full in-project** (from Saved) | Adds project note, Add to Collection, Remove from project |
| **Uploaded, full in-project** | "Uploaded by you; you confirmed you have the right to use it"; optional credit note |
| **Library view** (from global search or a Collection) | "Used in" links; notes **read-only** (edited inside a project, UX-A27) |
| **Usage information missing** | "Usage information not provided. Check the source before using this image." Never "cleared" |
| **Image unavailable** | Placeholder; metadata, notes, colours kept; "No longer available from [Provider]" |
| **Colours** | **Available** and **unavailable** variants (A18) |
| **Note** | Autosave states: saving, saved, **failed with Retry** |
| L / X | Loading; error; **Remove from project** confirm; **Add to Collection** picker |

### 4.3 P3: Moodboard (W07), about 14 frames
| State | Content |
|---|---|
| E | **No saved references** ("Your moodboard is built from saved references. Save some first.", links to Find and Upload); **saved references but empty board** (full **"Not on the board yet"** tray, "Choose saved references and arrange them into sections", **Group for me**) [D UXD15] |
| Special | **AI explanation inline beside Group for me** when not yet seen (**no dialog during organising** [D UXD16]); **Group-for-me progress**; **proposal review** (accept, edit, discard; nothing applied until accepted); **proposal failure** |
| P | Board with named sections and the **"Not on the board yet"** tray; count "*N* of *M* saved references on the board"; **Remove from board** (back to the tray, still saved); **source badges on/off** toggle; **palette strip** variants: colour data available, **partial ("based on N of M")**, **unavailable (strip omitted with a note)** |
| Interaction | **Dragging** (drop targets visible); **Move to section…** menu (keyboard and touch alternative); caption and section-note editing (**text only**) |
| S | Accept proposal result; section deleted with items back in the tray and **Undo** |
| X | **Reference removed from the project while on the board** (tile removed, Undo toast); image unavailable tile; save failure with Retry |

### 4.4 P4: AI Insights (W08), about 16 frames
| State | Content |
|---|---|
| E | **Not generated** (explanation, **Generate**, AI disclosure inline if not yet seen) |
| Blocked | **Too few usable references** (**C38**: "*N* of 6 usable references", what counts, why more are needed, links to Find and Upload [D UXD18]); **exclusions notice** when provider images may not be analysed (A2, A18) |
| L | **Generating** (plain-language progress, may leave and return) |
| P | **Current** insights: cards with **plain-language headline**, evidence thumbnails with Source Badges, **"In design terms"** collapsed and expanded; **pinned** and **edited** markers; main colours and palette strip variants (data available / partial / unavailable) |
| Staleness | **Stale banner** with reasons (brief changed, references added or removed, images permanently unavailable); **never** shown for a temporary provider outage |
| Drafts | **Update insights** → draft generating; **"Draft ready to review"** badge; **Draft review**: switch Current / Draft, **"From your current version"** with **Keep** controls (default on), Accept / Discard; **draft made before later changes** label; **previous version** view via version selector |
| X | **Total failure** and **draft failure** (Current untouched); **partial failure** with Retry missing parts; evidence **"source removed"**; usage limit placeholder (A10, UX-A17) |

### 4.5 P5: Creative Direction (W09), about 15 frames
| State | Content |
|---|---|
| E | **Not generated** (needs insights; link to AI Insights) |
| L | **Generating** |
| First draft | **Draft awaiting acceptance** [D UXD13]: full document labelled "Draft. Not accepted yet", read-only, **Accept direction** / **Discard draft** / **Generate again**; Export unavailable ("Accept the direction to export it"); **accepted confirmation** ("Direction accepted", Export and Edit); draft persisted on return |
| P | **Current** (accepted) document: Summary, Visual themes, Colour palette (data / **omitted with note**), Style, Typography direction, Imagery notes, Open questions, **Credits**; evidence strips; inline editing with **user-edited** marker |
| Staleness | **Stale banner**; **advice to update insights first**; informational **"built from earlier insights"** (UX-A34) |
| Drafts | **Draft ready** badge; **Draft review**: per-section **Keep current / Use draft** (edited sections default to Keep current); **kept-sections notice**; **single-section proposal** (Keep current / Use proposed); **version selector** |
| Export | **Export dialog** (Markdown or text, with **Credits**); **pre-export attribution warning** (warns, never blocks); export success and failure with Copy fallback |
| X | First-generation failure; **draft failure**; **partial section failure** with Retry section; autosave failure |

### 4.6 P6 to P12: remaining screens (compact matrix)
| Screen | E | L | P | X | S | Special states |
|---|---|---|---|---|---|---|
| **W05 Project Overview** | New project (guide visible; "0 of 6 usable references") | Skeleton | In progress with **Next step**; **C38** until met; "*N* saved references · *M* on the moodboard"; stepper collapsed variant | Project load error; not found | Direction complete (**accepted** direction; Refine / Update) | **First direction draft waiting** ("Review and accept your direction") [D UXD13]; **Stale and draft alerts**; "N images no longer available" (permanent only); "Insights ready"; **project switcher menu** (recent, All projects, **+ New project**); brief editing with autosave |
| **W03 Explore** | **Initial** (subtitle "Browse and search images. Not tied to a project."): 6 to 8 **category chips (placeholders)**, **no brief suggestions**, link "Searching for *project*? Open Find" [D UXD14]; **no-projects variant** (categories only) | Skeleton | Results; category selected | No results; provider unavailable; rate-limited; error | Toast naming the destination | **Save opens the destination picker** (no preselected default); **Upload instead** picker; picker with **no projects or Collections** (creation rows only) |
| **W11 Search results** | Nothing saved yet ("Start a project" opens Home; Explore) | Skeleton | Grouped **Projects, Collections, References** with counts and Show all | Error with Retry | — | **No results** ("Find new images in Explore"); reference result shows Source Badge, matching text, "Used in"; **no dropdown** |
| **W10 Collections** | No Collections; empty Collection | Skeleton | List; detail grid with **Source and Colour filters** | Error | Toast "Added to *project*" | **Add to project** picker with inline **New project**; **Upload to Collection**; delete confirm; image unavailable |
| **W04 Projects** | No projects | Skeleton | Cards (cover mosaic, brief excerpt, progress) | Error | — | **+ New project** (entry point 3); rename; delete confirm; no filter matches |
| **W02 Home** | **First-time**: brief input, example chips, "How it works", guided start | Skeleton | **Returning**: Continue row | Load error (brief input still works) | — | **Guided-start layer**; brief input is New Project entry point 1 |
| **W01 Login** | Sign in / Create account | Submitting | — | Invalid credentials; account exists; verification expired; service unavailable | Signed in → Home | **Session-expired re-authentication** preserving unsaved input; method undecided (A5), so **generic credential step** |

---

## 5. Reusable layout and component inventory

### 5.1 Layout patterns
| ID | Pattern | Used by |
|---|---|---|
| L1 | **App shell**: left rail, top bar (search box, account menu; **no New Project button [D UXD11]**), content area | All except Login |
| L2 | **Project workspace**: shell + project header (name, switcher, tabs) | Overview, Inspiration, Moodboard, Insights, Direction |
| L3 | **Image grid page**: filter row, grid, side panel | Find, Saved, Explore, Collection detail |
| L4 | **Board layout**: tray + sectioned grids | Moodboard |
| L5 | **Card list page**: cards in a grid, header actions | Insights, Projects, Collections list |
| L6 | **Document page**: single column, section anchors, evidence strips | Creative Direction |
| L7 | **Two-state review**: Current / Draft switch with Keep controls | Insights, Direction |
| L8 | **Side panel / sheet**: Reference Detail, draft review on small screens | Many |
| L9 | **Grouped results page**: stacked sections with counts | Search results |
| L10 | **Centred card**: no rail | Login |

### 5.2 Component inventory (from UX §1.1)
Build order: **K0** shared kit (before P1), then screen-specific components as their screen is reached.

| Component | Draw once, with these variants / states | Used in | Build |
|---|---|---|---|
| **C1** App shell | Rail active states; top bar with search box and account menu; **no top-bar New Project** | All | K0 |
| **C36** Project switcher | Closed, open (recent projects, All projects, + New project) | Project header | K0 |
| **C10** Source Badge | **Uploaded**, **[Provider]**, "usage information missing" marker; hover/focus, always-visible-on-touch | Every tile, detail, evidence, boards | K0 |
| **C9** Result tile / **reference tile** | Default, hover/focus (Badge + Save), saved, selected, **image unavailable**, usage missing | Find, Saved, Collections, Explore | K0 |
| **C11** Save control + **O1** destination picker | Project-labelled split control; Explore plain Save; picker contexts (3.4); creation rows; "Already saved" | Find, Explore, Saved, Collections | K0 |
| **C12** Toast | Saved / added / removed with **Undo** and **Open**; error | Everywhere | K0 |
| **C25, C26, C27** Error, empty, skeleton patterns | One pattern each, reused per region | Everywhere | K0 |
| **C28** Confirm dialog | Consequence list variant (remove used reference) | Many | K0 |
| **C8** Search bar and filters | Provider-supported filters only | Find, Explore | P1 |
| **C37** "Already saved" row | With matches, none | Find | P1 |
| **C13, C14** Upload drop zone, queue, rights dialog | Queue row states (7) | Upload | P1 |
| **C15, C17** Saved grid, **filters** (Source; Colour: available / mixed / unavailable), bulk toolbar | See 4.1 | Saved, Collections | P1 |
| **C16** Reference Detail | 3 variants (4.2) | Many | P2 |
| **C18, C19** Moodboard tray, sections, grouping proposal | See 4.3 | Moodboard | P3 |
| **C20, C21** Insight card, progress/blocked panel | Collapsed/expanded terms; pinned/edited | Insights | P4 |
| **C31, C33, C23** Stale banner, **draft review**, version selector | See 4.4 and 4.5 | Insights, Direction, Overview | P4 |
| **C22, C24** Direction editor, export dialog | See 4.5 | Direction | P5 |
| **C5, C6, C29** Stepper, brief form, project card | New / in progress / complete; collapsed | Overview, Projects | P6 |
| **C32** Category chips | **6 to 8 neutral placeholders** (draw 8 to test the upper bound, check 6) | Explore | P7 |
| **C34, C35** Search box, results page | Grouped results | Top bar, search | P8 |
| **C2, C3, C4, C7** Brief input, example chips, guided layer, suggestion chips | First-time / returning | Home, Overview, Find | P10 to P11 |
| **C30** AI disclosure | One notice, reused; **inline before the first AI action**, never a dialog during moodboard organisation [D UXD16] | AI actions | P1 (Find suggestions), P3 |
| **C38** Threshold progress | Below threshold; with exclusions; reached; "What counts?" expanded [D UXD18] | Find, Upload, Saved references, Overview, Insights blocked | P1 |

### 5.3 Content patterns
- **Working copy** quoted in the UX flows is used as **placeholder copy**; it is not final and needs review (A14, A2).
- **Plain language first, professional terms second [D: Arch principle 6]:** insight and direction frames show a plain headline with a collapsed "In design terms" disclosure.
- **Labels never rely on colour alone** (Source Badge, usage missing, stale, errors).

---

## 6. Navigation and interaction requirements

### 6.1 Global navigation [D: Arch §2.2]
| Element | Requirement |
|---|---|
| **Left rail** | Home, Explore, Projects, Collections; active state; collapses on small screens |
| **Top bar** | **Global search box** (submit opens the results page; **no dropdown**, UXD7) and **Account menu** (Profile, Settings, Sign out). **No New Project button** [D UXD11, UX-A46] |
| **Routes (illustrative)** | `/home`, `/explore`, `/projects`, `/projects/:id/{overview, inspiration, moodboard, insights, direction}`, `/collections`, `/collections/:id`, `/search?q=`, `/settings` |
| **One navigation for everyone** | No beginner/expert mode [D D12] |

### 6.2 Project navigation
- **Project header:** project name with **switcher** (recent projects, **All projects**, **+ New project**), then tabs **Overview, Inspiration, Moodboard, AI Insights, Creative Direction** [D].
- **Tab indicators:** "Draft ready to review", stale marker (brief or saved-reference change only), count on Saved. Indicators never block opening a tab.
- **Switching projects** opens the target project's Overview; edits are autosaved so there is no unsaved-changes prompt.

### 6.3 New Project entry points [D UXD11]
Wireframes must show **exactly four**, consistently:
1. **Home** brief input.
2. **Project switcher** "+ New project".
3. **Projects page** "+ New project".
4. **Inline creation** in the Save destination picker (Explore, Add to project, Upload instead).

Empty states that need a project say **"Start a project"** and open Home.

### 6.4 Save destination rules [D UXD4, UXD10]
| Context | Draw this |
|---|---|
| **Project workspace** (Find, Saved, Detail) | Button labelled with the **current project**; one tap saves; **"Save to…"** lists existing **Collections** and inline **New collection** |
| **Explore** | **No preselected default**; tapping Save opens the picker; the user **taps one row** (projects recent first, Collections); inline **New project** and **New collection** |
| **Collection detail** | Uploads go to the current Collection; **Add to project** picker lists projects with inline **New project** |
| **"Upload instead"** | Picker first ("Where should these images go?"), then the destination's Upload view |
| **Always** | One destination per Save; **toast naming the destination with Undo and Open**; the picker **always contains creation rows** (never a dead end, EC15) |

### 6.5 Interaction requirements for the priority screens
| Screen | Requirements |
|---|---|
| **Find** | Hover/focus reveals Badge and Save; keyboard path to every tile action; query preserved on errors; "Already saved" row opens full Reference Detail |
| **Upload** | Drag and drop plus file picker; per-file status; queue persists across tabs; warning before leaving with uploads in progress |
| **Saved references** | Selection mode; filters (Source, Colour per UXD12); remove with consequence confirm and Undo; "On the moodboard" marker; C38 |
| **Reference Detail** | Opens as a panel, returns focus on close; deep-linkable; notes autosave with visible state |
| **Moodboard** | Drag and drop **and** Move to section…; proposals applied only on Accept; Undo for section and item removal |
| **AI Insights** | Explicit Generate; Update always creates a persisted draft; **switch Current / Draft**; **Keep** controls default on; Accept / Discard; nothing replaced silently |
| **Creative Direction** | **First draft must be accepted** before it becomes current or can be exported [D UXD13]; inline edit with autosave (accepted version); per-section **Keep current / Use draft**; single-section proposal; export with Credits and non-blocking warning |

### 6.6 Feedback and safety patterns [D]
Toasts with Undo and Open; autosave indicators; plain-language errors with Retry and input preserved; **no silent overwrite**; stale content stays readable; provider outages never mark AI output stale.

### 6.7 Accessibility requirements [D: Arch §5.1]
Keyboard path for every flow (including drag alternatives); visible focus; **no colour-only signals**; reduced-motion respected (annotate where motion would exist); focus returns after panels and dialogs close; asynchronous results announced (annotate).

### 6.8 Progressive disclosure map (one product, two depths) [D D12]
| Screen | Default (everyone) | On demand (experienced) |
|---|---|---|
| Home | Brief input, examples, guided start | — |
| Overview | **Next step**, stepper | Collapse stepper |
| Find | Validated suggested-search chips, one-tap Save to current project, threshold progress | Filters, "Save to…" Collections |
| Saved references | Grid, Source Badges, threshold progress | Source and Colour filters, selection mode, bulk actions, notes |
| Moodboard | **Group for me**, simple drag | Manual sections, order, captions, Badge toggle |
| Insights | Plain headlines | **In design terms**, evidence, pin/dismiss/edit, subset analysis, Keep controls |
| Direction | Readable summary, copy/export | Edit sections, per-section update, version compare |

---

## 7. Dependencies and unresolved assumptions

### 7.1 Upstream dependencies and how wireframes treat them
| Dependency | Status | Wireframe treatment |
|---|---|---|
| **A1** image provider (attribution format, branding, filters, category names and mapping, rate limits) | **Unresolved** | Generic Source Badge, usage panel, filter row; "[Provider]"; **Category 1 to 8** |
| **A18 / A1 provider-dependent colour metadata** | **Unresolved until provider evaluation; no provider assumed to permit extraction [D UXD12]** | Every colour surface (Colour filter, palette strips, insights main colours, direction palette) drawn **with data and without**; the product must work with none |
| **A2** AI provider and permissions; exclusions | **Unresolved** (disclosure **timing** decided, UXD16) | Blocked and **exclusions** states; AI disclosure placeholder wording, placed inline before the first AI action |
| **A3 / A14** storage, limits, rights wording | **Unresolved** | Placeholder limits; rights dialog flagged for legal review |
| **A5** authentication method | **Unresolved** | Generic credential step |
| **A7** usable-reference threshold | **Resolved for MVP (UXD18)**: 6 usable references | Draw "*N* of 6 usable references" (C38); Group-for-me and direction minimums stay "N of M" (UX-A7) |
| **A8** export format | Default: Markdown/text with Credits | PDF excluded |
| **A11** brand colour and typeface | **Unresolved** | Greyscale; system text |
| **A20** provider branding and attribution display | **Unresolved** | Generic attribution line |
| **A10** quotas | **Unresolved** | One placeholder "limit reached" frame |
| **A12** categories | **Resolved** [D UXD6]: 6 to 8 broad categories, names pending provider | Neutral placeholders |

### 7.2 Plan-level assumptions
| ID | Assumption | Default |
|---|---|---|
| **WP-A1** | **Wireframe medium and file structure** (tool, one page per screen) is not chosen | Tool-agnostic; one page per screen with state frames |
| **WP-A2** | Working frame sizes (3.2) | 1440, 834, 390 wide |
| **WP-A3** | Annotation convention (`F#`, `C#`, `EC#`, tags) | As 1.4 |
| **WP-A4** | Flow copy is working placeholder copy | Yes |
| **WP-A5** | Review cadence: a **review gate after each priority group** (8) | Gate after P1 to P2, P3, P4 to P5, then the rest |
| **WP-A6** | Responsive pass limited to priority screens and the shared kit first | As 3.4 |
| **WP-A7** | Reference Detail is a **shared panel**, not a twelfth screen | Yes |
| **WP-A8** | Category chips drawn at **8** to test the upper bound, then checked at **6** | Yes |

### 7.3 Open UX assumptions that change what is drawn (defaults applied; see `ATLAS-UX-FLOWS.md` §7.3)
| ID | Subject | Wireframe default |
|---|---|---|
| UX-A2 | **Superseded by UXD14:** Explore shows no brief suggestions | Draw the "Open Find" link and a no-project variant |
| UX-A3 | One AI disclosure for all AI actions; **timing per UXD16** | One notice, inline before the first AI action |
| UX-A47 | First InsightSet still becomes current directly (only the direction needs acceptance) | Draw insights without a first-acceptance step; flag in Gate C |
| UX-A48 | Suggestion validation defaults (3–5 phrases, broader alternative, "Unchecked" label) | Draw validated, unchecked and none-valid variants |
| UX-A8 | Undo window | Annotate "window TBD" |
| UX-A21, A22 | Permanent image loss marks output stale; notes and moodboard edits do not | As UX §1.4 |
| UX-A32 | Keep every accepted version; UI shows current, draft, previous | Version selector shows three |
| UX-A34 to A36 | "Built from earlier insights" notice; direction update inputs; draft made before later changes | Draw each |
| UX-A40 | "Already saved" row: this project only, text match, a handful shown | Draw with and without matches |
| UX-A41 | Project switcher contents | Recent projects, All projects, + New project |
| UX-A43 | Keep-selection defaults | Edited/pinned keep; edited sections keep current |
| UX-A44 | Search results page: fields, per-section count, Show all | Three sections, no filters |
| **UX-A46** | Top-bar "+ New project" removed to match the four confirmed entry points | **Awaiting your confirmation**; wireframes follow the removal |

### 7.4 Blockers
**Hard blockers: none.** One confirmation is recommended before drawing the app shell: **UX-A46** (the top-bar New Project button). Everything else has a default or is generic by design. **UX-A47** (first InsightSet acceptance) should be confirmed before P4 frames are finalised.

### 7.5 Milestone 2.1 decisions applied to this plan
| Decision | What changes in the wireframes | Sections |
|---|---|---|
| **UXD13** First direction needs acceptance | New "first draft awaiting acceptance" and "accepted" states; Export only after acceptance; Overview "Review and accept your direction" | 2.2, 4.5, 4.6 (W05), 6.5, 9.1 |
| **UXD14** Explore vs Find | Explore: purpose subtitle, categories, "Open Find" link, no brief suggestions. Find: "Find images for *project*" header with the brief | 2.2, 4.1, 4.6 (W03), 7.3, 9.2 D |
| **UXD15** Saved references vs Moodboard | Label "Saved references (n)"; "On the moodboard" marker; tray "Not on the board yet"; board count; new empty-state copy | 2.2, 4.1, 4.3, 4.6 (W05), 6.5, 6.8 |
| **UXD16** AI disclosure timing | Disclosure drawn inline before the first AI action (normally Suggest searches in Find); inline beside Group for me only if unseen; no dialog during organising | 2.3 (O6), 4.1, 4.3, 4.4, 5.2, 7.1 |
| **UXD17** Suggested searches | Validated visual-phrase chips; generating, unchecked and none-valid variants; validated alternatives in No results | 4.1, 6.8, 7.3, 9.2 A |
| **UXD18** Reference threshold | New component **C38** in Find, Upload, Saved references, Overview and the Insights blocked panel; below, with exclusions, reached; "What counts?" | 4.1, 4.4, 4.6, 5.2, 7.1, 9.2 A |

---

## 8. Recommended design order

Order follows **your priorities** for the first five screens, preceded by a small shared kit they all depend on. Sizes are relative (S, M, L), not time estimates.

| Step | Work | Size | Why now | Gate |
|---|---|---|---|---|
| **0** | **Shared kit K0**: app shell and top bar, **project header with switcher**, Source Badge, reference tile, Save control and **destination picker (3 contexts)**, toasts, empty / loading / error patterns, confirm dialog | M | P1 cannot be drawn without it; later screens reuse it | Kit review |
| **1** | **P1 Project Inspiration**: Find, then Upload, then Saved (incl. Colour filter variants) | **L** | Highest complexity and most edge cases; introduces Save, picker, queue and filters | **Gate A** |
| **2** | **P2 Reference Detail** (three variants) | M | Invoked from P1; carries provenance and usage | Gate A |
| **3** | **P3 Moodboard** (incl. proposal review and keyboard alternative) | **L** | Interaction-heavy; first AI "proposal" pattern | **Gate B** |
| **4** | **P4 AI Insights** (stale, persisted draft, compare, keep, exclusions) | **L** | Hardest new pattern (draft review); Direction reuses it | **Gate C** |
| **5** | **P5 Creative Direction** (per-section keep/use, proposals, export) | **L** | Reuses draft review and version selector | Gate C |
| 6 | **Project Overview** (stepper, Next step, alerts) | M | Ties tabs together and needs P1 to P5 states to show alerts | |
| 7 | **Explore** (categories, brief suggestions, picker variants) | M | Reuses Find; adds categories and the "no project" picker | |
| 8 | **Search results** | S | Small, new page | |
| 9 | **Collections** (list, detail) | M | Reuses grid, filters, picker | |
| 10 | **Projects**, then **Home** (with guided layer), then **Login** | M | Simple; entry points 1 and 3 and the first-use experience | **Gate D** |
| 11 | **Responsive pass** (tablet and mobile for P1 to P5 and the kit), then **cross-screen consistency review** and **flow walkthroughs F1 to F11** using the frames | M | Confirms the product works as one | **Gate E** |

**Parallel tracks (do not block wireframing) [R]:** provider evaluation (A1, which also yields category names and the colour-metadata answer, A18); AI provider and permissions decision (A2); the 5 to 8 interviews per audience (Arch R11) using the wireframes.

**Estimated desktop frame counts [R]:** P1 about 30, P2 about 12, P3 about 14, P4 about 16, P5 about 15, then about 45 across the rest and about 10 for the shared kit (roughly 140 in total), plus about 40 responsive frames. These are planning aids, not commitments.

---

## 9. Review gates and acceptance criteria

### 9.1 Acceptance checklist (applies to every wireframe set)
- [ ] Every state in section 4 for the screen has a frame (or a documented reason it does not apply).
- [ ] Every flow step and edge case that touches the screen is traceable (`F#`, `EC#`).
- [ ] **Source Badge** and provenance are visible wherever a reference appears; **usage information missing** is shown, never "cleared".
- [ ] Every **Save and upload names its destination** and confirms it; **no preselected default** in Explore; the picker always has creation rows.
- [ ] **Exactly four** New Project entry points; no top-bar button.
- [ ] **Colour** surfaces drawn with data **and** without; "N of M" shown when partial.
- [ ] **No tags, no region pins, no social features, no pasted URLs, no provider or AI vendor names.**
- [ ] **Stale** appears only for brief or saved-reference changes (and permanent image loss); **never** for a temporary provider outage.
- [ ] **Milestone 2.1 [D UXD13–UXD18]:** the first direction is a draft until **Accept direction**; Explore and Find have distinct purpose lines and Explore shows no brief suggestions; "Saved references" and "Moodboard" are labelled and explained in their empty states; the AI disclosure appears **before** the first AI action and **never** interrupts moodboard organisation; no suggestion chip is a single generic word or returns zero results; threshold progress reads "*N* of 6 usable references" with what counts and why, and never implies guaranteed accuracy.
- [ ] **No silent overwrite**: drafts persist; compare; Keep controls; Accept / Discard; previous version reachable.
- [ ] A **keyboard path** and a **non-drag alternative** are annotated.
- [ ] Both audiences can complete the flow with the default path, and expert controls appear only on demand.
- [ ] Every unresolved item is tagged **[A]** and cites its ID.

### 9.2 Gates
| Gate | After | Questions to answer |
|---|---|---|
| **A** | Kit, P1, P2 | Is the Save destination always clear? Is provenance clear? Are all upload and search states covered? Do the Colour filter variants degrade gracefully? **Are suggested searches meaningful and validated, and is "*N* of 6 usable references" understood (UXD17, UXD18)?** |
| **B** | P3 | Is Group for me understandable and reversible? Does the keyboard alternative work? **Is Saved references vs Moodboard clear, and does organising run without a disclosure interruption (UXD15, UXD16)?** |
| **C** | P4, P5 | **Is accepting the first direction understood (UXD13); should the first insights also need acceptance (UX-A47)?** Do users understand stale vs draft vs current? Do Keep controls preserve edits as intended, with limitations visible (UX §1.5, L1 to L7)? |
| **D** | Remaining screens | Are entry points, search page and Explore consistent with the rest? **Is Explore's purpose clearly different from Find (UXD14)?** |
| **E** | Responsive and walkthroughs | Does each of F1 to F11 work end to end? Is the edge-case matrix (EC1 to EC17) covered? |

---

## 10. Deliverables per screen
For each screen: (1) **state frames** per section 4 (desktop), (2) **annotations** (flow, component, edge case, tags), (3) **open-questions log** with IDs, (4) **component usage list**, (5) **flow links** (where each action leads), (6) **responsive frames** where section 3.4 applies. A **final index** lists every frame against F1 to F11 and EC1 to EC17.

## 11. Coverage traceability

### 11.1 Flows to screens
| Flow | Screens / frames that must exist |
|---|---|
| **F1** Onboarding, auth, Home | W01, W02 (first-time, returning, guided layer), W11 (nothing saved yet) |
| **F2** Create project, brief | W02, **W05** (brief, Suggest searches), project switcher, picker inline creation (O1) |
| **F3** Explore | **W03**, **W06 Find**, C32 categories, C37, C7 |
| **F4** Upload | **W06 Upload**, O2, O3, O1 ("Upload instead"), W10 (Upload to Collection) |
| **F5** Discover and save | W06 Find, **W-RD provider preview**, C11, O1 |
| **F6** Saved references | **W06 Saved**, W-RD (full), filters, removal confirm |
| **F7** Moodboard | **W07**, C19, O6 |
| **F8** AI insights | **W08**, O4, O6, C31 |
| **F9** Creative direction | **W09**, O4, O7 |
| **F10** Return and continue | **W05** (Next step, alerts), W04, W11, O8 |
| **F11** Collections | **W10**, O1, W-RD (library view) |

### 11.2 Edge cases to frames
| EC | Where it is drawn |
|---|---|
| EC1 Empty states | Every screen's E state |
| EC2 Loading | Every screen's L state; AI progress panels |
| EC3 Errors and retry | Every screen's X state |
| EC4 No results | Find, Explore, Search results |
| EC5 Provider unavailable | Find, Explore, Overview alert, Detail placeholder |
| EC6 Rate limited | Find, Explore |
| EC7, EC8 Unsupported / too large | Upload queue rows |
| EC9 Duplicate | Upload queue; Save "Already saved"; Collections |
| EC10 Partial upload failure | Upload summary and Review |
| EC11 Insufficient references | Insights blocked; Direction needs insights; Moodboard grouping |
| EC12 AI failure | Insights, Direction, Moodboard proposal, brief suggestions |
| EC13 Brief or references changed | Stale banners on Insights, Direction, Overview |
| EC14 Reference removed while used | Remove confirm; Moodboard Undo; evidence "source removed" |
| EC15 Save with no destination | Picker with creation rows only |
| EC16 Draft states | Draft badge, review, failure, label, accept/discard |
| EC17 Global search empty or no match | Search results page |

---

## 12. Next step after this plan
1. **Confirm UX-A46** (one line). 2. Choose the **wireframe medium (WP-A1)**. 3. Begin **Step 0 (shared kit)** and then **P1 Project Inspiration**, pausing at **Gate A** for review. Provider and AI decisions run in parallel and are folded in when they land.
