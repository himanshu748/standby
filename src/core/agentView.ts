import type { Coverage, Drill, Person, SourceStatus } from './model';

export const AGENT_STALLED_LIMIT = 15;
export const AGENT_BENCH_LIMIT = 5;
export const AGENT_PEOPLE_LIMIT = 5;

export type AgentSourceState = 'ok' | 'partial' | 'failed';

export interface AgentSourceStatus {
  source: SourceStatus['source'];
  label: string;
  state: AgentSourceState;
  count: number;
  note: string | null;
}

export interface AgentBackup {
  accountId: string;
  name: string;
  reasons: string[];
}

export interface AgentStalledItem {
  key: string | null;
  title: string;
  url: string;
  kind: string;
  urgency: number;
  backups: AgentBackup[];
}

export interface AgentBenchEntry {
  accountId: string;
  name: string;
  score: number;
  items: string[];
}

export interface AgentDrillSummary {
  person: Person;
  window: { from: string; to: string };
  counts: Record<Coverage, number>;
  stalled: {
    total: number;
    count: number;
    items: AgentStalledItem[];
  };
  bench: AgentBenchEntry[];
  sources: AgentSourceStatus[];
}

export function sourceState(source: SourceStatus): AgentSourceState {
  if (source.ok) return 'ok';
  return source.failed === true ? 'failed' : 'partial';
}

export function summarizeDrill(drill: Drill, maxItems = AGENT_STALLED_LIMIT): AgentDrillSummary {
  const stalled = drill.items.filter((item) => item.coverage === 'stalls');
  const titleById = new Map(drill.items.map((item) => [item.id, item.key ?? item.title]));
  return {
    person: drill.person,
    window: drill.window,
    counts: drill.counts,
    stalled: {
      total: stalled.length,
      count: Math.min(stalled.length, maxItems),
      items: stalled.slice(0, maxItems).map((item) => ({
        key: item.key ?? null,
        title: item.title,
        url: item.url,
        kind: item.kind,
        urgency: item.urgency,
        backups: item.backups.map((backup) => ({
          accountId: backup.person.accountId,
          name: backup.person.name,
          reasons: backup.reasons.map((reason) => reason.text),
        })),
      })),
    },
    bench: drill.bench.slice(0, AGENT_BENCH_LIMIT).map((entry) => ({
      accountId: entry.person.accountId,
      name: entry.person.name,
      score: entry.score,
      items: entry.items.map((id) => titleById.get(id) ?? id),
    })),
    sources: drill.sources.map((source) => ({
      source: source.source,
      label: source.label,
      state: sourceState(source),
      count: source.count,
      note: source.note ?? null,
    })),
  };
}

export function absenceWindow(days: number, today: Date): { from: string; to: string } {
  const isoDay = (offset: number) => {
    const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + offset));
    return day.toISOString().slice(0, 10);
  };
  return { from: isoDay(1), to: isoDay(days) };
}

export interface AgentPerson {
  accountId: string;
  name: string;
}

export function shapePeople(people: Person[], max = AGENT_PEOPLE_LIMIT): { count: number; people: AgentPerson[] } {
  const shaped = people.slice(0, max).map((person) => ({ accountId: person.accountId, name: person.name }));
  return { count: shaped.length, people: shaped };
}
