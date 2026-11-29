import { describe, expect, it } from 'vitest';
import { absenceWindow, shapePeople, sourceState, summarizeDrill } from '../src/core/agentView';
import type { Drill } from '../src/core/model';

const person = { accountId: 'out-1', name: 'Out Person' };

function drillFixture(): Drill {
  return {
    person,
    window: { from: '2026-12-02', to: '2026-12-08' },
    counts: { stalls: 2, thin: 1, covered: 1 },
    bench: [
      { person: { accountId: 'backup-1', name: 'Backup One' }, score: 9, items: ['jira:ABC-1'] },
      { person: { accountId: 'backup-2', name: 'Backup Two' }, score: 4, items: ['conf:9'] },
    ],
    sources: [
      { source: 'jira', label: 'Jira', ok: true, count: 3, note: '3 open issues assigned' },
      { source: 'confluence', label: 'Confluence', ok: false, count: 1, note: 'history unavailable' },
      { source: 'graph', label: 'Teamwork Graph', ok: false, count: 0, note: 'gateway failed', failed: true },
    ],
    items: [
      {
        id: 'jira:ABC-1', kind: 'issue', key: 'ABC-1', title: 'Renewal quote', url: 'https://x/browse/ABC-1', roles: ['assignee'], sources: ['jira'], touchedBy: [],
        coverage: 'stalls', urgency: 5, urgencyNotes: ['high priority'],
        backups: [{ person: { accountId: 'backup-1', name: 'Backup One' }, score: 4, reasons: [{ kind: 'touched', text: 'commented on ABC-1' }] }],
      },
      {
        id: 'jira:ABC-2', kind: 'issue', key: 'ABC-2', title: 'Vendor review', url: 'https://x/browse/ABC-2', roles: ['assignee'], sources: ['jira'], touchedBy: [],
        coverage: 'stalls', urgency: 2, urgencyNotes: [], backups: [],
      },
      {
        id: 'jira:ABC-3', kind: 'issue', key: 'ABC-3', title: 'Thin item', url: 'https://x/browse/ABC-3', roles: ['assignee'], sources: ['jira'], touchedBy: [],
        coverage: 'thin', urgency: 1, urgencyNotes: [], backups: [],
      },
    ],
  };
}

describe('agent drill view', () => {
  it('returns only stalled items with compact backup reasons', () => {
    const result = summarizeDrill(drillFixture());
    expect(result.stalled).toMatchObject({ total: 2, count: 2 });
    expect(result.stalled.items.map((item) => item.key)).toEqual(['ABC-1', 'ABC-2']);
    expect(result.stalled.items[0]?.backups).toEqual([{ accountId: 'backup-1', name: 'Backup One', reasons: ['commented on ABC-1'] }]);
    expect(result.counts).toEqual({ stalls: 2, thin: 1, covered: 1 });
  });

  it('truncates stalled items while keeping the total', () => {
    const drill = drillFixture();
    drill.items = Array.from({ length: 17 }, (_, i) => ({ ...drill.items[0]!, id: `jira:ABC-${i}`, key: `ABC-${i}`, title: `Item ${i}` }));
    const result = summarizeDrill(drill);
    expect(result.stalled.total).toBe(17);
    expect(result.stalled.count).toBe(15);
    expect(result.stalled.items).toHaveLength(15);
  });

  it('classifies source states and preserves notes', () => {
    const result = summarizeDrill(drillFixture());
    expect(result.sources).toEqual([
      { source: 'jira', label: 'Jira', state: 'ok', count: 3, note: '3 open issues assigned' },
      { source: 'confluence', label: 'Confluence', state: 'partial', count: 1, note: 'history unavailable' },
      { source: 'graph', label: 'Teamwork Graph', state: 'failed', count: 0, note: 'gateway failed' },
    ]);
  });

  it('distinguishes a failed source from a partial source with no results', () => {
    expect(sourceState({ source: 'graph', label: 'Teamwork Graph', ok: false, count: 0, failed: true })).toBe('failed');
    expect(sourceState({ source: 'graph', label: 'Teamwork Graph', ok: false, count: 0 })).toBe('partial');
  });

  it('uses tomorrow as the first absence day', () => {
    expect(absenceWindow(7, new Date(Date.UTC(2026, 11, 1, 20)))).toEqual({ from: '2026-12-02', to: '2026-12-08' });
  });

  it('shapes at most five people while keeping the total', () => {
    const people = Array.from({ length: 7 }, (_, i) => ({ accountId: `a${i}`, name: `Person ${i}` }));
    expect(shapePeople(people)).toEqual({
      count: 5,
      people: people.slice(0, 5).map((p) => ({ accountId: p.accountId, name: p.name })),
    });
  });
});
