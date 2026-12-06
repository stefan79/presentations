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
| 3 | 3 | **City 1 in practice: a failure** | I found developers, aligned on the approach, gave them the material. They looked at it without ever speaking to the customer or the team and decided on their own: too complicated, we don't need this. Then the loop: we talked to the customer, broke it down for them, and the developers started writing delivery plans for what is in and out of scope, while the entire scope suggested in the meetings was built in three days. Bite-sized information and no shared context cost us the conversation. | P (my experience, anonymised; verify the 'three days' figure before stating it) |
| 4 | 3 | **What AI changed** | We all share the same AI, so anything describable can be re-implemented. A SOW for a classic application stops being the product. Ideas are copyable; a running solution is not. Reference selling slows down: AI disruption outruns large projects. | S (sl. 4); SOW claim P |
| 5 | 2 | **Shift left** | Arrive with finished prototypes and solutions, not decks. Solutioning moves in front of the sale. The phases blur. | S (sl. 4, 7, 8) |
| 6 | 3 | **The foundation shift left needs** | The example: instead of a virtual event storming that ends in delivering prompt results, the structure of the application landscape comes from the Estate Scanner, the skill to run the event storming comes from the Skill Workbench, and the organisational context comes from the knowledge base. Skills are shared, not generated artefacts; the KB is one shared LLM context a small team can maintain; the scanner lets code do the work and saves tokens by working on a preloaded context. | P (tools only named in shadow-deck); [?] one number for tokens saved |
| 7 | 3 | **City 2: how we organise** | Agency model: small teams on overlapping projects with high confidence. Stable anchors, a mobile core, one shared toolchain. This keeps teams together at varying utilisation. | S (sl. 11, 12), agency framing P |
| 8 | 2 | **Handover becomes working together** | Not "here is the SOW, now I leave". The core works alongside the customer and the domain anchors; handover is longer and more intensive because FDEs gather more insight faster and the customer's trust grows. | P; consistent with the shadow-deck model (handover moves later, not abolished) |
| 9 | 2 | **Evidence: the Estate Scanner at work** | Opener slides from the Zalando deck (problem, one graph) plus a short live or recorded run on the Astronomy Shop. Anonymised, real / staged / concept labelled. | needs the kind instance running (currently down) and clearance on the client name |
| 10 | 1 | The bet and the Monday action | Engagements get smaller and faster (falsifiable). What would prove us wrong. One thing to do on Monday. | S (sl. 4) |

## Animation (reveal, replaces the older swap/grow draft)
- Slide 2: lanes with a shape handed across clean boundaries.
- Slide 5: the boundaries dissolve; shapes move through.
- Slide 7: shared foundation layer grows underneath; core stays, anchors stay, rings grow with each project.

## Expect these objections (prepare an answer for each)
1. "That's not forward deployed." -> Answer: who is the FDE, where does the handover sit (slide 8).
2. "Show the data." -> No measured numbers exist. Lead with the arguments that need none; label estimates.
3. "Who pays for it?" -> Proposal [P, to confirm]: the account manager owns the anchor commitment per account
   (ring-fenced capacity, booked as part of the account plan). The shared base (KB, skills, scanner) is owned by the
   mobile core as a product with a named curator per domain, funded centrally, not by one account. Client-specific
   knowledge stays in the account layer; only sanitised, reusable patterns are promoted to the shared base.
4. "Regulated clients still need a SOW." -> Say "a SOW fixed to a delivery model", not "no contracts".

## Wording to avoid
- "Fixed teams", "rotating teams" -> say "stable anchors, a mobile core, one shared toolchain".
- "No handoffs" -> say "handover becomes working together".

## Open
- [?] Any number: tokens saved by Estate Scanner preload, demo-in-days vs. deck-in-weeks, time lost chasing context.
- [?] Failure story: confirm the facts and that nothing in it identifies the customer or the developers.
- [?] Ownership split: account manager = anchor commitment, mobile core = shared base. Stefan to confirm.
- [?] Zalando slide selection and clearance.
