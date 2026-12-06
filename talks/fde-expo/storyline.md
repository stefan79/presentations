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

## Flow (v2, 18 slides, for a fast speaker: about 65 s per slide, talk tracks are in the speaker notes)

| # | Slide | Message | Visual |
|---|---|---|---|
| 1 | Cover | Two cities, one question | shapes alone vs bonded |
| 2 | Where we come from | We delivered in phases, with people at scale. It worked. [S] | lanes + baton |
| 3 | AI as a tool for the developer | First wave of AI: individual productivity, nothing shared | 7 developers with halos, no links |
| 4 | **The game changer** | We had 60,000 developers, the customer did not. Now everyone shares the same LLM; scale stopped being the difference. [P: figure is Stefan's] | crowd vs small team + LLM |
| 5 | What changes | Anything describable can be re-implemented; ideas copyable; reference selling slows [S sl. 4] | text, 3 clicks |
| 6 | Old strengths become anti-patterns | Bite-sized info, decks/references, SOW per delivery model, global utilisation, own tooling [P/S] | table, 5 clicks |
| 7 | An anti-pattern in practice | The failure story, 3 days (no names) [P, real figure] | timeline |
| 8 | **The answer: shift left** | Arrive with the solution, not a deck; the lanes dissolve; one shared base [S sl. 4,7,8] | lanes dissolve into prototype |
| 9 | How phases and roles merge | Prototype before the sale; no bite-sized tasks, no SADs; developers can build the factory [P] | text, 3 clicks |
| 10 | Three tools | Estate Scanner, Skill Workbench, knowledge base feed the solution | foundation |
| 11 | Tool 1: Skill Workbench | Share skills, not artefacts | copies drift vs one skill |
| 12 | Tool 2: Knowledge base | One context for everybody; a small team curates | KB hub |
| 13 | Tool 3: Estate Scanner | Let code do the work; AST + call stack load exactly the right code | scanner screens |
| 14 | Example: event storming | Structure from scanner, skill from workbench, context from KB | text, 4 clicks |
| 15 | **In uncertain times, shift the work mode** | Not global optimisation, not ad-hoc team building: working in tribes | text, 3 clicks |
| 16 | Tribes | Stable anchors, a mobile core, one toolchain [S sl. 11, 12] | anchors + core + growing base |
| 17 | Handover | From "here is the SOW" to working together | overlap |
| 18 | The bet | Smaller and faster engagements; falsifiable; Monday action | text |

Open: 'tribes' is new wording. Shadow-deck's model says 'stable anchors, a mobile core, one shared toolchain'; slide 16 maps
tribes onto exactly that, so the two do not contradict. Confirm with Stefan that 'tribe' is the word he wants on stage.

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
- [?] Optional numbers: demo-in-days vs. deck-in-weeks, time lost chasing context. Tokens saved dropped (not relevant); the three-days scope build is real.
- Failure story: tell it without naming the customer or the developers (decided).
- [?] Ownership split: account manager = anchor commitment, mobile core = shared base. Stefan to confirm.
- [?] Zalando slide selection and clearance.
