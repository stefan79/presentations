# Zalando demo — delta list (v4, 2026-11-29)

See `PLAYBOOK.md` for the three scenarios and setup this list serves. v3 = v2 + gaps found while writing the playbook (marked NEW).

Source: paper "Context-Aware Security from Code to Runtime" (2026-11-11) + status
reports from `zalando-secpoc-ab` and `estate-scanner-a7`. Their facts were read
from code/state, NOT run end to end.

Decisions taken: **build real**. Runs on **AWS** (OIDC login), shop only via
port-forward. Findings: existing synthetic ones. **Wiz / Dash0 / SIEM are NOT
simulated**: they appear only as a concept on the deck (integration slide). The
incident in the demo is **hard-coded via a label on K8s resources, loaded by the
K8s plugin**. Part 3 is **suggestion only** (suggested threshold per module; no
pipeline is changed).

Owners: **SC** = estate-scanner repo (`estate-scanner-a7`) · **PoC** = setup, shop,
AWS, data (`zalando-secpoc-ab`) · **DECK** = this repo.
Priority: **P0** demo cannot be told without it · **P1** needed to be convincing ·
**P2** nice to have.

## The three demo parts and what each needs

| # | Part | Story (live, deeplink-driven) | Needs |
|---|---|---|---|
| 1 | Is this finding relevant? | **Finding table** (sorted by priority) → finding → detail (rule, code, first-seen rev, path to crown jewel, tier) → **finding blast radius** | S1 S2 S3 S4 S7 |
| 2 | Triage an incident | **Incident list** (components labelled compromised in K8s) → **incident blast radius** (same diagram, origin = compromised system, over K8s node + AWS infra) → agent suggests actions | S1 S5 S9 P2 P3 D2 |
| 3 | Module criticality → posture | **Criticality view** of software modules (distance to crown jewels, exposure ⇒ tier) with **suggested threshold / gate** per tier from policy | S2 S6 P4 |
| – | Chat | The same three questions to the agent, answers cite graph elements as links | S8 S10 D2 P5 |

## Estate Scanner (SC)

| ID | Pri | Delta |
|---|---|---|
| S1 | P0 | **Blast from a labelled node** (blast diagram merged): add an `incidents` source in `blast.yaml` (`start: {baseType: Deployment, where: {labels: {any: ['secpoc.io/compromised=suspected']}}}`; server S, 0.5 d, YAML) + UI default to the "pod" scenario for incidents (S–M, 0.5 d). Unverified: literal `kind` column, how the picker lists non-finding alerts. Not in the diagram: K8s node/co-located pods (S4 node), known-good build (from the revision list). Deeplink `pp={"finding":"<workload id>"}`. |
| S2 | P0 | **Tier/priority/severityRank/distance/why as stored data via a DERIVE step, not a stitcher** (a stitcher cannot write properties; a server hook would be L). A Node script outside the cluster fetches the blast diagram graph (`project.diagram`, read token), imports `apps/ui/src/widgets/blast/engine.ts`, emits JSONL (`derive:Assessment` nodes linked to module/finding by (type,key)) for `estate load`. **M, ~1–1.5 d.** Must re-run after the last load of cluster/code/findings; on main ids hash the revision, so any new head load invalidates it (persistent ids with change 102 keep it valid). Say **"weighted distance"** on slides (call 1, remote 5 …), not hops. |
| S3 | P0 | **Finding table**: saved view; **two Tabs with two DataTables** over the same query (a sort toggle in one table is unverified). Needs numeric `severityRank` emitted by the sarif plugin (ERROR 3, WARNING 2, note 1; S, 0.25 d) and a secondary column (e.g. `demoOrder`) because payment and ad tie. Unverified: a view `navigate` action targeting `v=diagram:blast&pp={"finding":id}`. |
| S4 | P0 | **Detail panel = extend the existing Inspector** (`apps/ui/src/shell/Inspector.tsx`): Assessment rows (tier, priority, why, path) + revision list. a7 estimate **M, 1–1.5 d**, mostly the data behind it and each part's own query/layout; if the derive step stores the path as a string, display is S. No Ladle story possible (Inspector needs the data client); test against a dev estate. |
| S5 | P0 | **Incident view**: saved view over `baseType: Deployment`, `labels any ['secpoc.io/compromised=suspected']` (label value is **`suspected`**; earlier `true` was wrong). Incident id is the whole label list unless the K8s scanner promotes `secpoc.io/incident` to a property (S, plugin change). Open findings via `findings: {depth: 3}` (depth from finding → code → module → workload unverified, dry run). Tier column needs S2. |
| S6 | P0 | **Module criticality view**: table over the stored Assessment (tier, weighted distance, why) + suggested-threshold column; part of the demo plugin (S20). Depends on S2. |
| S7 | P0 | **URL state**: add `sel=<element id>` in `url.ts` and wire the inspector's `inspectId` (S–M, 0.5 d); diagram node clicks and edge selection are separate paths (`DiagramHost.tsx`, `AppShell.tsx`). Needed for reproducible per-state screenshots/PDF pages. Also verify framing/cookies behind ingress + oauth2-proxy in a browser. |
| S8 | P0 | **MCP via a small demo plugin** (`agent.queries`; plugin must be installed per project): kebab-case names `crown-jewels`, `incidents`, `findings-by-priority`, `tier-of`. `blast_radius`: either precomputed by the derive script (`blastTop` string per workload/finding → `run_query`, no server code, only precomputed elements) or a server port of engine.ts (M–L, 1.5–2 d, tests). |
| S9 | P0 | **Incident label**: K8s plugin already loads labels/annotations as `key=value` on Workload/Pod/Service — **no plugin change**, only the convention (D-3). Incidents as real nodes with severity/status = out of scope. |
| S10 | P0 | **Skills** `prioritize-findings`, `triage-incident`, `module-relevance` as `skills/<name>/SKILL.md` (pattern of `explore-estate`); project text from `/agent/instructions` + plugin `agent.examples`. Guardrails: read-only, propose, never claim detection/exploitability. |
| S11 | P1 | **Zalando theme**: `projectThemes.ts` takes label, accent, logo only — S, 2–3 h (full token overrides would be M). |
| S13 | P1 | Blast semantics are **largely defined** in `blast.yaml` (weights: call 1, remote call 5, write/read/publish 3, consume 2, same pod 1, declared dep 5, …); `runs-on`/`assumes-role`/`network-path` are `available:false`. Task: document it for the deck and decide which become available (D-6). |
| S14 | P1 | **NEW — Owner / "what changed"** on the detail panel: owner property; last commits and build/deploy record per component (revision data exists; surface it). |
| S15 | P1 | **NEW — Sort toggle** in the finding table: flat severity vs. priority (tier-based), so the change of order (or its reason) is visible. |
| S16 | P0 | **First-seen / blame**: not computed by the platform. Options: replay script records it, or a small plugin of `Revision`-base elements generated from `git log` (commit, message, author, diffUrl; pattern `cicd:Revision`; S–M, 0.5 d) which also puts the commit message into the graph. |
| S17 | P1 | **Change 102**: no hard prerequisite for replay or compare on main (compare joins on `identity`); clean replay on a fresh project works if each commit is loaded once, oldest first, with consistent source and subpath. 102 is code-complete and merging; ends with AWS release 0.13.0-test behind a per-project `persistentIdentity` switch. **Decision (Stefan): build the history on one identity model and do not flip afterwards.** |
| S18 | P0 | **Revision timeline** for the staged commit: revisions exist per source/plugin (`Project.revisions`: revision, dirty, marker, head, loadedAt), not per module; `diffUrl` exists on Findings only; no repo URL on code elements on main. Either hard-code the GitHub repo URL in the UI (S) or load the git-history `Revision` elements (S16). Compare must show an `added` node: the staged commit must **add a new function/route** (body-only edit or comment may not show; a comment line shifts `startLine` of later functions). |
| S19 | P0 | **Incident runbook in the skill** (PLAYBOOK §14): `triage-incident` ships `references/incident-runbook.md` (window, isolate, preserve evidence, credentials, replace, Kafka/downstream data, verify), filled from graph facts and cited per step; agent proposes, never executes. `blast_radius` must return callers/callees, node and co-located pods, topic → consumers → tables, the known-good build to roll back to, and the module's revisions. |
| S20 | P0 | **NEW — Derive script + demo plugin** (a7: M, ~2 d; items S3, S5, S6, S8 hang off it): derive script (S2), plugin with the `Assessment` type, `agent.queries` and the three views (finding table, incident view, criticality table). |
| S21 | P0 | **NEW — Small plugin changes** (est-plugin-code): sarif emits `severityRank` (S); K8s scanner promotes `secpoc.io/incident` to a property (S); **checkout scanned from code** (go-code + http-contract, messaging, data-model stitchers exist) — hard dependency for the claim "shipping reaches the order records" (see P12). Optional: `k8s:Node` + RUNS_ON (S–M, 0.5–1 d; ontology allows RUNS_ON Deployment → Deployment, so edge from Workload, not Pod; needs `kubectl get pods -o json` node name). |
| S22 | P0 | **NEW — Blast semantics risks (decide)**: (a) `k8s:CONFIGURED_DEPENDENCY` checkout → shipping has weight `refers` forward 5, back null, so blast from shipping cannot follow it back to checkout; the path exists only if checkout is scanned from code (remote 5 → publish 3 → topic → consume 2 → accounting code → write 3 → table → jewel ≈ 13 + local) or by adding a one-line back weight 5 (semantic change the security owner must accept); (b) the source tag `//! estate:crown-jewel` in shipping `main.rs` can mark the whole file as a jewel (extract.py), putting shipping near distance 0 and colliding with the story: tag a specific function, remove it, or check in a dry run. |
| S23 | P0 | **NEW — Chat in the scanner (WP B9, Stefan's decision)**: server streaming chat endpoint (Claude + in-process read-only MCP, skills + `/agent/instructions` as system prompt, `claude-opus-5-5`, server-side refusal fallback, SSE events text/tool/tool_result/notice/error/done, max tool rounds, tool-result truncation, key as server secret) + UI chat view (`v=chat`, deeplink/prefill of a prepared question, three preset chips, tool-call trace, element links as in-app deeplinks, theme) + recorded-answer replay for the offline fallback. Needs an Anthropic key from Stefan in the scanner deployment (kind and AWS). a7 to estimate effort/risk. |
| S12 | P1 | **Login indicator + logout**: Sign out already exists in oidc mode; user name is missing — S (2 h) if oauth2-proxy `/oauth2/userinfo` is routed on the ingress (unverified), else pass `X-Auth-Request-*` headers (S–M). |

## Setup, shop, AWS, data (PoC)

| ID | Pri | Delta |
|---|---|---|
| P1 | P0 | Deploy scanner **`main`** (newer than AWS 0.12.0-test) to AWS: diagrams, finding badges, blast view. |
| P2 | P0 | **(D-6 decided) K8s nodes + AWS base infrastructure under them in the graph** (EKS cluster, worker nodes, network/VPC, IAM roles as far as sensible) and the **links** pod → node → AWS resource. **Scope: nodes and what AWS puts underneath (EKS, EC2 nodes, network). Identity/IAM = outlook only.** Needs (SC) the K8s plugin to emit a Node + `RUNS_ON` (nobody emits it today) and (PoC) the `aws` plugin with a read-only role (PoC step 5, **not started**). No secrets/service accounts by design. Fallback if late: blast radius on calls/topics/DB/same-pod/declared dependencies, K8s node/AWS shown as next layer. |
| P3 | P0 | **Incident scenario**: label one component compromised (suggest `payment`, on the card-data path) in the K8s resources; confirm how fast a changed label shows up (re-ingest time) so it can be flipped **live** on stage. |
| P4 | P0 | **Crown-jewel labels** per paper (card data, order records — not the whole PostgreSQL instance), exposure on frontend-proxy; **module → pipeline link stitched** for the criticality view. |
| P5 | P0 | **Read token + base URL** for the chat backend and how it reaches MCP on AWS. Fix AWS **duplicate source paths**; load the `payment` finding on AWS too. |
| P6 | P1 | Shop reachable via port-forward for "this is the app" moments; documented command; never public. |
| P8 | P0 | **NEW — Dry run on AWS** before the deck narrative is final: record severities of both findings, tier of `shipping` (paper's table does not list it; 'one or two hops' rule suggests tier 1, not 3), crown-jewel labels incl. order data (not the whole PostgreSQL), which edges exist for blast radius (K8s node, AWS role, secrets), whether an owner property exists. Results go back into `PLAYBOOK.md`. |
| P9 | P1 | **NEW — Scenario data**: state of the `payment` feature flag for the card-data finding; at least two commits in the scanned history so a revision compare shows something; exact incident label names (D-3). |
| P10 | P0 | **NEW — AWS migration finished** (being fixed now): one source path, load replaces previous, correct first-seen. Then build the history once (P11). |
| P11 | P0 | **NEW — Build the demo history by replay** (oldest first, newest last; CLI + worktree script; code and findings only; cluster side = head snapshot). 4–5 commits, ids from `git log`. After S17 and P10. Check retention setting on AWS (stored default off, REST reports on). |
| P12 | P0 | **NEW — Scan from code (go for `checkout` is a HARD dependency of scenario 1's shipping path, per a7/S22)**; scan all services is the wider goal. (Validated by secpoc: plugins exist; separate scan list S; loop S; image rebuild M and comes with the AWS migration; tarball via ConfigMap ~1 MiB limit, whole `src/` is 3 MB gz → pack only the needed folders): `.secpoc/services` is the *build* list ("built from this repository; every other component runs the upstream image") and also selects the source packed for scanning; `scan-code.sh` loops five plugins; the CLI image has only node/kotlin/java/dotnet/rust/sarif. Do: separate scan list; add plugins go/python/php/ruby/elixir/cpp to the loop and to the image `secpoc-estate-cli`; check each plugin works on its service. Minimum for the story: **go (checkout, product-catalog)** and cart; the rest if cheap. Source of every service is in the repo (`src/*`: checkout, product-catalog = Go; currency = C++; email = Ruby; quote = PHP; recommendation = Python; flagd-ui = Elixir). Owner PoC; SC confirms plugin maturity. |
| P14 | P2 | **(optional) Second incident**: label `ad` as `INC-DEMO-2` (same alert type as `payment`), so the incident list has two rows ranked by tier and the "same alert, two targets" beat works. Same label mechanism, no code. |
| P15 | P0 | **NEW — Make `shipping` the graph-only finding**: lower the rule severity in `.secpoc/semgrep-flaw5.yml` from ERROR to **WARNING**, so the flat list puts it below the `ad` ERROR and the graph reverses it. `ad` rule stays ERROR. |
| P16 | P0 | **REVISED — Staged critical-change revision** (replaces the seeded change file): one commit in the shop repo touching `payment` (harmless, dummy values, nothing in use) with a message like `payment: widen access to secrets (CRITICAL CHANGE, staged for the demo)` and a code comment; part of the replayed history (P11). A push triggers a pipeline deploy: do it before the freeze. |
| P13 | P0 | **NEW — Low-priority counterpart finding**: both existing findings (shipping, payment) are severity ERROR **and** near crown jewels (shipping's tracking ID reaches accounting's primary key). Plant a finding of the same severity **ERROR** in `ad` (rule + code in the shop repo, e.g. unvalidated request input in a log/format call; PoC chooses the shape; must reach the scanner as a Semgrep SARIF finding on the `ad` module, which needs `p/java` or a custom rule in the Semgrep run and `ad` added to the Semgrep path list in `scan-code-prepare.sh`). Plant a finding of the same severity (tier 3, Java; Semgrep today only runs `p/rust` + `p/javascript` on `shipping` `payment`) so the table shows same severity, different priority. |
| P7 | P1 | Check ingress / oauth2-proxy **headers and cookies** (`frame-ancestors`, `SameSite`, cookie domain) — see D-1. |

## Deck (DECK, this repo)

| ID | Pri | Delta |
|---|---|---|
| D1 | done | Zalando theme, live-demo plugin (iframe + deeplink fragments + screenshot fallback), `make demo-shots`, one PDF page per state. |
| D2 | P0 | **REVISED — Chat lives in the estate scanner (B9/S23)**; deck side = embed the scanner chat view as an iframe (live-demo plugin) + screenshots of prepared answers as fallback. No Anthropic calls from the deck. (Earlier deck backend/panel dropped; sketch kept in `chat-reference/`.) |
| D7 | P0 | **NEW — Chat fallback pack**: one prepared question per scenario with recorded answer citing graph elements; system-prompt guardrails (read-only, propose, state limits, never claim detection/exploitation). |
| D3 | P0 | Deck content: problem, one graph, demos 1–3, **integration concept slide** (Wiz = cloud posture and CVEs, Dash0/SIEM = runtime incidents → set the incident label / feed the graph; no simulation), **outlook incl. CVE reachability** (see Outlook section), ask. |
| D4 | P0 | **Authenticated screenshots** for PDF/fallback (`COOKIE=` exists, untested against OIDC). |
| D5 | P1 | Recorded fallback per demo step. |
| D6 | P2 | Presenter checklist (login before the talk, token expiry, `D` key to screenshots). |

## Outlook (deck slide only, nothing built)

- **CVEs.** Not in the demo: no dependency scan exists. Outlook slide: a dependency
  scan or Wiz supplies the CVEs (package + version); the graph adds the part a flat
  list cannot: **is the vulnerable library/function actually called** from an entry
  point (code graph already has calls and type usage), how close it is to critical
  data, and whether it is exposed. Result: CVE priority by reachability and
  proximity, not only CVSS. Wording: "reachability and proximity", not "exploitable".
- Wiz / Dash0 / SIEM as providers (see D3): cloud posture, runtime incidents.

## Changes v2 → v3 (summary)
- Added S13 (blast-radius edge semantics), S14 (owner / what changed), S15 (sort toggle), P8 (dry-run gate), P9 (scenario data), D7 (chat fallback pack).
- Risk found: the "same severity, different priority" claim and "shipping is isolated" are **unverified**; framing in the playbook is conditional until P8.
- Static environment: no live label flip (P3 is "set before the talk").

## Changes v3 → v4 (summary)
- Blast diagram merged: S1 shrinks to "extend"; S13 shrinks to documentation. K8s node / AWS layer is **not available today** (no plugin emits Node or RUNS_ON; AWS plugin not started) → P2 demoted to P1 with a fallback (D-6).
- Tier/priority must be **stored properties** (no computed columns): S2/S3/S6/S8 depend on it (D-7).
- Detail panel and URL selection are new UI code (S4, S7). Incident view and crown_jewels/incidents queries need no code (S5, S9, S8).
- First-seen is not computed by the platform (S16). History built by replay after change 102 + AWS migration (S17, P10, P11).
- Pipeline scans five services only; `checkout` has no code nodes (P12).
- Card-data flag `emitRawPii` is off; the finding is static. No pipelines run during the talk.
- **Verified from the shop repo:** both Semgrep rules are severity ERROR; the shipping finding feeds the order message that `accounting` stores as a primary key (so it is on the order-record path, not isolated). Added P13 (a same-severity finding in `ad`).
- D-6 decided: K8s nodes + what AWS puts underneath in scope; identity to the outlook.

## Changes v4 → v4.1
- Scenario 1 now has three findings with the `ad` finding (tier 3) as the central contrast (run of show in PLAYBOOK §2).
- Scenario 2 expanded to a 6-minute run of show with two incidents (P14), layer-by-layer blast reading, six analyst questions and agent proposals (PLAYBOOK §3). One paper question ("does observed traffic move toward critical data") is not answerable from the graph: it becomes the Dash0 integration point.

## Changes v4.1 → v4.2
- Scenario 1: `shipping` is now the graph-only finding (WARNING in the list, on the order path); `ad` is an ERROR with no path. Flat order payment/ad/shipping vs graph order payment/shipping/ad (P15).
- Scenario 2 shortened and reframed: one pod marked suspected; what made it critical is the attack, shown as a seeded change history (S18, P16); the agent produces a runbook (S19) incl. Kafka and downstream data. Second incident is optional (P14).
- Conflict to be explicit about: earlier rule was no simulation of Wiz/Dash0; the seeded change history is a deliberate exception, labelled on screen (D-9).

## Changes v4.2 → v4.3
- Scenario 2 history simplified: a staged commit in the repo instead of a seeded change-event file; S18 and P16 revised, no new plugin.
- Runbook promoted to its own section (PLAYBOOK §14) and made a skill deliverable (S19).
- Feasibility to be confirmed by both agents (see PLAYBOOK §15 when answers arrive).

## Feasibility answers folded in (2026-11-29)

From `zalando-secpoc-ab` and `estate-scanner-a7`, read-only, **from code/state, not run** (the live MCP was down for a7). Efforts are theirs; nothing is cut.

- **Not implementable as first written:** a stitcher storing tier/priority (→ derive assertion set, S2/S20); a clean incident id from a second label (→ promote in the K8s scanner, S21); the path shipping → topic → accounting → table without scanning checkout (→ P12/S22); "hops" (→ weighted distance); one table with a sort toggle (→ two tabs, S3); snake_case MCP names (→ kebab-case, S8); revision compare showing the staged commit unless it adds structure (S18); `blast_radius` for any element via saved queries (→ precomputed for the needed ones, S8); a table-level crown jewel and an owner property (secpoc: labels land on workloads only; an owner would be a `secpoc.io/owner` pod label, S).
- **a7's dependency order (facts about what hangs off what):** A) plugins: sarif severityRank, K8s incident property, checkout from code, optional k8s:Node. B) blast.yaml `incidents` source, UI pod default, optional back weight. C) derive script + demo plugin (Assessment, queries, views) — everything numeric depends on it. D) UI: Inspector, `sel`, theme, userinfo. E) skills + chat backend. A, B and E can run in parallel with C.
- **secpoc's facts:** `fraud-detection` is not shown consuming `orders` (kotlin plugin finds no topic) — its tier may differ from the paper; `checkout` ↔ `payment` dependency exists via env variable; the AWS migration has no ETA (depends on a7 step 3, then ~1 day of wall time); pushing to `main` before the new CLI image exists fails the scan step; history commits on a separate branch avoid triggering the pipeline (compare link to be checked once).
- **Chat backend inputs:** `GET /api/v1/projects/{p}/agent/instructions` returns `{"instructions": …}` (read scope); no endpoint serves skills — read the `SKILL.md` files from the repo or the APM package; MCP at `/p/{project}/mcp`, bearer read token (a read-only role not verified; admin token exists).

## Changes v4.3 → v4.4
- Chat moved into the estate scanner (S23/B9): backend + frontend there, deck embeds it; deck no longer calls Anthropic (D2 revised).
- Plugin A1–A3 done by est-plugin-code-0b (local commits, `severityRank`, `incident` property, `k8s:Node` + `RUNS_ON`).

## A5 result (est-plugin-code-0b, 2026-11-29; code-level, stitchers not run live)
- Path shipping route ← checkout → topic `orders` → accounting → tables `accounting.order|orderitem|shipping` **exists on the code side once checkout is scanned** (go-code; rules `go-target-is-rust-route`, `go-topic-is-dotnet-topic`, `dotnet-table-is-sql-table`). Joins need the **same `--revision`** across all plugin loads. Unverified live (dev estate down).
- fraud-detection shows no `orders` consumer: Kotlin extractor misses `.apply { subscribe(...) }`. **Fix approved (small, 0b)**; use the `messaging-polyglot` stitcher for Go↔Kotlin.
- A4 (git-history Revision elements: message, author, committedAt, parent, diffUrl) done; **D-11 = yes**.

## Changes v4.4 → v4.5 (2026-11-29)
- B1 done: views `derive-findings`/`derive-incidents`/`derive-criticality`, queries, derive script; tier cut-offs 5/15/30 (policy; unchanged). Order-path edges missing from the blast DIAGRAM definition (B10 in progress).
- AWS layer: dump-based `aws` plugin (est-plugin-code-0b, WP A7) fed by a read-only export (secpoc); K8s node/AWS in the blast diagram = B7 (Ladle story first). Identity stays outlook.
- Tab selectable by URL param requested (deck deep-links flat vs priority).

## Correction v4.5 → v4.6 (blame data, 2026-11-29)
- Blame on the real shop: payment lines 73–74 = upstream commit 484dfd60 (PII emission flag), ad log line = upstream commit ed8ead1d (2023), shipping = commit 291a1bf4 by us (the only seeded flaw). P13 ("plant a finding in ad") was a rule over existing upstream code, not a planted flaw. Deck and playbook wording corrected: "two upstream, one seeded".
- zalando-secpoc-ab local commit 0334a988 (Semgrep references + short rule fix) changes the final head: replay kind and AWS once after it.

## Decisions still open
- **D-5 Estate for the talk:** AWS (being fixed now) vs kind (stable, newer server today).
- **D-6 (decided):** build K8s Node + AWS infrastructure underneath; identity (IAM, compromised identity) goes to the outlook slide.
- **D-9 Staged revision (decided):** scenario 2's "what happened before" is one staged commit in the shop repo, shown through revision compare + diff link. Labelled "staged"; a real source would be audit logs. Nothing seeded in the graph.
- **D-8 Card-data flag:** leave off (finding is static) vs turn on before the freeze (real dummy card data in traces; needs a trace viewer enabled, e.g. Jaeger, to be visible).
- **D-7 Where tier lives:** server analysis + stored property (recommended) vs stitcher only.

- **D-1 (taken: deck served from the same site as the scanner).** Background: `atlas.blastparts.net` and `login.blastparts.net`
  are the same *site*; the session cookie only works inside an iframe if the deck is
  served from the same site (e.g. `deck.blastparts.net`) or the cookie is
  `SameSite=None; Secure`. A deck on `localhost` is cross-site ⇒ the iframe shows the
  login screen. Not tested.
- **D-2 Where the chat backend runs** (laptop vs AWS) and **which model**.
- **D-10 shipping crown-jewel tag and the shipping → checkout edge (S22):** which fix.
- **D-11 Git-history `Revision` elements (S16)** to carry the commit message into the graph: yes/no.
- **D-3 Label contract** for incidents (names/values) — agree between SC (S9) and PoC (P3).
- **D-4 Paper step 7** (portfolio view, AI context files): keep as closing beat or cut.

## Suggested order
1. PoC: P1, P5, P7. SC: S7 and the framing check. Agree D-3. **S13 spec (SC) before S1.**
2. SC: S9, S1, S2, S8. PoC: P2, P3, P4, P9. **Then the dry run (P8) — gate for the deck narrative.**
3. DECK: D2 against the MCP as soon as S8 exists; D3 skeleton in parallel.
4. SC: S3, S4, S5, S6, S10.
5. SC: S11, S12. DECK: D4, D5 once the UI look is frozen. Rehearse with a fallback run.
