# ATLAS UX validation: first-time user audit (Milestone 2)

**Status:** reviewed. **Milestone 2.1: six UX decisions resolved and applied to the source documents** (see section 7, Decision log). The prototype has **not** been changed yet.
**Inputs:** `prototype/atlas-wireframe/index.html`, `ATLAS-PRODUCT-ARCHITECTURE.md` v2.2, `ATLAS-UX-FLOWS.md` v2.2, `ATLAS-WIREFRAME-PLAN.md`.
**Method:** a scripted walkthrough of the "New user (empty)" workspace at 1440px, following the shortest path a first-time user would take to a Creative Direction for *a premium Japanese-inspired coffee brand*. Every click, text change and screen was logged, and checked against the source documents.
**Result:** the user can get from Home to an accepted direction in **about 24 actions** (28 including the global screens). The underlying model is sound and the states are mostly complete. The problems are in **discoverability, momentum and naming**, not in structure.

---

## 1. Audit by journey stage

Rating key: **Clear** (no issue) · **Friction** (works, but slows or confuses) · **Blocker** (a first-time user is likely to stall).

### Stage 1: Onboarding and Home
| Dimension | Finding |
|---|---|
| User goal | "Start something for my coffee brand." |
| Next action | **Clear.** The brief field and **Start project** sit above the fold, with example prompts. One of the examples matches the scenario exactly. |
| Terminology | "How it works" uses **"Collect references"** before the word has been explained. "Guided start" doesn't say what it adds compared with simply typing a brief. |
| Navigation | Top-level nav shows Home, Explore, Projects and Collections to a user who has none of these yet. That is acceptable, but it competes with the single action that matters. |
| Unnecessary steps / confusion | Home has about **five competing calls to action**: Start project, 4 examples, Take the guided start, How it works, and the nav items. The guided start overlaps with the brief field, since step 1 of the guide is "write a brief". |
| States | Empty: good. A returning-user Home ("Continue", "All projects") reads well after the first project exists. No loading or error state is needed here. Sign-in outage is handled elsewhere. |
| Rating | **Friction** |

### Stage 2: Creating a project and brief
| Dimension | Finding |
|---|---|
| User goal | "Describe what I want and get going." |
| Next action | **Friction.** After Start project, the user lands on Overview with three things asking for attention: the brief, "Search directions", and a "Next step" card. The next-step card is correct ("Find images"), but it is one of three similar-weight blocks. |
| Terminology | The project name is copied from the brief and then appears **three times**: in the breadcrumb, in the project switcher and as the page title. "Search directions" collides with "Creative Direction", the end product. "Usable" in "6 usable references" is never explained. |
| Navigation | Tabs (Overview, Inspiration, Moodboard, AI Insights, Creative Direction) are clear and in journey order. This is the strongest part of the IA. |
| Unnecessary steps | None required. The brief is saved automatically ("Saved"), which is good, but there is no clear moment of "project created". |
| States | Success: an inline "Saved" only. Error and validation (an empty brief) are covered by disabling Start project. |
| Rating | **Friction** |

### Stage 3: Discovering inspiration
| Dimension | Finding |
|---|---|
| User goal | "Find images that feel like my brand." |
| Next action | **Blocker.** The brief yields the suggestion chips `japanese`, `coffee` and `japanese coffee`. The empty-state primary button on Find is **"Try 'japanese'"**, and it returns **zero results**. The first search a new user runs fails. ("coffee" and "japanese coffee" each return 7.) The suggestions are single brief keywords, not visual directions (for example "ceramic cups", "washi paper packaging", "soft natural light"). |
| Terminology | Find (inside a project) and **Explore** (global) look almost identical: the same search bar, grid and "Upload instead". The user can't tell why there are two, or which one saves to the project. |
| Navigation | Inspiration has sub-tabs Find, Upload and Saved, and the count badge "7" sits on Inspiration. That is fine once understood, but "Saved" lives under "Inspiration" while the board lives elsewhere. |
| Unnecessary steps | Reaching Find takes Overview, then Next step, then Find. That is acceptable. |
| States | No-results is handled (a message and suggestions). Provider rate-limited, unavailable and error states exist and are well worded. **Missing:** progress toward the threshold. Nothing on Find says "3 of about 6 saved". |
| Rating | **Blocker** (zero-result default) |

### Stage 4: Opening and saving references
| Dimension | Finding |
|---|---|
| User goal | "Keep the ones I like." |
| Next action | **Blocker on touch / Friction on desktop.** **Save is only visible on hover** (opacity 0 at rest). On first view, a grid of images gives no hint that anything can be saved. Opening the Reference Detail does show Save clearly. |
| Terminology | "Save" saves to *this project*, while "Save to…" opens a picker for projects *or collections*. The difference is subtle, and the picker introduces Collections before the user needs them. "Reference" is jargon to non-designers, though it is consistent. |
| Navigation | Detail view: prev/next and close work. Source and licence are visible, as the architecture requires. |
| Unnecessary steps | Saving 6 images is 6 hover-and-click actions, plus a toast each time. That is acceptable. |
| States | Success: a toast with Undo and Open. This is good, but the toast text "Saved to Premium Japanese-inspired coffee brand" is long and repeats the project name. **Missing:** a "Threshold reached, ready to arrange" moment. After the 6th save, nothing changes on screen. |
| Rating | **Friction / Blocker** (hover-only Save) |

### Stage 5: Organising the moodboard
| Dimension | Finding |
|---|---|
| User goal | "See them together and make sense of them." |
| Next action | **Friction.** The board-empty banner and "Group for me" are clear. After accepting the grouping proposal, **there is no next-step prompt toward AI Insights.** The user must notice the tab. |
| Terminology | "Group for me" is good plain language. "Section" is clear. **Moodboard and Saved show the same images in two places**, and the difference (an unordered set compared with an arranged board) is not stated. |
| Navigation | Drag and the "⋯ → Move to section" fallback both work. Mobile gets a bottom sheet. |
| Unnecessary steps | **The AI disclosure first appears here**, at "Group for me", interrupting an organising task. It is the right content at the wrong moment. |
| States | Empty: good ("Your board is empty", with an action). Proposal: excellent ("Nothing is applied until you accept"). Success: the toast "Sections added. Your existing sections were not changed." is accurate, but it **persists across later screens**: it is still showing on Insights, Direction, Collections and Explore. |
| Rating | **Friction** |

### Stage 6: Generating and reviewing AI Insights
| Dimension | Finding |
|---|---|
| User goal | "Tell me what these images have in common." |
| Next action | **Clear** for generating: a good explanatory empty state and one primary button. **Friction** afterwards: the **"Create direction" CTA sits about 1,280px down the page**, below all insight cards. |
| Terminology | "Recurring idea", "Main colours" and "Evidence (4)" are excellent plain language. "In design terms" is a good progressive disclosure. "Pin / Edit / Dismiss" is clear, but nothing explains that **only kept (non-dismissed) insights feed the direction**. |
| Navigation | Fine. The stale indicator on the tab is an **unlabelled dot**, which is meaningless on first sight (it is explained only on the page). |
| Unnecessary steps | None. |
| States | Loading (simulated), success ("Based on 7 references · generated just now"), stale (with reasons), partial failure and failure are all present and well worded. The colour-metadata-unavailable fallback is good. |
| Rating | **Friction** |

### Stage 7: Creating and accepting the Creative Direction
| Dimension | Finding |
|---|---|
| User goal | "Get a direction I can use and share." |
| Next action | **Clear** to create. After creation: Edit, Update section, Update direction and Export are all available, but **there is no "Accept" or "Done" moment.** The first generation silently becomes "Current version". |
| Terminology | "Update direction" and "Update section" imply something changed, but nothing has. "Current version" means little before a second version exists. Overview then says **"Next step: Refine or export your direction"** alongside "Everything is up to date", which is good closure, but the user must go back to Overview to see it. |
| Navigation | Export is top-right and easy to find. Credits are included, as required. |
| Unnecessary steps | None. |
| States | Draft, compare, Keep current / Use draft and accept all exist for **later** updates and are strong. The **first-run success state is missing**: no confirmation, no summary of what was produced, no suggested next action (export or share). |
| Rating | **Friction** |

---

## 2. Do Explore, Inspiration, Collections and Moodboard have clearly different purposes?

**Partly. The architecture is clear, but the UI does not make it so.** Today a first-time user meets five overlapping image surfaces: Explore, Find, Saved, Moodboard and Collections.

| Surface | Intended purpose (architecture) | What the user sees | Clarity |
|---|---|---|---|
| **Explore** (global) | Browse or search licensed images without a project | Same search UI as Find; subtitle "Save anything to a project or a collection" | **Low.** Indistinguishable from Find |
| **Inspiration → Find** (project) | Search *for this brief* and save into the project | Same as Explore plus brief-based chips | **Medium.** The chips are the only difference |
| **Inspiration → Saved** (project) | All of this project's references, unordered, filterable | A grid of the same images that also appear on the board | **Medium** |
| **Moodboard** (project) | The *arranged* board of the project's references | The same images, in sections | **Medium.** The "arranged" part is only obvious after grouping |
| **Collections** (global) | Reusable sets across projects | Its empty state explains this well: "A moodboard is the arranged board inside one project" | **High** (once visited), but it is introduced too early via "Save to…" |

**Verdict:** the four concepts are distinct, but **Explore vs. Find** and **Saved vs. Moodboard** are not differentiated in the UI. Recommendations are in Issues #3 and #6. Collections should stay out of the first-time path.

---

## 3. Top 10 usability issues (prioritised)

| # | Priority | Issue | Stage | Evidence |
|---|---|---|---|---|
| 1 | **Critical** | The first suggested search returns zero results | 3 | The empty-state primary CTA "Try 'japanese'" returns 0; the chips are raw brief keywords |
| 2 | **Critical** | Save is invisible until hover; it is undiscoverable on first view and unusable on touch | 4 | Save action opacity 0 at rest; only the Detail view shows it |
| 3 | **High** | Explore and Find look identical; the user can't tell where to search or where saves go | 3, global | Same layout and controls; the only difference is the subtitle and chips |
| 4 | **High** | No visible progress toward "about 6 usable references", and no moment when it is reached | 3–4 | Threshold shown only on the Overview journey list; "usable" unexplained |
| 5 | **High** | Momentum breaks between stages: no next-step prompt after grouping, and the Create direction CTA is buried | 5–6 | No CTA on Moodboard after accept; CTA at ~1,280px on Insights |
| 6 | **High** | Saved and Moodboard duplicate the same images with no stated difference | 4–5 | Two grids of the same 7 items under different tabs |
| 7 | **Medium** | First direction has no accept or "done" moment and no success state | 7 | The first generation silently becomes "Current version"; the next step is visible only on Overview |
| 8 | **Medium** | The AI disclosure interrupts organising at "Group for me" | 5 | Consent first appears on a moodboard action, not before the first AI use the user expects |
| 9 | **Medium** | Terminology collisions and jargon: "Search directions" vs "Creative Direction", "usable", "references", and "Update" on a first-run result | 2, 6, 7 | Copy audit |
| 10 | **Low** | Noise: competing Home CTAs, the project name repeated 3× plus in toasts, a sticky toast persisting across screens, and an unlabelled stale dot | 1, 2, 5, 6 | Walkthrough log: the "Sections added" toast is visible on 4 later screens |

---

## 4. Recommendations per issue

These recommendations use only existing features and flows. Where one changes copy, behaviour or a default, it says so.

1. **Zero-result first search (Critical)**
   - Generate suggestion chips as **2–3 word visual phrases** derived from the brief, using the existing "Suggest search directions" behaviour, instead of single tokens.
   - **Never offer a chip that returns no results.** Pre-check the result count, and hide or demote zero-result chips.
   - Make the empty-state CTA run the strongest chip, not the first token.
   - Add a scenario acceptance test: the brief "premium Japanese-inspired coffee brand" must yield at least 3 chips with results.

2. **Hidden Save (Critical)**
   - Show a persistent, low-emphasis Save affordance on every result card at rest. Strengthen it on hover; keep it always visible on touch.
   - Show a "Saved" check state on saved cards, so the grid doubles as a progress view.
   - Keep "Save to…" in the overflow (⋯) menu, not beside Save, during the first-time path.

3. **Explore vs. Find (High)**
   - **Find** = "Search for *[project name]*". Keep the brief chips, and show a persistent "Saving to: [project]" label.
   - **Explore** = browsing first: lead with the existing categories and recent or popular content, with search secondary. Its Save always opens the picker.
   - When a user with an open project lands on Explore, offer "Search within *[project]* instead".
   - Copy: rename the Explore subtitle to state its difference ("Browse without a project").

4. **Threshold progress (High)**
   - Add a compact progress indicator on Find, Upload and Saved: "4 of about 6 references, enough to arrange". It reuses the existing THRESHOLD.
   - When the threshold is reached, the toast or banner changes to "You have enough to arrange", with a **Go to moodboard** action.
   - Replace "usable" with a tooltip or plain phrase ("images ATLAS can analyse"), or drop it from first-run copy.

5. **Stage-to-stage momentum (High)**
   - Standardise one **"Next step" bar** pattern, already present on Overview, at the end of each stage: Saved → Moodboard, Moodboard → AI Insights, Insights → Creative Direction.
   - On Insights, repeat **Create direction** at the top (in the summary line), not only at the bottom.

6. **Saved vs. Moodboard (High)**
   - Give each a one-line purpose statement: Saved = "Everything you've kept for this project"; Moodboard = "Arrange your references into sections".
   - Consider (for review, not a new feature) presenting Saved as a **mode or filter of the Moodboard** ("Unsorted") rather than a separate tab under Inspiration. If retained, link the two explicitly ("7 saved · 7 on board").

7. **No first-run "done" (Medium)**
   - On first generation, show a success state: "Your creative direction is ready", with a short summary, plus **Export** and **Review sections** actions.
   - Decide explicitly (a decision for the source docs, not a new feature): either the first generation is auto-accepted (and the UI says so: "Saved as your current direction"), or it enters the same draft → accept flow as later updates. **Recommend auto-accept with clear copy**, since that is less friction for a first-time user.

8. **AI disclosure timing (Medium)**
   - Show the disclosure once, at the **first AI action of any kind**, inline in the project (for example on the Moodboard banner or the Insights empty state before generating), not as an interruption to "Group for me". Keep the content as is.

9. **Terminology (Medium)**
   - "Search directions" → **"Search ideas"**, to free "direction" for the deliverable.
   - "Update direction" / "Update section" on a first-run result → **"Regenerate"** or **"Refresh from insights"**. Show "Update" only when stale.
   - Use "references" consistently, but define it once in onboarding ("references: images you collect for inspiration").
   - Add a one-line note on Insights: "Dismissed insights won't be used in your direction."

10. **Noise (Low)**
    - Home: one primary action (brief plus Start project). Demote the guided start to a text link and collapse "How it works" by default after the first visit.
    - Project name: show it once (the page title). The breadcrumb shows only "Projects /"; toasts say "Saved to project".
    - Toasts auto-dismiss on route change.
    - Label the stale tab indicator ("Out of date") or give it a tooltip.

---

## 5. Revised first-time journey

Same screens and features, **fewer decisions and a continuous next step**. Target: **about 18 actions** from Home to an exported direction, down from about 24.

| Step | Screen | What the user sees and does | Change from today |
|---|---|---|---|
| 1 | **Home** | One field: "What are you creating?" Types the brief and clicks **Start project**. | Fewer competing CTAs (#10) |
| 2 | **Overview** | "Project created." The brief is saved. One dominant next step: **Find images** (with Upload as secondary). | One primary CTA; "Search ideas" collapsed (#9) |
| 3 | **Inspiration → Find** | Header "Search for *Premium Japanese-inspired coffee brand* · Saving to this project". 3–4 visual chips (e.g. *japanese coffee*, *ceramic cups*, *washi packaging*), each known to return results. Progress: "0 of about 6". | #1, #3, #4 |
| 4 | **Results** | Save is visible on every card. Each save updates the progress count and gives a light toast. | #2, #4 |
| 5 | **Reference Detail** (optional) | Source, licence and Save. Unchanged. | — |
| 6 | **Threshold reached** | Banner: "You have enough to arrange", with **Go to moodboard**. | #4, #5 |
| 7 | **Moodboard** (first visit) | Purpose line plus a one-time inline AI disclosure, then **Group for me**, then a proposal, then **Accept**. | #6, #8 |
| 8 | **Moodboard → next** | Next-step bar: **See what they have in common**, which goes to AI Insights. | #5 |
| 9 | **AI Insights** | Generate, then insights. The top summary line has **Create direction**. A note says that dismissed insights are excluded. | #5, #9 |
| 10 | **Creative Direction** | Generated, then a success state: "Your direction is ready · saved as current", with **Export** and **Review sections**. | #7, #9 |
| 11 | **Export** | Includes credits. Done. Overview shows "Everything is up to date". | — |

Collections, Explore and Saved stay available but are **off the first-time critical path**.

---

## 6. Changes required before high-fidelity design

**A. Decisions to record in the source documents** (✅ **resolved in Milestone 2.1**: items 1–6 below map to DL-1 to DL-6 in section 7)
1. Define the first-direction behaviour: auto-accept with explicit copy, or draft and accept (recommendation: auto-accept). This affects UX-FLOWS F-Direction.
2. Define the Explore vs. Find distinction in the architecture: browse-first vs. project-scoped search, and the default save target for each.
3. Decide the Saved vs. Moodboard relationship: keep as a separate tab with purpose copy, or present Saved as the Moodboard's "Unsorted" view.
4. Set the AI disclosure trigger: the first AI action in a project, wherever it occurs.
5. Specify search-suggestion generation rules: phrases not tokens, and a zero-result guard.
6. Confirm the threshold language and value (A7 is still a placeholder at 6), and whether "usable" is user-facing.

**B. Interaction and pattern changes for the wireframe** (to be applied after review)

7. Always-visible Save on result cards, plus a saved state.
8. A threshold progress component on Find, Upload and Saved, plus a "threshold reached" banner.
9. A standard "Next step" bar on every project stage, including the top-of-page CTA on Insights.
10. A first-run success state on Creative Direction.
11. Toasts dismissed on navigation, and the stale indicator given a label.
12. Home simplified to one primary action.

**C. Copy pass** (a single glossary before hi-fi)

13. Rename "Search directions" to "Search ideas"; rename "Update" to "Regenerate" when not stale; define "references" once; drop or explain "usable"; add the dismissed-insights note; add purpose lines for Find, Explore, Saved, Moodboard and Collections.
14. De-duplicate the project name across the breadcrumb, switcher, title and toasts.

**D. Validation before hi-fi**

15. Re-run the scripted first-time walkthrough after the changes. The target is ≤ 18 actions, with zero dead-end states.
16. Run a moderated test with 5 first-time users on the coffee scenario. Measure time to the first save, whether users find Save unaided, whether they can explain Explore vs. Find and Saved vs. Moodboard, and whether they reach a direction without help.
17. A mobile (390px) pass on the revised path. Save visibility and the next-step bar are the most at-risk items on touch.

---

### Known non-UX item (from the previous milestone, unchanged)
The prototype's unguarded `history.replaceState` blanks it in sandboxed embedded previews. A guarded call is still the recommended fix whenever prototype changes are approved.

---

## 7. Decision log (Milestone 2.1)

All six decisions below are **Resolved**: approved by the product owner and applied to `ATLAS-PRODUCT-ARCHITECTURE.md` (v2.3), `ATLAS-UX-FLOWS.md` (v2.3) and `ATLAS-WIREFRAME-PLAN.md`. Prototype changes have **not** been made; they follow review.

| ID | Decision | Status | Resolves | Architecture | UX flows | Wireframe plan |
|---|---|---|---|---|---|---|
| **DL-1** | **First Creative Direction requires explicit acceptance.** AI-generated output stays a draft until the user accepts it. *The user decides; AI proposes.* | **Resolved** | Issue 7; §6 A1 | **D18**; §4.8, §5.1, §6.5, §6.9, §7.7 | **UXD13**; 1.5 rule 1, F9, F10, §5, EC16 | 2.2, 4.5, W05, 6.5, 9.1 |
| **DL-2** | **Explore vs Find.** Explore is open-ended visual discovery across ATLAS; Find is project-specific inspiration discovery scoped to the active project's brief. | **Resolved** | Issue 3; §6 A2 | **D19**; §2.1, §2.3, §2.4, §4.3, §6.3, §6.6, A12, R4 | **UXD14**; shared terms, C7, F1, F3, UX-A2 superseded | 2.2, 4.1, W03, 7.3 |
| **DL-3** | **Saved references vs Moodboard.** Saved references contain all references collected for a project; the Moodboard contains selected references arranged into sections; clear in navigation, labels and empty states. | **Resolved** | Issue 6; §6 A3 | **D20**; §2.3, §2.4, §4.5, §4.6, §5.1, §6.6, §6.7 | **UXD15**; shared terms, C15, C18, F6, F7, F10 | 2.2, 4.1, 4.3, W05, 6.5 |
| **DL-4** | **AI disclosure timing.** AI usage is explained before the user's first AI-powered action; no unexpected disclosure interruptions during moodboard organisation. | **Resolved** | Issue 8; §6 A4 | **D21**; §4.2, §4.6, §5.1, §6.7, A2 (timing only) | **UXD16**; 1.3, C30, F2, F3, F7, F8, F9, UX-A3 (timing) | O6, 4.1, 4.3, 4.4, C30 |
| **DL-5** | **Suggested searches.** Meaningful visual search phrases from the brief; no isolated generic words; validated against available results; useful alternatives when none are found. | **Resolved** | Issue 1; §6 A5 | **D22**; §4.0, §4.2, §4.3, §5.1, §6.3, §6.6 | **UXD17**; C7, F2, F3, EC4, UX-A48 | 4.1, 6.8, 7.3 |
| **DL-6** | **Reference threshold.** Clear progress toward a minimum of six usable references ("3 of 6 references"), explaining what counts as usable and why more are needed. Six is the current MVP threshold, not a validated guarantee of AI accuracy. | **Resolved** | Issue 4; §6 A6 | **D23**; §4.5, §4.7, §5.1, §6.5, §6.6, §6.8, A7 (resolved for MVP) | **UXD18**; 1.3, C21, new **C38**, F2, F3, F4, F6, F8, F10, EC11, UX-A7 (partly) | 4.1, 4.4, W05, C38, 7.1 |

### 7.1 How each decision was interpreted
- **DL-1:** applies to the **Creative Direction**, first version included. The first draft is read-only, persisted, not exportable and not marked complete until **Accept direction**; **Discard draft** returns to "not generated". Later updates keep the existing draft-and-compare model.
- **DL-2:** brief-based suggestions now appear **only in Find**. Explore shows categories and a link to a recent project's Find. This **refines UXD3 / A12 and supersedes UX-A2**, which had allowed project suggestions in Explore.
- **DL-3:** the tab label is now "Saved references (n)" and the Moodboard tray is "Not on the board yet". Saved references show an "On the moodboard" marker, and the board shows "*N* of *M* saved references on the board". Removing an image from the board keeps it saved. The data model is unchanged.
- **DL-4:** the disclosure is shown **inline beside the first AI action offered** (normally **Suggest searches** in Find), before it is pressed. If unseen by the time the user reaches the Moodboard, it appears inline beside **Group for me**, never as a dialog while organising. Disclosure **wording** and AI permissions remain open (A2, UX-A3).
- **DL-5:** "Suggest search directions" is renamed **Suggest searches** (so "direction" means only the Creative Direction). Suggestions are 3–5 phrases of 2–4 words, each validated with a lightweight search; zero-result phrases are replaced by a broader alternative or dropped. They are shown as "Unchecked" if the provider is unavailable, and No results offers validated alternatives.
- **DL-6:** **usable** means saved to the project, image still available, and allowed for AI analysis. A temporarily unloadable image still counts. Progress uses a new shared component, **C38**. Copy explains why more references help and never promises accuracy. Minimums for Group for me and Create direction are **still open** (UX-A7).

### 7.2 Raised by these decisions (please confirm)
| ID | Question | Default applied |
|---|---|---|
| **UX-A47** | DL-1 covers the Creative Direction. Should the **first AI Insights** set also need acceptance? | No: insights stay current on first generation (they are observations the user pins, edits or dismisses). Alternative: one extra accept step before Create direction |
| **UX-A48** | Suggestion validation details (count, length, broader-alternative rule, "Unchecked" label; validation requests count toward provider rate limits) | As in DL-5; tune with the selected provider (A1, A10) |

### 7.3 Audit items not covered by these decisions (unchanged, still open)
Issue 2 (Save visible without hover), issue 5 (next-step prompts between stages, Create direction position), issue 9 (other terminology: "references" definition, "Update" vs "Regenerate", dismissed-insights note) and issue 10 (Home focus, repeated project name, toast persistence, stale-dot label). §6 B items 7, 9, 11 and 12, and §6 C items 13–14 (except the renames made under DL-3 and DL-5), remain recommendations for the wireframe and prototype pass. No new features were introduced in this milestone.
