# Reconstruction notes — Trafigura deck (17 → 12 + appendices)

Applied the change request `trafigura-scr-storyline-change-mece.md`. The deck is now a **12-slide customer pitch** (Situation → Complication → Resolution → Value → Execution) followed by **appendices A–K**. Source: `index.html`. The previous 17-slide version is preserved at `index-v1-17slide.html`.

## Old → new mapping

| Old (17-slide) | New home |
|---|---|
| 1 Cover | Slide 1 (outcome promise; "one evidence graph" hero removed) |
| 2 What Trafigura needs | Slide 2 (situation) + AppCat stats moved to Slide 4 |
| 3 Solution overview | **Appendix A** (full architecture) + simplified into Slide 6 |
| 4 Software catalogue | Slide 7 (differentiator) + **Appendix B** |
| 5 Matching (embeddings-not-rules) | **Appendix C** — softened (see below) |
| 6 Reference data | Slide 7 + **Appendix B** |
| 7–8 Graph model / why graph | **Appendix D** |
| 9 Savings levers | **Appendix E** (+ referenced on 2) |
| 10 Initiative request | Slide 8 (new workspace mockup) + **Appendix F** |
| 11 Data requests | Slide 4 (loop) + Slide 9 (blockers) + **Appendix G** |
| 12 Views & outputs | Slide 9 (new control-tower mockup) + **Appendix H** |
| 13 Delivery mode | Slide 10 + **Appendix I** |
| 14 Prices & costs | Slide 8 / 11 + **Appendix F** |
| 15 Proof of concept | **Appendix I** |
| 16 Team | **Appendix J** |
| 17 Commercials | Slide 12 + **Appendix J/K** |

New-build slides: **5** (four-module map), **8** (initiative workspace mockup), **9** (control-tower mockup), plus new visuals on 2, 3, 4, 6, 7, 10, 11, 12.

## Substantive decisions made

1. **MECE enforced** per §3A — each slide owns one question/claim/proof. The three distinct axes are kept separate: initiative lifecycle (3) ≠ evidence iteration (4) ≠ engagement delivery phases (10); single initiative (8) ≠ portfolio control (9); why-persistence (11) ≠ what-it-costs (12). Slide 5 is the only high-level summary (names the four modules, explains none).
2. **Section markers** rendered as unobtrusive chips in the eyebrow (SITUATION / COMPLICATION / RESOLUTION / VALUE / EXECUTION), not full-slide dividers.
3. **§6 softening applied.** Appendix C drops "Embeddings, not rules" and "NO MANUAL REVIEW LOOP"; now: deterministic IDs/joins first → aliases → similarity with explainable confidence; ambiguous/low-confidence links routed to human review; safety-critical retire/consolidate decisions require resolved, reviewed links.
4. **IP / ownership aligned (§2).** No claim that Trafigura owns EPAM's pre-existing Estate Scanner, Pavel's skills or the catalogue accelerator. Trafigura owns its data, findings and commissioned engagement outputs; supplier background tooling is **licensed, not transferred** (slide 11, Appendix J).
5. **All illustrative figures labelled.** INI-014 (€60,600 / €162,640 / 3.8 mo) is marked mock on slide 8 and Appendix F. Control-tower KPIs are mock; **realised savings shown as €0 confirmed** to reinforce "a recommendation is not yet a saving."
6. **Commercials = placeholders only.** Slide 12 and Appendix K use `TBD`; no prices, rates, durations, dates or team sizes were invented.
7. **The graph is positioned as an enabler, not the headline;** customer narrative uses "governed evidence base," with graph mechanics in appendices A/D.
8. **One-off vs persistent** presented as a fair, non-disparaging trade-off (slide 11) with two explicit proposal options (bounded assessment / assessment + reusable capability).

## Known rendering note (not a defect)

On **screen**, reveal.js renders each section `display:block`, so content is top-aligned and slides look airy at the bottom (the established house behaviour). The deck's **print CSS forces `display:flex`**, so the **PDF fills each slide** and takeaways pin to the bottom — QA the PDF (`make pdf-chrome NAME=trafigura-estate-integrated`), which is the proposal artefact. The two mockups (8, 9) fill correctly in the PDF.

## Unresolved assumptions / inputs owed by the author

- Commercial figures (software/tools, compute, labour by role·rate·duration, time-phased) — Appendix K.
- Team sizing & day rates; Trafigura internal rate.
- Replace every `(mock)` figure (slides 8–9, Appendix F) with PoC output before sharing with Trafigura.
- Confirm the **gain-share option** (raised 5 Oct) and the triage **"classification pending review"** status.
- Add the explicit application-360 **RFP field list** to Appendix D.
- Dependencies: source/system access, tooling & security approvals, contract/entitlement data, named SMEs and decision owners.

## Screen placeholders (to replace with real/mock screens later)

Three clearly-labelled "SCREEN TO FOLLOW" placeholders reserve space where product screens will go:
- **Slide 6** — Estate Scanner *Application 360* panel.
- **Slide 7** — Estate Scanner *Catalogue browser* panel.
- **Slide 8** — *Claude Cowork* interaction (question → overlap table → drafted initiative).

The four existing `assets/ui-*.png` screenshots are from EPAM's code-modernization scanner (off-domain for this deck) and were deliberately **not** used. Replace the placeholders with genuine estate-rationalization screens or design-native mocks before sharing externally.

## Also produced

- `RFP-coverage-matrix.md` — requirement → slide/appendix → covered / input-needed.
