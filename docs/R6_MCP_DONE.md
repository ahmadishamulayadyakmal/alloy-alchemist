# R6 - MCP server for the metallurgy engine

A stdio MCP server in `mcp/` exposes `src/lib/metallurgy.ts` (imported read-only, no formula copied).

## Tools
| Tool | Input | Output |
|---|---|---|
| `analyze_steel` | wt% for C (required), Mn, Si, Cr, Ni, Mo, V, Cu (optional, default 0), each bounded by the mixer slider max | CE, Ms, Ac3 (null if not applicable), hardness band (HRC), weldability band, microstructure words, heat-treatment guide, with units and model names |
| `list_presets` | none | The six mixer presets |
| `explain_source` | `metric`: ce, ms, ac3, hardness, weldability, fe_c_diagram, stainless, austenitizing | Named model, formula, unit |

Every result has an "Educational estimate only" disclaimer. Invalid input (out of range, missing C) is rejected by zod.

## Run
- `npm run mcp` starts it on stdio (`node mcp/server.ts`; Node strips types natively, no tsx).
- `@modelcontextprotocol/sdk` 1.32.2 (MIT) and `zod` 4.6.7 (MIT) are devDependencies. `npm audit`: 0 vulnerabilities. The app bundle is unchanged (nothing in `src/` imports `mcp/`).

## Files
`mcp/handlers.ts`, `mcp/server.ts`, `mcp/handlers.test.ts`, `mcp/stdio.test.ts`, `.kiro/steering/mcp.md`, `.kiro/agents/metallurgy-reviewer.json` (adds `mcpServers` and the three tools).

## Evidence
- `npm test`: 5 files, 70 tests pass. This includes the hand-checked AISI 1045 CE 0.575 (0.45 + 0.75/6) and Ms about 326 C.
- `mcp/stdio.test.ts` spawns the real server, runs `tools/list` (3 tools) and `tools/call analyze_steel` (CE 0.575, disclaimer present), and checks an out-of-range call returns `isError`.
- `npx tsc -b`: exit 0. (`mcp/` is not in a tsconfig `include`, so tsc does not type-check it; Node runs it type-stripped.)

## NOT done / NOT verified
- `.kiro/settings/mcp.json` was NOT created: a Kiro Crew permission rule denies writes to `.kiro/settings/`. A person must create it with:
```json
{
  "mcpServers": {
    "alloy-alchemist": {
      "command": "node",
      "args": ["mcp/server.ts"],
      "disabled": false,
      "autoApprove": ["analyze_steel", "list_presets", "explain_source"]
    }
  }
}
```
  The format follows the Kiro docs from memory; I did not re-fetch them.
- Not verified: Kiro IDE loading this server or the agent's `mcpServers` field. Not claimed.
- Needs Node 22.18+ (type stripping); tested on Node 26.
