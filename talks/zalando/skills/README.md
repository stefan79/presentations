# Skill drafts for the Zalando demo (hand-off to estate-scanner-a7, WP B5)

Drafts written by the coordinator from PLAYBOOK §2–§4, §12, §14. `estate-scanner-a7` adapts them to the repo's
`skills/<name>/SKILL.md` layout (frontmatter, Loop, references, eval), the real tool-permission syntax, and the real
saved-query names, then runs `just skills-build`.

Assumed (to confirm against the real MCP): saved queries `crown-jewels`, `incidents`, `findings-by-priority`,
`tier-of`, and a precomputed `blast-radius` (run_query with the workload/finding id; static `blastTop` string).
Tools used: describe_ontology, search, get_element, neighbours, query, aggregate, analyze, list_queries, run_query,
list_views, run_view. All read-only.

Guardrails common to all three (keep verbatim in the final skills):
- Read-only. Propose, never act. A human decides and runs.
- Say "weighted distance" and "possible reach", never "exploitable", never "attacker moved".
- SAST findings only. CVEs, Wiz, Dash0, SIEM, identity/IAM are outlook; do not claim they are integrated.
- Every claim cites a graph element (id/link). If the graph does not show it, say so.
- Unknown component ⇒ higher tier, never lower.
- The graph holds no secrets by design: name workloads and owners, never secret values or lists.
- The order-data crown jewel is the database workload, not "order tables".

## Update 2026-11-29 (chat hit its tool-round limit on the runbook question)
- `triage-incident` now has a hard limit of 3 tool calls and relies on ONE precomputed query `incident-brief` (id = workload id), produced by the derive step like `blastTop`. Contents of the brief: component, tier, weighted distance, nearest jewel + path, open findings, possible reach (callers/callees, topic -> consumers -> tables, same pod, node + co-located workloads), the module's recent revisions with commit messages and diff links (incl. the staged change), the known-good build to roll back to.
- `prioritize-findings` uses `findings-by-priority` + `finding-detail <id>` for at most three findings.
- Backend requirements (a7): when the tool-round limit is reached the service must still produce a final answer (tools disabled for the last turn); the auto-run of a deeplinked question must be idempotent (no duplicate user bubble).

## Update 2026-11-29 (scenario 3): the chat step is now "Generate the scan configuration for accounting that matches its suggested security level" (preset id `scan-config`, skill module-relevance + references/scan-config-template.yaml). Needs from a7: preset chip + replay entry; chat view must PREFILL the input for `qid=`/`q=` without running (run=1 runs), so the presenter clicks Send.
