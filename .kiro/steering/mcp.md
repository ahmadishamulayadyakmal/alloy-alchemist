# Steering - MCP server

The repo ships a stdio MCP server in `mcp/` (run with `npm run mcp`, wired in `.kiro/settings/mcp.json`).

- It imports `src/lib/metallurgy.ts` read-only. Formulas are never copied into `mcp/`.
- Tools: `analyze_steel`, `list_presets`, `explain_source`. Every result carries the
  "educational estimate" disclaimer.
- Inputs are validated with zod to the mixer slider ranges (`ELEMENTS[].max`).
- When you need a number for a steel (for review, docs or tests), call `analyze_steel`
  instead of computing by hand, then cite the model returned by `explain_source`.
- Adding a tool: add a pure handler in `mcp/handlers.ts`, a test in `mcp/handlers.test.ts`,
  then register it in `mcp/server.ts`. `npm test` must pass before any commit.
- The server is dev tooling only. It must never be imported from `src/` or the app bundle.
