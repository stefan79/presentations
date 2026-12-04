# Estate Scanner — Technical Deep Dive
## Deck description for PowerPoint recreation

---

## Design system

**Canvas:** 16:9, 1280 × 720 px  
**Background:** `#0A0D12` (near-black navy) on all slides  
**Accent colour:** `#3B82F6` (bright blue) — used for highlighted title words, code keywords, MCP tool names  
**Secondary accent:** `#8B5CF6` (purple) — used in gradient and skill-guided elements  
**Text colours:**
- Headings: `#E2E8F0` (near-white)
- Body / ink: `#9FB0BC` (medium grey-blue)
- Subtle / captions: `#64748B` (dark grey)

**Fonts:**
- Headings: Inter or similar geometric sans-serif, bold/extrabold
- Body: Inter, regular/medium
- Code / monospace: JetBrains Mono or Consolas

**Every content slide** has:
- A small uppercase slide marker at the top-left (e.g. `ESTATE SCANNER · 01/07`) in accent blue, 11px
- A footer bar at the very bottom: left side reads `EPAM · Trafigura · Estate Scanner — Technical deep dive`, right side repeats the slide marker. Both in subtle grey on a slightly lighter dark strip.
- A thin horizontal accent-blue progress line at the very bottom edge.

**Slide padding:** ~40px top, ~46px left/right, ~36px bottom (above footer).

---

## Slide 1 — Cover

**Layout:** Full-bleed dark slide, text block centred vertically, left-aligned at ~56px from left edge, spanning ~68% of slide width.

**Background:** Dark harbour/port skyline photograph at very low opacity (~25%) centred and covering the slide, with a left-to-right dark gradient overlay (nearly opaque on left, semi-transparent on right), creating a cinematic look.

**Content (top to bottom within the text block):**

1. Small all-caps label in accent blue: `ESTATE SCANNER`
2. Large headline (~52px, extrabold, tight letter-spacing, white):  
   `How Estate Scanner` [line break] `works under the hood`  
   — the second line `works under the hood` is rendered in a blue→purple gradient
3. Subtitle (~18px, grey-blue, normal weight):  
   `Six capabilities, one graph. Steps 1–4 are deterministic — no model required.`

**No slide marker or footer on the cover.**

---

## Slide 2 — ES 01/07: Six capabilities

**Slide marker:** `ESTATE SCANNER · 01/07`  
**Title:** `From raw exports to` **`costed savings initiatives in six steps`** *(highlighted words in blue)*  
**Subtitle:** `What a user does with Estate Scanner, from first load to a decision-ready initiative.`

**Main content:** A single row of 6 cards filling the slide width, ~430px tall.

Each card is a dark-surfaced rounded rectangle (`#111827` background, `#1E293B` border) with:
- An emoji icon at the top
- A step number + name heading (bold, white)
- 2 short body paragraphs
- A thin top-bordered footer area at the bottom (smaller, subtle grey text)

| Card | Emoji | Title | Body | Footer |
|---|---|---|---|---|
| 1 | 📥 | 1 · Load | Bring in any export: SCCM, Tachyon, Defender, AppCat, CSV, Excel. Every import gets a snapshot ID and full provenance. | Connect to any source type — APIs, log streams, flat files, cloud exports — via one plugin manifest per source. |
| 2 | 🔗 | 2 · Integrate | Stitchers reconcile the same product across sources using normalised keys. Every link carries a 0–1 confidence score — no fuzzy guessing. | Rules match the same product across all sources; each link gets a 0–1 confidence score. |
| 3 | 🔍 | 3 · Explore | Follow a product to its installs, owners and alternatives. Views, GraphQL, MCP tools, and REST — no raw query language needed. | Query via pre-built views, GraphQL, REST, or 11 MCP tools — no raw graph query language needed. |
| 4 | 💡 | 4 · Find savings | The built-in rationalisation view queries spend rank, footprint, and capability overlap. Pure graph queries — no model involved. | Ranks products by spend, footprint, and capability overlap — pure graph logic, no model needed. |
| 5 | 📋 | 5 · Draft initiatives | A Claude skill guide walks through turning a pattern into a costed initiative. Each draft surfaces the questions that decide go or no-go. | A Claude skill turns the savings pattern into a costed initiative brief — asking for owners, costs, and go/no-go criteria. |
| 6 | 🔌 | 6 · Extend | Add a new data source — procurement, usage, HR — as it becomes available. Each new source replaces an estimate with a fact. | Write a plugin manifest and scanner per new source — procurement, HR, telemetry. About a day's work per source. |

Cards 1–4 are separated by small `›` arrow chevrons. A dashed vertical line separates card 4 from card 5 (marking the boundary between deterministic and model-guided). Cards 5 and 6 have a subtle purple border tint instead of blue.

**Band below the cards (two-part split bar):**
- Left half (dark background): `Deterministic · no LLM — steps 1–4: load, integrate, explore, find`
- Right half (blue background): `Skill-guided · model optional — step 5 · developer SDK: step 6`

**Below the band:** A thin dashed rounded-rectangle arrow (purple, low opacity) looping from the right edge (step 6) back to the left (step 1), with label text: `Each new source extends the graph — continuously feeding back into Load to grow coverage and develop new initiatives`

---

## Slide 3 — ES 02/07: Six components

**Slide marker:** `ESTATE SCANNER · 02/07`  
**Title:** `Six components,` **`each owns one capability`**  
**Subtitle:** `Open, standard building blocks. Nothing proprietary sits between you and your data.`

**Main content:** Two-column layout.

**Left column (63%):** An architecture SVG diagram showing three vertical zones labelled INGEST, STORE, SERVE. Components shown as labelled boxes with icons:

- **INGEST zone:**
  - Application catalogue (orange border) — `products · vendors · capabilities`
  - Procurement (dashed border, planned) — `spend · contracts (planned)`
  - HR · Usage telemetry (dashed border, planned) — `headcount · licence usage (planned)`
  - Plugins + CLI loader (teal border) — `reads exports → typed nodes + provenance`
  - Stitchers (teal border, bottom) — `declarative rules · batch after ingest`

- **STORE zone:**
  - Graph database (purple, large central box) — `products · installs · apps` / `Neo4j · system of record` / `hosts · capabilities · links`
  - Search index (purple, below) — `full-text + vector · OpenSearch`

- **SERVE zone:**
  - Server + UI (teal) — `explorer · views · reports · CSV`
  - MCP server (teal) — `read-only graph access for agents`
  - Agent / skills (dashed purple, outside boundary) — `outside the boundary`

Green arrows show primary data flow. Labels: `graph`, `graph API`, `index sync`, `MCP`, `typed nodes`, `reconcile`.

**Legend** below diagram: `— built today  - - planned  - - outside boundary  → primary data flow`

**Right column (37%):** A table mapping capabilities to components:

| Capability (slide 01) | Delivered by |
|---|---|
| Load | Plugins + CLI loader |
| Integrate | Stitchers + catalogue |
| Explore | Server + UI, search index |
| Find savings patterns | MCP server + skills |
| Develop initiatives | Skills (agent layer) |
| Extend | New plugins |

---

## Slide 4 — ES 04/07 Part 1: Plugins

**Slide marker:** `ESTATE SCANNER · 04/07 · Part 1`  
**Title:** `A new data source is` **`one small plugin away`**  
**Subtitle:** `Part 1 of 2 · Plugins`

**Main content:** Two-column code/output layout.

**Left column (~52%), labelled `PLUGIN CODE — TVM (CSV)`:**  
Dark code panel (black background, monospace 10px font) showing a real Python `parse()` function:

```python
def parse(path: Path) -> Inventory:
    inv = Inventory()
    with path.open(newline="", encoding="utf-8-sig") as fh:
        reader = csv.DictReader(fh)
        lower = {(f or "").strip().lower(): f
                 for f in (reader.fieldnames or [])}
        vendor, name_col, machines = (
            lower.get("vendor"),
            lower.get("name"),
            lower.get("total machines"))
        if not (vendor and name_col):
            return inv
        for row in reader:
            publisher = (row.get(vendor) or "").strip()
            name = (row.get(name_col) or "").strip()
            if not name:
                continue
            count = _int(row.get(machines, "")) if machines else 0
            inv.software.add(Software(
                publisher=publisher, name=name,
                machine_count=count))
    return inv
```

Syntax highlighting: keywords (`def`, `with`, `for`, `if`, `not`, `return`, `or`, `and`, `else`) in blue-grey; strings in green; the function name `parse` in green.

**Right column (~48%), labelled `ASSERTIONS-0000.JSONL — SORTED BY (OP, TYPE, KEY)`:**  
Dark code panel (same style, 9px font, word-wrap enabled) showing 3 JSONL records:

```
{"op": "node", "type": "inv:Software", "key": {"publisher": "Acme Corp", "name": "Acme Reader"}, "props": {"name": "Acme Reader", "publisher": "Acme Corp", "blockKey": "acme reader", "machineCount": 50}}
{"op": "node", "type": "inv:Software", "key": {"publisher": "Adobe", "name": "Acrobat Reader"}, "props": {"name": "Acrobat Reader", "publisher": "Adobe", "blockKey": "acrobat reader", "machineCount": 340}}
{"op": "node", "type": "inv:Software", "key": {"publisher": "Microsoft", "name": "Office"}, "props": {"name": "Office", "publisher": "Microsoft", "blockKey": "office", "machineCount": 1200}}
```

A small comment line above: `# one record per line — inv:Software node per CSV row`

**Bottom bar (three equal sections, dark):**
- `TYPICAL EFFORT: a few hours per source`
- `AUTHOR NEEDS: Python · SDK · plugin.yaml — a technical person (the toolchain would overwhelm a business user)`
- `PLUGIN GENERATOR SKILL: included — Claude generates the full plugin scaffold from a sample file`

---

## Slide 5 — ES 04/07 Part 2: Stitching

**Slide marker:** `ESTATE SCANNER · 04/07 · Part 2`  
**Title:** `Stitching reconciles` **`the same product across sources`**  
**Subtitle:** `Part 2 of 2 · Stitchers`

**Main content:** Three-column layout.

**Left column (33%), "Before/After" demo:**

Label: `BEFORE STITCHING`

Two grey pill-shaped items:
- `WinRAR 7.13 (64-bit)` (from SCCM)
- `Winrar` (from Defender)

Arrow: `↓ stitch run ↓` (in accent blue, centred)

Label: `AFTER STITCHING`

One teal-bordered box: `WinRAR` with blue label `cat:Product · File Compression`

Small caption: *The catalogue may provide a capability label (e.g. "File Compression") if the loaded catalog ledger carries a HAS_CAPABILITY edge for that product.*

**Middle column (35%), labelled `STITCHERS/ESTATE/STITCHER.YAML`:**  
Dark code panel showing YAML:

```yaml
- id: same-product-by-name
  action: same_as
  from:
    baseType: System   # inv:Software, cat:Product,
    key: [name]         # appcat:Application — all at once
  to:
    baseType: System
    key: [name]
  normalise:
    - lowercase
    - 'regex_replace(\b(x64|x86|64-bit|32-bit)\b, )'
    - 'regex_replace(v?\d+(\.\d+)+, )'
    - 'regex_replace([^a-z0-9 ]+, )'
    - 'regex_replace(\s+, )'
    - trim
  confidence: 0.8
```

**Right column (32%), labelled `STITCH-RUN RECEIPT`:**  
Dark code panel (JSON):

```json
{
  "run":       "estate-reconcile-a3f9c1",
  "created":   847,
  "removed":   0,
  "merged":    312,
  "conflicts": [],
  "rules": {
    "same-product-by-name":
      { "created": 831, "removed": 0 },
    "same-host-by-shortname":
      { "created":  16, "removed": 0 }
  }
}
```

Below the receipt, four definition lines:
- **Created:** SAME_AS edges added this run.
- **Removed:** edges from a prior run no longer matched.
- **Merged:** entity nodes collapsed by transitive clustering.
- **Conflicts:** reserved; always `[]`.

**Full-width band at bottom:**  
`Same input, same graph. Re-running removes stale edges and re-adds current ones — asserted by test_stitch_integration.py:145 (second["removed"] == first["created"], link count unchanged). IDs are derived from the strong key and are stable across runs.`

---

## Slide 6 — ES 04/07 Part 3: Views

**Slide marker:** `ESTATE SCANNER · 04/07 · Part 3`  
**Title:** `A view is a` **`query + a layout — nothing else`**  
**Subtitle:** `Part 3 of 3 · plugins/catalog/plugin.yaml · view: installed-not-in-appcat`

**Main content:** Two-column layout.

**Left column (55%), labelled `VIEW DEFINITION — INSTALLED-NOT-IN-APPCAT`:**  
Dark code panel (YAML, 9px) showing a ~40-line annotated view definition. Key structural elements:

```yaml
- view: estate.view/v1
  id: installed-not-in-appcat
  label: Installed — Not in AppCat
  group: Governance
  requires: ["cat:Product", "appcat:Application"]  # ① only shown when both plugins loaded
  data:
    products:
      query:
        query: "estate.query/v1"
        start: { type: "inv:Software", as: s,   # ② start at installed software
                 where: { machineCount: { exists: true } } }
        steps:
          - { relations: ["SAME_AS"], direction: out, as: e,
              to: { baseType: "Entity" } }          # ③ hop to reconciled Entity
          - { relations: ["SAME_AS"], direction: in, as: p,
              to: { type: "cat:Product" } }          # ④ back to catalogue product
          - { relations: ["SAME_AS"], direction: out, as: e2,
              to: { baseType: "Entity" } }
          - { relations: ["SAME_AS"], direction: in, as: a,
              to: { type: "appcat:Application" },
              optional: true }                       # ⑤ optional — absent = gap
        aggregate:
          groupBy:
            - { expr: "p.name",           as: product }
            - { expr: "p.classification", as: classification }
          metrics:
            - { fn: sum,           expr: "s.machineCount", as: machines }
            - { fn: countDistinct, expr: "a.key",         as: appcatRecords }
          having: { appcatRecords: { eq: 0 } }       # ⑥ keep only the gaps
          orderBy: [{ by: machines, dir: desc }]
  layout:
    component: Stack
    children:
      - component: DataTable
        props:
          columns: [product, classification, machines]
          formats: { machines: { kind: number } }
          rows: { $data: products.groups }           # ⑦ bind query result to table
```

**Right column (45%):**

Label: `WHAT IT RENDERS`  
Body: *A DataTable of paid products installed across N machines with no AppCat registration — ranked by machine footprint, ready to act on. No code, no Cypher.*

Label: `ANNOTATIONS`  
A table with circled numbers and explanations:

| # | Explanation |
|---|---|
| ① | **requires** — view stays invisible until both plugin types are loaded; safe to ship with the plugin |
| ②–④ | **steps** — graph walk via SAME_AS crosses plugin boundaries (inv → Entity → catalog) without writing Cypher |
| ⑤ | **optional: true** — the missing AppCat record IS the finding; optional keeps rows where the join fails |
| ⑥ | **having** — filters after aggregation; `appcatRecords: {eq: 0}` isolates the gap |
| ⑦ | **$data binding** — layout and query are separate; swap DataTable for Markdown + a stat and the query stays unchanged |

**Full-width band at bottom:**  
`A new view needs only a new start type, different steps, a groupBy/metrics aggregate, and a rows binding — all declarative YAML; no Python, no Cypher, no server code.`

---

## Slide 7 — ES 05/07: Skills

**Slide marker:** `ESTATE SCANNER · 05/07`  
**Title:** `Skills turn the graph into` **`savings patterns and initiatives`**  
**Subtitle:** `A skill is a written procedure an agent follows. It reads the graph through MCP and never writes to it.`

**Main content:** Three-column layout separated by thin vertical lines.

**Left column (37%), labelled `MCP — APPS/SERVER/ESTATE_SERVER/MCP/TOOLS.PY`:**  
A table (10px font) listing all 11 MCP tools:

| TOOL | RETURNS |
|---|---|
| `describe_ontology` | types, facets, relations and example questions |
| `search` | elements matching a text query (lexical or semantic) |
| `get_element` | full properties of one element by ID |
| `neighbours` | connected nodes, type-filtered, both directions |
| `query` | named pattern query (defined in plugin manifest) |
| `aggregate` | exact counts, sums, averages — never approximated |
| `analyze` | structural analyses: trace, lineage, slice, coupling |
| `list_queries` | all named queries available in the project |
| `run_query` | execute a named query by name with params |
| `list_views` | all views available in the project |
| `run_view` | execute a named view by name with params |

Tool names are in accent blue monospace. Caption below table: *All 11 tools are read-only — writes go through the ingest REST API only.*

**Middle column (flex), labelled `SKILL: EXPLORE-ESTATE`:**  
Three stacked panels (dark, rounded, bordered):

1. **ASKED:** `"Which tools do the same job as something we already pay for?"`
2. **MCP CALLS** (monospace):  
   ```
   describe_ontology           → learn types, facets, questions
   run_view("rationalisation") → footprint × alternatives
   aggregate(...)              → exact counts and saving
   ```
3. **RESULT** (monospace):  
   ```
   WinRAR [inv:Software · 1,847 machines]
     → same capability: 7-Zip (free, open source)
     → potential saving: £31,200 / yr
     → confidence: 0.91 (fuzzy match + HAS_CAPABILITY)
   ```

**Right column (flex), labelled `SKILL: EXTRACT-REQUIREMENTS`:**  
Three stacked panels (same style):

1. **ASKED:** `"Draft a savings initiative for WinRAR → 7-Zip."`
2. **MCP CALLS** (monospace):  
   ```
   run_view("rationalisation")  → footprint + cost data
   neighbours("WinRAR entity")  → affected teams / hosts
   query(...)                   → appcat owner + criticality
   ```
3. **RESULT — INITIATIVE ONE-PAGER** (monospace):  
   ```
   Title:             WinRAR → 7-Zip (1,847 machines)
   Affected products: WinRAR 7.x (SCCM + TVM confirmed)
   Owners:            3 AppCat owners (from graph)
   Estimated saving:  £31,200 / yr (listPrice × machineCount)
   Open questions:    - 7-Zip handles .rar for all use cases?
                      - Silent deploy (SCCM or Tachyon?)
   ```

**Band below (two-part):**
- Left: `MCP returns facts from the graph — model writes the analysis — a person decides`
- Right (blue): **Skill Workbench** — write prompt, replay on mock MCP, compare models for accuracy and cost before deploying

---

## Slide 8 — ES 06/07: Built for distributed software estates

**Slide marker:** `ESTATE SCANNER · 06/07`  
**Title:** `Built for distributed software estates —` **`cost optimisation is one application`**  
**Subtitle:** `Overlays source code, CI/CD, infrastructure and observability into one queryable graph. New questions need new plugins, not a new tool.`

**Main content:** A full-width table with accent-blue header row, 5 data rows.

| Use case | What goes in | What comes out |
|---|---|---|
| EA portfolio & tech-debt map | Source code, services, CI/CD pipelines, IaC | Application ownership, coupling map, tech-debt heat map |
| Migration wave planning | Call graphs, interfaces, data accesses, batch jobs | Dependency-safe migration waves, Strangler Fig anchors |
| Domain-Driven Design | Code, bounded contexts, service mesh topology | Domain map, coupling violations, refactor targets |
| Agentic SDLC — citation traceability | Code, knowledge base, spec artefacts | Lineage graph: knowledge → spec → code, certification evidence |
| **Software rationalisation** *(this engagement)* | SCCM, Tachyon, Defender, AppCat | Savings candidates, initiatives |

Table header background: accent blue (`#3B82F6`), white bold text. Rows: alternating very subtle dark backgrounds, left-column text bold/white, other columns grey-blue.

---

## Slide 9 — ES APPENDIX A: Findings + outlook

**Slide marker:** `ES APPENDIX A`  
**Eyebrow label** (small, above title): `Estate Scanner · Appendix A`  
**Title:** `What Trafigura's data already shows —` **`and where it leads`**  
**Subtitle:** `3 Trafigura source files · 2,439 records processed · 0 errors`

**Main content:** Two sections stacked vertically.

**Top section — 4 metric cards in a row:**

Each card is a dark rounded rectangle with a large number in accent blue and a two-line label below.

| Number | Label |
|---|---|
| **130** | capability groups with overlapping products |
| **174** | internal apps with paid components |
| **101** | external paid portals and services |
| **63** | items pending name enrichment |

Numbers are ~38px, extrabold, accent blue. Labels are ~10px, grey-blue.

**Bottom section — 2 cards side by side:**

**Left card, labelled `IMMEDIATE ACTIONS`:**
- Triage the 130 overlap groups by machine footprint — identify the first initiatives
- Load procurement and contract data — replace savings estimates with real annual costs
- Load usage and access logs — surface unused licences and leavers
- Resolve 63 unrecognised items with vendor and SAM team input

**Right card, labelled `BROADER ESTATE INTELLIGENCE`:**
- **EA portfolio & migration** — extend with code, CI/CD and call graphs for migration wave planning
- **Domain-Driven Design** — service mesh and bounded-context overlays turn the estate into a refactoring map
- **Agentic SDLC** — the estate graph is the future source for citation lineage: knowledge → spec → code

---

## Visual reference

Screenshots are available at `tmp/shots/trafigura-estate-scanner_[0–8].png` in the project directory.  
PDF export: `build/trafigura-estate-scanner.pdf` (9 pages).
