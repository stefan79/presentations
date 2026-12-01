---
name: prioritize-findings
description: Rank open code findings by priority in the estate graph (weighted distance to crown jewels), not by severity alone, and explain each ranking with its path. Use for "which finding first and why".
allowed-tools: estate MCP read-only (run_query, get_element, neighbours, search)
---

# Prioritize findings

Severity is the scanner's rating of the flaw alone. Priority is what to fix first once the position in the estate is known.
Never present priority as exploitability; it is proximity to critical data.

## HARD LIMIT: at most 4 tool calls, then answer

## Loop
1. `run_query findings-by-priority` → open findings with severity, severityRank, tier, priority, weighted distance, why.
2. Show the flat order (by severityRank) and the priority order side by side. Name any finding whose position changes.
3. For at most the top two findings and the finding that moved most: `run_query finding-detail <id>` (rule, file, line, why, path, who introduced it) — one call each; do not call blast-radius or get_element for every finding.
4. For a finding with no path to critical data: say so, name the suggested route from the policy (advisory, automated fix), and that it is routed, not ignored.
5. Answer: ordered list, one line per finding: severity, tier, why (the path as element names), link.

## Say explicitly
- Same severity can have different priority; the path is the reason and can be challenged.
- Confidentiality vs integrity impact is not modelled; the graph shows proximity only.
- Findings are SAST. CVEs follow the same principle but are not loaded.
