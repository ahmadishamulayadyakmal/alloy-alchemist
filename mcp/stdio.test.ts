import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { expect, it } from 'vitest';

it('real stdio server answers tools/list and tools/call', async () => {
  const transport = new StdioClientTransport({ command: process.execPath, args: ['mcp/server.ts'] });
  const client = new Client({ name: 'test', version: '0' });
  await client.connect(transport);
  try {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(['analyze_steel', 'explain_source', 'list_presets']);

    const res = await client.callTool({ name: 'analyze_steel', arguments: { C: 0.45, Mn: 0.75, Si: 0.25 } });
    const text = (res.content as { text: string }[])[0].text;
    expect(JSON.parse(text).carbon_equivalent.value).toBeCloseTo(0.575, 3);
    expect(text).toContain('Educational estimate');

    const bad = await client.callTool({ name: 'analyze_steel', arguments: { C: 9 } });
    expect(bad.isError).toBe(true);
  } finally {
    await client.close();
  }
}, 30000);
