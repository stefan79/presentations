# Zalando demo — playbook (draft v2, 2026-11-29)

Three scenarios on the Astronomy Shop + Estate Scanner, plus the setup behind them.
Audience: security experts. Rule: **never oversell** — every claim shows a path or
source on screen; SAST only; Wiz/Dash0/SIEM/CVE are concept/outlook, not shown as
working. Static environment, nothing changed live.

v2 adds sections 10–12 (manipulating the shop and building history, scanner views, agent) from the answers of both agents. Their facts are from reading code/state; nothing was run end to end.

`[CONFIRM: …]` = a fact I could not verify; must be checked in a dry run before it
goes on a slide. Facts come from the paper (2026-11-11) and the status reports of
`zalando-secpoc-ab` and `estate-scanner-a7` (2026-11-29), not from running the system.

## 0. Time budget (~18 min)

| Min | Block |
|---|---|
| 0–2 | Problem + the one graph (code → pipeline → K8s → AWS; crown jewels marked) |
| 2–7 | Scenario 1 — is this finding relevant? |
| 7–13 | Scenario 2 — triage a compromised component |
| 13–16 | Scenario 3 — module criticality → suggested posture |
| 16–18 | Outlook: Wiz / Dash0 / SIEM as providers, CVE reachability, ask (pick one real journey) |

The chat (agent) is woven into each scenario as the "same question, asked in words" moment, ~1 min each, not a separate block.

## 1. Vocabulary to use (and not to misuse)

- **Severity** = what the scanner says about the flaw in isolation. **Priority** = what we do first, after context. We change priority, not severity.
- **Reachability / proximity**: "can this code run on a path that reaches critical data, and how far (weighted distance)?" We do **not** claim exploitability.
- **Crown jewels**: data we label critical (card data; order records). Labelled by us for the demo; at Zalando, Zalando decides.
- **Blast radius**: what a component *could* reach in the graph. Possible reach, not confirmed attacker movement.
- **Tier 0–3**: derived from weighted distance to crown jewels + exposure. Unknown component ⇒ higher tier, never lower.

## 2. Scenario 1 — Is this finding relevant? (5 min) — REVISED v3 (2026-11-29, Stefan approved)

**Why revised:** our earlier custom Semgrep rules matched exact lines (rigged). Now: **Semgrep's standard registry rules on the upstream shop plus ONE organisation-style policy rule** ("no card or credential fields as telemetry attributes"). **Nothing is planted in the findings.** Excluded, and said so: Dockerfile findings (infrastructure hygiene of the lightweight PoC; file-level, not attached to code) and generated code (protobuf). Open-source Semgrep is single-file with no cross-file analysis: say so; other tools would add findings; the graph prioritises whatever comes in.

**Message:** a scanner returns findings of equal-looking severity; the graph orders them by where they sit and shows the path as the reason.

| Finding | Rule source | Severity | Where it sits | Expected in the graph |
|---|---|---|---|---|
| Card number and CVV as trace attributes (`payment/charge.js` 73 and 74; two results of one rule); the upstream flag `emitRawPii` is off, the finding is static | our one policy rule (origin custom) | ERROR | the crown-jewel component | tier 0 |
| TLS client without a minimum version (`product-catalog/opamp.go:147`, CWE-327) | registry (real, upstream) | WARNING | near checkout → payment | tier 1 `[CONFIRM after derive]` |
| Weak UUID version (`load-generator/locustfile.py` 186, 203, 213, CWE-330) | registry (real, upstream) | WARNING | test tooling, far | far / tier 2–3 `[CONFIRM]` |

**Flat order:** the two payment ERRORs, then four WARNINGs (alphabetical on ties: load-generator before product-catalog; no order is claimed among equals). **Graph order:** payment, **product-catalog**, load-generator: the same severity, a different position.

**Run of show**

| ~Min | Beat | Screen | What you say |
|---|---|---|---|
| 0:45 | **Flat view** | Finding table by severity | "Six findings. The scanner says start with the two errors, then it is a pile of warnings." |
| 1:00 | **Add context** | Same table by priority | "Ordered by distance to critical data. The score is not hidden: weighted distance, tier." |
| 1:15 | **payment** | Finding detail, then its blast radius | "Card data into trace attributes when the flag is on. A rule our policy team would write. We show the code, not leaked data." |
| 1:15 | **product-catalog** | Finding detail, then its blast radius | "A real, low finding in upstream code. Nothing in it says critical; the graph shows it sits next to checkout and payment." |
| 0:30 | **load-generator** | Finding detail | "Same severity, nothing critical behind it: test tooling, automated lane, not ignored." |
| 0:15 | **Chat** | "Which finding should I fix first and why?" | Agent answers from the graph with links. |

**Say plainly:** proximity, not impact type; not exploitability; no detection claims. Where the rule comes from (registry vs our policy rule) is shown in the finding detail ("Source" row, origin custom/registry).

**Expected expert questions**
- *"Is a low finding near the jewels more important than a high one far away?"* — Not claimed in general: the tier changes the lane (gate and route), not whether it gets fixed.
- *"Your policy rule is tailor-made."* — It is an organisation-style rule on field names, not on one variable; it also flags any new attribute with those names.
- *"Why are Docker findings missing?"* — Excluded on purpose: file-level, infrastructure hygiene of a lightweight PoC.
- *"What about CVEs / cross-file flows?"* — Outlook; the same principle; this scanner is single-file.

**Needs:** final replay with the new rules (secpoc), derive rerun and finding ids (a7).

## 3. Scenario 2 — Triage a suspected compromised pod (6 min)

**Message:** a pod is marked "potentially compromised". The graph shows what could be affected, what happened to it before the alert (the attack, not the commits), and the agent writes the runbook for this pod from the graph: isolate, preserve evidence, replace, deal with Kafka and the data downstream.

**Setup (static, before the freeze)**
- **The mark:** the `payment` pod carries a K8s label `secpoc.io/compromised=suspected` (+ `secpoc.io/incident=INC-DEMO-1`; names to agree, D-3). Declared, not detected: a Wiz, Dash0 or SIEM alert would set it. One incident only.
- **The history — one staged revision:** a commit in the shop repo, part of the replayed history, in which "something critical was changed" in `payment`, with a plain message and a code comment, e.g. `payment: widen access to secrets (CRITICAL CHANGE, staged for the demo)`. The change itself is harmless (dummy values, nothing in use). In the graph it is a **revision of the `payment` module**: the compare of the previous and the staged revision shows the changed code nodes, and the diff link opens the commit with its message on GitHub. The graph stores neither commit messages nor authors, so the message is read on GitHub through the link.
- **What this does and does not show:** the graph cannot show permission or secret changes (the K8s plugin loads no RBAC and records no secrets, by design); the commit stands in for what an audit log or change record would point to. Say so on screen: "staged revision; a real source would be the audit log". The graph does know `payment` is **tier 0**, so a change in it is a change to a critical module — the same fact the CI/CD gate uses in scenario 3.

**Run of show**

| ~Min | Beat | Screen | What you say |
|---|---|---|---|
| 0:45 | **The mark** | Concept slide (detector raises alert, marks the pod) → incident view, one row: `payment`, tier 0, open findings | "Detection is another tool's job. We start from the mark and add context." |
| 1:30 | **Blast radius** | `v=diagram:blast`, origin = the marked pod; read layer by layer (below) | "This is what could be reached, closest and heaviest first. Not what was reached." |
| 1:15 | **What happened before** | Revision compare of `payment`: previous vs staged revision (changes only) + the diff link to the commit and its message | "This revision changed something critical in a tier-0 module; the message says what. Not an old bug: a change, shortly before the alert. In real life the audit log or a change record points here; this one is staged." |
| 2:00 | **Runbook** | Chat: "payment is suspected compromised — give me the runbook." Agent answers with steps and element links | Walk the phases (below) |
| 0:30 | **Limits and bridge** | Slide | What is real, what needs real feeds |

**Reading the blast radius** (each layer says whether it exists today)
1. Code and calls (exists): callers (`checkout`, expected `[CONFIRM: edge, P12]`) and callees, closer = heavier.
2. Data (exists): the order path from `checkout` through the Kafka topic to its consumers and the tables they write; crown-jewel labels.
3. Workload (exists): same pod, sibling containers.
4. K8s node (**to build**, D-6): the node `payment` runs on and the other pods scheduled there.
5. What AWS puts underneath (**to build**, D-6): the EC2 node, the EKS cluster, the network.
6. Identity (**outlook**): roles and what a compromised identity could do — told, not shown.
If 4–5 are late: show 1–3 and name the rest as next layers. Do not show or claim what is not built.

**What the agent produces: a runbook for this pod** (template in the skill, filled with graph facts; read-only; the agent never executes, a human decides; command templates are for the owner)
1. **Set the window.** Start of suspicion = the staged revision of `payment` (its deployment); end = now. Everything below refers to this window. (The graph orders revisions by load; commit times are not stored, so the window is by revision, not by wall-clock.)
2. **Isolate.** Cut the pod off with a network policy (graph lists its callers/callees, so the owner sees who is affected: checkout fails without payment — a business decision, flagged); cordon the node so nothing new lands next to it, and list the other pods on that node (layer 4). **Do not delete the pod yet.**
3. **Preserve evidence ("dump") before any restart.** Container and pod logs, process and network state, a memory/filesystem capture through an ephemeral debug container, node-level artefacts, a copy of the K8s objects (role binding, service account, secret *metadata*), and the telemetry for the window. Store outside the cluster.
4. **Credentials.** The staged revision says access to secrets was widened: rotate the pod's own secret and, to be safe, every secret in that namespace. The graph does not hold secrets by design: it lists the workloads in the namespace and who owns them, the owners rotate.
5. **Replace.** Redeploy from the last known-good build (build history gives commit and image digest), confirm the running digest equals the build record, restore the least-privilege role binding, then remove the suspect pod.
6. **Kafka and downstream data.** The graph shows the path: `payment` → `checkout` → Kafka topic → consumers (`accounting`, `fraud-detection` `[CONFIRM topic and consumers]`) → tables. For the window: decide whether to pause the consumers; identify the records published in the window (by offset/time) and mark them for review; **do not purge the topic** (evidence; retention); check consumer-group offsets so nothing is skipped or replayed twice; rotate broker credentials if the workloads use them; flag the table rows written from those records. Payment does not publish to Kafka itself; the exposure is the payment result that `checkout` puts into the order message.
7. **Verify and close.** Run the checkout journey probe, re-scan, close the open finding on `payment`, record the incident.
Each step cites the graph elements behind it (workload, node, topic, consumer, table, pipeline, build). **Stated limits:** no confirmed lateral movement; no secrets listed; no action executed; the change is a staged revision.

**Expected expert questions**
- *"Is this detection / a SIEM replacement?"* — No. Detection is another tool's job; the graph adds context after.
- *"Where do permission and secret changes come from?"* — The graph does not hold them. A real setup adds the K8s audit log and the cloud audit trail as sources; the demo stands in with a staged revision.
- *"Does the graph know it was compromised?"* — No. It knows the pod is marked and what surrounds it.
- *"Can the agent act?"* — Read-only MCP; it proposes, a human decides.
- *"What about identity?"* — Outlook; the same graph extends to roles once an AWS identity source is loaded.
- *"Does blast radius equal impact?"* — No: possible reach, weighted by closeness.

**Fallbacks:** node/AWS layers late → show 1–3. Agent answer off or network down → canned recording (D7), said out loud. The slide text follows the graph from the dry run, not this page.

**Needs:** S1 S5 S8 S9 S10 S18 S19 · P2 P3 P12 P16 · D2 D7. Full runbook: §14.

## 4. Scenario 3 — Module criticality → suggested posture

**Message:** the same graph that ranks findings tells the pipeline how hard to check each module. We suggest; the security team owns the policy.

**Click path**
1. Criticality view: all software modules ranked by tier (weighted distance to crown jewel, exposure). Paper's expectation to compare against: `payment`, `checkout`, `accounting`, `fraud-detection` → 0; `cart`, `frontend`, `frontend-proxy` → 1; `ad` → 3. `[CONFIRM: graph run confirms or corrects; shipping and others unlisted]`
2. Each row: **suggested threshold** from the policy table:

| Tier | Where | Suggested scan / gate |
|---|---|---|
| 0 | touches or adjacent to critical data | deep scan, block medium and above, human approval |
| 1 | 1–2 hops or internet-facing | standard SAST/dependency/IaC, block high and above |
| 2 | further away | warn, route to auto-fix / AI-assisted lane |
| 3 | isolated | advisory, automated fix |

3. Open one module: why this tier (path to crown jewel, exposure), which pipeline builds it (module → pipeline link), what the pipeline does *today* vs suggested. `[CONFIRM: pipeline's current config readable]`
4. Chat: "What scan depth should `accounting` get and why?" → `tier_of` + policy.

**Limits:** suggestion only; nothing changes the pipeline (not built). Thresholds are a starting proposal; policy-as-code means the security team edits them.

**Expected expert questions**
- *"Why these thresholds?"* — Proposal taken from the paper; editable; the distance is computed, the cut-offs are policy.
- *"Won't tier 0 slow teams down?"* — That is the point of tiers: strictness where failure hurts, less friction elsewhere.

**Needs:** S2 S6 S8 · P4.

## 5. Setup — Astronomy Shop

What is there (secpoc report): EKS cluster in AWS; shop = OpenTelemetry demo fork in a private repo; pipeline `secpoc-astronomy-shop` (GitHub → CodeBuild build → CodeBuild helm deploy → cluster and code scan). Shop UI only via port-forward; never public (planted flaws).

To set up / verify:
1. Shop running on EKS, all services healthy; port-forward command documented for "this is the app" moments. (P6)
2. Planted code flaws as in the build: the two Semgrep findings present in the scanned commit; flag state for the `payment` finding as demanded by the story. `[CONFIRM]`
3. K8s resources labelled:
   - crown jewels: `payment`, order-record path (checkout → Kafka → accounting → PostgreSQL order data; **not** the whole PostgreSQL instance, or `product-catalog` becomes tier 0); `[CONFIRM: how the label is attached to the order data]`
   - incident label on `payment` (scenario 2).
4. Two or more commits in the scanned history so a revision compare is meaningful (scenario 2). `[CONFIRM]`
5. Freeze: after the dry run, no deploy and no ingest until after the talk.

## 6. Setup — Estate Scanner (project `astronomy-shop`)

1. **Version:** deploy `main` to AWS (today AWS has 0.12.0-test); needed for diagrams, finding badges, blast view. (P1)
2. **Plugins / sources:** code (Rust, Node, Java/Kotlin, .NET; exists), contracts (HTTP/gRPC/Kafka/SQL; exists), K8s (exists) **+ label for incident and crown jewel**, cicd (exists), Semgrep SARIF (exists), **AWS base infra** (new; EKS, nodes, network, roles) with pod → node → AWS links. (P2, S9)
3. **Data hygiene:** fix duplicate source paths on AWS; load the `payment` finding on AWS. (P5)
4. **Derived data:** tier per module (weighted distance to crown jewel + exposure; unknown ⇒ higher). Exposure marked on `frontend-proxy`. (S2, P4)
5. **Stitching:** module → pipeline (cicd). (P4)
6. **UI views** (via Ladle prototype first): finding table (S3), detail panel replacing left widget (S4), incident view (S5), criticality view with policy table (S6), blast radius generalised (S1), theme (S11), login indicator + logout (S12), full deeplinks (S7).
7. **MCP:** existing tools (`describe_ontology`, `search`, `get_element`, `neighbours`, `query`, `aggregate`, `analyze`, `list_queries`, `run_query`, `list_views`, `run_view`) plus `blast_radius`, `findings_by_priority`, `crown_jewels`, `tier_of`, `incidents` (start as saved queries). (S8)
8. **Skills** (repo `skills/`): `prioritize-findings`, `triage-incident`, `module-relevance`: which tools, how to cite elements, "propose, never act". (S10)
9. **Access:** read token for the chat backend; deck served from the same site as the scanner so the login cookie works in the iframe. (P5, D-1)

## 7. Setup — chat (in the estate scanner, embedded in the deck)

Decision (Stefan, 2026-11-29): the chat is a feature of the **estate scanner** (backend and frontend, work package B9, `estate-scanner-a7`); the deck never calls the Anthropic API.
- **Backend (scanner server):** streaming chat endpoint that runs the model loop against the project's own read-only MCP tools; system prompt = guardrails + the three skills + `/agent/instructions`; model `claude-opus-5-5` with the server-side refusal fallback; the Anthropic key is a server secret (Stefan provides it to the scanner deployment), never in the UI or the deck.
- **Frontend (scanner UI):** a chat view with a deeplink (`v=chat`, optionally a prepared question), three preset questions, the tool calls shown as a trace, answers that link to graph elements, the Zalando theme.
- **Deck:** embeds the chat view in an iframe through the live-demo plugin (same site as the scanner), with screenshots of the prepared answers as the offline fallback (`make demo-shots`). The recorded fallback answers (D7) come from the real scanner chat.
- **Prepared questions** (one per scenario, above), expected answers recorded.
- **Guardrails** (system prompt and skills): read-only, propose, state limits, never claim detection or exploitability; reference sketch in `chat-reference/`.

## 8. Dry-run gate (before the deck narrative is final)

Run the three scenarios end to end on AWS and write down: severities, tiers, blast radius content, agent answers. Anything that differs from the `[CONFIRM]` assumptions above changes the slide text, not the story. Specifically check: (a) severity of the two findings, (b) tier of `shipping`, (c) which edges the blast radius follows, (d) what the agent actually answers.

## 9. Preflight on the day

Logged in on the demo browser; read token valid; all deeplinks open in <3 s; screenshots/recording fallback tested (`D` key = static); port-forward up; network fallback for chat tested; deck opened from the right origin.

## 10. Manipulating the Astronomy Shop and building history

Facts from `zalando-secpoc-ab`. Repo: private fork `github.com/stefan79/astronomy-shop`, branch `main`, local clone `/Users/stefansiprell/dev/astronomy-shop`. Commits go straight to `main` (no branch policy); pushing needs the `stefan79` GitHub account, not the default `gh` account. **Never force-push or rewrite history**: the diff links need the commits on GitHub.

### 10.1 What a push does
A push to `main` starts the pipeline `secpoc-astronomy-shop` (CodePipeline, us-east-1): Source → Build (CodeBuild) → Deploy (CodeBuild, helm). Scripts live in the shop under `.secpoc/`. Plan **10–20 minutes per run** (not measured; time it in the dry run). One revision = one commit (first 12 characters of the sha). The deploy stage writes the build and deployment records, stamps every workload with `secpoc.io/revision|commit|run|built`, scans the cluster and the code (node, kotlin, java, dotnet, rust plugins + Semgrep SARIF), then runs the stitchers.

### 10.2 What can be changed, and where
| Change | Where | Effect |
|---|---|---|
| Crown-jewel label | `.secpoc/values-secpoc.yaml`, `components.<name>.podLabels` (today `secpoc.io/criticality=crown-jewel` on `payment` and `astronomy-db`) | Loaded by the K8s plugin as `key=value` label |
| Incident label | same file, e.g. `secpoc.io/compromised=true` + `secpoc.io/incident=INC-DEMO-1` on `payment` (convention to agree, D-3) | Appears as a label on Workload/Pod/Service after a cluster scan |
| Source crown-jewel tag | `//! estate:crown-jewel` in `src/shipping/src/main.rs` | Marks code, not K8s |
| Card-data flag | `src/flagd/demo.flagd.json`, `emitRawPii` (default **off**) | Runtime behaviour only; the SAST finding is static `[CONFIRM: deployed flagd reads this file]` |
| Scanned services | `.secpoc/services` (today ad, fraud-detection, accounting, payment, shipping) | Code ingested per service; Semgrep runs on shipping (Rust) and payment (Node) |

Not ingested from code (K8s workloads only): checkout and product-catalog (Go), recommendation and load-generator (Python), quote (PHP), email (Ruby), flagd-ui (Elixir), currency (C++). Plugins exist for them; the pipeline CLI image does not run them. **Gap for the story:** `checkout` is tier 0 in the paper but has no code nodes.

### 10.3 Building a demo history
Goal: 4–5 meaningful commits, loaded **oldest first, newest last** (the platform has no commit graph; ordering is load time, head = latest load per source).

Proposed history (`[CONFIRM against git log; commit ids to be filled]`; a push triggers a pipeline deploy, so push before the freeze, and keep the staged change harmless):
1. baseline fork (no demo marks)
2. code with the `shipping` finding
3. code with `payment` card-data attributes (`emitRawPii`)
4. crown-jewel labels
5. the **staged critical change** in `payment` (message + code comment)
6. incident label on `payment` (head = the state shown in the talk)

Two ways to load them:
- **Pipeline:** one push per commit, ~10–20 min each. Real, slow, also deploys.
- **Replay (code and findings only):** script by secpoc: `git worktree` of the commit, run Semgrep, `estate scan <plugin> --source <worktree>/src --revision <sha12> --repo github.com/stefan79/astronomy-shop --load` for the five code plugins and sarif, then `estate stitch run findings-on-code`. Done on kind with four commits. Cluster-side state cannot be replayed (only a snapshot of the deployed state), so the cluster has one revision: the head.

**Not before** change 102 (history/identity, in progress, not on main) and the AWS migration are done: today a load of the same revision from a different folder doubles the elements on AWS, and 102 changes element identity, so a history built now would have to be reloaded. Retention: the stored default is off, but the REST default reports on; **check the project setting** `[CONFIRM]` so older revisions are not pruned.

### 10.4 Blame and first-seen — what is and is not there
- Compare of two commits: exists. Views/diagrams with `revisions: true` run per side and join on `identity` (added/removed/changed/same).
- `firstSeen`, `lastSeen`, `diffUrl`, `evidenceUrl` are only conventional Finding properties set by a plugin. The sarif plugin sets neither first-seen nor a revision; it reads `diffUrl`/`evidenceUrl` from `sarif-context.json` next to the report. The pipeline therefore has to supply repo URL, current and previous sha (diff = `…/compare/<prev>...<cur>`), file and line (from SARIF).
- **First-seen is not computed by the platform.** Options: (a) the replay script records the first sha a finding appears and writes it as a property (needs the sarif plugin to accept it, SC); (b) wait for change 102 observations and build first-seen on it. Until one exists, **the slide says "diff link and compare", not "first seen"**.

### 10.5 Freeze and reset
After the dry run: no push to `main` (it triggers a deploy), no manual runs, check EventBridge/schedules in the account `[CONFIRM]`. There is no estate dump for AWS; the kind estate (local) is the stable one today. Reset = push or revert to a known commit and re-ingest. Decision D-5: which estate the talk runs on.

## 11. Estate scanner — views and capabilities

Facts from `estate-scanner-a7`. Deeplink pattern: `/?p=<project>&v=<id>&pp=<JSON params>&wb=<ids>`; **selection of a node or finding is not in the URL on main** (inspector state is React state). The blast diagram is **merged to main** (MR 30); its one URL param is `finding` (finding id; default = worst open finding).

### 11.1 Finding table (scenario 1)
Capabilities: columns severity, rule, module, tier, priority, link to detail and to blast (`v=diagram:blast&pp={"finding":"<id>"}`); sort by severity and by priority.
Gap: DataTable sorts alphabetically, so "severity" sorts wrongly; the server's severity rank is not a query column. There is no priority concept. **Needs a stored numeric `severityRank` and `priority` property on Finding**, then it is a pure saved view.

### 11.2 Detail panel (all scenarios)
Capabilities: finding and any node; properties, code snippet, diff link, path to crown jewel, tier, "why", owner, what changed; replaces the left widget.
Gap: the inspector (`apps/ui/src/shell/Inspector.tsx`) is a shell component, **new UI code**. A view can only embed PropertySheet or MasterDetail. Selection in the URL is also needed for deeplinks.

### 11.3 Incident view (scenario 2)
Saved view today: `where: {labels: {any: ['secpoc.io/compromised=true']}}` over Workload/Pod/Service (labels load as sorted `key=value` strings). Columns: incident id (from a second label), component, tier, link to blast radius. Incidents as real nodes with severity/status would need a plugin/ontology change — not for the demo.

### 11.4 Blast radius (scenarios 1 and 2)
Edges and weights today (`views/core/diagrams/blast.yaml`): call 1 each way, remote call 5, write 3, read 3, publish 3, consume 2, database holds table 0, same pod 1, declared dependency 5 (forward only), contained-in jewel 0 upward. Namespace shared fate off. `runs-on`, `assumes-role`, `network-path` exist as `available: false`.
Start today: the workload of a finding's target, or a chosen set of workloads. Gaps: **start from a labelled node** (new source/param in definition, schema and UI adapter); **K8s node and AWS objects** (no plugin emits Node; `RUNS_ON` exists in the ontology but nobody emits it). The distance engine is browser-only (`apps/ui/src/widgets/blast/engine.ts`).

### 11.5 Module criticality view (scenario 3)
Table of modules with tier, hops to jewel, exposure, suggested threshold. The query language has **no computed columns and no path/reachability operator** (hops up to 6; aggregates; `analyze kind=trace` is single-source BFS). So **tier must be a stored property or a new server analysis**. Recommended: port the blast engine's distance once into a server analysis (`query/analyses/`, D07) and have a stitcher/derived step store `tier`, `priority`, `severityRank` as properties; views and MCP saved queries then work without further code. Decision D-7. The suggested-threshold table (tier → gate) is policy, kept next to the view `[CONFIRM format]`.

### 11.6 Shell
Zalando theme (per-project themes exist, `theme/projectThemes.ts`), logged-in indicator + logout (identity from the OIDC proxy headers), full deeplinks. Ladle is already set up (`pnpm --filter ui ladle`, stories in `apps/ui/src/stories/`): prototype 11.1–11.5 there first.

## 12. Agent — MCP tools and skills

MCP (read-only, `/p/{project}/mcp`): describe_ontology, search, get_element, neighbours, query, aggregate, analyze, list_queries, run_query, list_views, run_view.

| Agent need | How | Status |
|---|---|---|
| crown_jewels | saved query (`labels any criticality=crown-jewel`) | doable via `run_query` |
| incidents | saved query (`labels any secpoc.io/compromised=true`) | doable via `run_query` |
| findings_by_priority | saved query | needs stored `priority` property |
| tier_of(module) | saved query | needs stored `tier` property |
| blast_radius(element) | server analysis / new MCP tool | **new code** (port of engine.ts) |
Saved queries are registered as `agent.queries` in a **plugin manifest** (no project-level API adds one). So the demo's queries ship as a small plugin.

Skills (`skills/<name>/SKILL.md`, frontmatter name/description/allowed-tools, Loop steps, `references/`, `eval/`; package `estate-apm`; follow `explore-estate`/`author-*`). Project text comes from `GET /api/v1/projects/{p}/agent/instructions` and plugin `agent.examples`/`agent.queries`. Our chat backend loads the SKILL.md files and the generated instructions as its system prompt.
- `prioritize-findings`: call `findings_by_priority`; for each of the top findings `get_element` + `blast_radius`; answer with the path to the crown jewel and element links; say it is priority, not severity, and not exploitability.
- `triage-incident`: `incidents` → `get_element` → `blast_radius` → `neighbours` (callers/callees) → open findings → compare of last two commits; answer in contain / investigate / recover as **proposals**, citing elements; say what the graph cannot show (confirmed movement; AWS layer if not built).
- `module-relevance`: `tier_of` + path + exposure + suggested threshold from the policy table; say the cut-offs are policy, the distance is computed.
Guardrails (all three): read-only, propose never act, label what is not in the graph, never claim detection or exploitability.

## 13. Open scope notes (v2.1)

- **Card-data flag.** Off by default (upstream demo, `description`: PII emission for the collector redaction example). Turning it on makes the shop emit dummy card number and CVV as span attributes, i.e. a real runtime example of the finding. Trace viewer (Jaeger) and Grafana are **disabled** in `values-secpoc.yaml`, so nothing on screen would show it unless one is enabled (needs a deploy before the freeze); Dash0 is not integrated. Decision D-8.
- **Services scanned from code.** The scan packs the source of the services in `.secpoc/services` (a list that says "built from this repository; every other component runs the upstream image") and loops five plugins (`node-code kotlin-code java-code dotnet-code rust-code`) in `.secpoc/scan-code.sh`. More services = a separate scan list + more plugins in the loop + an image that contains them. See DELTA P12.

## 14. Incident runbook (template for the agent, filled from the graph) — REVISED v2 after an incident-response review

See `skills/triage-incident/references/incident-runbook.md` (the source of truth). Eight steps in the NIST SP 800-61 order: 0 declare and govern (commander, legal/DPO, PCI acquirer, GDPR 72 h), 1 contain without destroying evidence (quarantine, fail over to a clean replica first, cordon the node), 2 preserve evidence, 3 scope from audit trails (K8s audit, cloud trail, flow logs; window from the first suspicious event), 4 eradicate (rotate, replace the node if escape is suspected, treat the pipeline as in scope), 5 recover from a verified known-good build, 6 downstream data and Kafka (reconcile with the payment provider's ledger), 7 notify and close. Graph facts at each step: callers/callees, node and co-located workloads, topic/consumers/tables, owners, revisions, known-good build.

Review verdict (2026-11-29): believable as a containment-focused first-hour checklist; the generic steps are standard IR and the graph supplies the estate-specific facts. Missing in v1 and now added: governance and legal/regulatory, audit-trail scoping, supply-chain scope, node replacement, data reconciliation, fail-over before isolation.

## 15. Feasibility and corrections (from both agents, 2026-11-29; read from code, not run)

Corrections to the text above (details and efforts in DELTA.md):
- **Tier/priority are stored by a derive step** (a script loaded as an assertion set), not by a stitcher. It must re-run after the last load. Slides say **weighted distance** (call 1, remote 5 …), not hops.
- **The shipping path needs `checkout` scanned from code.** Today only workload-level edges exist, and the shipping → checkout dependency is not followed backwards. Either scan checkout (go plugin) or accept a back-weight change; also the crown-jewel source tag in shipping's `main.rs` may mark the whole file and must be checked (S22).
- **The finding table has two tabs** (flat by `severityRank`, by priority), not one toggle; a secondary column breaks the payment/ad tie.
- **The incident label value is `suspected`.** The incident id is the label list unless the scanner promotes `secpoc.io/incident`.
- **The staged commit must add a new function or route** so the compare shows an `added` node; a body-only edit or a comment may not show.
- **No commit message in the graph on main**: link out to GitHub, or load a small git-history `Revision` element set (S16).
- **`blast_radius` is precomputed** for the elements the demo needs (no server code); a live tool is a larger port.
- **Chat backend:** MCP at `/p/{project}/mcp` with a read token; project text from `/agent/instructions`; skill files read from the repo (no endpoint serves them).
- **Order tables carry no crown-jewel label**; say "database workload labelled".
