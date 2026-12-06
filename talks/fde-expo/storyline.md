# A Tale of Two Cities — storyline (draft 1)

EPAM FDE Expo · Tue 8 Dec 2026 · 14:00–14:25 Zurich · 20 min talk + 5 min Q&A · live stream, no client names.
Abstract (confirmed 25 Nov): "From individual AI productivity to collective intelligence".

## Governing thought
Shift left is the differentiator, and it only works on a shared technical foundation.
Stable anchors, a mobile core and one shared toolchain let us arrive at the customer with
finished prototypes instead of decks, and keep small teams together at varying utilisation.

## Status legend
[S] supported by the shadow-deck material (docs/storyline.md, slide no.) · [P] Stefan's position/experience,
say so on stage · [E] estimate, label it · [?] open, needs data or a decision.

## Flow

| # | min | Slide | Message | Status |
|---|---|---|---|---|
| 1 | 1 | Title | Two cities, one question: why do some teams multiply each other and others repeat each other? | – |
| 2 | 3 | **City 1: phases** | Clear phases, interfaces and responsibilities; a SOW fixed to a delivery model; handoffs at the boundaries. It worked. | S (chain pre-sales > concept > delivery, sl. 6) |
| 3 | 2 | City 1 anti-patterns | Developers get bite-sized information; no knowledge base; each team keeps its own context. A pattern I learned the hard way. | P |
| 4 | 3 | **What AI changed** | We all share the same AI, so anything describable can be re-implemented. A SOW for a classic application stops being the product. Ideas are copyable; a running solution is not. Reference selling slows down: AI disruption outruns large projects. | S (sl. 4); SOW claim P |
| 5 | 2 | **Shift left** | Arrive with finished prototypes and solutions, not decks. Solutioning moves in front of the sale. The phases blur. | S (sl. 4, 7, 8) |
| 6 | 3 | **The foundation shift left needs** | Shift left needs a technical foundation. Three parts: (1) Skill Workbench: share skills, not generated artefacts. (2) Knowledge base: one shared LLM context, anybody can pitch in, a small team can maintain it. (3) Estate Scanner: let code do the work, save tokens by working on preloaded context. | P (tools only named in shadow-deck); [?] one number for tokens saved |
| 7 | 3 | **City 2: how we organise** | Agency model: small teams on overlapping projects with high confidence. Stable anchors, a mobile core, one shared toolchain. This keeps teams together at varying utilisation. | S (sl. 11, 12), agency framing P |
| 8 | 2 | **Handover becomes working together** | Not "here is the SOW, now I leave". The core works alongside the customer and the domain anchors; handover is longer and more intensive because FDEs gather more insight faster and the customer's trust grows. | P; consistent with the shadow-deck model (handover moves later, not abolished) |
| 9 | 2 | **Evidence: one real case** | One solution built up front with the toolchain (Zalando Estate Scanner demo, anonymised). Real / staged / concept labelled. | needs clearance, remove client name |
| 10 | 1 | The bet and the Monday action | Engagements get smaller and faster (falsifiable). What would prove us wrong. One thing to do on Monday. | S (sl. 4) |

## Animation (reveal, replaces the older swap/grow draft)
- Slide 2: lanes with a shape handed across clean boundaries.
- Slide 5: the boundaries dissolve; shapes move through.
- Slide 7: shared foundation layer grows underneath; core stays, anchors stay, rings grow with each project.

## Expect these objections (prepare an answer for each)
1. "That's not forward deployed." -> Answer: who is the FDE, where does the handover sit (slide 8).
2. "Show the data." -> No measured numbers exist. Lead with the arguments that need none; label estimates.
3. "Who pays for it?" -> Agency model smooths utilisation; but the 50% anchor commitment and cross-account
   knowledge sharing (confidentiality/IP, who curates) are not answered yet.
4. "Regulated clients still need a SOW." -> Say "a SOW fixed to a delivery model", not "no contracts".

## Wording to avoid
- "Fixed teams", "rotating teams" -> say "stable anchors, a mobile core, one shared toolchain".
- "No handoffs" -> say "handover becomes working together".

## Open
- [?] Any number: tokens saved by Estate Scanner preload, demo-in-days vs. deck-in-weeks, time lost chasing context.
- [?] One failure story (teams that did not align), anonymised.
- [?] Zalando slide selection and clearance.
