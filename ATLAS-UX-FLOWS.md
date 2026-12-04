# ATLAS-UX-FLOWS.md

UX flow design for **ATLAS**, an AI-powered visual research and discovery workspace.
*Discover ideas. Connect inspiration. Create visual directions.*

Status: **draft v2.3 for review** (UX Decisions 1–12 and the Milestone 2.1 UX validation decisions **UXD13–UXD18** incorporated). Flows only. No wireframes, no code, no packages.
Source of truth: `ATLAS-PRODUCT-ARCHITECTURE.md` (v2.3), referred to below as **Arch §x.y**. This document translates it into flows and does not add product features beyond the confirmed decisions. Where a flow needs something the architecture does not define, it is marked **[A]**.

---

## 0. How to read this document

### 0.1 Tags
| Tag | Meaning |
|---|---|
| **[D]** | Decided in the architecture, or a confirmed UX decision (**UXD1–UXD18**, section 0.5). Not reopened here. |
| **[R]** | My recommendation for how a flow should behave. Adopt, change or reject. |
| **[A]** | Unresolved or adopted-default awaiting confirmation. Architecture assumptions keep their IDs (**A1–A20**); flow-level assumptions are **UX-A1…UX-A48** (section 7.3, with status). |

### 0.2 Per-flow format
Every flow documents the ten requested items, numbered the same way:
1 Name and objective · 2 Entry point · 3 User's intent · 4 Step-by-step interaction · 5 System response (paired with 4 in one table) · 6 Decision points and alternatives · 7 Success state · 8 Error and recovery · 9 Required UI components · 10 Data and system dependencies. Each flow also states its **audience depth**.

### 0.3 Constraints respected
- **Hybrid image sourcing [D11]:** uploads plus **one** licensed provider. **No provider is named or assumed [D14].**
- **No AI provider is named or assumed**, and **no licensing or AI-processing permission is assumed (A1, A2, A18).** Wherever a flow depends on such a permission it is marked and a degraded path is given.
- **No social features, no public sharing, no scraping [D13].** No pasted-URL flow (deferred, D15).
- **One navigation for both audiences [D12].** Progressive disclosure only; no beginner/expert mode.
- Pinterest is not referenced as a product or image source.

### 0.4 Flow index
| ID | Flow | Arch reference |
|---|---|---|
| **F1** | First-time onboarding, authentication and Home | §4.1, §6.1, §6.2, §2.5 |
| **F2** | Create a project and enter a creative brief | §4.1, §4.2, §6.5 |
| **F3** | Explore inspiration: categories, brief suggestions and search | §4.3, §6.3, §6.6 (Find) |
| **F4** | Upload personal images | §4.4, §6.6 (Upload) |
| **F5** | Discover and save licensed-provider images | §3.4, §4.3, §6.0 |
| **F6** | View and manage saved references | §4.5, §6.6 (Saved), §6.0 |
| **F7** | Organise references into a moodboard | §4.6, §6.7, §7.3 |
| **F8** | Generate, update and review AI insights | §4.7, §6.8, §7.7 |
| **F9** | Create, update and edit the creative direction | §4.8, §4.9, §6.9, §7.7 |
| **F10** | Return to an existing project and continue | §6.4, §6.5 |
| F11 | *Supplementary:* Collections (save and reuse path) | §6.10 |

Shared behaviour used by several flows lives in section 1 (staleness 1.4, regeneration and draft review 1.5, save destinations 1.6, global search 1.7, notes and tags 1.8).

### 0.5 Confirmed UX decisions [D]
| ID | Confirmed decision | Where it lands |
|---|---|---|
| **UXD1** | **AI staleness and regeneration.** AI Insights and Creative Direction become **stale** when the **brief** or **saved references** change. **Temporary provider outages do not.** Regeneration **never silently overwrites**; it generates a **new draft**, **preserves the previous output**, and the user **reviews and accepts**. | 1.4, 1.5; F2, F6, F8, F9, F10, F11 |
| **UXD2** | **Annotations.** **Text notes only** for MVP; region pins and advanced annotations deferred. | 1.8; F5, F6, F7 |
| **UXD3** | **Explore and search.** Explore uses **broad visual categories** and **brief-based suggestions** *(refined by UXD14: brief-based suggestions now appear only in project Find; Explore links to a project's Find)*; **inspiration search is scoped to the current project**; **global search** covers the user's **projects, collections and saved references**; no unnecessary search complexity. | 1.7; F1, F3, F5, F10, F11 |
| **UXD4** | **Save destinations.** Every Save has a **clear destination**; default is the **current project** inside a project workspace; saving to an **existing collection** is allowed; **inline creation** of a new project or collection where appropriate; **never a dead end**. | 1.6; F3, F4, F5, F6, F11 |
| **UXD5** *(UX-A25)* | **Project-scoped search.** **Project context, suggestions and the default save destination are scoped to the current project.** Search **may still surface relevant saved references.** | 1.1 (C37), F3, F5 |
| **UXD6** *(UX-A23/A24)* | **Explore categories.** **6–8 broad visual categories** in the MVP, shown as **neutral placeholders** until an image provider is selected. | C32, F3 |
| **UXD7** *(UX-A26/A27)* | **Global search.** A **dedicated search results page** rather than an overloaded dropdown. | 1.7, C34/C35, F1, F10, F11 |
| **UXD8** *(UX-A37)* | **Tags.** **Custom tags are deferred** from the MVP. Use **Collections and basic filters.** | 1.8, F6 |
| **UXD9** *(UX-A31/A33)* | **AI drafts.** **Persist generated drafts**, **preserve existing accepted content**, let users **compare before accepting**, **preserve user edits wherever possible**, and **document limitations.** | 1.5, C33, F8, F9 |
| **UXD10** *(UX-A28/A29)* | **Save destinations, refined.** **New project is offered from Home and the project switcher (the complete set of entry points is UXD11).** **Every Save has one explicit destination and a clear confirmation.** | 1.6, C11, C36, F1, F2, F3–F6 |
| **UXD11** *(UX-A42)* | **New Project entry points.** New Project is accessible from **Home**, the **project switcher**, the **Projects page**, and **inline creation in the Save destination picker**. These four are used consistently in every flow; there is **no separate top-bar button** (UX-A46). | 1.6, C1, F1, F2, F11 |
| **UXD12** *(UX-A45)* | **Filters.** MVP filters are **Source** and **Colour**. **Colour filtering uses only colour metadata that is available and permitted** under the relevant image source's terms; **no provider is assumed to permit colour extraction**; where colour metadata is unavailable the filter **degrades gracefully**. Provider-dependent extraction stays **unresolved until provider evaluation (A1, A18)**. | 1.3, 1.8, C15, F4–F9, F11 |

**Milestone 2.1: UX validation decisions** (from `ATLAS-UX-AUDIT.md`; architecture D18–D23)
| ID | Confirmed decision | Where it lands |
|---|---|---|
| **UXD13** *(D18)* | **First Creative Direction requires explicit acceptance.** AI-generated output stays a **draft** until the user accepts it. *The user decides; AI proposes.* | 1.5 rule 1; F9; F10; §5; EC16 |
| **UXD14** *(D19)* | **Explore vs Find.** **Explore** is open-ended visual discovery across ATLAS. **Find** is project-specific inspiration discovery, **scoped to the active project's brief**. | C7, C32; F1; F3; 7.3 UX-A2 |
| **UXD15** *(D20)* | **Saved references vs Moodboard.** **Saved references** contain **all** references collected for a project. The **Moodboard** contains **selected** references **arranged into sections**. The distinction is clear in navigation, labels and empty states. | C15, C18; F6; F7; F10 |
| **UXD16** *(D21)* | **AI disclosure timing.** AI usage is explained **before the user's first AI-powered action**. **No unexpected disclosure interruptions during moodboard organisation.** | 1.3; C30; F2; F7; F8; F9 |
| **UXD17** *(D22)* | **Suggested searches.** **Meaningful visual search phrases** from the brief, **no isolated generic words**, **validated against available search results**, with **useful alternatives when no results are found**. | C7; F2; F3; EC4; 7.3 UX-A48 |
| **UXD18** *(D23)* | **Reference threshold.** Clear progress toward a minimum of **six usable references** ("3 of 6 references"), explaining **what counts as usable** and **why more are needed**. Six is the **current MVP threshold**, not a scientifically validated guarantee of AI accuracy. | C21, C38; F3; F4; F6; F8; F10; EC11; 7.3 UX-A7 |

**Shared terms [D UXD14, UXD15]** (used in every flow and on screen)
| Term | Meaning |
|---|---|
| **Explore** | Open-ended visual discovery across ATLAS, not tied to a project |
| **Find** | Image search for the active project, using its brief |
| **Saved references** | Every reference collected for this project (uploaded or from the provider). Tab label "Saved references (n)" |
| **Moodboard** | The saved references the user has selected and arranged into sections. Saved references not on it wait in the **"Not on the board yet"** tray |
| **Suggested searches** | Validated visual search phrases generated from the brief (replaces "search directions", so "direction" means only the Creative Direction) |
| **Usable reference** | Saved to this project, image still available, and allowed to be analysed by AI (not excluded under A2/A18). A temporarily unloadable provider image still counts |

### 0.6 What changed in v2.1
| Area | Change |
|---|---|
| Decisions | UXD5–UXD10 added; UX-A11, A23–A29, A31, A33, A37 resolved; UX-A40–A45 added |
| 1.1 | New C35 search results page, C36 project switcher, C37 "already saved" row; C11, C16, C32, C33, C34 revised |
| 1.5 | Drafts persist; compare before accepting; **keep selections** preserve user edits; limitations documented |
| 1.6 | Explicit destination, no preselected default outside a project; confirmation rules; New project entry points; project switcher |
| 1.7 | Global search is a dedicated results page; no dropdown |
| 1.8 | Tags deferred; basic filters = source and colour |
| F3 | Project Find may surface saved references; Explore shows 6–8 placeholder categories |
| F6 | No tags; source and colour filters; Collections as organisation |
| F8, F9 | Draft review with keep selections; persisted drafts |
| F1, F2, F10 | Home and project-switcher New project; search results page |
| 4–7 | Matrix, change table, assumptions, traceability, blockers updated |
| **v2.2** | **UXD11, UXD12 added; UX-A42 and UX-A45 resolved, UX-A46 added; top-bar "+ New project" removed (entry points are exactly Home, project switcher, Projects page, inline picker); colour-metadata rule (1.3, 1.8) applied to filters, palette strips, insights and direction; search empty state now says "Start a project" (opens Home); architecture v2.2 aligned; screen count corrected to eleven** |
| **v2.3** | **UXD13–UXD18 added (Milestone 2.1). First direction is a draft until accepted (1.5, F9, F10, §5); Explore no longer shows brief suggestions and links to a project's Find instead (F1, F3; UX-A2 superseded); "Saved" renamed **Saved references**, Moodboard tray renamed **"Not on the board yet"** with clearer empty states (C15, C18, F6, F7); AI disclosure shown before the first AI-powered action and inline, never as a moodboard interruption (1.3, C30, F2, F7–F9); "Suggest search directions" renamed **Suggest searches**, phrases validated with alternatives (C7, F2, F3, EC4); threshold of **6 usable references** with progress component **C38** (F3, F4, F6, F8, F10, EC11; A7 resolved for MVP; UX-A7 partly resolved); new UX-A47, UX-A48** |

### 0.7 Journey map
```mermaid
flowchart LR
  F1["F1 Onboarding, auth, Home"] --> F2["F2 Create project and brief"]
  F2 --> F3["F3 Explore and project Find"]
  F2 --> F4["F4 Upload images"]
  F3 --> F5["F5 Discover and save licensed images"]
  F5 --> F6["F6 View and manage references"]
  F4 --> F6
  F6 --> F7["F7 Organise moodboard"]
  F6 --> F8["F8 Generate and review AI insights"]
  F7 --> F8
  F8 --> F9["F9 Create and edit direction"]
  F10["F10 Return and continue"] -.-> F6
  F10 -.-> F7
  F10 -.-> F8
  F10 -.-> F9
  F6 -. "brief or reference changes make AI output stale" .-> F8
```
The route is linear by default but never forced **[D: Arch principle 4]**: F7 can be skipped before F8; F3 and F4 can be interleaved; every tab is reachable at any time.

---

## 1. Shared concepts used by all flows

### 1.1 Shared UI components (named once, reused)
| ID | Component | Notes |
|---|---|---|
| C1 | **App shell** | Left rail (Home, Explore, Projects, Collections), top bar (**search box C34**), Account menu (Arch §2.2). **No top-bar New project button [D UXD11]** |
| C2 | **Brief input** (hero) | Single-field start; used on Home, New project, and inline project creation |
| C3 | **Example brief chips** | Text-only examples [A19] |
| C4 | **Guided-start layer** | Optional, skippable coach layer *over the real screens* |
| C5 | **Journey stepper** | On Overview; done / next; collapsible |
| C6 | **Brief form** | Required description; optional audience, mood words, avoid, industry |
| C7 | **Suggested-search chips** | **Project Find only [D UXD14]**. 3–5 **visual phrases** (2–4 words) from the project's brief; no isolated generic words; each **validated** to return results before it is shown, else replaced by a broader alternative or dropped; "unchecked" label when validation could not run **[D UXD17]** |
| C8 | **Search bar and filters** | Filters shown only if the active provider supports them (Arch §3.6) |
| C9 | **Result grid and tile** | Source Badge on hover/focus; **Save control (C11)**; shows "Saved" if already in the destination |
| C10 | **Source Badge** | **Uploaded** or **[Provider name]**; never colour-only; "usage information missing" marker |
| C11 | **Save control and destination picker** | Split control "Save to *destination*" and a picker; **one explicit destination**; spec in 1.6 |
| C12 | **Toast with Undo** | Names the destination; **Undo** and **Open** |
| C13 | **Upload drop zone and queue** | Per-file status rows; persistent queue panel |
| C14 | **Rights confirmation dialog** | Wording needs legal review (A14) |
| C15 | **Reference grid (Saved references)** | **All** references collected for the project **[D UXD15]**; "On the moodboard" marker on placed items; mixed sources; **Source and Colour filters** (Colour only where colour metadata is available and permitted, see 1.8); selection mode |
| C16 | **Reference Detail panel** | Image, Source Badge, attribution line, source link, usage panel, colours, **text note** (per project), "Used in"; **no tags, no region pins [D UXD2, UXD8]** |
| C17 | **Bulk-action toolbar** | Selection mode: add to Collection, remove from project |
| C18 | **Moodboard tray and sections** | Tray **"Not on the board yet"** (saved references not placed); named sections holding the **selected, arranged** references; count "*N* of *M* saved references on the board" **[D UXD15]** |
| C19 | **Grouping proposal review** | Accept / edit / discard AI-proposed sections (nothing applied until accepted) |
| C20 | **Insight card** | Plain-language headline, evidence thumbnails, "In design terms" disclosure, pin / dismiss / edit |
| C21 | **Progress and blocked panel** | Generating progress; **"too few usable references"** guidance using **C38**; exclusions notice |
| C22 | **Direction document editor** | Sectioned, inline-editable, evidence strips, Credits |
| C23 | **Version selector** | Current, draft (if any), previous versions |
| C24 | **Export / copy dialog** | Markdown or text with Credits (A8) |
| C25 | **Inline error banner with Retry** | Plain language, no technical codes |
| C26 | **Empty-state block** | Explanation plus one or two actions |
| C27 | **Skeleton / loading placeholder** | |
| C28 | **Confirm dialog** | Only where consequences matter |
| C29 | **Project card / list row** | Mosaic cover, title, brief excerpt, progress, updated, reference count |
| C30 | **AI disclosure notice** | Shown **before the first AI-powered action**, **inline beside the AI action** (not a dialog that opens after the user presses it); consent recorded (A2, UX-A3). Never shown during manual moodboard organisation **[D UXD16]** |
| C31 | **Stale banner** | Lists *why* output is out of date (brief or saved references changed); offers **Update** (creates a draft); never blocks reading |
| C32 | **Category chips** | **6–8 broad visual categories** in Explore, **neutral placeholders** until a provider is selected **[D UXD6]** |
| C33 | **Draft review panel** | Persisted draft shown against the current version; **keep selections** for edited content; **Accept new version** / **Discard draft** **[D UXD9]** |
| C34 | **Global search box** | Top-bar input; **submit opens the results page**, no results dropdown **[D UXD7]** |
| **C35** | **Search results page** *(new)* | Grouped Projects, Collections, References **[D UXD7]** |
| **C36** | **Project switcher** *(new)* | In the project header: current project name, recent projects, All projects, **+ New project** **[D UXD10; spec UX-A41]** |
| **C37** | **"Already saved" row** *(new)* | Compact row in project Find showing relevant saved references of this project above provider results **[D UXD5; spec UX-A40]** |
| **C38** | **Threshold progress** *(v2.3)* | "*N* of 6 usable references" with a **What counts?** explanation (usable definition) and **why more are needed**; exclusions shown ("2 excluded from analysis"); reached state "Enough to start. Adding more usually helps." Shown in Find, Upload, Saved references, Overview and the Insights blocked panel until the threshold is met **[D UXD18]** |

### 1.2 Shared system dependencies
| ID | Dependency | Status |
|---|---|---|
| S1 | **Authentication** | Method undecided (A5) |
| S2 | **Project store** (Project, CreativeBrief with edit marker, Moodboard, **InsightSet and CreativeDirection versions**) | Arch §7.7 |
| S3 | **Reference store** (Reference, ProjectReference, CollectionReference) | Arch §7 |
| S4 | **Upload storage and thumbnailing** | Limits undecided (A14, A3) |
| S5 | **Licensed image provider adapter** | **Provider not selected (A1)**; category mapping depends on it |
| S6 | **Colour extraction** | Permitted for provider images? (A18) |
| S7 | **AI service** | **Provider not selected; permissions undecided (A2)** |
| S8 | **User preferences** (guide state, AI consent, detailed-insight view) | |
| S9 | **Export generator** | PDF is post-MVP |
| S10 | **Workspace search index** | Text over the user's projects, Collections and references; **not** the provider catalogue |

### 1.3 Shared behaviours (apply in every flow unless a flow says otherwise)
- **Loading:** skeleton placeholders (C27) in the loading region; the rest of the screen stays usable.
- **Errors:** inline banner (C25), plain language, **Retry**, user input preserved. No technical codes.
- **Destructive actions:** reversible with **Undo** (C12) wherever feasible; **Confirm dialog** (C28) only when consequences are not obvious (UX-A8 for the undo window).
- **No silent overwrite [D UXD1]:** no action replaces existing AI output or user-edited content without an explicit accept (1.5).
- **Keyboard and reduced motion [D: Arch §5.1]:** every flow has a keyboard path, including a non-drag alternative to drag-and-drop (F7).
- **Source visibility [D: Arch principle 7]:** wherever a reference appears, its source is discoverable.
- **Provider status model [R]:** three outcomes mapped from Arch §3.6: **available**, **rate-limited**, **unavailable**, learned **from the outcome of a request**, not a health check. **A transient outcome never changes AI staleness [D UXD1].**
- **AI disclosure [D UXD16]:** one disclosure (C30), explained **before the user's first AI-powered action** of any kind (suggested searches, Group for me, insights, direction). It is shown **inline next to the first AI action the user is offered** (normally **Suggest searches** in project Find, right after the brief), so the explanation is read before the action is pressed and pressing it proceeds directly. It is **never** an unexpected interruption during moodboard organisation: dragging, sections, captions and other manual work never trigger it, and if it has not been seen by the time the user reaches the Moodboard, it appears **inline beside Group for me** before that button is pressed. Declining leaves every non-AI path working (UX-A3).
- **Threshold [D UXD18]:** AI Insights need **6 usable references** (see the shared terms in 0.5). Progress (C38) is shown until it is met. Six is the current MVP threshold, a product setting to be tuned; copy never claims it guarantees accurate insights.
- **Colour metadata rule [D UXD12]:** every colour-dependent surface (the **Colour filter**, moodboard **palette strip**, insights **main colours**, the direction's **Colour palette**) uses **only colour metadata that is available and permitted** under the relevant image source's terms. **Uploads:** colours are extracted by ATLAS. **Provider images:** colours are used only if the provider supplies them or its terms permit extraction **[A1, A18: unresolved until provider evaluation; no provider is assumed to allow it]**. Surfaces must never imply completeness: they say "based on N of M references" when some items lack colour data, and they degrade gracefully (1.8).
- **Reference states** used throughout: *available*, *image unavailable* (provider image gone, metadata kept, Arch §3.5), *usage information missing*, *colours pending/unavailable*, *excluded from AI*.

### 1.4 Staleness model [D UXD1, with assumptions marked]
AI output (an **InsightSet**; a **CreativeDirection** version) stores a **snapshot** of what it used: the project's ProjectReferences and the brief **edit marker** (Arch §7.7). Staleness is **computed by comparing that snapshot with the project's current state**, never stored as a manual flag [UX-A39]. Stale output **stays readable**; it is never deleted or hidden.

| Trigger after generation | Stale? | Basis | Reason shown |
|---|---|---|---|
| A reference is **added** to the project | **Yes** | **[D UXD1]** | "You've added N references since this was made" |
| A reference is **removed** from the project | **Yes** | **[D UXD1]** | "N references used here were removed" |
| The **brief** is edited | **Yes** | **[D UXD1]** | "Your brief changed" |
| A provider image becomes **permanently unavailable** | **Yes** | **[A UX-A21]** (Arch §3.5) | "N source images are no longer available" |
| **Temporary** provider outage, rate limit, or image-load failure | **No** | **[D UXD1; Arch §4.7, §6.8, §3.5 now aligned]** | none |
| Per-project **text note** edit; moodboard rearrangement or caption; Collection membership change | **No** | **[A UX-A22]** | none |
| Accepted insight set changes (new version accepted; insight dismissed/restored) | Direction only: **informational "built from earlier insights"** | **[A UX-A34]**; an extension beyond UXD1 | "Insights changed since this direction was made" |

**Order of updating [R].** If both outputs are stale, banners appear on both and the Direction banner advises **Update insights first**, because a direction is generated from the accepted insights (UX-A35).

### 1.5 Regeneration and draft review [D UXD1, UXD9]
Applies to **AI Insights** and **Creative Direction (whole and per section)**. AI-proposed moodboard grouping already follows the same principle (C19).

**Versions of an output** (Arch §7.7)
| Name | Meaning |
|---|---|
| **Current** | The accepted version. The rest of the product reads this (e.g. direction reads current insights) |
| **Draft** | A newly generated candidate, **persisted** until the user accepts or discards it. Not used anywhere else until accepted |
| **Previous** | A former Current, kept after a newer version is accepted; viewable through the version selector (C23) |

**Rules**
1. **First generation.** **Insights:** the first InsightSet becomes **Current** directly, since there is nothing to overwrite **[R; see UX-A47]**. **Creative Direction:** the first generation is a **Draft** that becomes Current **only when the user accepts it** **[D UXD13]**. Before acceptance there is no Current direction; discarding returns to *not generated*.
2. **Update / Regenerate** always produces a **Draft** and **never changes Current** **[D UXD1]**.
3. **Drafts persist** across sessions until accepted or discarded; there is no expiry **[D UXD9; UX-A31 details]**. A badge shows "Draft ready to review" on Overview and the tab.
4. **Compare before accepting [D UXD9]:** the draft review panel (C33) lets the user switch between **Current** and **Draft** and see both. The layout (toggle or side by side) is a wireframe decision; the minimum is switching plus **Keep** controls (rule 6).
5. The user chooses **Accept new version** (Draft → Current; old Current → Previous) or **Discard draft** (Current unchanged).
6. **Preserving user edits wherever possible [D UXD9]**, by **explicit keep selections**, never automatic merging:
   - **Insights:** the panel lists the **edited** and **pinned** insights from Current under "From your current version", each with a **Keep** control, **on by default**. Accepting produces a new Current containing the draft's insights **plus** the kept ones.
   - **Direction (whole update):** the panel shows each section with **Keep current / Use draft**. Defaults: **sections the user edited → Keep current**; sections they did not edit → **Use draft**. Credits are always rebuilt from the evidence in the accepted result **[R]**.
   - **Direction (single-section update):** inline **proposed replacement** with **Keep current / Use proposed**.
   - **Edits made to Current while a draft waits** are included, because keep selections are evaluated against the Current at accept time.
7. **One pending draft per output.** Starting another asks "Replace the waiting draft?" with an option to review it first.
8. **Failure while drafting:** Current is untouched; message with **Retry**; staleness is recomputed.
9. A draft can itself be out of date; it is labelled "Made before your latest changes", and accepting is still allowed **[A UX-A36]**.
10. **Retention:** accepted versions are kept (UX-A32). Browsing a full history is post-MVP [Arch §5.2].
11. **Cost:** every draft is an AI run, including discarded ones (A10, UX-A38).

**Limitations of edit preservation (documented, per UXD9)**
| # | Limitation | Consequence | Mitigation |
|---|---|---|---|
| L1 | Kept edits are carried at **insight and section granularity**, not within text. There is **no merging** of an edit into new AI text | A section the user edited is kept whole or replaced whole | Previous version always retains everything |
| L2 | **Dismissals are not carried** into a draft (the draft's insights are new items with no reliable match to old ones) | A dismissed idea may reappear and need dismissing again | Previous version shows what was dismissed |
| L3 | **Kept items can be stale or inconsistent** with the new draft (they may cite removed references or contradict new themes) | Evidence shows "source removed"; narrative may be uneven, especially if the Summary is new but sections are kept | Warning "Some sections were kept from your version"; user edits |
| L4 | **Unedited pins on non-edited insights** are kept only through the same Keep control | A pin is honoured only if the user leaves Keep on | Default on |
| L5 | **Draft insights are read-only** until accepted (the user can open evidence and compare) **[A]** | The user cannot tweak a draft card before accepting | Edit after accepting |
| L6 | **No three-way merge or text diff.** Comparison is a switch or side by side | The user must read both | Keep controls reduce what must be compared |
| L7 | **One pending draft** and a draft's content is not partially saved | A second update replaces it after confirmation | Discard or accept first |

### 1.6 Save destinations [D UXD4, UXD10]
**Rule [D UXD10]:** every Save, and every upload (an upload is a save), has **one explicit destination** shown before the action, and a **clear confirmation** after it. There is no silent or hidden destination.

**The Save control (C11)** is a split control labelled with its destination: **Save to *Japanese Coffee*** (primary part) and a **"Save to…"** chevron.

| Context | Destination | How the user sets it | Inline creation offered |
|---|---|---|---|
| **Project workspace** (Inspiration → Find, Saved, Reference Detail) **[D UXD4, UXD5]** | **The current project** (default, shown on the button) | One tap saves there. **"Save to…"** lists existing **Collections** [D UXD4]. (Other projects are not offered here [UX-A29].) | **New collection** |
| **Explore** (no current project) | **None until chosen** | Tapping **Save** opens the picker; **the user taps one row** (projects, recent first, and Collections). **No preselected default** | **New project** and **New collection** |
| **Collection detail** | Current Collection (uploads); picker for **Add to project** | Picker lists projects | **New project** (for Add to project) |
| **Upload instead** (from Explore states) | None until chosen | Picker asks "Where should these images go?", then opens that destination's Upload view | **New project**, **New collection** |

**Confirmation [D UXD10]**
- A toast "**Saved to *destination***" with **Undo** and **Open** appears after every Save; the user stays where they are **[UX-A30]**.
- The tile shows a persistent "Saved" marker (in project Find: "Saved"; in Explore: "Saved" with the destination in its label).
- Saving an image already in the chosen destination shows "Already saved to *destination*" and changes nothing.
- **One destination per Save [UX-A29].** Adding the same image elsewhere is a second action (**Add to Collection**, or Save again). No multi-select picker.

**New project entry points [D UXD10, UXD11]**
| Entry point | Source |
|---|---|
| **Home** (brief input, the first-use and returning primary action) | **[D UXD10, UXD11]** |
| **Project switcher** in the project header (C36): "+ New project" | **[D UXD10, UXD11]** |
| **Projects page** ("+ New project" in its header, Arch §6.4) | **[D UXD11]** |
| **Inline "New project"** inside the Save destination picker (Explore, Add to project, Upload instead) | **[D UXD4, UXD11]**; also the dead-end safeguard |

These four are the **complete set [D UXD11]** and are used consistently in every flow. There is **no top-bar "+ New project" button**: the architecture's earlier top-bar button is not in the confirmed set and has been removed from both documents **[A UX-A46: please confirm]**. Empty states that need to start a project (for example the search results page when nothing is saved) say **"Start a project"** and open **Home**, rather than adding a fifth entry point.

**Project switcher (C36) [D UXD10; details A UX-A41].** In the project header: "Projects › *Japanese Coffee* ▾". The menu lists recent projects, **All projects**, and **+ New project**. Choosing a project opens its Overview; **+ New project** opens the one-line creation (C2) and then the new project's Overview. Nothing is lost on switching because edits autosave. Not shown outside a project.

**Inline creation rules [D UXD4; UX-A28]**
- **New project:** one line ("What are you creating?"), same as C2; creates the project (title and brief seed) then completes the Save; the user **stays in place** and the toast names the new project with **Open**.
- **New collection:** one line (name); creates it, then completes the Save.
- **Never a dead end [D UXD4]:** the picker **always** contains the creation rows. A user with no projects and no Collections sees only "New project" and "New collection" and can save in one step.
- **Order:** create destination → save. If creation fails, nothing is created or saved. If creation succeeds but the save fails, the destination remains and the user retries the save.

### 1.7 Global workspace search [D UXD3, UXD7]
**Scope.** The top-bar search searches **only the user's own workspace**: **projects**, **collections** and **saved references**. It does **not** search the licensed provider (that is Explore and project Find) and is **not** visual or AI search.

**Presentation [D UXD7]: a dedicated results page, not a dropdown.**
- The top bar has one input (C34). **Submitting** (Enter or the search button) opens the **Search results page** (C35, route `/search?q=`, Arch §6.11). **No results dropdown, no as-you-type panel, no recent-search list.**
- The page shows the query (editable) and three stacked sections with counts: **Projects**, **Collections**, **References**. Each shows the first few matches (count placeholder) with **Show all**; empty sections are hidden.
- **Matching** is text only: project titles and brief text; Collection names and descriptions; reference **text notes**, credit/source notes, original filenames and, for provider images, creator and title where stored **[A UX-A44 defaults]**. **No filters, sorting options or saved searches** in MVP **[D UXD3]**.
- A **Reference** result shows thumbnail, Source Badge, the matching text and **"Used in"** (projects and Collections). Opening it shows **Reference Detail in a library view** ("Used in" links; **text notes are edited from within a project**) **[UX-A27 resolved as this default]**.
- Project result: title, brief excerpt, progress. Collection result: name and count.

**States**
| State | Behaviour |
|---|---|
| Empty input | Submitting an empty query does nothing (focus stays in the input) |
| Loading | Skeleton rows on the results page |
| Results | Grouped sections |
| **No results** | "Nothing in your workspace matches *query*." with **Find new images in Explore** |
| **Nothing saved yet** | "You haven't saved anything yet" with **Start a project** (opens Home) and **Explore** actions (no dead end) |
| Error | Inline error with Retry; query kept |

### 1.8 Notes, annotations and tags [D UXD2, UXD8]
- **Text notes only** in MVP: a **per-project note** on each reference (stored on the ProjectReference), **moodboard captions**, **section notes**, and an optional **credit/source note** on uploads.
- **Deferred:** region-based pins, drawing, comment threads, anything positioned on an image.
- **Custom tags are deferred [D UXD8].** The MVP organises references with **Collections**, **Moodboard sections**, **text notes**, and **basic filters**.
- **Basic filters [D UXD12]:** in **Saved references** (project) and Collection views, **Source** (All / Uploaded / [Provider]) and **Colour**. No other filters.
- **Colour filter behaviour [D UXD12; colour rule in 1.3]:**
  | Situation | Behaviour |
  |---|---|
  | Colour metadata exists for some or all items in view | Swatches built **only from available, permitted colour metadata**; selecting one shows only items with a matching colour |
  | Mixed set (some items lack colour data) | A note under the filter: "Colour filter covers *N* of *M* references". Items without colour data are **not matched** when a colour is selected; they are not an error |
  | **No item in view has colour metadata** (for example provider images where terms or the provider do not allow it) | The Colour filter is **hidden or disabled with a short explanation** ("Colour filtering isn't available for these images"); Source filtering and everything else are unaffected |
  | Colour data arrives later or is unavailable temporarily | Swatches update when data exists; no blocking state, no spinner on the grid |
  | Provider terms are unresolved (before provider evaluation) | Wireframes show **both variants** (available and unavailable); the product must work in the unavailable variant **[A18]** |
- Notes are plain text, autosaved with a visible state; a failed save keeps the text on screen with Retry.
- Notes are **not** sent to the AI and **do not make output stale** in MVP **[A UX-A22]**.

---

## 2. Audience model for all flows (one journey, two depths)

Both audiences [D12] walk the same F1–F10. Differences are **defaults and disclosure**, never separate screens.

| Principle | How it appears in the flows |
|---|---|
| Same navigation | C1 is identical for everyone; no mode switch (Arch R18) |
| Beginner defaults | Guided start (optional), example briefs, "Next step" button, one-tap **Save to *current project***, category chips, **Group for me**, plain-language insight headlines, default keep selections |
| Expert depth | Skip the guide, "Save to…" Collections, bulk selection, notes, source and colour filters, manual moodboard control, regenerate on selected references, **In design terms**, per-section direction edits, draft comparison with keep controls |
| Progressive disclosure | Optional brief fields collapsed; "Save to…" chevron; bulk actions in selection mode; "Show details" on insights; stepper collapsible |
| Overrides always available | AI proposals (grouping, insights, direction) are **drafts the user accepts, edits or discards** (Arch principle 2, UXD1, UXD9) |
| Plain language first | Everyday words first, professional terms second (Arch principle 6) |

---

## 3. Flows

### F1. First-time onboarding, authentication and Home

**1. Objective.** Get a new user into ATLAS and onto a clear first action without training; get a returning user back to work.

**2. Entry point.** Opening ATLAS with no active session → Login (Arch §6.1). Returning users with a session go straight to Home.

**3. User's intent.** "I want to try this / get back to my work." A newcomer may not know what a moodboard is; an experienced user wants to start immediately.

**4–5. Interaction and system response**
| # | User does | System responds |
|---|---|---|
| 1 | Opens ATLAS | If no session: Login card (name, tagline, one value line, legal links). No rail |
| 2 | Chooses **Create account** or **Log in** | Form for the chosen method **[A5: undecided]**. Flow below is method-agnostic |
| 3 | Submits credentials / identity | Validates; for new users creates the account and starts a session |
| 3a | *(If the method needs it)* completes verification | Verification-pending state **[A5]** |
| 4 | Lands on Home | **First-time state** (no projects): hero brief input (**New project** [D UXD10]), example brief chips, "How it works" (3 steps), **Take the guided start**. The top bar shows the **search box** (C34); submitting it with nothing saved leads to the "nothing saved yet" state of the results page (1.7) |
| 5a | Types an idea in the brief input and submits | → **F2** |
| 5b | Taps an example brief chip | Fills the brief input (editable); nothing submitted automatically **[R]** |
| 5c | Chooses **Take the guided start** | Guide layer (C4) over the real screens: write brief → find or upload → arrange → see insights. Skippable at every step |
| 5d | Dismisses "How it works" | Strip hidden; remembered in preferences |
| 5e | Opens **Explore** from the rail | → **F3** (global Explore: open-ended discovery with category chips; suggested searches belong to a project's Find **[D UXD14]**) |
| 6 | *(Returning user)* logs in | **Returning state:** recent projects ("Continue") prominent, guide hidden; the brief input still starts a **New project** |

**6. Decision points and alternatives**
- New vs existing user (step 2).
- First-time vs returning Home is determined by **no projects** plus the dismissal state in preferences (UX-A20).
- Returning landing: **Home** vs **last project** **[A UX-A13]**; recommendation: Home, with the last project first in "Continue".
- Guide: take, skip, or resume from the Overview stepper **[A UX-A20]**.

```mermaid
flowchart TD
  A["Open ATLAS"] --> B{"Signed in?"}
  B -- No --> C["Login screen"]
  C --> D{"New or existing user?"}
  D -- New --> E["Create account, method per A5"]
  D -- Existing --> F["Log in"]
  E --> V{"Verification needed? (A5)"}
  V -- Yes --> W["Verification pending"]
  W --> G["Session started"]
  V -- No --> G
  F -- OK --> G
  F -- Fails --> X["Inline error with retry"]
  X --> C
  B -- Yes --> G
  G --> H{"Has any project?"}
  H -- No --> I["Home first-time state"]
  H -- Yes --> J["Home returning state"]
  I --> K{"First choice"}
  K -- "Type brief or pick example" --> L["F2 Create project"]
  K -- "Guided start" --> M["Guide layer over F2 to F8"]
  K -- "Explore first" --> N["F3 global Explore"]
```

**7. Success state.** Signed in on Home with one obvious next step; account and session exist; first-run state recorded.

**8. Error and recovery**
| Situation | User sees | Recovery |
|---|---|---|
| Invalid credentials | Inline message at the field, no account-existence leak **[R]** | Retry; recovery path per A5 |
| Account already exists (sign-up) | "That account already exists. Log in instead." | Switch to Log in |
| Verification expired or failed [A5] | "That link no longer works" + resend | Resend |
| Auth service unavailable | "We can't sign you in right now. Try again shortly." | Retry |
| Home data fails to load | Hero brief input still works; "Continue" row shows inline error | Retry the row |
| **Session expires mid-task** | Re-authentication prompt that **preserves unsaved input** (UX-A18) | Sign in and continue |

**9. Components.** Login card, C1, C2, C3, C4, C26, C29, C25, C34, C35 (via search).

**10. Dependencies.** S1 (A5); S2 (recent projects); S8 (guide state); S10 (search, empty state).

**Audience depth.** Newcomers: examples, "How it works", guided start. Experienced: ignore all of it.

---

### F2. Create a project and enter a creative brief

**1. Objective.** Turn one sentence of intent into a project with a usable creative brief.

**2. Entry point [D UXD11].** Exactly four: (a) **Home** brief input (C2); (b) the **project switcher** "+ New project" in a project header (C36); (c) the **Projects page** "+ New project" (Arch §6.4); (d) **inline "New project"** in the Save destination picker (1.6) in Explore, Collection "Add to project", or "Upload instead". No top-bar button (UX-A46).

**3. User's intent.** "Start work on *a premium Japanese-inspired coffee brand*."

**4–5. Interaction and system response**
| # | User does | System responds |
|---|---|---|
| 1 | Types the idea and submits (Home), or picks "+ New project" (project switcher or Projects page) and types in the one-line field, or uses inline creation from a picker | Validates non-empty; creates Project and CreativeBrief; derives the **title from the text** (editable). From a picker: also completes the pending Save and **stays in place** (1.6) |
| 2 | — | (Entries a–c) opens **Project Overview**: brief pre-filled, stepper shows step 1 done, **Next: find inspiration** highlighted, progress "0 of 6 usable references" (C38); guide continues if active. (Entry d) toast "Saved to *new project*" with **Open** |
| 3 | Reads / edits the brief on Overview | Brief form (C6): description required; optional fields **collapsed** with plain-language hints. Autosaves with a visible "Saved" state and updates the brief **edit marker** **[UX-A4]** |
| 4 | *(Optional)* expands optional fields | Fields appear with hints |
| 5 | *(Optional)* chooses **Suggest searches** (on Overview or in Find's initial state) | If AI has not yet been explained, the disclosure (C30) is **already shown inline beside the button**, so pressing it confirms and proceeds **[D UXD16]**. Generates 3–5 **visual phrases** (e.g. *ceramic pour-over coffee*, *washi paper packaging*, *soft natural light interior*); no isolated generic words such as "japanese" or "coffee". Each is **validated** against the image search; zero-result phrases are replaced by a broader alternative or dropped **[D UXD17]**. The validated chips (C7) feed this project's Find |
| 6 | Taps a chip or **Next: find inspiration** | → **F3** (project **Find**, scoped to this project) |
| 7 | *(Later)* edits the brief | Saves; existing insights and direction become **stale** (**[D UXD1]**, 1.4); nothing is overwritten |

**6. Decision points and alternatives**
- Use **Suggest searches** or skip and type queries in F3.
- Fill optional fields now or later; nothing blocks the next step.
- Accept the AI disclosure or decline: declining only removes AI-assisted suggestions.
- Rename the project any time from the header.
- A project created inline from a picker has a **minimal brief** (the one line); the user completes it on Overview.

**7. Success state.** A project exists, its brief is saved, and the user sees suggestion chips or a clear "Find inspiration" next step.

**8. Error and recovery**
| Situation | User sees | Recovery |
|---|---|---|
| Blank input | Inline hint ("Tell us a little about what you're creating") | Type and resubmit |
| Project creation fails | Banner with Retry; typed text kept; **nothing saved** if it was an inline creation | Retry |
| Inline creation succeeded, save failed | Toast "Project created. Saving the image failed. Retry" | Retry the save |
| Brief autosave fails | "Not saved. Retry" next to the field; text kept | Retry |
| Suggestions fail or AI unavailable | "Couldn't suggest searches right now" + Retry | Continue manually; **not blocked** |
| **No suggestion can be validated** | "We couldn't find images for the ideas in your brief yet. Try your own search or upload images." Search bar and **Upload** | Type a query or upload **[D UXD17]** |
| **Provider unavailable during validation** | Suggestions shown with an **"Unchecked"** label; the provider-unavailable banner explains why | Retry later, upload **[D UXD17]** |
| AI disclosure declined | Suggest button explains it needs AI | Accept later or skip |

**9. Components.** C2, C3, C5, C6, C7, C11 (inline creation), C12, C25, C26, C30, **C36**.

**10. Dependencies.** S2 (Project, CreativeBrief with **edit marker**, UX-A4); S7 for suggestions (A2); S8 (consent).

**Audience depth.** Newcomers: free text only. Experienced: structured fields, skip suggestions, create from the switcher.

---

### F3. Explore inspiration: categories, brief suggestions and search

**1. Objective.** Help the user find relevant licensed images quickly, either through **open-ended discovery across ATLAS (Explore)** or **for the active project's brief (project Find)** **[D UXD14]**.

**2. Entry point.**
- **Explore** (rail): the **global** discovery surface **[D UXD3]**.
- **Project Inspiration → Find**: **scoped to the current project** **[D UXD3, UXD5]**. Reached from the Inspiration tab, Overview **Next: find inspiration**, or a suggestion chip from F2.

**3. User's intent.** "Show me images that fit this brief" or "browse broadly" or "I know what I'm looking for."

**What differs between the two entry points**
| | **Explore (global)** | **Project Find (scoped) [D UXD5]** |
|---|---|---|
| **Purpose [D UXD14]** | **Open-ended visual discovery across ATLAS.** Subtitle: "Browse and search images. Not tied to a project." | **Inspiration for this project.** Header: "Find images for *Japanese Coffee*", with the brief shown in one line |
| Initial content | **6–8 broad visual category chips (C32), neutral placeholders until a provider is selected [D UXD6]**. **No brief-based suggestions [D UXD14]**; if the user has projects, a quiet link "Searching for *most recent project*? Open Find" goes to that project's Find. No projects: categories only (no invented examples) | **Validated suggested searches (C7) from this project's brief [D UXD17]**, the search bar, and **threshold progress (C38)**. Categories are not shown **[UX-A24, adopted default]** |
| Default Save destination | None; the user picks (1.6) | **This project** (one tap) [D UXD4, UXD10] |
| Saved-item awareness | A tile shows "Saved" if the image is in one of the user's projects or Collections **[A]** | **"Already saved" row (C37)** above the provider results, plus "Saved" on tiles already in **this project** |
| Upload | "Upload instead" → destination picker → that destination's Upload view | **Upload** mode in the same segmented control |

**"Scoped to the current project" [D UXD5]** means: **project context** (the project's name and brief), **suggestions** from its brief, and **this project as the default save destination**. It does **not** restrict or filter the provider's results by what the project contains. Separately, **search may still surface relevant saved references**: when the typed query text matches saved references **of this project** (using the same text fields as global search, 1.7), a compact **"Already saved in this project"** row (C37) appears above the provider results, each item opening Reference Detail. It is a convenience, not a second search UI, and is capped to a few items **[A UX-A40 defaults: this project's references only; text match only; a handful shown]**. Whole-workspace lookups use global search (1.7).

**Categories [D UXD6].** **6–8** broad visual categories appear in **Explore only**. Choosing one runs a category browse; typing a query searches broadly and clears the category. There is a single search input and **no category-plus-query combination, no sort and no advanced query syntax** **[D UXD3, R]**. Wireframes show **neutral placeholder chips ("Category 1" to "Category 8")**. The real names, and how each maps onto the provider (a provider may have no category concept), are decided when a provider is selected (A1); this does not block wireframing.

**4–5. Interaction and system response**
| # | User does | System responds |
|---|---|---|
| 1 | Opens Explore or project Find | **Initial state** (never a blank grid): see table, plus **Upload instead** and the "Images from [Provider]" label **[configured name; A1/A20]**. In Find, if suggestions have not been generated yet, **Suggest searches** is offered with the AI disclosure inline the first time **[D UXD16]** |
| 2 | Taps a category (Explore), a suggestion chip, or types a query | Loading skeletons (C27); in project Find, the "Already saved" row is computed from this project's saved references |
| 3 | — | **Results**: image grid (C9) with filters the provider supports (C8). Project Find: **C37** above the grid when there are matches. Tile hover/focus: Source Badge and the **Save control (C11)**. Project Find: each save updates **C38** ("4 of 6 usable references") **[D UXD18]** |
| 4 | Applies filters (experienced) | Re-queries; only supported filters shown |
| 5 | Scrolls / requests more | Next page loads; at the end: "That's all we found for this search" |
| 6 | Opens an image | **Reference Detail** in provider-preview form → **F5**. Opening an "Already saved" item opens its full Reference Detail |
| 7 | Chooses **Upload instead** (Explore) | Destination picker ("Where should these images go?") → **F4** in the chosen destination |

```mermaid
flowchart TD
  S["Open Explore or project Find"] --> I{"Category, chip or query chosen?"}
  I -- No --> E["Initial state"]
  I -- Yes --> L["Loading skeletons"]
  E -->|"category, chip or typed query"| L
  L --> R{"Provider outcome"}
  R -- Results --> G["Result grid, plus Already saved row in project Find"]
  R -- "Zero results" --> N["No results, broaden terms or Upload"]
  R -- "Rate limited" --> T["Busy message with Retry"]
  R -- Unavailable --> U["Unavailable banner, Upload still works, Retry"]
  R -- "Other error" --> X["Error with Retry, query kept"]
  G --> P{"More pages?"}
  P -- Yes --> L2["Load next page"]
  L2 --> G
  P -- No --> Z["End of results message"]
  T --> L
  U --> L
  X --> L
```

**6. Decision points and alternatives**
- Category vs suggestion vs typed query; filter or not.
- No results → **validated alternatives**: a broader version of the query and, in Find, the validated suggested searches; or **Upload** **[D UXD17]**. (In project Find, the "Already saved" row may still show matches even when the provider returns none.)
- Provider unavailable → **Upload** (always available) or retry later **[Arch R21]**; the "Already saved" row still works because it reads saved data, not the provider.
- **Provider outcomes never change AI staleness** [D UXD1].
- Global (Explore) vs scoped (project Find): scoped saves go to the project directly; global saves use the picker.

**7. Success state.** The user sees relevant provider images with source information and saves at least one (continues in F5), or finds what they already have in the project.

**8. Error and recovery**
| Situation | User sees | Recovery |
|---|---|---|
| **No results** | "No images found for *query*." **Alternatives known to return results [D UXD17]**: a broader query (fewer words) and, in Find, validated suggested searches; **Upload your own images** | Tap an alternative, edit the query, or upload |
| **Provider unavailable** | Banner: "Image search is temporarily unavailable." Rest of the project works; **Upload** prominent; **Retry**; "Already saved" row still shown | Retry; upload; saved references and AI output **unaffected** |
| **Provider rate-limited** | "Search is busy. Try again in a moment." Existing results stay | **Manual Retry**, no hidden retry loop **[R, UX-A12]** |
| Transient network/other error | Banner with Retry; **query kept** | Retry |
| Next-page load fails | Inline "Couldn't load more" with Retry | Retry |
| Offline | Banner | Reconnect then Retry |
| Filter unsupported by the provider | Filter simply not shown [Arch §3.6] | — |
| Category returns nothing or has no mapping | Same as no results | Choose another path |

**9. Components.** C1, C7, C8, C9, C10, C11, C16 (preview), C25, C26, C27, C12, **C32** (Explore only), **C37** (project Find only).

**10. Dependencies.** **S5 (provider adapter; unselected, A1)** with normalised states; category-to-provider mapping (A1); S2 (brief for suggestions); S3 and S10 for the "Already saved" row; **S7 for suggested searches (A2)**; S5 also for **suggestion validation** (counts toward rate limits, A10) **[D UXD17]**.

**Audience depth.** Newcomers: tap a category or suggestion and save. Experienced: query directly, filter, "Save to…" Collections.

---

### F4. Upload personal images

**1. Objective.** Let users bring their own images into a project or Collection reliably, with clear per-file feedback.

**2. Entry point.** **Project Inspiration → Upload**; **Collection → Upload to Collection**; **Upload instead** from Explore states (through the destination picker, 1.6).

**3. User's intent.** "I already have photos and screenshots I want to include."

**4–5. Interaction and system response**
| # | User does | System responds |
|---|---|---|
| 1 | Opens Upload | **Empty state:** drop zone with plain explanation, accepted formats and size limits **[A14]**. The destination is stated ("Adding to *Japanese Coffee*") **[D UXD10]** |
| 2 | *(From Explore "Upload instead")* | **Destination picker** first (existing projects/Collections; inline **New project** / **New collection**), the user taps one row, then that destination's Upload view opens |
| 3 | Drops or picks one or more files | Files appear in the queue |
| 4 | *(First upload only)* | **Rights confirmation** (C14): "I have the right to use these images in my project." Cancel discards the selection **[wording A14; cadence UX-A9]** |
| 5 | Confirms | Files proceed; each shows its own status |
| 6 | Keeps working inside ATLAS | Uploads **continue**; a queue indicator persists **[UX-A14]** |
| 7 | — | Per file: validate → check duplicates → upload → process (thumbnail, colours) → **Added** |
| 8 | Views the result | New references appear in **Saved references** (project) or the Collection with Source Badge **Uploaded**; toast "5 images added to *Japanese Coffee*" with **Undo** and **Open**; in a project, **C38** updates ("5 of 6 usable references") **[D UXD18]** |
| 9 | *(Optional)* adds a credit/source note | Stored on the reference [Arch §3.3] |

```mermaid
stateDiagram-v2
  [*] --> Selected
  Selected --> Rejected : unsupported format or too large
  Selected --> Checking : passes checks
  Checking --> Duplicate : image already known
  Checking --> Uploading : new image
  Uploading --> Processing : bytes received
  Uploading --> Failed : network or server error
  Processing --> Added : record and thumbnail created
  Processing --> Failed : processing error
  Failed --> Uploading : Retry
  Duplicate --> Linked : link to project or collection
  Rejected --> [*]
  Added --> [*]
  Linked --> [*]
```
*If only colour extraction fails, the file still becomes **Added** with "colours unavailable".*

**6. Decision points and alternatives**
- Destination: current project (default inside a project), current Collection (inside a Collection), or the picker (from Explore) **[D UXD10]**.
- Rights confirmation: once; wording, scope and legal review open **[A14, UX-A9]**.
- Duplicates: **no copy is ever created** [Arch §3.5]:
  | Case | Result |
  |---|---|
  | Already in **this project** | "Already in this project". Nothing added |
  | In the user's **library** but not this project | "Already in your library. Added to this project" (a link) |
  | Already in this **Collection** | "Already in this Collection" |
- Optional credit note.
- **Added references make existing AI output stale** in a project **[D UXD1]**.

**7. Success state.** Each accepted file appears as an **Uploaded** reference in the stated destination with thumbnail and colours; the user sees an accurate summary of every file.

**8. Error and recovery** *(EC7–EC10)*
| Situation | User sees | Recovery |
|---|---|---|
| **Unsupported format** (incl. unreadable/corrupt) | Per-file: "*name* isn't a supported image type. Supported: [list]" **[A14]** | Remove it; others proceed |
| **Too large** | Per-file: "*name* is larger than [limit]" **[A14]** | Resize and re-add; others proceed |
| **Duplicate** | Neutral info row | None needed |
| **Upload failed** | Row marked failed with **Retry** | Per-file Retry or "Retry all failed" |
| **Partial batch** | "4 of 5 added" + **Review** queue with reasons | Retry individually |
| Rights confirmation cancelled | Nothing uploaded | Start again |
| Too many files at once **[A14]** | Message naming the limit | Add the rest later |
| Tab closed/reloaded mid-upload | Warning before leaving **[UX-A14]**; unfinished files are not added | Re-add |
| Destination creation fails (inline) | "Couldn't create *name*." Retry; files stay selected | Retry |
| Storage limit reached **[A3, A10]** | "You've reached your storage limit" **[if limits exist]** | Undecided |

**9. Components.** C13, C14, C11 (picker), C10, C12, C15, C25, C26.

**10. Dependencies.** S4 (limits A14, A3); S3 (`content_hash` dedupe, `rights_confirmed_at`); S6 (colours); moderation/takedown **[A15]**.

**Audience depth.** Newcomers: drop files. Experienced: bulk upload, credit notes, per-file retry.

---

### F5. Discover and save licensed-provider images

**1. Objective.** Let users examine a provider image's source and usage information and save it to **one explicit destination** with that information preserved.

**2. Entry point.** A result tile in F3 (Explore or project Find).

**3. User's intent.** "This looks right; keep it. And is it okay to use?"

**4–5. Interaction and system response**
| # | User does | System responds |
|---|---|---|
| 1 | Hovers/focuses a tile | Source Badge (**[Provider]**) and the **Save control** appear, labelled with its destination (project Find: "Save to *Japanese Coffee*"; Explore: "Save") |
| 2 | Opens the image | **Reference Detail** (preview form): large image; Source Badge; **attribution line**; **source link**; **usage panel** (licence name/link, restrictions as supplied; "Check the licence before using this image outside this project"); colours if available |
| 3a | **Project Find:** presses **Save** | Saves to **the current project** directly; toast "Saved to *Japanese Coffee*" with **Undo** and **Open** |
| 3b | **Project Find:** chooses **Save to…** | Picker limited to existing **Collections** plus inline **New collection** |
| 3c | **Explore:** presses **Save** | **Destination picker** (projects, recent first; Collections; inline **New project** / **New collection**). The user **taps one row**; there is **no preselected default** [D UXD10] |
| 4 | Undoes, or keeps browsing | Undo removes the link (and the Reference if newly created and unused, after the grace period) |
| 5 | Saves the same image again | Tile shows "Saved". Same destination: "Already saved to *destination*". Different destination: a link is added, **no copy** |
| 6 | *(Experienced)* opens Saved later | Sees the item with Source Badge and usage state; adds a **text note** [D UXD2] |

**What is stored at save [R, Arch §3.3/§3.5].** The provider's normalised metadata **snapshot** and asset identity; the image is **referenced, not copied**, unless the provider's terms allow caching **[A1, A3, A18]**.

**6. Decision points and alternatives**
- Default destination (project) vs "Save to…" a Collection; in Explore, always choose.
- No project or Collection exists: the picker still works (inline creation) **[D UXD4]**.
- Missing licence/attribution information: **save is still allowed**, with **"Usage information not provided. Check the source before using this image."** ATLAS never presents an image as "cleared" **[Arch R20]**.
- Already saved: no-op with a message.
- Dominant colours may be **unavailable** for provider images **[A1, A18, unresolved until provider evaluation]**; tiles, the Colour filter and palette strips treat this as normal (colour rule, 1.3; filter behaviour, 1.8).
- **Saving to a project makes existing insights and direction stale** [D UXD1].

**7. Success state.** The image is in the stated destination with source, attribution and usage information intact, labelled with the provider, removable with Undo, and the user saw exactly where it went.

**8. Error and recovery**
| Situation | User sees | Recovery |
|---|---|---|
| Save fails | "Couldn't save to *destination*. Retry"; tile stays unsaved | Retry |
| Inline destination created, save failed | "*Name* was created. Saving the image failed. Retry" | Retry |
| Inline destination creation fails | "Couldn't create *name*." Nothing saved | Retry |
| Provider metadata incomplete | Saved with "usage information missing" marker | **View at source** |
| Image can't display later (provider removed it) | "No longer available from [Provider]" with metadata kept [Arch §3.5] | Keep or remove. Counts as a **permanent** change for staleness **[A UX-A21]** |
| Provider unavailable at detail open | Detail opens with data from the result; preview may be a placeholder | Retry the image load. **No stale effect** |
| Attribution/branding rules unknown | Generic layout **[A20]** | Adjust after A1 |

**9. Components.** C9, C10, C11, C12, C16, C25, C26.

**10. Dependencies.** S5 (metadata, asset identity); S3 (dedupe on `(provider_key, provider_asset_id)`); S6 (colours, A18); S2 (project creation for inline destination); **A1, A18, A20**.

**Audience depth.** Newcomers: tap **Save**. Experienced: read the full usage panel, save to Collections, add notes.

---

### F6. View and manage saved references

**1. Objective.** Let users see, understand and curate everything saved to a project, whatever the source, **without tags**, using Collections, notes and basic filters.

**2. Entry point.** **Project Inspiration → Saved references**; Overview ("N saved references"); Collection detail (F11); a **Reference** result on the search results page (1.7).

**3. User's intent.** "What have I collected? Tidy it, understand it, remove what doesn't fit."

**4–5. Interaction and system response**
| # | User does | System responds |
|---|---|---|
| 1 | Opens Saved references | Grid of **all** references collected for the project (mixed sources) with Source Badges and an **"On the moodboard"** marker on placed items; label "Saved references (n)"; subtitle "Everything you've collected for this project. Arrange your favourites on the Moodboard." **[D UXD15]**; **C38** until the threshold is met. **Empty state** if none |
| 2 | Uses the **basic filters** [D UXD8, UXD12] | **Source** (All / Uploaded / [Provider]) and **Colour**. Colour uses **only available, permitted colour metadata** (1.8): hidden or disabled with an explanation when none exists, "covers *N* of *M*" when mixed; items without colour data are simply not matched. Grid updates |
| 3 | Opens a reference | **Reference Detail** (full form): image, Source Badge, attribution, source link, usage panel, colours, **text note** (project-specific), "Used in", actions. **No tags, no region pins [D UXD2, UXD8]** |
| 4 | Adds/edits a note | Saved to the project's link (ProjectReference). Notes differ per project; **no stale effect** [A UX-A22] |
| 5 | Presses **Add to Collection** | Picker limited to **Collections** with inline **New collection** (1.6): the user taps one row; link created, no copy; toast "Added to *Collection*" with **Undo** |
| 6 | Enters **selection mode** (experienced) | Bulk toolbar (C17): add to Collection, remove from project |
| 7 | Removes a reference from the project | See **removal rule** below |
| 8 | Presses **Go to Moodboard** | → **F7** |

**Organising without tags [D UXD8].** Group by **Collections** (cross-project), **Moodboard sections** (per project), **notes**, and the **Source** and **Colour** filters. There is no tag field, tag filter or tag management anywhere in the MVP.

**Removal rule [R, Arch §7.3].** Removing from a project deletes the **ProjectReference**; the underlying Reference stays if it is in any other project or Collection (uploads are cleaned up after a grace period when unreferenced **[A3]**). Per [D UXD1], a removal makes existing insights and direction **stale**; they are **not changed or deleted**.
```mermaid
flowchart TD
  R["User removes a reference from the project"] --> U{"Used on the moodboard or cited by insights or direction?"}
  U -- No --> D1["Remove immediately and show Undo toast"]
  U -- Yes --> C["Confirm dialog lists the consequences"]
  C -- Cancel --> K["Nothing changes"]
  C -- Confirm --> D2["Remove ProjectReference"]
  D2 --> M["Remove its moodboard items"]
  D2 --> S["Mark insights and direction stale, evidence shows source removed"]
  M --> T["Toast with Undo"]
  S --> T
  D1 --> T
  T -- "Undo within window" --> Z["Restore link and board items, recompute staleness"]
  T -- "No undo" --> E["Orphaned upload cleaned up after grace period (A3)"]
```

**6. Decision points and alternatives**
- Source and colour filters; selection mode vs single actions.
- Remove: immediate (unused) vs confirm (used) **[UX-A8: undo window]**.
- Add to Collection vs keep only in project.

**7. Success state.** The user sees exactly what is in the project, where each item came from, and what is known about its usage, and can tidy it without breaking other work.

**8. Error and recovery** *(EC1, EC14)*
| Situation | User sees | Recovery |
|---|---|---|
| **Empty** | "No saved references yet. Everything you find or upload for this project is kept here." with **Find images**, **Upload**, and (newcomers) one line on why references matter **[D UXD15]** | Take an action |
| **Loading** | Grid skeletons | — |
| Load error | Banner with Retry | Retry |
| **Provider image no longer available** | Placeholder "No longer available from [Provider]"; metadata, notes, colours kept | Keep or remove. Insights flagged stale **[A UX-A21]** |
| **Provider image fails to load temporarily** | Placeholder with Retry on the tile | Retry. **No stale effect** [D UXD1] |
| Usage information missing | Marker on tile and in detail | Check the source |
| Note save fails | "Couldn't save" + Retry; text kept | Retry |
| Bulk action partially fails | "3 of 4 done" with details | Retry failures |
| Filter yields nothing | "No references match this filter" + Clear | Clear |
| **Colour metadata unavailable** (provider images; terms or provider do not allow it) | Colour filter hidden or disabled with "Colour filtering isn't available for these images"; Source filter and grid unaffected; **no error** | Use Source filter, notes, Collections |
| **Colour data only for some items** | "Colour filter covers *N* of *M* references" | None needed |
| **Below threshold** | C38: "*N* of 6 usable references", **What counts?** and why more are needed **[D UXD18]** | Find or upload more |
| Threshold reached | Gentle nudge "You have 6 usable references, enough to start. Adding more usually helps." with **Go to Moodboard** **[D UXD18]** | Follow or ignore |

**9. Components.** C15, C10, C16, C17, C11, C12, C28, C25, C26, C27.

**10. Dependencies.** S3 (cascade rules); S5 only for availability; S6 (colour metadata for the Colour filter: **available and permitted only**; provider images depend on A18 and **stay unresolved until provider evaluation**); S2 (moodboard items; insight/direction snapshots for the consequence preview and staleness).

**Audience depth.** Newcomers: look, open, remove one by one. Experienced: filters, notes, bulk actions, Collections.

---

### F7. Organise references into a moodboard

**1. Objective.** Let users **select** saved references and **arrange them into sections**, with as much or as little help as they want **[D UXD15]**. The Moodboard holds a chosen subset; Saved references keep everything.

**2. Entry point.** **Moodboard** tab; Overview **Next: organise your moodboard**; **Go to Moodboard** from Saved.

**3. User's intent.** "Make sense of what I've collected." Newcomers want help; experienced users want control.

**4–5. Interaction and system response**
| # | User does | System responds |
|---|---|---|
| 1 | Opens Moodboard | Subtitle "Choose saved references and arrange them into sections." **No saved references** → "Your moodboard is built from saved references. Save some first." with Find/Upload; **saved references, empty board** → "Not on the board yet" tray full, "Your moodboard is empty. Choose saved references and arrange them into sections, or let Group for me suggest sections."; **populated** → board with "*N* of *M* saved references on the board". If AI has not yet been explained, the explanation (C30) is shown **inline beside Group for me**, before it is pressed **[D UXD16]** |
| 2a | Chooses **Group for me** | Grouping starts directly (the disclosure, if needed, was already shown inline; **no dialog interrupts organising [D UXD16]**). Progress, then a **proposal** (C19) of sections and members. **Nothing is applied yet** |
| 2b | Reviews the proposal | **Accept** (applies), **Edit** (rename, move items first), or **Discard** |
| 3 | *(Manual)* adds a section | New named section; rename inline |
| 4 | Drags a tile into a section | Moves the MoodboardItem. Keyboard alternative: **Move to section…** menu **[R, accessibility]** |
| 5 | Reorders within a section | Positions update |
| 6 | Adds a caption or section note | **Text only** [D UXD2]; saved automatically |
| 7 | Deletes a section, or uses **Remove from board** on a tile | Items return to the **"Not on the board yet"** tray with Undo; they **stay in Saved references** ("Removed from the board. Still saved in the project.") **[D UXD15]** |
| 8 | Toggles source badges on tiles | Shown/hidden **[Arch §6.7]** |
| 9 | Saves a new reference elsewhere, returns | It appears in the **"Not on the board yet"** tray; only project references can be placed **[D: Arch §7.3]** |
| 10 | Done | Overview marks "organise" done once at least one section contains items **[R]**; skipping is always allowed |

**6. Decision points and alternatives**
- **Group for me** vs manual build (or accept then adjust).
- New image on the board: it must first be saved to the project (Find/Upload) **[D]**.
- Skip the moodboard and go straight to insights (F8).
- Minimum references for **Group for me** **[A UX-A7]**.
- **Moodboard changes do not make AI output stale** **[A UX-A22]**.

**7. Success state.** Every reference the user cares about sits in a named section in an order they chose or accepted, or the user has deliberately skipped the step.

**8. Error and recovery** *(EC1, EC14)*
| Situation | User sees | Recovery |
|---|---|---|
| **No saved references** | "Your moodboard is built from saved references. Save some first." + Find/Upload **[D UXD15]** | Go to F3/F4 |
| **Empty board** | "Your moodboard is empty. Choose saved references and arrange them into sections, or let Group for me suggest sections." plus **Group for me** (AI explanation inline if not yet seen) | Either path |
| Group-for-me running | Progress; board stays interactive | Wait or build manually |
| **Group-for-me fails** | "Couldn't group these right now" + Retry; board and tray untouched | Retry or manual |
| AI disclosure declined | Group for me explains it needs AI; manual path unaffected and **never interrupted** **[D UXD16]** | Accept later or manual |
| Drag/drop unusable | Keyboard **Move to section…** | Use the menu |
| **Reference removed from the project while on the board** | Tile disappears **with Undo** ("1 image removed from this project") | Undo restores it to its section |
| Reference image unavailable | Placeholder with title/credit; position kept | Keep or remove |
| Board save fails | "Changes not saved" + Retry; arrangement kept on screen | Retry |

**9. Components.** C18, C19, C10, C12, C28, C25, C26, C30, C16.

**10. Dependencies.** S2 (Moodboard, Sections, Items → **ProjectReference**, same-project integrity [D: Arch §7.3]); S3; S7 for **Group for me** (A2); S6 for the palette strip (available, permitted colour data only; items without it are omitted and the strip says "based on N of M").

**Audience depth.** Newcomers: **Group for me**, drag, done. Experienced: manual sections, order, captions, badges.

---

### F8. Generate, update and review AI insights

**1. Objective.** Show the user what their references have in common, in plain language, with evidence they can inspect and override; keep it current **without ever silently replacing what they have**.

**2. Entry point.** **AI Insights** tab; Overview **Next: generate insights**, **Update insights** or **Review draft**; the stale banner.

**3. User's intent.** "What do these references say? Is there a pattern I'm missing?" and later "My references changed. Update this, but don't lose what I had."

**4–5. Interaction and system response**
| # | User does | System responds |
|---|---|---|
| 1 | Opens AI Insights | Determines state: **not generated** / **blocked** / **generating** / **current** / **stale** / **draft waiting** (1.4, 1.5) |
| 2 | *(Not generated)* reads the explanation | Plain-language "what this does" + **Generate insights**; if AI has not yet been explained, the disclosure is shown inline above the button **[D UXD16]** |
| 2b | *(Blocked)* | C38 in the blocked panel: "*N* of 6 usable references", **what counts as usable**, **why more are needed** ("ATLAS looks for patterns across your references; with fewer than 6 it can't tell a pattern from a one-off"), exclusions if any, links to Find and Upload **[D UXD18]** |
| 3 | *(Optional, experienced)* selects a subset | "Analyse selected" [Arch §2.5] |
| 4 | Presses **Generate** | Progress "Looking at *N* references…"; may navigate away |
| 5 | — | **First generation becomes Current** directly: cards (C20) by type (recurring ideas, main colours, look and feel, gaps); header "Based on *N* references · generated *time*"; palette strip and **main colours from available, permitted colour data only** (if none exists, that card is omitted with a short note; colour rule 1.3) |
| 6 | Reads a card | **Plain-language headline** first; evidence thumbnails with Source Badges |
| 7 | Expands **In design terms** | Professional detail (per card; a Settings preference can default it open) |
| 8 | Opens an evidence reference | Reference Detail (F6) |
| 9 | **Pins**, **dismisses** or **edits** a card | Pinned stays on top; dismissed is excluded from direction; edited is marked "edited by you" |
| 10 | *(Later)* sees the **stale banner** (C31) | Lists reasons (**brief or saved references changed**, 1.4). Current stays fully readable. Offers **Update insights** |
| 11 | Presses **Update insights** (or **Regenerate** on a current set) | If a draft is already waiting: "Replace the waiting draft?" Otherwise generates a **Draft**, **persisted**; **Current is untouched** [D UXD1, UXD9] |
| 12 | Opens the **draft review** (C33) | The user switches between **Current** and **Draft** to compare. Draft is labelled "Draft. Not your current version yet". Draft cards are read-only; evidence can be opened |
| 13 | Reviews **"From your current version"** | Lists Current's **edited** and **pinned** insights, each with a **Keep** control **on by default** [D UXD9, 1.5 rule 6] |
| 14a | Chooses **Accept new version** | Draft insights **plus kept items** become **Current**; the former Current becomes **Previous** (kept, viewable). Staleness is recomputed. The direction shows "Insights changed" **[UX-A34]** |
| 14b | Chooses **Discard draft** | Current unchanged; staleness recomputed (may still be stale) |
| 15 | Presses **Create direction** | → **F9** |

```mermaid
stateDiagram-v2
  [*] --> NotGenerated
  NotGenerated --> Blocked : too few usable references
  Blocked --> NotGenerated : more usable references
  NotGenerated --> Generating : Generate
  Generating --> Current : success
  Generating --> Failed : error
  Generating --> Partial : some insight types fail
  Failed --> Generating : Retry
  Partial --> Generating : Retry missing parts
  Current --> Stale : brief or references change
  Current --> DraftGenerating : Regenerate
  Stale --> DraftGenerating : Update insights
  DraftGenerating --> DraftReady : draft created and persisted
  DraftGenerating --> Current : failed, current kept, staleness recomputed
  DraftReady --> Current : Accept new version, staleness recomputed
  DraftReady --> Current : Discard draft, staleness recomputed
```
*Stale is computed from the snapshot (1.4); the diagram shows the user-visible state. A transient provider outage does not move Current to Stale. `DraftReady` persists across sessions until the user decides.*

**6. Decision points and alternatives**
- Generate on all references vs a selected subset (experienced).
- **Exclusions:** if provider images may not be analysed **[A2, A18]**, they are listed as **"excluded from analysis"** with the reason and the usable count falls; if all references are excluded the state is **Blocked** with an **Upload** suggestion.
- **Update vs keep:** the user may ignore the stale banner indefinitely; Current stays usable.
- **Accept vs discard** the draft; **Keep** controls decide which of the user's edited or pinned insights survive; one pending draft at a time.
- Cancel an in-progress generation **[UX-A16]**.
- Dismissing/restoring insights on Current changes what the direction may use **[UX-A34]**.

**Limitations specific to this flow** (full list in 1.5): dismissals are not carried into a draft (L2); kept insights can cite removed references (L3); draft cards are read-only (L5); no merging inside an insight (L1).

**7. Success state.** The user sees a labelled, evidence-linked set of insights they understand, has adjusted what they wanted, and can proceed to F9. After an update, the user has **explicitly accepted** the new version, **kept their edits where they chose to**, and still has the previous version.

**8. Error and recovery** *(EC2, EC3, EC11, EC12, EC13, EC14, EC16)*
| Situation | User sees | Recovery |
|---|---|---|
| **Not generated** | Explanation + Generate | Generate |
| **Loading** | Progress panel; page usable | Wait / navigate away; state persists |
| **Insufficient usable references** | Blocked panel with C38 ("*N* of 6 usable references", what counts, why) and links **[D UXD18]** | Add references (F3/F4) |
| **AI generation failure (first generation)** | "We couldn't generate insights this time." + **Retry**; references untouched | Retry |
| **AI failure while drafting** | "We couldn't create an updated draft." Current untouched and still readable | Retry |
| **Partial failure** | Successful cards shown; failed types "Couldn't generate: *type*" + **Retry missing** | Retry missing |
| **AI unavailable / disclosure declined** | Explains AI is required; the rest works | Accept later |
| **Usage limit reached [A10]** | "You've reached your analysis limit" **[if limits exist; UX-A17]** | Undecided |
| **Brief or saved references changed after generation** | **Stale banner** with reasons; Current readable; **Update insights** | Update (draft), or ignore |
| **Evidence removed** | Thumbnail shows "source removed"; insight stays; stale banner | Update, edit or dismiss |
| **Evidence image permanently unavailable** | Placeholder with metadata; stale reason **[A UX-A21]** | Update or keep |
| **Transient provider outage** | Placeholders may appear; **not stale** [D UXD1] | Reload later |
| **Draft waiting** | Overview and tab show "Draft ready to review" (it persists) | Review, accept or discard |
| **Draft made before later changes** | Label "Made before your latest changes" **[A UX-A36]** | Accept anyway, discard, or update again |
| **Kept insight cites a removed reference** | Evidence shows "source removed" (L3) | Edit or dismiss it |
| Generation finishes while the user is away | Result waiting on return; Overview: "Insights ready" or "Draft ready" | Open the tab |

**9. Components.** C20, C21, C30, C31, **C33**, C23, C16, C25, C12, C26, C28.

**10. Dependencies.** **S7 (A2, A18; cost A10, UX-A38)**; S3 (usable-reference determination, availability); **S2 (snapshot with ProjectReferences and brief edit marker; InsightSet with current / draft / previous, Arch §7.7)**; S8 (consent, detailed-view preference).

**Audience depth.** Newcomers: read plain headlines; accept an update when prompted, leaving the default keeps on. Experienced: design terms, evidence, pin/dismiss/edit, subset analysis, compare draft with current and set Keep controls.

---

### F9. Create, update and edit the creative direction

**1. Objective.** Produce an editable, evidence-backed direction document the user can trust and export, and update it later **without losing what they had or edited**.

**2. Entry point.** **Create direction** from AI Insights; Overview **Next: create direction**, **Update direction**, or **Review draft**; the **Creative Direction** tab.

**3. User's intent.** "Turn these insights into a direction I can use and share" and later "keep it up to date as the project evolves."

**4–5. Interaction and system response**
| # | User does | System responds |
|---|---|---|
| 1 | Opens Creative Direction | State: **not generated** / **generating** / **first draft awaiting acceptance** / **current** / **stale** / **draft waiting** |
| 2 | *(Not generated)* presses **Create direction** | Requires non-dismissed insights **[minimum: UX-A7]**; otherwise a panel links to AI Insights. If AI has not yet been explained, the disclosure is shown inline above the button **[D UXD16]** |
| 3 | — | **First generation is a Draft [D UXD13]**, labelled "Draft. Not accepted yet", with **Accept direction**, **Discard draft** and **Generate again**. It is read-only, not exportable, and not marked complete on Overview until accepted; it persists across sessions. The draft contains the structured document (Arch §4.9): Summary; Visual themes; Colour palette (**available, permitted colour data only; omitted with a short note if none exists**); Style / look and feel; Typography direction; Imagery and texture notes; Open questions / next steps; **Credits** |
| 4 | Reads the document | Plain-language summary first; each section has an **evidence strip** with Source Badges |
| 4a | Presses **Accept direction** | The draft becomes **Current**; confirmation "Direction accepted" with **Export** and **Edit**; Overview marks the step done **[D UXD13]** |
| 4b | Presses **Discard draft** (or **Generate again**) | Returns to *not generated* (or replaces the draft after "Replace this draft?"); nothing was ever Current **[D UXD13]** |
| 5 | Edits any section inline (accepted version) | Autosaves; the section is marked **user-edited**; edits are **text edits** [D UXD2] |
| 6 | *(Later)* sees the **stale banner** | "Your brief or saved references changed since this was made" with reasons; if insights are also stale it advises **Update insights first** [UX-A35]. Offers **Update direction** |
| 7 | Presses **Update direction** (or **Regenerate**) | If a draft waits: "Replace the waiting draft?" Otherwise generates a **Draft**, **persisted**, from the **current accepted insights**; **Current is untouched** [D UXD1, UXD9] |
| 8 | Reviews the draft (C33) | Switch between **Current** and **Draft** to compare; labelled "Draft. Not your current version yet". Each section has **Keep current / Use draft**; **sections the user edited default to Keep current**, others to Use draft [1.5 rule 6] |
| 9a | **Accept new version** | A new Current is assembled from the selections; the former Current (including all the user's edits) becomes **Previous**; Credits rebuilt; a notice "Some sections were kept from your version" appears if any were kept (L3) |
| 9b | **Discard draft** | Current unchanged |
| 10 | Updates one **section** | **Inline proposed replacement** with **Keep current / Use proposed**; using it creates a new version [UX-A35] |
| 11 | Switches version | Version selector (C23): Current, Draft (if any), Previous |
| 12 | Presses **Copy / Export** | Dialog (C24): Markdown or text with **Credits**; **pre-export check** warns about missing attribution but never blocks **[UX-A10]** |
| 13 | Completes export | Success message; Overview shows "Direction complete" with **Refine** / **Update direction** |

**Credits [R, UX-A10].** Attribution for **provider references that appear as evidence in the direction**, built from stored metadata snapshots (so it survives later removal); uploads appear only if a credit note was recorded.

**6. Decision points and alternatives**
- Update whole vs one section; **Keep current / Use draft** per section; accept vs discard; version selector.
- Export format: Markdown/text in MVP; **PDF post-MVP** [Arch §5.2, A8].
- Export with missing attribution: warned, allowed (ATLAS doesn't judge licences [Arch R20]).
- "Insights changed" notice vs stale-by-brief/references: the first is informational **[A UX-A34]**.
- **Provider outages never mark the direction stale** [D UXD1].

**Limitations specific to this flow** (full list in 1.5): no merging inside a section (L1); mixing kept and new sections may read unevenly (L3); no text diff (L6); one pending draft (L7).

**7. Success state.** The user has **explicitly accepted** a direction (the first one included **[D UXD13]**) that reflects their references and edits, with traceable evidence and Credits, has copied or exported it, and any update was **explicitly accepted** with their edits kept where they chose and the previous version retained.

**8. Error and recovery** *(EC3, EC12, EC13, EC16)*
| Situation | User sees | Recovery |
|---|---|---|
| **Not generated** | Explanation + button; blocked panel if no insights | Go to F8 |
| **Generating** | Progress; page usable | Wait |
| **Generation failure (first)** | "Couldn't create the direction." + Retry | Retry |
| **First draft not yet accepted** | "Draft. Not accepted yet" on the tab and Overview (persists); Export unavailable with "Accept the direction to export it" **[D UXD13]** | Accept, discard or generate again |
| **Failure while drafting** | "Couldn't create an updated draft." Current untouched | Retry |
| **Partial section failure** | Completed sections shown; failed ones marked with **Retry section** | Retry that section |
| **Stale (brief/saved references changed)** | Banner with reasons + **Update direction** | Update (draft) or ignore |
| **Insights changed** [UX-A34] | Informational "Built from earlier insights" | Update or keep |
| **Draft waiting / made before later changes** | "Draft ready to review" (persists) / "Made before your latest changes" [UX-A36] | Accept, discard, or update again |
| **Evidence removed/unavailable** | Evidence strip shows "source removed/unavailable"; text kept | Edit or update |
| **Temporary provider outage** | Evidence thumbnails may show placeholders; **not stale** [D UXD1] | Reload later |
| Autosave fails | "Changes not saved" + Retry; text kept | Retry |
| Export fails | "Couldn't export. Try again." | Retry; **Copy** as fallback |
| Missing attribution at export | Pre-export warning listing references | Proceed or check sources |
| AI declined/unavailable | Explains AI is required; manual editing still works | Accept later |

**9. Components.** C22, C23, **C33**, C24, C16, C20, C31, C30, C25, C12, C28.

**10. Dependencies.** S7 (A2); **S2 (CreativeDirection versions with current / draft / previous, source InsightSet, source snapshot, credits snapshot, Arch §7.7)**; S3 (metadata snapshots); S9 (export, A8).

**Audience depth.** Newcomers: read the summary, **accept the first draft**, copy, accept updates when prompted. Experienced: edit any section, update sections individually, compare versions, set Keep/Use per section, export with credits.

---

### F10. Return to an existing project and continue work

**1. Objective.** Reorient a returning user instantly and carry on, surfacing anything that changed or is waiting for review.

**2. Entry point.** Home **Continue** row; Projects list; the **project switcher** (C36) from another project; a **project or reference result on the search results page** (1.7); direct link; Collections ("Add to project" then open).

**3. User's intent.** "Where was I? What's next? Did anything change?"

**4–5. Interaction and system response**
| # | User does | System responds |
|---|---|---|
| 1 | Opens a project | Lands on **Overview** **[A UX-A13: vs last-used tab]** |
| 2 | — | Overview recomputes status: brief, saved-reference counts by source, **usable-reference progress (C38) until met**, references on the moodboard, moodboard sections, insight state, direction state (including a **first draft not yet accepted** [D UXD13]), **waiting drafts** |
| 3 | Reads the **Next step** | One highlighted action chosen by the logic below |
| 4 | Sees alerts | **Stale banners** (brief or saved references changed), "Draft ready to review", "N images are no longer available from [Provider]" (permanent only), "Insights ready" if generation finished while away |
| 5a | *(Newcomer)* follows **Next step** | Goes to the relevant tab |
| 5b | *(Experienced)* collapses the stepper, uses tabs or the project switcher | Tabs and switcher always available |
| 6 | Continues in F3–F9 | — |

```mermaid
flowchart TD
  O["Open project Overview"] --> D0{"Direction exists?"}
  D0 -- Yes --> DS{"Direction state"}
  DS -- "First draft not accepted" --> X0["Next - Review and accept your direction"]
  DS -- "Draft waiting" --> X1["Next - Review direction draft"]
  DS -- Stale --> X2["Next - Update direction"]
  DS -- Current --> X3["Refine or export"]
  D0 -- No --> I0{"Insights exist?"}
  I0 -- Yes --> IS{"Insights state"}
  IS -- "Draft waiting" --> Y1["Next - Review insights draft"]
  IS -- Stale --> Y2["Next - Update insights"]
  IS -- Current --> Y3["Next - Create direction"]
  I0 -- No --> R0{"At least 6 usable references? (UXD18)"}
  R0 -- No --> Z1["Next - Find or upload, with N of 6 progress"]
  R0 -- Yes --> M0{"Moodboard has items?"}
  M0 -- No --> Z2["Next - Organise moodboard, skippable"]
  M0 -- Yes --> Z3["Next - Generate insights"]
```
*The single Next step is chosen as above. Stale and draft banners for **every** output are shown in addition, so nothing is hidden. Once insights exist, the moodboard step is no longer suggested, which is how skipping it works without a separate "skipped" state.*

**Project management from the list [Arch §6.4].** Rename inline; **Delete** with a confirm dialog stating what is removed. Shared references remain; unreferenced uploads are cleaned up after the grace period **[UX-A15, A3]**.

**6. Decision points and alternatives**
- Follow **Next step**, jump to any tab, switch project, or ignore (never forced).
- Update stale content (creates a draft) vs leave it as is.
- Landing tab: Overview (default) vs last tab **[UX-A13]**.

**7. Success state.** Within seconds the user knows project status, what changed, and what is waiting for their review, and has resumed their next step or jumped to the part they want.

**8. Error and recovery** *(EC1–EC3, EC5, EC13, EC14, EC16)*
| Situation | User sees | Recovery |
|---|---|---|
| Project fails to load | Banner with Retry; rail works | Retry |
| Project not found or deleted | "This project isn't available" + link to Projects | Go to Projects |
| **Provider unavailable on return** | Provider images may show placeholders; metadata and notes intact; **AI output not stale** [D UXD1] | Retry later; uploads unaffected |
| **Provider images permanently gone** | Alert "N images are no longer available from [Provider]" with a link to review; AI output flagged stale **[A UX-A21]** | Keep, remove or replace |
| References/brief changed elsewhere (another tab) | Stale banners on next load | Update or ignore |
| Draft waiting | "Draft ready to review" on Overview and the tab (persisted) | Review, accept or discard |
| Generation finished or failed while away | "Insights ready" / "…couldn't be generated. Try again" | Open or retry |
| Session expired | Re-authentication; return to the same project | Sign in |
| Empty project | "Next: find or upload" | F3/F4 |

**9. Components.** C29, C1, C5, C31, C33, C25, C28, C12, C26, C27, C34, C35, **C36**.

**10. Dependencies.** S2, S3 (status derivation, availability, drafts); S5 only for availability; S8 (stepper collapse, UX-A20); S1; S10 (search entry).

**Audience depth.** Newcomers get one clear **Next step**. Experienced users collapse the stepper and use tabs and the project switcher.

---

### F11. Supplementary: Collections (save and reuse path)

*Not among the ten requested flows, but F3/F5/F6 save into Collections and Arch §6.10 defines the screen.*

| Item | Content |
|---|---|
| **Objective** | Maintain a reusable library of references across projects (the MVP's cross-project organising tool, since tags are deferred [D UXD8]) |
| **Entry** | Rail → Collections; destination picker; Reference Detail → Add to Collection; a **Collection** result on the search results page |
| **Steps** | Create Collection (name, optional description), or inline from any picker → add references from Saved/Explore, or **Upload to Collection** (F4 rules, destination stated) → open Collection grid (**Source and Colour filters**, with Colour limited to available, permitted colour data per 1.8; Source Badges) → **Add to project**: picker lists projects (the user taps one row) with inline **New project**; creates ProjectReference links (**no copies**; duplicates skipped with a note); toast "Added to *project*" with **Undo** and **Open** |
| **States** | Empty (one line explaining Collection vs Moodboard); empty Collection; loading; error with retry; provider image no longer available; delete with confirm (references kept if used elsewhere) |
| **Success** | References reusable across projects, source and usage information intact, destination always stated |
| **Dependencies** | S3 (CollectionReference); S4 for uploads |
| **Notes** | **Add to project makes that project's existing AI output stale** [D UXD1]. Collection membership changes alone do **not** [A UX-A22]. Notes are per project, so a Collection view shows "Used in" and no editable notes [UX-A27] |

---

## 4. Edge-case and system-state matrix

| ID | Case | Occurs in | Detection | What the user sees | Recovery |
|---|---|---|---|---|---|
| **EC1** | **Empty states** | F1 Home; F3 initial; F4 drop zone; F6; F7; F8; F9; F10; F11; search results | No data yet | Explanation + 1–2 actions, never a blank page | Take the action |
| **EC2** | **Loading states** | All | Request in progress | Skeletons in the affected region; AI shows plain-language progress | Wait; AI can finish in the background |
| **EC3** | **Errors and retry** | All | Request failure | Inline banner, plain language, **Retry**, input preserved | Retry; manual fallback where one exists |
| **EC4** | **No search results** | F2 (suggestion validation), F3, F5, search results page | Zero items | "No images found for *query*" + **validated alternatives** (broader query; in Find, suggested searches) + **Upload**; zero-result suggestions are never shown **[D UXD17]** (results page: "Nothing in your workspace matches" + Explore link) | Tap an alternative, edit query, chip, category, or upload |
| **EC5** | **Provider unavailable** | F3, F5, F10 | Request fails as *unavailable* | Banner; **Upload** prominent; saved references and the "Already saved" row usable; **AI output not stale** | Retry later; upload |
| **EC6** | **Provider rate limit** | F3 | Request fails as *rate-limited* | "Search is busy. Try again in a moment." Existing results kept; **AI output not stale** | Manual Retry (UX-A12) |
| **EC7** | **Unsupported upload format** | F4 | Client check, confirmed server-side | Per-file message with supported list **[A14]** | Remove/convert; others proceed |
| **EC8** | **Upload too large** | F4 | Client check, confirmed server-side | Per-file message naming the limit **[A14]** | Resize; others proceed |
| **EC9** | **Duplicate images** | F4, F5, F11 | `content_hash` / `(provider_key, provider_asset_id)` match | Neutral info: "Already in this project" or "added a link" (no copy) | None needed |
| **EC10** | **Partial upload failure** | F4 | Mixed per-file outcomes | "4 of 5 added" + **Review** queue | Retry per file or all failed |
| **EC11** | **Insufficient references for AI** | F8 (also F7 grouping, F9) | Usable count below **6 [D UXD18]** (Group for me and direction minimums: UX-A7) | Blocked panel with **C38** ("*N* of 6 usable references", what counts, why more are needed) and Find/Upload links | Add references |
| **EC12** | **AI generation failure** | F2 suggestions, F7, F8, F9 | Error from AI service | "Couldn't … this time" + Retry; **Current output untouched**; partial results kept | Retry or continue manually |
| **EC13** | **References or brief changed after AI output was generated** | F2, F4, F5, F6, F11 → F8, F9, F10 | Snapshot differs from current state (1.4) **[D UXD1]** | **Stale banner** with reasons; content readable; **Update** creates a **persisted draft** | Update, or ignore |
| **EC14** | **Reference removed while used in a moodboard / insight** | F6 → F7, F8, F9 | ProjectReference deleted while referenced | Confirm lists consequences; board tile removed with Undo; insights/direction **stale**, evidence "source removed" | **Undo**, or Update |
| **EC15** *(v2)* | **Save with no destination available** (no project or Collection yet) | F3, F5, F4 via Explore | Picker has no existing destinations | Picker shows only **New project** and **New collection**; one-step save [D UXD4] | Create and save |
| **EC16** *(v2)* | **Regeneration draft: persisted, failed, discarded, accepted, kept edits, or out of date; first direction draft awaiting acceptance [D UXD13]** | F8, F9, F10 | Draft status | "Draft ready to review" (persists); failure keeps Current; **Keep** controls preserve edits; accept keeps Previous; "Made before your latest changes" | Accept, discard, retry |
| **EC17** *(v2)* | **Global search with nothing saved, or no match** | Top bar → results page | Empty index or no matches | "You haven't saved anything yet" with Start a project (opens Home) / Explore, or "Nothing matches" | Create, or search Explore |

Also handled: suggested searches unchecked or none valid (F2, F3), rights confirmation cancelled (F4), storage limit [A3/A10], session expiry (F1, UX-A18), autosave failure (F2, F9, notes), AI disclosure declined (F2, F7, F8, F9), export failure and missing-attribution warning (F9), project not found (F10), inline destination creation failure (F4, F5).

---

## 5. Reference-change and AI-output handling (consolidated rule)

| Event | Moodboard | AI Insights | Creative Direction | Notes |
|---|---|---|---|---|
| Reference **added** to project | Appears in the **"Not on the board yet"** tray | **Stale** [D UXD1] | **Stale** [D UXD1] | — |
| Reference **removed** from project | Items removed with **Undo** | **Stale**; evidence "source removed" | **Stale**; evidence "source removed" | Per-project note goes with the link (restored on Undo) |
| **Brief edited** | — | **Stale** [D UXD1] | **Stale** [D UXD1] | — |
| Provider image **permanently unavailable** | Placeholder; position kept | **Stale** [A UX-A21] | **Stale** [A UX-A21] | Kept |
| **Temporary** provider outage or rate limit | Placeholder temporarily | **Not stale** [D UXD1] | **Not stale** [D UXD1] | Kept |
| Note, caption or moodboard rearrangement; Collection membership | — | **Not stale** [A UX-A22] | **Not stale** [A UX-A22] | — |
| **First** generation | — | Becomes **Current** [R; UX-A47] | Becomes a **Draft**; Current only after **Accept direction** [D UXD13] | Discarding a first direction draft leaves none |
| User presses **Update/Regenerate** | — | Creates a persisted **Draft**; Current untouched | Creates a persisted **Draft**; Current untouched | — |
| Draft **accepted** | — | Draft insights **plus kept items** → Current; old → Previous | Selected sections → Current; old (with edits) → Previous | Kept edits per 1.5 |
| Draft **discarded** | — | Current unchanged | Current unchanged | — |
| New insight version accepted | — | — | Informational "built from earlier insights" [A UX-A34] | — |

Rules: stale content is **never deleted or hidden**; one banner lists **all** current reasons; **Undo** restores links and recomputes staleness; **nothing replaces existing output without an explicit accept**; drafts persist until decided.

---

## 6. Component and dependency summary

### 6.1 Components by flow
| Flow | Components |
|---|---|
| F1 | Login card, C1, C2, C3, C4, C26, C29, C25, C34, C35 |
| F2 | C2, C3, C5, C6, C7, C11, C12, C25, C26, C30, C36, C38 |
| F3 | C1, C7, C8, C9, C10, C11, C16, C25, C26, C27, C12, C32, C37, C38 |
| F4 | C13, C14, C11, C10, C12, C15, C25, C26, C38 |
| F5 | C9, C10, C11, C12, C16, C25, C26 |
| F6 | C10, C11, C12, C15, C16, C17, C25, C26, C27, C28, C38 |
| F7 | C10, C12, C16, C18, C19, C25, C26, C28, C30 |
| F8 | C12, C16, C20, C21, C23, C25, C26, C28, C30, C31, C33, C38 |
| F9 | C12, C16, C20, C22, C23, C24, C25, C28, C30, C31, C33 |
| F10 | C1, C5, C12, C25, C26, C27, C28, C29, C31, C33, C34, C35, C36, C38 |
| F11 | C11, C10, C15, C12, C25, C26, C28, C35 (entry) |

### 6.2 Open dependencies on undecided items
| Dependency | Affects | Wireframing impact |
|---|---|---|
| **A1** provider (attribution format, branding, filters, **category names and mapping**, rate limits) | F3, F5, F6, F9 | Source Badge, Reference Detail, filter row and **category chips as neutral placeholders** |
| **A2/A18** AI provider and permissions | F2, F7, F8, F9 | Design exclusion, blocked and consent states now; wording later |
| **A3/A14** storage, limits, rights wording | F4 | Placeholder limits and copy |
| **A5** auth method | F1 | Generic credential step |
| **A7** threshold | F3, F4, F6, F8, F10 | **Resolved for MVP [D UXD18]:** draw "*N* of 6 usable references" (C38). Group-for-me and direction minimums stay "N of M" placeholders (UX-A7) |
| **A8** export format | F9 | Markdown/text only |
| **A1/A18** provider-dependent **colour metadata** (unresolved until provider evaluation) | Colour filter (F6, F11), palette strips (F7), insights main colours (F8), direction colour palette (F9) | Wireframe **both variants** (colour data available and unavailable); the experience must work with none |

### 6.3 Implementation implications of the draft decisions (recorded as assumptions)
| Implication | Assumption |
|---|---|
| Insights need **versions** (InsightSet with current / draft / previous); now in Arch §7.7 | UX-A31 (resolved as structure; details below) |
| Drafts persist across sessions; one per output; replacing asks first | UX-A31 |
| Accepted versions retained; MVP UI exposes current, draft, previous only | UX-A32 |
| Staleness computed from a snapshot including the **brief edit marker** (now in Arch §7.4) | UX-A39, UX-A4 |
| Edit preservation by **keep selections**, with limitations L1–L7 | UX-A33, UX-A43 |
| Every draft costs an AI run, even if discarded | UX-A38 (A10) |
| Concurrent tabs: accepting a draft in one tab refreshes the other; last action wins | UX-A39 |

---

## 7. Decisions, consistency check and open questions

### 7.1 Architecture consistency check
The architecture is at v2.3 (the v2.1 changes plus D16, D17, the screen-count correction, and the Milestone 2.1 decisions D18–D23). Result: **no remaining text in either document contradicts a confirmed decision (D1–D23, UXD1–UXD18)** (verified by search, section 7.5).

**Applied to the architecture, as requested**
| Request | Architecture change |
|---|---|
| Provider availability vs AI staleness | §4.7, §6.8, §6.9 and §3.5: staleness depends on the brief or saved references only; permanent image loss counts; **temporary outages never do** |
| Minimum insight-version/draft structure | §7.1/§7.2/§7.4: **InsightSet** (current / draft / previous, snapshot) replaces AIInsight as the versioned core entity (core count stays 8; AIInsight becomes its nested items); **CreativeDirection** gains status and snapshot; **CreativeBrief edit marker**; new **§7.7**; §4.7, §4.8, §5.1, §6.8, §6.9 and R10 updated |
| Explore MVP scope | §5.1 (6–8 broad categories, placeholders), §6.3 (layout, content), §4.3, **A12 resolved** |

**Additional minimal consistency edits** (needed so the architecture does not contradict decisions 4, 3 and 10; reported separately so you can reject them)
| Edit | Reason |
|---|---|
| Custom tags removed from §2.5, §3.3, §6.0, §6.6, §7.4 (Reference, ProjectReference), §7.6; "Custom tags (deferred)" added to §5.2 | UXD8 |
| §5.1 References row: **source and colour filters** | Resolves the §2.5 vs §5.1 inconsistency; UXD8 "basic filters" (UX-A45) |
| §2.2, §2.4, new **§6.11 Search results**; `/search?q=` route | UXD7. **Screen count corrected to eleven in v2.2** (D6, §6 intro, §9): the ten in the brief plus Search results |
| §6.5 **project switcher** and §2.2 New project entry points; §6.6 Find sentence; §6.3 project-context banner removed | UXD10, UXD5, UXD3 |
| **v2.2:** §2.2 and §4.1: New Project entry points are Home, project switcher, Projects page and inline picker creation; top-bar button removed; D16 | UXD11 (UX-A42) |
| **v2.2:** colour metadata only where available and permitted: §3.3, §3.4, §4.5, §4.9, §5.1, §6.6, §6.7, §6.8, §6.10; A18 stays unresolved until provider evaluation; D17 | UXD12 (UX-A45) |

### 7.2 Remaining gaps (architecture silent; recommendations in the flows)
| # | Gap | Recommendation |
|---|---|---|
| a | Which references count as **usable** for the threshold; minimum for Group for me; minimum insights for direction | **Resolved for insights [D UXD18]:** 6 usable references; usable = saved to the project, image available, AI-permitted. Group-for-me and direction minimums still open [UX-A7] |
| b | **Credits scope** | Provider references appearing as evidence [UX-A10] |
| c | **Undo window** and what Undo restores | Link, board items, recomputed staleness; window TBD [UX-A8] |
| d | **Project deletion** consequences | Follow removal rule; confirm dialog [UX-A15, A3] |
| e | Upload behaviour on navigation/tab close | Continue within ATLAS; warn on leave [UX-A14] |
| f | Session expiry | Preserve unsaved input [UX-A18] |
| g | Guided-start persistence | In preferences [UX-A20] |

### 7.3 UX assumptions with status
Status: **Resolved** = settled by a confirmed decision; **Superseded**; **Open**; **Open (default adopted)** = a default is applied in the flows and awaits confirmation but does not block wireframing.

| ID | Subject | Status | Note / default |
|---|---|---|---|
| UX-A1 | Destination picker with inline creation | **Resolved [UXD4]** | Refined by UX-A28, A29 |
| UX-A2 | Suggestions in global Explore | **Superseded [UXD14]** | Explore shows no brief suggestions; it links to the most recent project's Find instead |
| UX-A3 | One AI disclosure for all AI actions; revocation in Settings; wording legal review | **Timing resolved [UXD16]**; revocation and wording open | Before the first AI-powered action, inline; never during moodboard organisation |
| UX-A4 | Brief autosave; **brief edit marker** in the AI snapshot | Open, **required by UXD1**; **marker now in Arch §7.4** | Yes |
| UX-A5 | Stale triggers | **Resolved [UXD1]** | Details UX-A21, A22 |
| UX-A6 | Regeneration policy for pinned/edited/dismissed insights | **Superseded [UXD1, UXD9]** | Draft + compare + keep selections |
| UX-A7 | Thresholds and definition of "usable" | **Partly resolved [UXD18]** | Insights: **6 usable references**; usable defined (0.5). Still open: minimum for **Group for me** and minimum insights for **Create direction** |
| UX-A8 | Undo window; what Undo restores | Open | As 7.2c |
| UX-A9 | Rights confirmation cadence and wording | Open | Once; re-show if wording changes |
| UX-A10 | Credits scope; pre-export warning | Open | As F9 |
| UX-A11 | Colour filter in Saved | **Resolved [UXD8, UXD12]** | Basic filters = Source + Colour; colour limited to available, permitted metadata |
| UX-A12 | Rate-limit UX | Open | Manual Retry, no hidden auto-retry |
| UX-A13 | Landing: Home vs last project; project opens at Overview vs last tab | Open | Home; Overview |
| UX-A14 | Upload queue persistence; leave-warning; concurrency | Open | As F4 |
| UX-A15 | Project deletion rules and copy | Open | As F10 |
| UX-A16 | Cancel an in-progress AI generation | Open | Yes |
| UX-A17 | Quota/limit state | Open | Only if A10 produces limits |
| UX-A18 | Re-auth preserving unsaved input | Open | Yes |
| UX-A19 | Global search scope | **Resolved [UXD3]** | Projects, collections, saved references |
| UX-A20 | Guided-start persistence, resume, stepper-collapse preference | Open | In preferences |
| UX-A21 | A **permanently** unavailable provider image counts as a saved-reference change (marks output stale) | Open (default adopted) | Yes; Arch §3.5 and §4.7 now say so |
| UX-A22 | Note/caption/moodboard/Collection-membership changes do not mark stale; notes are not AI input | Open (default adopted) | Yes |
| UX-A23 | **Broad visual categories** | **Resolved [UXD6]** for count (6–8) and placeholders | Names and provider mapping deferred until a provider is selected (A1); not blocking |
| UX-A24 | Category behaviour | **Resolved [UXD6]** | Explore only; quick-start; typing clears the category (adopted default) |
| UX-A25 | Meaning of project-scoped search | **Resolved [UXD5]** | Context, suggestions, default destination; may surface saved references |
| UX-A26 | Global search presentation | **Resolved [UXD7]** | Dedicated results page, no dropdown |
| UX-A27 | Reference result behaviour | **Resolved [UXD7]** | Library view with "Used in"; notes edited within a project |
| UX-A28 | Where inline New project is offered | **Resolved [UXD10, UXD11]** | Entry points in 1.6 |
| UX-A29 | Destination rules | **Resolved [UXD10]** | One explicit destination; no preselected default; Collections-only "Save to…" in a project |
| UX-A30 | Post-save behaviour | **Resolved [UXD10]** | Stay in place; confirmation toast with Undo and Open |
| UX-A31 | Draft persistence and structure | **Resolved [UXD9]** | Persisted; one per output; Arch §7.7 |
| UX-A32 | Version retention | Open (default adopted) | Keep every accepted version; UI shows current, draft, previous |
| UX-A33 | Preserving edits | **Resolved [UXD9]** | Keep selections with limitations L1–L7 (1.5) |
| UX-A34 | Direction "built from earlier insights" notice | Open (default adopted) | Informational only; beyond UXD1 |
| UX-A35 | Direction update inputs; section proposals; order of updating | Open (default adopted) | As 1.4, 1.5 |
| UX-A36 | Draft made before later changes | Open (default adopted) | Label; accepting allowed |
| UX-A37 | Tags | **Resolved [UXD8]** | Deferred |
| UX-A38 | Each draft consumes AI usage | Open | Accept |
| UX-A39 | Staleness computed from the snapshot; multi-tab behaviour | Open (default adopted) | Yes |
| **UX-A40** | **"Already saved" row in project Find:** this project's saved references only; text match on the same fields as global search; a handful shown | **Open (new, default adopted)** | Alternative: whole workspace (the results page already does that) |
| **UX-A41** | **Project switcher spec:** location (project header), contents (recent, All projects, + New project), number of recents | **Open (new, default adopted)** | As 1.6; new component not in earlier architecture versions |
| UX-A42 | New Project entry points | **Resolved [UXD11]** | Home, project switcher, Projects page, inline picker creation (1.6) |
| **UX-A43** | Draft review mechanics: default Keep on for edited/pinned insights; direction defaults (edited sections keep current); Credits rebuilt | **Open (new, default adopted)** | As 1.5 rule 6 |
| **UX-A44** | Search results page: fields matched, per-section count, Show all, no filters | **Open (new, default adopted)** | As 1.7 |
| UX-A45 | MVP filters | **Resolved [UXD12]** | Source and Colour; colour only from available, permitted metadata; graceful when unavailable (1.3, 1.8). **Provider-dependent extraction remains unresolved until provider evaluation (A1, A18)** |
| **UX-A47** | **First InsightSet acceptance.** UXD13 applies explicit acceptance to the **first Creative Direction**. The first InsightSet still becomes Current directly (insights are observations the user pins, edits or dismisses, and nothing reaches the direction until the direction itself is accepted) | **Open (new, v2.3): please confirm** | Keep as is; alternative: make the first InsightSet a draft too, adding one step before Create direction |
| **UX-A48** | **Suggested-search validation details:** 3–5 phrases of 2–4 words; one lightweight provider request per phrase; zero-result phrases replaced by a broader alternative, else dropped; "Unchecked" label when the provider is unavailable or rate-limited | **Open (new, v2.3, default adopted)** | As F2 and F3; counts and wording to tune with real provider behaviour (A1, A10) |
| **UX-A46** | **Top-bar "+ New project" removed** so the entry points are exactly the four confirmed in UXD11 (the earlier architecture had a top-bar button) | **Open (new): please confirm** | Keep it removed; empty states say "Start a project" and open Home |

### 7.4 Remaining blockers for low-fidelity wireframing
**Hard blockers: none.** UX-A42 and UX-A45 are confirmed. One quick confirmation remains, and one dependency is deliberately left open:

| Priority | Item | Why it matters | Default if unanswered |
|---|---|---|---|
| 1 | **UX-A46** top-bar "+ New project" removed to match the four confirmed entry points | Whether the top bar needs a quick-create button in addition | Keep it removed |
| 2 | **A1/A18** provider-dependent colour metadata (open by design until provider evaluation, not a decision to make now) | Wireframes must show the Colour filter, palette strips and insights colours **with data and without** | Draw both variants; resolve at provider evaluation |

Items that can be wireframed as stated and revisited later (not blockers): UX-A40 (Already-saved row scope), UX-A41 (switcher contents), UX-A43 (keep-selection defaults), UX-A44 (results-page details), UX-A2, UX-A32, UX-A34 to A36, UX-A39. Provider-dependent (A1, A20, **category names**), AI-dependent (A2, A18), auth (A5), thresholds (A7) and limits (A14) remain **generic or placeholder by design**.

### 7.5 Decision traceability (how each decision is applied)
| Decision | Architecture (v2.1) | UX flows |
|---|---|---|
| **UXD5** project-scoped search | §6.6 Find; §6.3 banner removed; §5.1 | 1.1 C37; F3 (table, scoped paragraph, diagram); F5; 7.3 UX-A25, A40 |
| **UXD6** Explore categories | §5.1; §6.3 layout and content; §4.3; A12 resolved | 1.1 C32; F1 step 5e; F3; 6.2; 7.3 UX-A23, A24 |
| **UXD7** global search page | §2.2; §2.4 `/search`; new §6.11 | 1.1 C34, C35; 1.7; F1; F10; F11; matrix EC4, EC17; 7.3 UX-A26, A27, A44 |
| **UXD8** tags deferred | §2.5; §3.3; §5.1; §5.2; §6.0; §6.6; §7.4; §7.6 | 1.1 C15, C16; 1.8; F6; F11; 7.3 UX-A11, A37, A45 |
| **UXD9** AI drafts | §4.7; §4.8; §5.1; §6.8; §6.9; §7.1, §7.2, §7.4; new §7.7; R10 | 1.5 (rules, limitations L1–L7); C33; F8; F9; F10; matrix EC16; §5; 7.3 UX-A31, A33, A43 |
| **UXD10** save destinations | §2.2 New project; §6.5 switcher | 1.6; C11, C36; F1; F2; F3–F6; F11; matrix EC15; 7.3 UX-A28, A29, A30, A41 |
| **UXD11** New Project entry points | §2.2; §4.1; §6.2; §6.4; §6.5; D16 | 1.6 (table); C1; F1; F2 (entry point); F11; 7.3 UX-A42, A46 |
| **UXD12** filters | §3.3; §3.4; §4.5; §4.9; §5.1; §6.6; §6.7; §6.8; §6.10; A18; D17 | 1.3 (colour rule); 1.8 (filter behaviour); C15; F4; F5; F6; F7; F8; F9; F11; 6.2; 7.3 UX-A11, A45 |
| **UXD1** (provider vs staleness, aligned) | §4.7; §6.8; §6.9; §3.5; §7.7 | 1.4; every flow's staleness rows; §5 |
| **UXD13** first direction acceptance | D18; §4.8; §5.1; §6.5; §6.9; §7.7 | 1.5 rule 1; F9; F10; §5; EC16; 7.3 UX-A47 |
| **UXD14** Explore vs Find | D19; §2.1; §2.3; §2.4; §4.3; §6.3; §6.6; A12; R4 | 0.5 terms; C7; F1; F3; 7.3 UX-A2 |
| **UXD15** Saved references vs Moodboard | D20; §2.3; §2.4; §4.5; §4.6; §5.1; §6.6; §6.7; §7.4 | 0.5 terms; C15; C18; F6; F7; F10 |
| **UXD16** AI disclosure timing | D21; §4.2; §4.6; §5.1; §6.7; A2 | 1.3; C30; F2; F3; F7; F8; F9; 7.3 UX-A3 |
| **UXD17** suggested searches | D22; §4.0; §4.2; §4.3; §5.1; §6.3; §6.6 | C7; F2; F3; EC4; 7.3 UX-A48 |
| **UXD18** reference threshold | D23; §4.5; §4.7; §5.1; §6.5; §6.6; §6.8; A7 | 1.3; C21; C38; F2; F3; F6; F8; F10; EC11; 6.2; 7.2a; 7.3 UX-A7 |

---

## 8. Recommendation for the next stage

**Milestone 2.1 (v2.3):** UXD13–UXD18 are applied to the architecture (v2.3), these flows and `ATLAS-WIREFRAME-PLAN.md`. Two new items need a quick answer: **UX-A47** (whether the first InsightSet should also need acceptance) and **UX-A48** (suggestion validation defaults). The prototype has **not** been updated; that is the next step after review.

1. **Confirm UX-A46** (the top-bar "+ New project" button was removed to match your four entry points; say if you want it back). Wireframing then proceeds per `ATLAS-WIREFRAME-PLAN.md`.
2. **Start low-fidelity wireframes**, riskiest first:
   - **Project Inspiration** (Find with the "Already saved" row, Upload, Saved with Source and Colour filters), including the Save control and destination picker states
   - **Reference Detail + Source Badge + usage panel** (generic, text notes only, no tags)
   - **AI Insights and Creative Direction** with stale, persisted-draft, draft-review (compare plus Keep controls) and version selector states (C31, C33, C23)
   - **Moodboard** (tray, sections, Group-for-me proposal, keyboard alternative to drag)
   - **Search results page** and the project switcher
   - then Explore (6–8 placeholder category chips), Home, Overview, Projects, Collections, Login.
3. **In parallel** run the provider evaluation (A1, which also yields the real category names) and the AI provider and permissions decision (A2, A18), plus the 5–8 interviews per audience (Arch R11).
4. **Do not** start implementation or choose providers until wireframes and these decisions are reviewed.
