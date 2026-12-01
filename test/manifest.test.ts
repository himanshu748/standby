import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { parse } from 'yaml';

vi.mock('@forge/resolver', () => ({
  default: class {
    define(): void {}
    getDefinitions(): Record<string, never> {
      return {};
    }
  },
}));

vi.mock('@forge/api', () => ({
  default: {
    asUser: () => ({}),
  },
  assumeTrustedRoute: (path: string) => path,
}));

interface Manifest {
  permissions: { scopes: string[] };
  modules: Record<string, Record<string, unknown>[]>;
  resources: { key: string; path: string }[];
}

const root = join(import.meta.dirname, '..');
const manifest = parse(readFileSync(join(root, 'manifest.yml'), 'utf8')) as Manifest;
const mod = (name: string) => manifest.modules[name] ?? [];
const keys = (name: string) => mod(name).map((m) => m.key as string);
const ACTION_KEYS = ['run-drill', 'find-person', 'handover-load'];

describe('manifest', () => {
  it('keeps the Forge app id, the Jira and Confluence modules, and the Teamwork Graph scopes', () => {
    expect(manifest).toBeDefined();
    expect(readFileSync(join(root, 'manifest.yml'), 'utf8')).toContain('id: ari:cloud:ecosystem::app/689d38fb-0df1-46ef-8f81-be74c1ad79c2');
    expect(keys('jira:globalPage')).toContain('standby-jira');
    expect(keys('jira:issuePanel')).toContain('standby-issue');
    expect(keys('confluence:globalPage')).toContain('standby-confluence');
    expect(manifest.permissions.scopes).toEqual(expect.arrayContaining(['read:graph:user:atlassian', 'read:graph:issue:jira', 'read:graph:page:confluence']));
  });

  it('declares the Standby Drill agent and exposes the same read-only actions through MCP', () => {
    const agent = mod('rovo:agent').find((m) => m.key === 'standby-drill');
    expect(agent).toBeDefined();
    expect(agent?.name).toBe('Standby Drill');
    expect(agent?.actions).toEqual(ACTION_KEYS);
    const server = mod('rovo:mcp').find((m) => m.key === 'standby-drill-mcp');
    expect(server?.tools).toEqual(ACTION_KEYS);
    for (const action of mod('action').filter((m) => ACTION_KEYS.includes(m.key as string))) {
      expect(action.actionVerb).toBe('GET');
    }
  });

  it('points every agent and MCP action at an existing action function', () => {
    const actionKeys = new Set(keys('action'));
    const functionKeys = new Set(keys('function'));
    for (const key of ACTION_KEYS) {
      expect(actionKeys.has(key)).toBe(true);
      const action = mod('action').find((m) => m.key === key);
      expect(functionKeys.has(action?.function as string)).toBe(true);
    }
  });

  it('maps the action functions to handlers actually exported by src/index.ts', async () => {
    const index = await import('../src/index') as unknown as Record<string, unknown>;
    const wanted = new Set(['run-drill-fn', 'find-person-fn', 'handover-load-fn']);
    for (const fn of mod('function').filter((m) => wanted.has(m.key as string))) {
      const handler = fn.handler as string;
      expect(handler.startsWith('index.')).toBe(true);
      const exported = handler.slice('index.'.length);
      expect(typeof index[exported], `${handler} should be exported`).toBe('function');
    }
  });

  it('uses an existing prompt resource and three conversation starters', () => {
    const agent = mod('rovo:agent').find((m) => m.key === 'standby-drill');
    const prompt = agent?.prompt as string;
    const match = /^resource:([^;]+);(.+)$/.exec(prompt);
    expect(match).not.toBeNull();
    const resource = manifest.resources.find((r) => r.key === match?.[1]);
    expect(resource).toBeDefined();
    expect(existsSync(join(root, resource?.path ?? '', match?.[2] ?? ''))).toBe(true);
    expect(agent?.conversationStarters).toHaveLength(3);
  });
});
