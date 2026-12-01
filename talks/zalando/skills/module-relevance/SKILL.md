---
name: module-relevance
description: Explain a software module's criticality tier from the estate graph and suggest the scan depth and gate from the policy table. Use for "what scan depth should module X get and why".
allowed-tools: estate MCP read-only (run_query, get_element, neighbours)
---

# Module relevance

The tier comes from weighted distance to crown jewels plus internet exposure. The cut-offs and the gate per tier are policy,
owned by the security team. This skill suggests; it changes nothing in any pipeline.

## HARD LIMIT: at most 3 tool calls, then answer

## Loop
1. `run_query tier-of <module>` → tier, weighted distance, exposure, why, path.
2. `run_query crown-jewels` → which jewel the path ends at.
3. `neighbours <module>` → the pipeline that builds it (module → pipeline link), if present.
4. Look up the suggested gate for the tier (policy table):
   - Tier 0: deep scan, block medium and above, human approval.
   - Tier 1: standard SAST/dependency/IaC, block high and above.
   - Tier 2: warn, route to auto-fix / AI-assisted lane.
   - Tier 3: advisory, automated fix.
5. Answer: tier, the path, the suggested gate, and what the pipeline does today if the graph shows it.

## Say explicitly
- The distance is computed; the thresholds are a proposal the security team can change.
- Unknown modules are placed in a higher tier, never a lower one.
- Order data is represented by the database workload label; do not claim table-level labels.

## Task: generate a scan configuration for a module
Trigger: "Generate the scan configuration for <module> that matches its suggested security level" (preset id `scan-config`).
1. `run_query tier-of <module>` (one call): tier, weighted distance, nearest crown jewel, path, language, open findings.
2. Fill `references/scan-config-template.yaml` (policy table for the gate; scanner suggestions by language). Every graph fact comes from step 1; anything else is labelled a proposal.
3. Answer with exactly: one YAML block, two lines of rationale (why this tier: distance and path in plain names), and "Proposal only: nothing is applied to any pipeline. Thresholds are policy owned by the security team." No raw ids, no query names.
Hard limit: 2 tool calls.
