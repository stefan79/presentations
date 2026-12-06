# FDE Expo talk: evidence log (PRIVATE, not for slides)

Source: Stefan's answers, 2026-12-06. Customers are described, never named, in the deck and the notes.
Nothing here is measured data: it is anecdote, and the talk says so on stage.

| Claim | Source | Status |
|---|---|---|
| EPAM has 60,000 developers (current) | Stefan | fact, use confidently |
| Customers build their own factories and try to bypass the vendor; thin slivers, not whole estates; "why should we pay you to prompt an LLM" | Stefan, repeated customer remarks | anecdote |
| Prototype instead of deck: retailer (lightweight SOW, not final), bank report replacement (first vendor with a working mock), bank business users (semantic data modelling product), commodities trader (scanner prototype, SOW written after the win, around the tooling) | Stefan | anecdote, four cases |
| Architecture documents moved into the KB; everybody can read, change, influence | Stefan | his practice |
| Developers do NOT yet move to build the factory; they treat it as a personal tool | Stefan | corrected: do not claim the opposite |
| Skills build and maintain the KB; skills model data products from FIBO (logical-model skill exists) | Stefan, skill list | real, can be shown |
| KB: teams up to 4-5, several instances in parallel; colleagues pitch in with own artefacts; citations used in chat; transcripts auto-cleaned; air gap at the bank, scaffolds and customer-side data sets | Stefan | real |
| Estate Scanner: free to load (no tokens), parse code in hours, plugin in hours, MCP + index + vector store; used for DDD, strangling, migration planning; NOT event storming | Stefan | real |
| 60-70% of my time lost to chasing info, syncing context, repeating work | Stefan | own estimate, say so |
| Failure story: four weeks of backlogs and personal build pipelines; same scope in three days; customer then gave us more topics | Stefan | real; no names |
| No tribe exists today; plan for 2027 around verticals in Central Europe | Stefan | honest status |
| Bank engagement with two developers around generated artefacts: code on spot, never more than one attempt to fix or add | Stefan | anecdote |
| Anchor paid by the account, ideally 50%; several models; unbooked time used for pre-sales | Stefan | to confirm wording 'unbooked time' |
| Handover does not work yet: do not claim it; the team grows around the delivery | Stefan | decided |
| Monday action: shift left, provide skills, context and runtime instead of the artefact | Stefan | decided |

## Do not mention
- the asset-management customer's name and the team in the failure story
- any client name on stage or in the stream
