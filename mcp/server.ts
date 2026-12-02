/** Alloy Alchemist MCP server (stdio). Run: npm run mcp */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { METRICS, analyzeSteel, compositionShape, explainSource, listPresets } from './handlers.ts';
import type { ToolResult } from './handlers.ts';

const reply = (r: ToolResult) => ({
  content: [{ type: 'text' as const, text: r.text }],
  structuredContent: r.data,
});

const readOnly = { readOnlyHint: true, openWorldHint: false };

export function createServer(): McpServer {
  const server = new McpServer({ name: 'alloy-alchemist', version: '0.1.0' });

  server.registerTool(
    'analyze_steel',
    {
      title: 'Analyze a steel composition',
      description:
        'Carbon equivalent, Ms, Ac3, as-quenched hardness band, weldability and microstructure for a steel composition in wt%. Educational estimates.',
      inputSchema: compositionShape,
      annotations: readOnly,
    },
    (args) => reply(analyzeSteel(args)),
  );

  server.registerTool(
    'list_presets',
    {
      title: 'List preset steels',
      description: 'Preset steel compositions (wt%) from the Alloy Alchemist mixer.',
      inputSchema: {},
      annotations: readOnly,
    },
    () => reply(listPresets()),
  );

  server.registerTool(
    'explain_source',
    {
      title: 'Explain the model behind a metric',
      description: 'Names the empirical model, formula and unit behind a displayed metric.',
      inputSchema: { metric: z.enum(METRICS) },
      annotations: readOnly,
    },
    ({ metric }) => reply(explainSource(metric)),
  );

  return server;
}

await createServer().connect(new StdioServerTransport());
