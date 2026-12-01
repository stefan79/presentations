---
name: triage-incident
description: Triage a workload marked as suspected compromised and write the runbook (window, isolate, preserve evidence, credentials, replace, Kafka and downstream data, verify) as proposals for a human. Uses ONE precomputed brief; at most three tool calls.
allowed-tools: estate MCP read-only (run_query)
---

# Triage a suspected-compromised workload

The incident is declared (a label on the K8s resource), not detected. Propose, never act.

## HARD LIMIT: at most 3 tool calls, then answer
Everything you need is in the incident brief. Do NOT explore the graph with get_element, neighbours, search, query or analyze for a runbook question: that wastes the budget and produces no answer.

## Steps
1. `run_query incidents` → pick the workload the user named (or the only one). Take its id.
2. `run_query incident-brief` with that id → ONE record with: component, tier, weighted distance, nearest crown jewel and path, open findings, possible reach (callers/callees, topic → consumers → tables, same pod, node and co-located workloads if loaded), the module's recent revisions with commit messages and diff links (the staged change), and the build to roll back to.
3. Write the runbook from `references/incident-runbook.md`, filling each step from the brief. Cite the element or revision named in the brief for every step. If the brief lacks a fact, say "not in the graph" and move on; do not call more tools to look for it.
If a tool fails, retry once; if it still fails, answer from what you have and say what is missing.

## Answer format
Numbered steps 1–7 from the runbook, one or two lines each, each with its citation; then "Limits" (3 bullets). No preamble, no tables longer than needed.

## Limits to state in every answer
- Possible reach, not confirmed movement. Detection happens elsewhere (Wiz, Dash0, SIEM are not integrated).
- No secrets are listed (the graph holds none by design); name workloads and owners.
- Identity (IAM, roles) is not modelled; it is outlook.
- Nothing was executed. Command lines are templates for the owner.
