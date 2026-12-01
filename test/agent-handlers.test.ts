import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFindPersonHandler, createHandoverLoadHandler, createRunDrillHandler, type StandbyAgentDeps } from '../src/agent';
import type { Drill } from '../src/core/model';

const SITE = 'https://team-example.atlassian.net';
const ACCOUNT = '60ad2d2a06bf0c006a42fa84';

function drillFixture(): Drill {
  return {
    person: { accountId: ACCOUNT, name: 'Alana Grant' },
    window: { from: '2026-12-02', to: '2026-12-08' },
    counts: { stalls: 1, thin: 0, covered: 0 },
    bench: [],
    sources: [{ source: 'jira', label: 'Jira', ok: true, count: 1 }],
    items: [{
      id: 'jira:ABC-1', kind: 'issue', key: 'ABC-1', title: 'Open work', url: `${SITE}/browse/ABC-1`, roles: ['assignee'], sources: ['jira'], touchedBy: [],
      coverage: 'stalls', urgency: 2, urgencyNotes: [], backups: [],
    }],
  };
}

function deps(): StandbyAgentDeps & { drill: ReturnType<typeof vi.fn>; searchPeople: ReturnType<typeof vi.fn>; siteUrl: ReturnType<typeof vi.fn> } {
  return {
    drill: vi.fn(async () => drillFixture()),
    searchPeople: vi.fn(async () => [{ accountId: ACCOUNT, name: 'Alana Grant' }]),
    siteUrl: vi.fn(async () => SITE),
    now: () => new Date(Date.UTC(2026, 11, 1, 12)),
  };
}

describe('standby agent handlers', () => {
  let d: ReturnType<typeof deps>;
  beforeEach(() => {
    d = deps();
  });

  it('counts default backup suggestions and preserves unassigned work and partial coverage', async () => {
    const drill = drillFixture();
    const item = drill.items[0]!;
    const backup = { person: { accountId: 'acct-2', name: 'Backup' }, score: 1, reasons: [] };
    drill.items.push({ ...item, id: 'thin', coverage: 'thin', backups: [backup] },
      { ...item, id: 'covered', coverage: 'covered', backups: [backup] });
    drill.sources[0] = { source: 'jira', label: 'Jira', ok: false, count: 3 };
    d.drill.mockResolvedValue(drill);
    const handler = createHandoverLoadHandler(d);
    expect(await handler({ person: ACCOUNT })).toMatchObject({
      backups: [{ id: 'acct-2', name: 'Backup', n: 1 }],
      unassigned: 1,
      sources: [{ label: 'Jira', state: 'partial', count: 3 }],
    });
    expect(await handler({ person: '' })).toMatchObject({ error: 'invalid_input' });
    expect(d.drill).toHaveBeenCalledTimes(1);
  });

  it('runs the drill with a derived one-week window and product-context site URL', async () => {
    const handler = createRunDrillHandler(d);
    const result = await handler({ person: ACCOUNT, context: { jira: { url: `${SITE}/browse/ABC-9` } } });
    expect(result).toMatchObject({ person: { name: 'Alana Grant' }, stalled: { total: 1 } });
    expect(d.drill).toHaveBeenCalledExactlyOnceWith({ accountId: ACCOUNT, from: '2026-12-02', to: '2026-12-08', siteUrl: SITE });
    expect(d.siteUrl).not.toHaveBeenCalled();
  });

  it('uses serverInfo lookup when no product context URL exists', async () => {
    const handler = createRunDrillHandler(d);
    await handler({ person: ACCOUNT, days: 3 });
    expect(d.siteUrl).toHaveBeenCalledTimes(1);
    expect(d.drill).toHaveBeenCalledWith({ accountId: ACCOUNT, from: '2026-12-02', to: '2026-12-04', siteUrl: SITE });
  });

  it('rejects invalid input before reading anything', async () => {
    const handler = createRunDrillHandler(d);
    for (const payload of [{}, { person: 'bad id' }, { person: ACCOUNT, days: 0 }, { person: ACCOUNT, days: 32 }, { person: ACCOUNT, days: 2.5 }]) {
      expect(await handler(payload)).toMatchObject({ error: 'invalid_input' });
    }
    expect(d.drill).not.toHaveBeenCalled();
    expect(d.siteUrl).not.toHaveBeenCalled();
  });

  it('does not hide a drill service failure', async () => {
    d.drill.mockRejectedValue(new Error('That person is not an active user on this site'));
    const handler = createRunDrillHandler(d);
    expect(await handler({ person: ACCOUNT })).toEqual({ error: 'internal_error', message: 'The drill service could not be read.' });
  });

  it('returns a site error when the site cannot be determined', async () => {
    d.siteUrl.mockResolvedValue(null);
    const handler = createRunDrillHandler(d);
    expect(await handler({ person: ACCOUNT })).toMatchObject({ error: 'site_unavailable' });
    expect(d.drill).not.toHaveBeenCalled();
  });

  it('finds people through the same Jira user search dependency', async () => {
    const handler = createFindPersonHandler(d);
    expect(await handler({ query: 'ala' })).toEqual({ count: 1, people: [{ accountId: ACCOUNT, name: 'Alana Grant' }] });
    expect(d.searchPeople).toHaveBeenCalledExactlyOnceWith('ala');
  });

  it('rejects a one-character person query before searching', async () => {
    const handler = createFindPersonHandler(d);
    expect(await handler({ query: 'a' })).toMatchObject({ error: 'invalid_input' });
    expect(d.searchPeople).not.toHaveBeenCalled();
  });
});
