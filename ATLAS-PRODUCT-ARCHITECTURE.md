# ATLAS-PRODUCT-ARCHITECTURE.md

**ATLAS**: an AI-powered visual research and discovery workspace.
*Discover ideas. Connect inspiration. Create visual directions.*

Status: **draft v2.3 for review** (UX decisions applied; final entry points and filters confirmed; **UX validation decisions D18–D23 applied**). Architecture only. No code, no packages; the low-fidelity prototype is a separate artefact and is not yet updated to v2.3.

## 0. How to read this document

Every substantive statement is tagged so nothing is silently invented:

| Tag | Meaning |
|---|---|
| **[D]** Decision | Stated in your brief or confirmed by you since. Treated as fixed unless you change it. |
| **[R]** Recommendation | My proposal, with reasoning. Reasonable, but you can overrule it. |
| **[A]** Assumption | Needed to proceed but **not** decided. Requires your approval (collected in section 10). |

**Built on:** your product brief; the two confirmed decisions below; the committed research (`ATLAS-DESIGN-SYSTEM.md`, `mission-003-atlas-pinterest/GESTALT-RESEARCH.md`, Pinterest screenshots under `mission-003-atlas-pinterest-ultra/atlas-pinterest-ultra-design/screens/`). **Not** built on user research: user needs in section 1 remain hypotheses.

**Pinterest's role [D]:** a visual design-system and interaction reference only. Not an image source, not a product model, not an information-architecture template.

### 0.1 Confirmed since v1 [D]
| Decision | Summary |
|---|---|
| **D11 Image sourcing: HYBRID** | Two primary sources: **(1) user uploads** and **(2) licensed image discovery** through a third-party provider whose licensing and API terms permit the intended use. |
| **D12 Audience: BOTH** | Designers/creative professionals **and** founders/marketers/people without formal design training. Neither is secondary. |
| **D13 Sourcing constraints** | No scraping of Pinterest, Instagram or other social platforms. No assumption that publicly visible images are free to use. Preserve source attribution, provider, source URL and licence/usage information where available. Always show whether a reference is uploaded or from a provider. |
| **D14 No provider selected yet** | No specific image API is chosen or assumed. Provider selection needs a separate evaluation. |
| **D15 Pasted image URLs are separate** | Not part of the confirmed hybrid decision. Optional and marked for later evaluation. |

### 0.2 What changed in v2
| Area | Change |
|---|---|
| §1 | Both audiences treated as equal; new segmentation, needs, value proposition and principles (provenance, plain language, progressive disclosure) |
| §2 | One navigation for both audiences; Inspiration tab redefined as **Find / Upload / Saved**; new 2.5 on shared core with progressive disclosure |
| **§3 (new)** | Hybrid image-source architecture: source-agnostic reference model, required metadata, attribution UI, storage, provider modularity, evaluation criteria |
| §4 | Journey rewritten with upload and licensed-search states and both audiences' paths |
| §5 | MVP scope split into first working version / after / future; new dependencies and risks (5.5) |
| §6 | Every screen revised; new shared Reference Detail and Source Badge specs |
| §7 | Data model corrected (core entities vs join tables vs nested structures), moodboard integrity rule, source-agnostic Reference |
| §10 | Decisions, recommendations and assumptions re-tagged; assumptions renumbered |
| **v2.1** | **Staleness no longer depends on provider availability (4.7, 6.8, 3.5); InsightSet draft/current/previous structure and new 7.7; Explore gains 6–8 broad visual categories (5.1, 6.3, 4.3, A12 resolved); custom tags deferred (2.5, 3.3, 5.2, 6.0, 6.6, 7.4, 7.6); search results page 6.11; project switcher (6.5); source and colour filters (5.1)** |
| **v2.2** | **D16 New Project entry points (2.2, 4.1; top-bar button removed); D17 Source and Colour filters with colour metadata only where available and permitted (3.3, 3.4, 4.5, 4.9, 5.1, 6.6, 6.7, 6.8, 6.10, A18 stays unresolved until provider evaluation); screen count corrected from ten to eleven (D6, §6, §9)** |
| **v2.3** | **UX validation decisions (from `ATLAS-UX-AUDIT.md`): D18 the first Creative Direction is a draft until the user accepts it (4.8, 6.9, 7.7); D19 Explore is open-ended discovery, Find is scoped to the active project's brief (2.1, 2.3, 2.4, 4.3, 6.3, 6.6; brief suggestions no longer appear in Explore); D20 Saved references vs Moodboard defined and labelled (2.3, 4.5, 4.6, 6.6, 6.7); D21 AI disclosure before the first AI-powered action, never as an interruption during moodboard organisation (4.2, 4.6, 6.7); D22 suggested searches are validated visual phrases, renamed from "search directions" (4.0, 4.2, 4.3, 6.6); D23 six usable references is the MVP threshold, with visible progress and a definition of "usable" (4.5, 4.7, 6.5, 6.6, 6.8; A7 resolved for MVP)** |

---

## 1. Product definition

### 1.1 Problem statement [R]
Creative work starts with a brief and a hunch ("a premium Japanese-inspired coffee brand"), but the path from that sentence to a confident visual direction is fragmented. People collect inspiration across search engines, social boards, screenshots and folders. The references live apart from the brief, nothing connects them, and the hardest step, spotting what the references have in common and turning it into a decision, is done by hand or not at all. ATLAS closes that loop: brief → references → patterns → direction, in one workspace, using images the user owns or has access to under clear licensing.

### 1.2 Target users [D: both audiences, equal]
Named in the brief **[D]**, and confirmed as co-primary **[D12]**:

| Audience | Who | What the product must do for them |
|---|---|---|
| **Experienced creatives** | Designers, art directors, creative professionals | Control and rigour: organise, reorder, annotate, override AI; use and see professional terminology; produce a defensible direction with traceable sources |
| **Newcomers to visual work** | Founders, marketers, people without formal design training | Approachability and guidance: a first moodboard without prior knowledge, plain-language explanations, sensible defaults, no jargon wall |

**[R]** These are two *depths of use of one product*, not two products. People move between them (a founder gets more fluent; a designer in a hurry wants defaults). The architecture therefore has one navigation, one workflow and one data model, with **progressive disclosure** (2.5) providing depth.

### 1.3 User needs and pain points [A: hypotheses to validate]
| Pain point (hypothesis) | Applies to | Implied need |
|---|---|---|
| Inspiration is scattered across tools | Both | One place to collect references against a specific brief |
| Not sure where to start or what a moodboard is | Newcomers | Guided first run, examples, plain-language prompts |
| Boards get large and unstructured | Both | Easy grouping, optional AI help, full manual control |
| Hard to articulate *why* a set of references works | Both | Pattern spotting, named in plain words, with professional terms available |
| Design vocabulary is a barrier | Newcomers | Plain-language labels and explanations; no assumed terminology |
| AI output feels like a black box or gets in the way | Experienced | Visible evidence, and the ability to edit, dismiss and override |
| Unclear whether an image can be used | Both | Visible source, attribution and usage information on every reference |
| Directions are hard to justify to others | Both | Traceability from each claim back to references, with credits |

None validated. **[R]** Cheap validation before building much: 5–8 conversations *per audience*, using the coffee-brand scenario.

### 1.4 Core value proposition [R]
> From a one-line brief to an evidence-backed visual direction, built from images you uploaded or discovered with clear licensing, explained in plain language and fully editable.

Four promises: **(1)** find or bring relevant visual inspiration, with its source always visible; **(2)** see the patterns in what you collected; **(3)** leave with a structured direction you can edit and share; **(4)** get there whether or not you have design training.

### 1.5 Product principles [R]
1. **References are the evidence.** Every AI statement links back to specific references.
2. **The user decides; AI proposes.** Insights and directions are editable drafts, never final answers.
3. **Content first.** Images lead; UI recedes (echoing Gestalt's "minimal… focused on customers' rich content", [typography](https://gestalt.pinterest.systems/v1/foundations/typography), as a design influence only).
4. **One clear next step.** The journey is linear by default but never locks anyone in.
5. **Simple by default, deep on demand.** Progressive disclosure, not modes: the same screens serve both audiences. *(new)*
6. **Plain language first, professional terms available.** Explain in everyday words; show creative terminology as an option, never as a prerequisite. *(new)*
7. **Provenance is always visible.** Every reference shows whether it is yours or from a provider, with its attribution and usage information. ATLAS does not imply that an image is cleared for any particular use. *(new)*
8. **Private workspace, not a feed.** No follows, likes, comments or public profiles in MVP.
9. **Honest about limits.** Show when AI has too little to work with, when a provider is unavailable, and when licence information is missing.
10. **Achievable first.** One licensed provider and uploads, done well, beats several providers done thinly.

### 1.6 Non-goals (MVP) [R]
Social network features, public profiles, ads, shopping, publishing, AI image generation, real-time collaboration, **importing from social platforms**, **multi-provider search**, and any claim of legal clearance for image use.

---

## 2. Information architecture

### 2.1 Evaluation of the initial structure
Your initial sections: Home, Explore, Projects, Collections, Settings, Profile. Verdicts from v1 remain valid; v2 adds the hybrid-source and audience implications.

| Section | Verdict | Reasoning |
|---|---|---|
| **Home** | Keep | Launchpad: start a project from a brief, resume work. Also the newcomer's first-use entry (guided prompt, examples). |
| **Explore** | Keep | **Open-ended visual discovery across ATLAS [D19]**: browsing and searching licensed images without a project. It shares its search engine with project **Find**, but not its purpose: Find is scoped to one project's brief. Uploads are not "explored"; they are added in a project or Collection. |
| **Projects** | Keep, the core | Where the work lives. |
| **Collections** | Keep, defined tightly | **[R]** Reusable groups of references across projects (a personal library). Holds both uploaded and provider references. Not the same as a Moodboard. |
| **Settings** | Keep | Account, preferences, data. |
| **Profile** | Merge into Settings for MVP | **[R]** No public/social layer **[D8]**, so an Account menu holds Profile (name, avatar) and Settings. |

### 2.2 Top-level navigation [R]
Primary (left rail): **Home · Explore · Projects · Collections**. Utility: global search (top bar); **Account menu** (avatar) → Profile, Settings, Sign out. **One navigation for everyone**; there is no beginner/expert variant. Global search covers the user's projects, Collections and saved references and opens a dedicated results page (6.11). **New project [D]** is offered from **Home** (6.2), the **project switcher** in the project header (6.5), the **Projects page** (6.4), and as **inline creation in the Save destination picker**; there is no separate top-bar button.

```
┌──────────────────────────────────────────────────────────────┐
│ ATLAS   [ search references, projects…   ]  (avatar) │
├────────┬─────────────────────────────────────────────────────┤
│ Home   │                                                     │
│ Explore│                  page content                       │
│ Projects                                                     │
│ Collections                                                  │
└────────┴─────────────────────────────────────────────────────┘
```
Visual reference only: the slim left rail and top search bar in `…/screens/pages/ideas-art-961238559656.png`. ATLAS adopts the idea of a rail plus search, not Pinterest's content structure.

**[A]** Web-first and responsive; native apps out of scope.

### 2.3 Inside a project [D: sections; R: refinements]
Sections **[D5]**: Overview, Inspiration / References, Moodboard, AI Insights, Creative Direction.

| Tab | Purpose | What belongs inside | v2 refinement |
|---|---|---|---|
| **Overview** | Orientation and progress | Brief (editable), journey stepper, next step, latest activity, stats | Stepper doubles as the newcomer's guide; compact for experienced users |
| **Inspiration** | Find and gather references | Three modes: **Find** (licensed search **scoped to this project's brief [D19]**), **Upload**, **Saved references** (**all** references collected for this project [D20]) | Each reference visibly labelled **Uploaded** or **[Provider]** (3.4). Pasted URL is *not* a mode in MVP (3.8) |
| **Moodboard** | Arrange and curate | The **selected** saved references the user has **arranged into named sections [D20]**. Built **only from references already saved to this project**; saved references not yet placed wait in a "Not on the board yet" tray | Sectioned grid in MVP; AI "Group for me" optional; full manual control always available. Removing an image from the board never removes it from Saved references |
| **AI Insights** | Understand what you collected | Themes, colours, look-and-feel, gaps, each with evidence references | Plain-language headline first, professional detail on demand (2.5) |
| **Creative Direction** | The deliverable | Structured, editable direction linked to insights and references | Export includes a **Credits** list for provider references (3.4) |

**[R]** Why Inspiration and Moodboard stay separate: collecting is broad and noisy, curating is selective. **[R]** Why Insights and Direction stay separate: observations versus a decision.

**Terms used consistently in the UI [D19, D20]**
| Term | Meaning | Where it appears |
|---|---|---|
| **Explore** | Open-ended visual discovery across ATLAS, without a project | Left rail |
| **Find** | Image search for the active project, using its brief | Project → Inspiration |
| **Saved references** | Every reference collected for this project (uploaded or from the provider) | Project → Inspiration |
| **Moodboard** | The saved references the user has selected and arranged into sections | Project tab |
| **Collections** | Reusable groups of references across projects | Left rail |

### 2.4 Cross-cutting relationships [R]
- **Explore ↔ Find [D19]:** one licensed-search engine, two distinct purposes. **Explore** is open-ended (categories and free search, no brief, no default destination; "Save" asks *which project or Collection*). **Find** is scoped to the active project: its brief drives the suggested searches, the header names the project, and saves go to that project by default. Explore links to a recent project's Find ("Searching for *project*? Open Find") rather than showing that project's suggestions itself.
- **Saved references ↔ Moodboard [D20]:** Saved references hold everything collected; the Moodboard holds the subset the user has placed in sections. Counts make the relationship visible ("7 saved references · 5 on the moodboard").
- **Collections ↔ Projects:** a Collection can feed many projects; a reference can be in many projects and Collections, with **one underlying Reference record** (3.5, 7).
- **Illustrative URLs:** `/home`, `/explore`, `/projects`, `/projects/:id/{overview|inspiration|moodboard|insights|direction}`, `/collections`, `/collections/:id`, `/search?q=`, `/settings`.

### 2.5 One structure, two depths [R] (addresses D12)
**Principle:** same navigation, same screens, same workflow; depth is revealed per surface, not through a global mode switch.

| Mechanism | Newcomer experience (default) | Experienced experience (on demand) |
|---|---|---|
| **First run** | Optional guided first project: a short sequence (write brief → find or upload → arrange → see insights), skippable at any point, with example briefs | Skip the guide; start from a blank brief; keyboard-friendly actions |
| **Language** | Plain labels ("Look and feel", "Main colours", "Recurring ideas") with a "What's this?" explanation | Professional terms shown alongside or under a "Design terms" disclosure (e.g. *visual language, tone, materiality*) |
| **Moodboard** | "Group for me" proposes sections; simple drag into sections | Manual sections, reordering, captions, notes; AI grouping is a suggestion that can be overridden |
| **References** | Save and look; colours shown where available and permitted (extracted for uploads) | Per-reference text notes, filters by source and colour, bulk actions (custom tags are deferred) |
| **Annotation** | Add a text note to a reference or a section | Richer annotation (region pins) is post-MVP; see A16 |
| **AI Insights** | Short plain-language summary of what the references share | Edit, pin, dismiss, reorder; open the evidence; regenerate with only selected references **[R]** |
| **Creative Direction** | Readable draft with a clear summary | Edit every section, regenerate per section, export with credits |
| **Settings** | Sensible defaults | Optional preference to show detailed insight view by default **[R]** |

**[R]** Do **not** add a global "beginner/pro" toggle. A single toggle becomes two products to design, test and explain. Contextual "Show details" controls keep one product.

---

## 3. Image sourcing and the reference model (hybrid) [D11–D15]

### 3.1 The decision, restated
ATLAS supports two primary sources **[D11]**:
- **Uploads:** the user brings their own images and visual references.
- **Licensed discovery:** search through **one** third-party provider whose licensing and API terms permit the intended use. **[R]** Start with one provider only (5.4); **provider not selected [D14]**.

Hard constraints **[D13]**: no scraping of Pinterest, Instagram or other social platforms; nothing found publicly is assumed free to use; attribution, provider, source URL and licence information are preserved where available; uploaded vs provider references are always distinguishable.

### 3.2 Source types
| `source_type` | In MVP? | Origin | Who is responsible for rights |
|---|---|---|---|
| `upload` | **Yes** | The user's own file | The user (confirms rights at upload, **[R]** wording needs legal review, A14) |
| `provider` | **Yes**, one provider | A licensed third-party image API (identified by `provider_key`) | The provider's licence terms; ATLAS displays them, it does not interpret them as legal advice |
| `url` (pasted image URL) | **No.** Reserved only | A user-supplied link | Unclear; **marked for later evaluation [D15]** |

**[R]** The model leaves `source_type` extensible so a future source can be added without redesign, but no behaviour for `url` is specified or built in MVP.

### 3.3 Source-agnostic reference model [R]
One **Reference** record shape serves every source. Common fields are always present; source-specific fields are filled according to `source_type`.

**Common (all sources), required:**
`id` · `owner (user)` · `source_type` · image access (see 3.5) · thumbnail · width/height · `created_at`
**Common, derived or optional:** dominant colours (**only where colour metadata is available and permitted by the image source's terms**: ATLAS extracts them for uploads; for provider images it depends on the provider's terms and **remains unresolved until provider evaluation, A18**) · title/alt text

**Provider references. Required whenever the provider supplies them, otherwise stored as "not provided":**
| Field | Purpose |
|---|---|
| `provider_key`, `provider_asset_id` | Identity of the image at the provider; used for dedupe and re-fetch |
| `source_url` | Link to the image's page at the provider |
| `creator_name`, `creator_url` | Attribution |
| `licence_name`, `licence_url`, `usage_summary` | The licence as supplied by the provider, plus a plain-language summary **only if the provider supplies it or legal review approves our wording [A]** |
| `attribution_required` (+ prebuilt credit text) | Drives credit lines in the UI and export |
| `usage_restrictions` (flags/text as supplied) | e.g. restrictions the provider declares; shown, not interpreted |
| `metadata_retrieved_at` | When we last took this snapshot of the terms |
| `provider_obligations` (e.g. download notifications, required branding) | Provider-specific; **unknown until a provider is evaluated [A]** |

**Upload references, required:**
`original_filename` · `uploaded_at` · `rights_confirmed_at` (user attestation) · `content_hash` (for dedupe)
**Upload, optional:** user-entered credit/source note (e.g. photographer or origin, if the user wants it recorded)

**Per-project data lives elsewhere (7.2):** notes and moodboard placement belong to the project's link to the reference, not to the Reference itself, so the same reference can carry different notes in different projects.

### 3.4 Showing source, attribution and usage in the UI [R]
Goal: users can always tell where an image came from and what is known about its usage, without jargon and without ATLAS making legal promises.

| Element | Where | Behaviour |
|---|---|---|
| **Source Badge** | Every reference tile and detail view | Two clear variants: **Uploaded** (user icon/label) and **[Provider name]**. Always visible on hover/focus on tiles and permanently in the detail view. Never relies on colour alone |
| **Attribution line** | Reference detail; Moodboard captions (optional toggle); exports | "Photo by *Creator* on *Provider*" with links, built from supplied fields. Hidden only if the provider says none is required, **[A]** |
| **Source link** | Reference detail | "View at source" (opens provider page) |
| **Usage panel** | Reference detail | Licence name and link as supplied; any restrictions as supplied; plain-language summary only where available. Header text: "Check the licence before using this image outside this project" |
| **Missing-information state** | Reference detail and tile marker | If licence/attribution is not available: "Usage information not provided. Check the source before using this image." Never shown as "cleared" |
| **Upload state** | Reference detail | "Uploaded by you. You confirmed you have the right to use it" + optional credit note |
| **Credits list** | Creative Direction export | Auto-compiled attribution for provider references used; uploads listed only if the user added a credit note **[R]** |
| **Filter** | Saved view and Collections | Filter by **Source** (All / Uploaded / [Provider]) and **Colour** (only references with available, permitted colour metadata; otherwise the Colour filter degrades gracefully, see 6.6) |

**[A]** Whether the provider requires particular attribution formats or visible provider branding, and whether exports must carry them, is unknown until evaluation (A1).

### 3.5 Storage and duplication [R]
Goal: avoid duplicating image assets while respecting what each source allows.

- **One Reference record per distinct image per user**, linked into any number of projects and Collections through join records. Saving the same image to a second project creates a link, not a copy.
- **Dedupe keys:** uploads by `content_hash` (per user, so one user's upload is never matched against another's); provider images by `(provider_key, provider_asset_id)`.
- **Uploads:** stored once in ATLAS storage, with a derived thumbnail. Deleted when the last link is removed (after a short grace period **[R]**) or when the account is deleted **[A: retention rules, A3]**.
- **Provider images:** by default **referenced, not copied**: ATLAS stores the metadata snapshot and the provider URL/asset id, and fetches the image from the provider for display. Whether the provider's terms **allow caching or copying** (e.g. for thumbnails, colour extraction, AI analysis) is **unknown until evaluation [A3, A18]**. If hotlinking is disallowed or unreliable, this assumption changes and the storage cost model changes with it.
- **Provider image disappears or terms change:** the saved reference keeps its metadata and shows "No longer available from [Provider]" in place of the image; project data (notes, board position, insights citing it) is kept, and affected insights are flagged stale. This applies to **permanent** removal only: a temporary provider outage or rate limit is not a change to the project and **never** makes AI output stale.

### 3.6 Provider modularity [R]
Keep the provider replaceable without redesigning product screens. Conceptual contract (not an implementation):

| Concern | Provider-agnostic rule |
|---|---|
| **Search** | Input: query, optional filters, page. Output: normalised result items (thumbnail, dimensions, provider ids, attribution/licence fields) |
| **Capabilities** | Each provider declares what it supports (e.g. colour or orientation filters). The UI shows only filters the active provider supports |
| **Normalisation** | Provider responses are mapped into the common + provider fields in 3.3. Screens read only the normalised shape |
| **Identity** | `provider_key` + `provider_asset_id` stored on each reference; snapshot of terms stored at save time |
| **Errors** | Normalised states: *unavailable*, *rate-limited*, *no results*, *invalid request*. Screens handle these states, not provider-specific codes |
| **Replacement** | Switching provider affects only the adapter and new searches. Existing saved references keep their stored snapshot and keep working as far as their provider allows |
| **Product copy** | UI text refers to "Images from [Provider]" using a configured name, not hard-coded text |

### 3.7 Provider evaluation criteria (no provider chosen) [R]
Before selecting the first provider, evaluate candidates against this checklist; the choice is a separate decision (A1):

| Criterion | Question to answer |
|---|---|
| **API access** | Is a public API available to us; limits, authentication, stability, terms of service |
| **Licensing** | What licence(s) apply to returned images; are they suitable for our intended use inside a paid or free product |
| **Commercial use** | Are there restrictions on commercial projects or on products like ATLAS |
| **Attribution** | Is attribution required; what format; must provider branding be displayed |
| **Hotlinking / caching** | May we display from provider URLs; may we cache or copy thumbnails or full images |
| **AI/ML use** | Do terms permit analysing images with an AI model, and may analysis results be stored |
| **Obligations** | Download tracking or notification requirements; rate limits; content-policy rules |
| **Image quality and coverage** | Relevance and breadth for brand/lifestyle/interior/packaging style queries (to be tested against example briefs) |
| **Metadata richness** | Creator, licence, colour and tag data available per image |
| **Cost** | Pricing at expected volume; free-tier constraints |
| **Exit risk** | How hard is replacement; data portability of saved metadata |

### 3.8 Pasted image URLs: deferred [D15]
Not part of the confirmed hybrid decision. Left out of MVP behaviour and screens. Questions to settle before it is ever built: rights and attribution for arbitrary web images; whether fetching and storing is acceptable; hotlink fragility; how it avoids becoming a back door to social-platform scraping **[D13]**. Parked as A17.

---

## 4. Primary user journey

Journey **[D]**: Create project → Enter creative brief → Explore inspiration → Save references → Organise moodboard → Generate AI insights → Create creative direction. Example **[D]**: *"I want to build a premium Japanese-inspired coffee brand."*

### 4.0 Two audiences, one journey [R]
| Step | Newcomer path (default) | Experienced path (optional depth) |
|---|---|---|
| 1 Create project | Type the idea in plain words, or pick an example brief | Same box; skip guidance |
| 2 Brief | Free-text only; optional prompts collapsed with hints | Fill audience, mood words, avoid, industry; edit freely |
| 3 Explore | Tap a suggested search in Find; upload a few images they already have | Direct queries, filters, immediate uploads in bulk |
| 4 Save | One-tap save; colours where available and permitted | Notes, source and colour filters, bulk actions (custom tags deferred) |
| 5 Organise | "Group for me", then adjust | Manual sections, order, captions |
| 6 Insights | Plain-language summary | Detail, evidence, pin/dismiss/edit, regenerate on a subset |
| 7 Direction | Readable draft, one-click copy/export | Section-level edit, regenerate per section, credits |

### 4.1 Create project
- **Entry:** Home brief box, the project switcher (**+ New project**), the Projects page, or inline creation in the Save destination picker **[D]**.
- **Interaction:** one field ("What are you creating?"). The text seeds the brief and title.
- **Empty state (first ever visit):** large brief prompt, 2–3 example briefs, a three-step "How it works", and an optional guided tour.
- **Success:** project created; lands on **Overview** with the brief pre-filled and "Next: find inspiration" highlighted.
- **Failure:** blank input → inline hint.

### 4.2 Enter creative brief
- **Interaction:** brief form on Overview. Required: description. Optional: audience, mood words, things to avoid, industry. Prompts include one-line plain-language hints, expandable.
- **Suggested searches [D22]:** **Suggest searches** turns the brief into **3–5 visual search phrases** for licensed search (each 2–4 words naming something that can be seen: a subject, material, setting, light or mood, e.g. *ceramic pour-over coffee*, *washi paper packaging*, *soft natural light interior*). **Isolated generic words** taken from the brief ("japanese", "coffee") are not offered. Each phrase is **validated against the image search** before it is shown; phrases that return no results are replaced by a broader alternative or dropped (4.3). This is an AI-powered action: the AI disclosure is shown **before** it runs the first time (D21). Renamed from "Suggest search directions" so that "direction" refers only to the Creative Direction.
- **Success:** brief saved; validated suggestion chips ready in Find.

### 4.3 Explore inspiration: licensed search
- **Two surfaces, one engine [D19]:** **Explore** (rail) is open-ended discovery across ATLAS: categories and free search, no project context. **Find** (in a project) is scoped to the active project's brief: suggested searches, the project named in the header ("Find images for *Japanese Coffee*"), and saves to the project by default.
- **Interaction:** search by text, tap a suggestion chip (Find) or category (Explore), filter by what the provider supports (**[A]** which filters). Results show provider images with a Source Badge and attribution on detail. Hover/focus reveals Save.
- **Provider label:** results are labelled "Images from [Provider]" **[R]** (provider branding rules unknown, A1).
- **States:**
  | State | Behaviour |
  |---|---|
  | **Empty (no query)** | **Find:** validated suggested searches from the brief (D22) and **Upload** · **Explore:** 6–8 broad visual categories, an **Upload instead** option and, if the user has projects, a link to the most recent project's Find. Never a blank grid |
  | **Loading** | Skeleton tiles |
  | **No results** | Explains, then offers **useful alternatives that are known to return results [D22]**: a broader version of the query and (in Find) validated suggested searches from the brief; plus **Upload your own images** |
  | **Error (transient)** | Plain message with **Retry**; keeps the query |
  | **Provider unavailable** | "Image search is temporarily unavailable." The rest of the project keeps working; **Upload** remains available; retry offered; no technical codes |
  | **Rate-limited** | "Search is busy. Try again in a moment." (copy only; limits unknown) |
  | **Saved** | Small confirmation "Saved to *Japanese Coffee*" with **Undo** |
- **Threshold progress (Find) [D23]:** Find shows the project's progress toward the MVP threshold ("3 of 6 usable references") and updates it on every save (4.5).
- **Suggestion validation states [D22]:** suggestions are checked with a lightweight search request; if the provider is unavailable or rate-limited at that moment, suggestions are shown **unchecked** and labelled as such rather than hidden; if no phrase can be validated, Find explains this and offers the search bar and **Upload**. Validation uses provider requests and counts toward any rate limit (A10).
- **Both audiences:** newcomers follow suggestions; experienced users type and filter immediately.

### 4.4 Add references: upload
- **Interaction:** drag and drop or file picker in the **Upload** mode; multiple files allowed. On first upload, a one-time **rights confirmation** ("I have the right to use these images in my project"; wording needs legal review, A14).
- **States:**
  | State | Behaviour |
  |---|---|
  | **Empty** | Drop zone with plain explanation and accepted formats/sizes **[A14]** |
  | **Uploading** | Per-file progress; user can keep working |
  | **Success** | Thumbnails appear in Saved with Source Badge **Uploaded**; colours extracted (uploads only; provider images depend on provider terms, A18) |
  | **Unsupported / too large** | Per-file inline message naming the limit; other files unaffected |
  | **Upload failed** | Per-file retry |
  | **Duplicate detected** | "Already in this project" / "Already in your library: added a link" (no copy created) |
  | **Partial batch** | Summary: "4 of 5 added" with the failure listed |
- **Optional:** a credit/source note per upload.

### 4.5 Saved references
- **Definition [D20]:** **Saved references** contain **all** references collected for the project, from both sources, whether or not they are on the Moodboard. The Moodboard (4.6) holds the selected subset the user has arranged.
- **Contents:** the project's references from both sources, mixed, each with a Source Badge and an "On the moodboard" marker where placed; filters **Source (All / Uploaded / [Provider])** and **Colour** (where colour metadata is available and permitted).
- **Empty state:** "No saved references yet. Everything you find or upload for this project is kept here." with **Find images**, **Upload**, and (for newcomers) a one-line explanation of why references matter.
- **Threshold and progress [D23]:** the MVP threshold for AI Insights is **6 usable references**. Progress is shown as "*N* of 6 usable references" on Find, Upload, Saved references and Overview, and in the AI Insights blocked state.
  - **Usable** means a reference that is saved to this project, whose image is still available, and which may be analysed by AI (not excluded under A2/A18). A temporarily unloadable provider image still counts.
  - **Why more are needed** (shown with the progress): "ATLAS looks for patterns across your references. With fewer than 6 it can't tell a pattern from a one-off. More references usually give more useful insights."
  - **Status of the number [D23]:** six is the **current MVP threshold, a product setting to tune with real use**. It is not a scientifically validated guarantee of AI accuracy, and the UI never implies that reaching it guarantees good insights.
  - **Reached:** a gentle nudge "You have 6 usable references, enough to start. Adding more usually helps." with **Go to Moodboard**; never blocks saving more.
  - **Exclusions:** if some references may not be analysed, progress counts only usable ones and says so ("5 of 6 usable · 2 excluded from analysis").
- **Provider reference no longer available:** placeholder with retained metadata (3.5).

### 4.6 Organise moodboard
- **Definition [D20]:** the Moodboard contains the **selected** saved references the user has **arranged into sections**. Saved references not yet placed sit in a tray labelled **"Not on the board yet"**. Removing an image from the board returns it to the tray and keeps it in Saved references.
- **Interaction:** drag references into named sections, reorder, add captions or notes. Only references already saved to this project are available **[R: 7.3]**.
- **Empty state (saved references, empty board):** "Your moodboard is empty. Choose saved references and arrange them into sections, or let **Group for me** suggest sections." Newcomers: AI proposes sections to accept or edit. Experienced: ignore it and build manually.
- **Empty state (no saved references):** "Your moodboard is built from saved references. Save some first." with **Find images** and **Upload**.
- **AI disclosure [D21]:** never appears as an interruption while organising. If the user has not yet seen it (for example they skipped suggested searches), the explanation is shown **inline beside Group for me before it is pressed**, so pressing it starts grouping directly. Manual organisation never shows the disclosure.
- **Success:** board looks intentional; Overview marks the step done.

### 4.7 Generate AI insights
- **Trigger:** explicit button, never automatic **[R]**.
- **Input:** brief plus the project's references (uploaded and provider). **[A]** Constraints on sending uploaded (private) images and provider images to an AI model (A2, A18).
- **Output:** recurring ideas, main colours, look-and-feel, gaps. Each shows evidence thumbnails. **Plain-language summary first**, with an optional "In design terms" detail.
- **States:** not generated (explain + button); **too few usable references** (blocked: "*N* of 6 usable references", what counts as usable and why more are needed, links to Find and Upload; D23); generating ("Looking at 14 references…"); failure with retry; **stale** (the brief or saved references changed; a source image that is permanently unavailable counts, a **temporary provider outage does not**); **draft waiting** (an updated version generated but not yet accepted, see 7.7).
- **Control:** pin, dismiss, edit text; dismissed insights are excluded from direction.
- **Updating [D]:** **Update / Regenerate** creates a **draft** set beside the current one; the current set is never overwritten. The user compares the two, keeps edited or pinned insights if they wish, and **accepts** or **discards** the draft; the previous set is retained (7.7).

### 4.8 Create creative direction
- **Trigger:** "Create direction" from Insights or Overview.
- **First direction is a draft [D18]:** the first generation produces a **draft**, clearly labelled "Draft. Not accepted yet". The user reads it and chooses **Accept direction** or **Discard draft** (or generates again). Until accepted, it is not exported, not marked complete on Overview and not used anywhere else. The draft persists across sessions. *The user decides; AI proposes.*
- **Output (after acceptance):** a structured document (4.9), editable inline. The accepted view confirms "Direction accepted" and shows sections, evidence strips, **Credits**, and Copy/Export.
- **Refinement [D]:** updating creates a **draft** beside the current version; the user compares, keeps edited sections if they wish, and **accepts** or **discards** it; the previous version is retained (7.7).

### 4.9 Proposed structure of a Creative Direction [R]
1. **Summary** (one-paragraph direction statement, plain language)
2. **Visual themes** (3–5, with evidence references)
3. **Colour palette** (extracted colours with suggested roles; *roles are proposals*; built only from available, permitted colour data, and omitted with a short note if none exists)
4. **Style / look-and-feel** (keywords, do/don't)
5. **Typography direction** (qualitative, not specific licensed fonts unless the user names them)
6. **Imagery and texture notes**
7. **Open questions / next steps**
8. **Credits**: attribution for provider references used; uploads only if a credit note was recorded

---

## 5. MVP feature scope

**[R]** Scope proposal. Hybrid sourcing is confirmed **[D11]**; keeping it achievable means **one** licensed provider plus uploads, not a multi-provider platform.

### 5.1 First working version (must exist)
| Area | Feature |
|---|---|
| Account | Sign up / log in / sign out; basic settings |
| Projects | Create, rename, list, open, delete; one editable brief per project |
| **Licensed discovery** | Text search through **one** provider behind the adapter contract (3.6); results with Source Badge; save to project; **validated, brief-derived suggested searches in project Find (D22)**; **6–8 broad visual categories in Explore** (neutral placeholders until a provider is selected); relevant saved references may also be surfaced inside project search; states: empty, loading, no results, error, provider unavailable |
| **Uploads** | Multi-file upload; per-file validation and progress; rights confirmation; dedupe; Source Badge |
| **Attribution and usage** | Source Badge; attribution line; source link; usage panel; missing-information state; Credits in export |
| References | **Saved references** view (all references collected for the project, D20) with **progress toward 6 usable references (D23)** and **source and colour filters** (the basic filters; **colour filtering uses only colour metadata that is available and permitted by the image source's terms**; custom tags are deferred); per-project text note; remove; dominant colours (extracted for uploads; provider images only where permitted, A18) |
| Moodboard | Sectioned board of **selected** saved references (D20), with a "Not on the board yet" tray; drag/reorder; section names; captions/notes; "Group for me" (AI explained inline before first use, D21) |
| AI Insights | Explicit generation once **6 usable references** exist (D23); plain-language summary with optional design-terms detail; evidence links; pin/dismiss/edit; stale flag (brief or saved-reference change only); **drafts:** an update creates a persisted draft to compare, then accept or discard (7.7) |
| Creative Direction | Generate from insights; **first direction is a draft until accepted (D18)**; edit sections; update as a persisted draft (compare, accept or discard; previous version kept); copy/export Markdown or text with Credits |
| Collections | Create/rename/delete; add/remove references (any source); "Add to project" |
| Audience support | Optional skippable guided first project; example briefs; plain-language labels with explanations; contextual "Show details"; **AI disclosure before the first AI-powered action (D21)** |
| Quality | Empty, loading, error, success states on every screen; keyboard accessible; reduced motion respected |

### 5.2 Should have after MVP
- **Pasted image URL** capability, only after evaluation (3.8, A17)
- Second licensed provider (the adapter makes this additive)
- Region-pin annotations on references (see A16)
- Free-form moodboard canvas
- PDF export and shareable read-only link
- Browser clipper (subject to the same rights questions as pasted URLs)
- "More like this" similarity search
- Multiple briefs per project; full direction version history
- Dark mode; templates by project type; richer onboarding
- **Custom tags** (deferred; the MVP organises with Collections, text notes, and source/colour filters)

### 5.3 Future possibilities
Team workspaces and real-time collaboration; integrations (Figma, Notion, cloud storage); AI-generated concept imagery; trend feeds; competitor/brand audits; native mobile apps; public sharing of directions.

### 5.4 Provider recommendation [R]
Pick **one** licensed provider for the first implementation, *after* it passes the evaluation in 3.7 (API access, licensing, commercial use, attribution, caching/hotlinking, AI/ML terms, quality, cost). **This document does not name or assume a provider [D14].** If no candidate passes, the fallback is an uploads-only MVP; Explore then shows an upload-led experience until a provider is approved. **[A]** Who performs the legal and commercial review (A1).

### 5.5 Dependencies and risks
| # | Dependency / risk | Impact | Mitigation [R] |
|---|---|---|---|
| 1 | **Provider not yet evaluated or chosen** | Blocks licensed search; shapes storage, attribution and AI-processing design | Run the 3.7 evaluation first; keep the adapter contract provider-agnostic |
| 2 | **Provider terms may restrict caching, hotlinking, AI/ML processing or commercial use** | Could prevent colour extraction, AI analysis, or exports for provider images | Check explicitly during evaluation; design AI input path so provider images can be excluded if needed |
| 3 | **Provider outage, rate limits, or API change** | Search unavailable; broken saved images | Provider-unavailable state, uploads always available, stored metadata snapshot |
| 4 | **User-uploaded content rights and abuse** | Copyright claims; unsuitable content | Rights confirmation, terms of service, a takedown path; moderation policy undefined (A15) |
| 5 | **Privacy of uploads sent to AI** | User trust; legal obligations | Clear disclosure and consent; AI provider decision (A2) |
| 6 | **AI provider and cost model unresolved** | Feasibility and pricing of insights | Decide AI provider early; limit AI runs (explicit trigger) |
| 7 | **Storage cost and retention for uploads** | Cost growth; deletion obligations | Dedupe, per-file limits, defined retention (A3) |
| 8 | **Legal review of rights/usage wording** | Misleading users about licences | Show provider-supplied licence text and links; avoid ATLAS-authored legal conclusions |
| 9 | **Two audiences expand design and testing scope** | Interface bloat or confusing depth | One shared core, progressive disclosure, no separate modes (2.5); test with both audiences |
| 10 | **Hypotheses not yet validated with users** | Building the wrong things | Short interviews per audience before heavy build |
| 11 | **Pasted URLs could drift into scraping** | Violates D13 | Keep deferred and separately evaluated |

### 5.6 Complexity guardrails [R]
Defer real-time sync, free-form canvas math, model fine-tuning, multi-provider federation and heavy moderation. The MVP's hardest parts should be only: **one provider integration**, **upload handling**, **AI over images**, **moodboard drag/drop**.

---

## 6. Screen-by-screen specifications

**Eleven screens:** the ten specified in the brief (6.1 to 6.10) plus Search results (6.11). Common to all screens **[R]**: left rail and top bar (2.2); skeleton loading; inline error with retry; keyboard navigable; visible focus ring; reduced motion respected. Visual tokens from `ATLAS-DESIGN-SYSTEM.md` (tiers noted there); **ATLAS brand colour and typeface are undecided** (A11), so wireframes use neutral placeholders. Every screen supports both audiences through the shared-core approach in 2.5.

### 6.0 Shared components (new)
**Source Badge**
- *Purpose:* show where a reference came from. *Variants:* **Uploaded**; **[Provider name]**. *Placement:* tile (on hover/focus; always on touch), detail view (always), Moodboard captions (optional). *States:* default, "usage information missing" marker. Not colour-only.

**Reference Detail panel**
- *Purpose:* one place for everything known about a reference. *Layout:* large image; Source Badge; attribution line; source link; usage panel; colours; per-project text note; actions (add to Collection, remove from project). *States:* provider image unavailable; usage info missing; uploaded; loading; error.

### 6.1 Login
- **Purpose:** get the user in, simply. **Layout:** centred card; name and tagline; no rail. **Content:** sign-in form; sign-up link; one value line ("From brief to visual direction"); legal links. **Actions:** Log in; Create account. **States:** empty; submitting; invalid credentials; password path; success → Home or last project. **[A5]** Auth method undecided (suggest email magic link or Google).

### 6.2 Home
- **Purpose:** launchpad and first-use entry for both audiences.
- **Layout:** hero brief input; "Continue" row of recent projects; "How it works" strip (shown to new users, dismissible).
- **Content:** brief prompt with example chips; recent projects (mosaic cover, title, progress); suggested explorations **[R]**.
- **Actions:** Start project from brief; open a recent project; **Take the guided start** (optional, skippable).
- **States:** *first-time* (examples, how it works, guided start offered, no recents); *returning* (recents prominent, guide hidden); loading; error.

### 6.3 Explore
- **Purpose:** **open-ended visual discovery across ATLAS [D19]**, without a project. Page subtitle states it: "Browse and search images. Not tied to a project."
- **Layout:** search bar; **6–8 broad visual category chips (neutral placeholders until a provider is selected)**; filter row; result grid; optional details panel. Explore is global; project-scoped search lives in Project Inspiration → Find (6.6). If the user has projects, a quiet link "Searching for *most recent project*? Open Find" leads to that project's Find; Explore itself shows **no brief-based suggestions**.
- **Content:** query; filters **the provider supports** (3.6); result tiles with Source Badge; "Images from [Provider]" label; related searches. Category tabs like `…/screens/pages/ideas-art-961238559656.png` are a possible *pattern*; ATLAS defines its own 6–8 categories; names and provider mapping are decided when a provider is selected.
- **Actions:** Search; Save to project or Collection; open Reference Detail.
- **States:** initial (categories + **Upload instead** + link to a project's Find); loading; no results (validated alternatives, offer upload; D22); transient error (retry); **provider unavailable** (message, uploads still available, retry); rate-limited; saved (Undo). *Uploads are not part of Explore; the upload action leads to a project or Collection.*

### 6.4 Projects
- **Purpose:** the directory of all work. **Layout:** header with **+ New project**; grid/list of cards; sort/filter. **Content:** mosaic cover, title, brief excerpt, journey progress, updated time, reference count. **Actions:** Open; New project; rename; delete (confirm). **States:** empty (invite first project); loading; error; no filter matches; delete confirm.

### 6.5 Project Overview
- **Purpose:** orient the user and drive the journey.
- **Layout:** header with **project switcher** (current project name; recent projects, All projects, **+ New project**) and tabs; main column Brief; secondary column Journey stepper and Activity.
- **Content:** editable brief; stepper (brief → find/upload → save → organise → insights → direction); counts (saved references by source, **"*N* of 6 usable references"** until the threshold is met [D23], references on the moodboard [D20], sections); latest insight/direction summaries.
- **Actions:** Edit brief; one highlighted **Next step**.
- **States:** new project (guide visible, steps unchecked); in progress; **direction draft waiting** (Next step: Review and accept your direction [D18]); complete (an **accepted** direction exists; Refine / Export); loading; error. *Newcomers see the stepper with short explanations; experienced users can collapse it.*

### 6.6 Project Inspiration
- **Purpose:** find, upload and hold this project's references.
- **Layout:** segmented control **Find | Upload | Saved references (n)**; a progress line "*N* of 6 usable references" with a short "What counts?" explanation until the threshold is met [D23].
  - **Find [D19]:** licensed search **scoped to the active project's brief**: header "Find images for *project*", validated suggested searches from the brief (D22), this project as the default save destination, and relevant saved references of this project surfaced in a compact row.
  - **Upload:** drop zone and upload queue (4.4).
  - **Saved references [D20]:** **all** references collected for this project; reference grid, mixed sources, with Source Badges, an "On the moodboard" marker, and the **basic filters, Source (All / Uploaded / [Provider]) and Colour**; toolbar; Reference Detail panel. Subtitle: "Everything you've collected for this project. Arrange your favourites on the Moodboard."
- **Actions:** Save; upload; remove; text note; add to Collection; go to Moodboard.
- **States:**
  - *Find:* initial / loading / no results / error / provider unavailable / rate-limited.
  - *Upload:* empty / uploading / success / unsupported or too large / failed / duplicate / partial batch.
  - *Find:* also **suggestions unchecked** (provider unavailable during validation) and **no valid suggestions** (search bar and Upload offered) [D22].
  - *Saved references:* empty (three ways to add), populated, selection mode (bulk), provider image no longer available, usage information missing, **threshold progress and threshold-reached nudge** [D23].

### 6.7 Moodboard
- **Purpose:** hold the **selected** saved references, **arranged into sections [D20]**. Page subtitle: "Choose saved references and arrange them into sections."
- **Layout:** left tray **"Not on the board yet"** (saved references not placed); main area of named sections (grids); section headers with rename/note; a count "*N* of *M* saved references on the board".
- **Content:** sections; tiles with captions; Source Badges (optional toggle); palette strip (only from available, permitted colour data).
- **Actions:** drag to sections; reorder; add/rename/delete section; **Group for me** **[R]**; notes. **Only references already saved to the project can be placed.** To use a new image, add it in Inspiration first (it then appears in the tray).
- **States:** empty (choose and arrange prompt + **Group for me**, with the AI explanation inline if not yet seen [D21]); populated; dragging (visible targets); AI grouping progress/failed; no saved references (links to Find and Upload); removed from board (back to the tray, still saved); reference removed from project (tile removed with Undo).
- **[R]** MVP is a sectioned grid; free-form canvas is post-MVP.

### 6.8 AI Insights
- **Purpose:** show what the references share, with evidence, in language anyone can follow.
- **Layout:** summary header ("Based on 14 references · generated 2 min ago"); insight cards by type; palette strip (only from available, permitted colour data).
- **Content:** recurring ideas (name, description, evidence thumbnails with Source Badges), colour palette, look-and-feel, gaps. Each card: plain-language headline; **"In design terms"** disclosure.
- **Actions:** Generate; Update / Regenerate (optionally on selected references; always produces a draft); review draft (compare, keep edits, accept or discard); pin; dismiss; edit; open evidence; **Create direction**.
- **States:** not generated (explain + button); **too few usable references** (blocked: "*N* of 6 usable references", what counts, why more are needed, links to Find and Upload [D23]); generating; success; partial failure; error with retry; **stale** (the brief or saved references changed, or an evidence image became permanently unavailable; a **temporary provider outage does not** make it stale); **draft waiting** (compare it with the current version, keep your edits, then accept or discard).

### 6.9 Creative Direction
- **Purpose:** the deliverable: a structured, editable direction.
- **Layout:** document-style single column; section anchors; evidence strip per section; **Credits** section.
- **Content:** sections from 4.9; version selector.
- **Actions:** Generate; **Accept direction** / **Discard draft** for the first draft [D18]; edit inline (accepted version); update (whole or a section; always produces a draft or proposal to compare, keep edits, accept or discard); copy/export (with Credits; accepted version only); open source reference.
- **States:** not generated (needs insights); generating; **first draft awaiting acceptance** (read-only, labelled "Draft. Not accepted yet", Accept / Discard) [D18]; **accepted** (confirmation "Direction accepted", Export and Edit offered); current; edited (marked user-edited); **stale** (brief or saved references changed; never for a temporary provider outage); **draft waiting**; error; export success. *Newcomers get a readable draft to accept; experienced users edit any section after accepting.*

### 6.10 Collections
- **Purpose:** a personal library of reference groups reusable across projects, holding uploaded and provider references.
- **Layout:** Collections list (mosaic covers); Collection detail grid with Source Badges and the Source and Colour filters.
- **Content:** name, optional description, count, thumbnails; reference detail on select.
- **Actions:** Create; rename; delete; add/remove references; **Upload to Collection**; **Add to project**.
- **States:** empty (one line explaining Collections vs Moodboards); loading; empty collection; deleting (confirm; references themselves are kept if used elsewhere); provider image no longer available; error.

### 6.11 Search results (added in v2.1)
- **Purpose:** show matches across the user's own workspace from the top-bar search. A dedicated page, not a results dropdown.
- **Layout:** the top-bar search stays; page title "Results for *query*"; three stacked sections, **Projects**, **Collections**, **References**, each with a count and a "Show all" control; empty sections hidden.
- **Content:** project title and matching brief excerpt; Collection name and count; reference thumbnail, Source Badge, matching text and "Used in" (projects and Collections).
- **Actions:** open a result; refine the query; **Find new images in Explore**.
- **States:** loading; results; no results; nothing saved yet (**Start a project**, which opens Home, and Explore actions); error with retry.
- **Scope:** text matching over the user's own projects, Collections and saved references only. It never queries the image provider and is not visual or AI search.

---

## 7. Core data model

### 7.1 Counting what is what [corrects v1]
v1 said "eight entities" but listed more than eight rows. v2 separates three kinds of thing:

| Kind | Items | Count |
|---|---|---|
| **Core entities** (independent records with their own identity) | User · Project · CreativeBrief · Reference · Collection · Moodboard · InsightSet · CreativeDirection | **8** |
| **Relationship / join records** (link two core entities, may carry link-specific data) | **ProjectReference** (Project ↔ Reference) · **CollectionReference** (Collection ↔ Reference) | **2** |
| **Nested structures** (exist only inside a parent; not independent entities) | MoodboardSection and MoodboardItem (inside Moodboard) · **AIInsight** (each insight card, with its evidence list, inside an InsightSet) · direction sections (inside CreativeDirection) | n/a |

**[R]** Whether nested structures are stored as child rows or embedded data is an implementation choice and not decided here.

### 7.2 Relationships
```
User ──< Project ──1 CreativeBrief
            │ ──1 Moodboard ─ contains → Sections ─ contain → Items
            │                                              Item ──► ProjectReference
            │ ──< ProjectReference >── Reference           (same project only)
            │ ──< InsightSet (current / draft / previous) ─ contains → AIInsight ── evidence ──► ProjectReference
            └ ──< CreativeDirection (current / draft / previous) ── built from ──► InsightSet

User ──< Collection ──< CollectionReference >── Reference
User ──< Reference            (source_type: upload | provider)
```

### 7.3 Moodboard integrity rule [R] (corrects v1)
- A **MoodboardItem references a ProjectReference**, not a Reference directly.
- Therefore an image can only be placed on a project's moodboard if it has already been **saved to that project** (a `ProjectReference` exists).
- Integrity: the item's ProjectReference must belong to the **same Project** as the Moodboard. Removing a reference from a project removes its moodboard items (with Undo) and marks insights that cited it **stale**.
- Why: one place to add images (Inspiration), consistent counts and filters, and per-project notes that travel with the reference.
- Evidence in `AIInsight` likewise points at `ProjectReference`, so insights only cite references that belong to their project.

### 7.4 Entity details (indicative, not a schema)
| Entity | Essential fields | Notes |
|---|---|---|
| **User** | id, email, display name, avatar, created_at, preferences (e.g. show detailed insight view) | Single-user workspace in MVP **[A6]** |
| **Project** | id, user, title, created_at, updated_at | Progress derived from content, not stored |
| **CreativeBrief** | id, project, description, optional audience / mood words / avoid / industry, **edit marker** (last-modified) | 1:1 with Project in MVP; edits overwrite (no history). The edit marker lets AI output detect a brief change (staleness, 7.7) |
| **Reference** | id, owner, `source_type`, image access (stored file *or* provider URL/asset id), thumbnail, width/height, dominant colours, created_at **+ source-specific fields per 3.3** | **Source-agnostic.** One record per distinct image per user (dedupe 3.5). Shared via joins |
| **Collection** | id, user, name, description | Cross-project library |
| **Moodboard** | id, project | 1:1 with Project; owns its sections and items |
| **InsightSet** | id, project, `status` (**current** / **draft** / **previous**), generated_at, accepted_at, source snapshot (the ProjectReferences used + the brief **edit marker**) | One generation of insights; contains its AIInsight items. The snapshot enables **stale** detection (7.7) |
| **CreativeDirection** | id, project, version, `status` (**current** / **draft** / **previous**), structured sections, source InsightSet, source snapshot, user-edited flag, credits snapshot, created_at | Updating creates a **draft** version; accepting it makes it current (7.7) |

| Join record | Fields | Notes |
|---|---|---|
| **ProjectReference** | id, project, reference, note, added_at | The project's membership of a reference. **Placement on the moodboard hangs off this record** |
| **CollectionReference** | collection, reference, added_at | Collection membership |

| Nested structure | Fields | Parent |
|---|---|---|
| **MoodboardSection** | name, note, position | Moodboard |
| **MoodboardItem** | project_reference, section (or unsorted), position, caption (unsorted references are shown in the "Not on the board yet" tray, D20; the model is unchanged) | MoodboardSection / Moodboard |
| **AIInsight** | type (theme / palette / look-and-feel / gap), plain-language headline, optional design-terms detail, state (active / pinned / dismissed), edited flag, evidence (ProjectReferences) | InsightSet |

### 7.5 Source-specific fields on Reference
Defined once in 3.3. Summary: **upload** requires original filename, upload time, rights-confirmation time and content hash; **provider** requires provider key/asset id and stores source URL, creator, licence, attribution flag, usage restrictions and a retrieved-at timestamp **where the provider supplies them** (otherwise explicitly "not provided"). `url` source type is reserved only **[D15]**.

### 7.6 Keeping it lightweight [R]
No entities for providers (a provider is configuration plus an adapter, not a table), custom tags (deferred from the MVP), activity logs, permissions, or sharing. Add them only when a feature requires them.

**[A]** Retention, deletion and any export of user data are undecided (A3).

### 7.7 Versions and drafts of AI output [D behaviour, R structure]
Minimum structure to support the confirmed workflow: **updating AI output never overwrites existing content; it creates a persisted draft that the user compares and accepts or discards.** The Creative Direction goes further: **every** version, including the first, is a draft until accepted [D18].

- **InsightSet** (core entity, the versioned unit for insights) and **CreativeDirection** (already versioned) each carry `status`: **current**, **draft** or **previous**, plus a **source snapshot** (the ProjectReferences used and the brief edit marker). AIInsight items live inside an InsightSet.
- **At most one current and one draft** per output per project. **Previous** versions are retained **[R]**; the MVP UI exposes current, draft and previous only (full history browsing is post-MVP, 5.2).
- **First generation:** an **InsightSet** has nothing to overwrite and becomes current directly. A **CreativeDirection**'s first generation is created with status **draft** and becomes current only when the user **accepts** it [D18]; discarding it leaves the project with no direction. Until then the project has a draft and no current direction.
- **Update / Regenerate** creates the draft. **Accept** swaps (draft becomes current, current becomes previous). **Discard** deletes the draft. Drafts **persist** until accepted or discarded.
- **Staleness is computed, not stored:** an output is stale when its snapshot differs from the project's present state (brief edit marker changed; ProjectReferences added or removed; a source image permanently unavailable). A **temporary provider outage or rate limit is never a change.**
- **Preserving user edits:** when accepting, edited or pinned insights, and edited direction sections, from the current version can be **kept** by selection; nothing is merged automatically. Limitations (no automatic carry-over of dismissals, no merging inside a section, possible inconsistency between kept and new sections) are documented in `ATLAS-UX-FLOWS.md` 1.5.
- **Cost:** every draft is an AI run, including discarded ones (A10).

---

## 8. Design-system alignment (brief)

- **Reference, not copy [D].** Use `ATLAS-DESIGN-SYSTEM.md` tokens where tiered A/B; Tier C items are off-limits.
- **No Pinterest identity.** No red-as-brand assumption, no Pin Sans, no Pin-grid clone, no Pinterest iconography. Brand colour and typeface are open (A11).
- **Pinterest is not an image source [D13]:** screenshots are for visual and interaction reference only.
- **Interaction cues worth adapting [R]:** quiet hover/focus on image tiles (`screens/states/*.png`), skeleton and spinner patterns (`references/ANIMATIONS.md`), soft elevation for floating panels.
- **Source Badge, attribution and usage panel have no Pinterest counterpart** and need ATLAS-defined design using system tokens (status colours, 4px spacing, radius scale).
- **Known evidence gaps:** breakpoints, card and nav specs, layout grid (`ATLAS-DESIGN-SYSTEM.md` §11). The Ultra screenshots show images failing to load, so they cannot be pixel references for image-grid density.

---

## 9. Suggested next steps (after approval)

1. Resolve the highest-impact assumptions in section 10 (A1 provider evaluation, A2 AI provider and data handling, A3 storage and retention).
2. UX flows: the seven-step journey for both audiences, upload and licensed-search states, stale-insight and provider-unavailable edge cases.
3. Low-fidelity wireframes for the **eleven** screens (the ten in the brief plus Search results, 6.11) plus Source Badge and Reference Detail, using placeholder colours and a system font, as planned in `ATLAS-WIREFRAME-PLAN.md`.
4. Define ATLAS's own brand colour, typeface, breakpoints and component dimensions.
5. Technical architecture: provider adapter, storage, AI, auth.
6. Only then, implementation planning.

---

## 10. Product decisions and open questions

### 10.1 Decisions [D]
| # | Decision | Source |
|---|---|---|
| D1 | Product is **ATLAS**, an AI-powered visual research and discovery workspace; tagline "Discover ideas. Connect inspiration. Create visual directions." | Brief |
| D2 | Audience includes designers, founders, marketers and creative professionals | Brief |
| D3 | Core flow: brief → explore → save → moodboard → AI patterns/themes → structured creative direction | Brief |
| D4 | Candidate top-level sections: Home, Explore, Projects, Collections, Settings, Profile (open to refinement) | Brief |
| D5 | Project sections: Overview, Inspiration / References, Moodboard, AI Insights, Creative Direction | Brief |
| D6 | Ten screens to specify in the brief; **eleven** with Search results (6.11, added from the global-search decision) | Brief; count corrected in v2.2 |
| D7 | ATLAS is independent; Pinterest is only a visual design-system and interaction reference | Brief |
| D8 | Do not blindly recreate Pinterest's product, social features or IA | Brief |
| D9 | MVP must be achievable; data model not over-engineered | Brief |
| D10 | Architecture-only stage: no code, no package installs, research and extraction files untouched | Brief |
| **D11** | **Image sourcing is HYBRID: user uploads + licensed image discovery through a provider whose terms permit the intended use** | **Confirmed** |
| **D12** | **Primary audience is BOTH: experienced creatives and non-design-trained founders/marketers; neither is secondary. Shared core, progressive disclosure, plain language, advanced controls available** | **Confirmed** |
| **D13** | **No scraping of Pinterest, Instagram or other social platforms; no assumption that public images are free; preserve attribution, provider, source URL and licence info where available; always distinguish uploaded vs provider references** | **Confirmed** |
| **D14** | **No specific image provider or API selected; selection requires separate evaluation** | **Confirmed** |
| **D15** | **Pasted image URLs are a separate capability, optional, marked for later evaluation** | **Confirmed** |
| **D16** | **New Project entry points:** Home, the project switcher, the Projects page, and inline creation in the Save destination picker. No separate top-bar button | **Confirmed (UX-A42)** |
| **D18** | **The first Creative Direction requires explicit acceptance.** AI-generated output remains a draft until the user accepts it; the user decides, AI proposes (4.8, 6.9, 7.7) | **Confirmed (Milestone 2.1)** |
| **D19** | **Explore vs Find.** Explore is open-ended visual discovery across ATLAS; Find is project-specific inspiration discovery scoped to the active project's brief (2.1, 2.3, 2.4, 4.3, 6.3, 6.6) | **Confirmed (Milestone 2.1)** |
| **D20** | **Saved references vs Moodboard.** Saved references contain all references collected for a project; the Moodboard contains selected references arranged into sections. The distinction is clear in navigation, labels and empty states (2.3, 4.5, 4.6, 6.6, 6.7) | **Confirmed (Milestone 2.1)** |
| **D21** | **AI disclosure timing.** AI usage is explained before the user's first AI-powered action; no unexpected disclosure interruptions during moodboard organisation (4.2, 4.6, 6.7) | **Confirmed (Milestone 2.1)** |
| **D22** | **Suggested searches.** Meaningful visual search phrases generated from the brief; no isolated generic words; validated against available search results; useful alternatives when no results are found (4.2, 4.3, 6.6) | **Confirmed (Milestone 2.1)** |
| **D23** | **Reference threshold.** Clear progress toward a minimum of **six usable references** ("3 of 6 references"), with an explanation of what counts as usable and why more are needed. Six is the current MVP threshold, not a scientifically validated guarantee of AI accuracy (4.5, 4.7, 6.5, 6.6, 6.8) | **Confirmed (Milestone 2.1)** |
| **D17** | **MVP filters are Source and Colour.** Colour filtering uses only colour metadata that is **available and permitted** under the image source's terms; no provider is assumed to permit extraction; where colour data is unavailable the filter degrades gracefully. Provider-dependent extraction stays unresolved until provider evaluation (A1, A18) | **Confirmed (UX-A45)** |

### 10.2 Recommendations [R] (adopt, change or reject)
| # | Recommendation | Why |
|---|---|---|
| R1 | Merge Profile into Settings via an Account menu | No social layer in MVP |
| R2 | Collections = cross-project library; Moodboard = per-project arranged board | Prevents overlapping "save places" |
| R3 | Project tab named **Inspiration** with modes **Find / Upload / Saved** | Clear separation of sources, one place for references |
| R4 | One licensed-search **engine** used by both Explore and Project Inspiration → Find, with distinct purposes per D19 | Less to build, consistent behaviour, no confusion between the two |
| R5 | MVP moodboard = sectioned grid, not free-form canvas | Large complexity saving |
| R6 | AI runs only on explicit user action | Cost control, trust, consent |
| R7 | Every insight cites specific references; flag stale insights | Trust and traceability |
| R8 | Dominant-colour extraction as a deterministic step, not an AI call (subject to A18 for provider images) | Cheaper, predictable |
| R9 | Creative Direction structure in 4.9, including Credits | Concrete AI target, and honours attribution |
| R10 | Updating AI output creates a persisted **draft**; the user compares and accepts or discards; previous versions are kept (7.7) | Safety without overwriting, and without a full history UI |
| R11 | Validate hypotheses with 5–8 conversations per audience | Section 1.3 unvalidated |
| R12 | Defer canvas, sharing, collaboration, integrations | Keeps MVP achievable |
| **R13** | **Start with exactly one licensed provider behind a provider-agnostic adapter; evaluate before choosing (3.6, 3.7, 5.4)** | Delivers hybrid without a multi-provider platform |
| **R14** | **Source-agnostic Reference model with source-specific required fields (3.3)** | Uploads and provider images coexist cleanly |
| **R15** | **Reference provider images rather than copying them by default, subject to provider terms** | Avoids duplication and rights issues |
| **R16** | **One Reference record per distinct image per user; link via joins; dedupe by hash or provider id** | No unnecessary duplication |
| **R17** | **MoodboardItem references ProjectReference only (7.3)** | Integrity and a single add path |
| **R18** | **No global beginner/pro mode; use contextual progressive disclosure (2.5)** | One product, one navigation |
| **R19** | **Plain-language headline first, "In design terms" detail on demand, for insights and direction** | Serves both audiences |
| **R20** | **Show provider-supplied licence information and links; never present an image as "cleared"** | Avoids ATLAS making legal claims |
| **R21** | **Always provide Upload as the fallback when licensed search is unavailable or empty** | Resilience |
| **R22** | **Uploads-only MVP as the fallback if no provider passes evaluation** | De-risks the provider dependency |

### 10.3 Assumptions requiring your approval [A]
| # | Assumption / open question | Why it matters | Suggested default |
|---|---|---|---|
| **A1** | **Which licensed provider (one) for MVP, and who reviews licensing, attribution, commercial use and costs?** (Replaces v1 "where do images come from?", now answered by D11.) | Gate for licensed search; determines attribution UI, caching, cost | Evaluate candidates against 3.7; uploads-only fallback if none pass |
| **A2** | **Which AI provider/model analyses images; may uploaded and provider images be sent to it; what consent and disclosure are shown?** *Timing is now decided (D21): before the first AI-powered action. Provider, permissions and disclosure wording remain open.* | Cost, quality, privacy, legal | Decide after A1; explicit disclosure; allow excluding provider images if their terms forbid analysis |
| **A3** | **Storage and retention:** upload limits, retention, deletion on account removal, grace period; whether provider images may be cached | Cost, legal, privacy | Store uploads once with dedupe; reference provider images by default; define retention before launch |
| A4 | Platform: web-first and responsive; no native apps in MVP | Scope | Web-first |
| A5 | Authentication method | Login screen | Email magic link or Google sign-in |
| A6 | Single-user in MVP (no sharing or teams) | Scope, data model | Single-user; read-only share link later |
| A7 | **Resolved for MVP (D23):** minimum of **6 usable references** before AI Insights can run, with visible progress. A product setting to tune with real use, not a validated accuracy guarantee. *Still open:* minimums for Group for me and for creating a direction (UX-A7) | Blocked-state UX and cost | Resolved for MVP |
| A8 | Creative Direction format and export (screen, Markdown, PDF) and whether exports must carry attribution/Credits | Defines "done"; licence compliance | Copy/Markdown with Credits in MVP, PDF later |
| A9 | Language/locale: English-only UI and prompts in MVP | Copy and AI prompts | English-only |
| A10 | Business model and usage limits (free tier, AI quota, provider API cost) | Drives cost controls | Not designed; limits once pricing is set |
| A11 | ATLAS brand colour and typeface | Needed before visual design | Neutrals + system font for wireframes |
| A12 | **Resolved:** Explore includes **6–8 broad visual categories** (names and provider mapping deferred until a provider is selected). *Revised by D19 in v2.3:* brief-based suggestions now live only in project Find; Explore links to a recent project's Find instead | Explore design | Resolved |
| A13 | Success measures for MVP | Prioritisation | Propose after A1–A3 |
| **A14** | **Upload rules:** accepted formats, size and count limits, and the **wording of the rights confirmation (needs legal review)** | Upload UX and legal exposure | Common web image formats; limits TBD; legal reviews wording |
| **A15** | **Moderation and takedown policy for uploads** | Abuse and legal handling | Terms of service plus a takedown path; heavier moderation deferred |
| **A16** | **How much "annotate" is needed in MVP?** Text notes on references and sections (included) vs region-pin annotations (deferred) | Experienced-user expectations vs scope | Text notes in MVP, pins after |
| **A17** | **Pasted image URLs: when and whether to evaluate** | Rights, hotlinking, scraping risk | Defer until after MVP and a separate evaluation |
| **A18** | **Processing provider images:** may ATLAS fetch them for colour extraction and AI analysis, and store the derived results (colours, insights)? | Determines whether provider references behave like uploads for AI **and for the Colour filter, palette strips and the direction's colour palette**. **Unresolved until provider evaluation; no provider is assumed to permit colour extraction** | Verify in evaluation; design so provider images can be excluded from AI |
| **A19** | **Guided first-run design:** scope of the optional guide and whether example content is needed (examples cannot be sourced from social platforms) | Newcomer onboarding | Text-based examples only; no sample images until A1 resolved |
| **A20** | **Provider branding and attribution display requirements** (format, placement, whether branding must appear) | UI for Source Badge and credits | Unknown until A1 |

### 10.4 What I'd ask you first
1. **A1:** who evaluates providers, and what is the target timeline? Everything licensed-search-related waits on this.
2. **A2/A18:** are you comfortable with uploaded images being analysed by a third-party AI model, with disclosure and consent, and do we accept excluding provider images from AI if their terms require it?
3. **A3/A14:** retention and upload limits, and who reviews the rights-confirmation wording?
4. **A16:** is text-note annotation enough for MVP, or do experienced users need region pins from day one?
5. Is the coffee-brand scenario the primary use case, or one of several equal ones?

### 10.5 Readiness
The document is ready for **UX flows and low-fidelity wireframes** for everything except provider-dependent details (attribution display, provider labelling, filter set, AI handling of provider images). Wireframes can proceed with the Source Badge, Reference Detail and attribution components designed generically, then adjusted after A1.
