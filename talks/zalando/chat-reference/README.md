# Chat reference (NOT run, NOT part of the deck)

Stefan's decision (2026-11-29): the deck never talks to the Anthropic API. The chat backend and frontend live in the
estate scanner (WP B9, estate-scanner-a7); the deck embeds the scanner's chat view.

`chat-backend-reference.mjs` is the design sketch I wrote before that decision (Node; Claude + MCP tool loop, SSE events,
refusal fallback, tool-result truncation, canned replay). It is a reference for the logic only: system prompt guardrails,
skill loading, event shapes, limits. `canned.json` holds the three prepared questions (answers to be recorded from the
live scanner chat, D7).
