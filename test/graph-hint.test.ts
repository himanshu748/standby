import { describe, expect, it } from 'vitest';
import { drillHints } from '../src/core/graphHint';
import type { Drill, SourceStatus } from '../src/core/model';

const person = { accountId: 'a1', name: 'Priya Shah' };
const base = (sources: SourceStatus[], counts: Drill['counts'], items = 1): Parameters<typeof drillHints>[0] => ({
  person, sources, counts,
  items: Array.from({ length: items }, (_, i) => ({ id: `i${i}` })) as unknown as Drill['items'],
});
const graph = (over: Partial<SourceStatus>): SourceStatus => ({ source: 'graph', label: 'Teamwork Graph', ok: true, count: 3, ...over });

describe('drillHints', () => {
  it('explains a successful but empty Teamwork Graph result', () => {
    const hints = drillHints(base([graph({ count: 0 })], { stalls: 0, thin: 1, covered: 0 }));
    expect(hints.map((h) => h.kind)).toEqual(['graph-empty']);
    expect(hints[0]!.text).toContain('organization admin');
  });
  it('does not add a graph hint when the source failed (the partial banner already explains it)', () => {
    expect(drillHints(base([graph({ ok: false, failed: true, count: 0 })], { stalls: 0, thin: 1, covered: 0 }))).toEqual([]);
  });
  it('flags a drill where every item stalls', () => {
    const hints = drillHints(base([graph({})], { stalls: 9, thin: 0, covered: 0 }, 9));
    expect(hints.map((h) => h.kind)).toEqual(['no-cover']);
    expect(hints[0]!.text).toContain('Sample team (synthetic)');
  });
  it('stays quiet when there is cover or no items', () => {
    expect(drillHints(base([graph({})], { stalls: 1, thin: 1, covered: 0 }, 2))).toEqual([]);
    expect(drillHints(base([graph({})], { stalls: 0, thin: 0, covered: 0 }, 0))).toEqual([]);
  });
});
