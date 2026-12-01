import { absenceWindow, shapePeople, sourceState, summarizeDrill, type AgentDrillSummary, type AgentPerson } from './core/agentView';
import { handoverLoad } from './core/handover';
import type { Drill, Person } from './core/model';
import type { DrillInput } from './service';

export interface AgentErrorResult {
  error: 'invalid_input' | 'site_unavailable' | 'internal_error';
  message: string;
}

export type RunDrillResult = AgentDrillSummary | AgentErrorResult;
export type FindPersonResult = { count: number; people: AgentPerson[] } | AgentErrorResult;

export interface StandbyAgentDeps {
  drill: (input: DrillInput) => Promise<Drill>;
  searchPeople: (query: string) => Promise<Person[]>;
  siteUrl: (payload: Record<string, unknown>) => Promise<string | null>;
  now: () => Date;
}

const ACCOUNT = /^[A-Za-z0-9:_-]{6,128}$/;

const invalid = (): AgentErrorResult => ({ error: 'invalid_input', message: 'The input was not valid.' });
const siteError = (): AgentErrorResult => ({ error: 'site_unavailable', message: 'Could not determine the Atlassian site URL.' });
const internalError = (): AgentErrorResult => ({ error: 'internal_error', message: 'The drill service could not be read.' });

function bodyOf(payload: unknown): Record<string, unknown> {
  return typeof payload === 'object' && payload !== null ? payload as Record<string, unknown> : {};
}

function siteFromProductContext(payload: Record<string, unknown>): string | null {
  const context = typeof payload.context === 'object' && payload.context !== null ? payload.context as Record<string, unknown> : {};
  for (const product of ['jira', 'confluence']) {
    const value = context[product];
    const url = typeof value === 'object' && value !== null ? (value as Record<string, unknown>).url : undefined;
    if (typeof url !== 'string') continue;
    try {
      return new URL(url).origin;
    } catch {
      return null;
    }
  }
  return null;
}

function createDrillReader(deps: StandbyAgentDeps) {
  return async (payload: unknown): Promise<Drill | AgentErrorResult> => {
    const body = bodyOf(payload);
    const person = typeof body.person === 'string' ? body.person.trim() : '';
    if (!ACCOUNT.test(person)) return invalid();
    let days = 7;
    if (body.days !== undefined) {
      if (!Number.isInteger(body.days) || Number(body.days) < 1 || Number(body.days) > 31) return invalid();
      days = Number(body.days);
    }

    let siteUrl = siteFromProductContext(body);
    if (!siteUrl) {
      try {
        siteUrl = await deps.siteUrl(body);
      } catch {
        return siteError();
      }
    }
    if (!siteUrl || !/^https:\/\/[a-z0-9-]+\.(atlassian\.net|jira\.com)$/.test(siteUrl)) return siteError();

    try {
      const window = absenceWindow(days, deps.now());
      return await deps.drill({ accountId: person, ...window, siteUrl });
    } catch {
      return internalError();
    }
  };
}

export function createRunDrillHandler(deps: StandbyAgentDeps) {
  const read = createDrillReader(deps);
  return async (payload: unknown): Promise<RunDrillResult> => {
    const result = await read(payload);
    return 'error' in result ? result : summarizeDrill(result);
  };
}

export function createHandoverLoadHandler(deps: StandbyAgentDeps) {
  const read = createDrillReader(deps);
  return async (payload: unknown) => {
    const result = await read(payload);
    if ('error' in result) return result;
    return {
      person: result.person,
      window: result.window,
      ...handoverLoad(result, {}),
      sources: result.sources.map((source) => ({ label: source.label, state: sourceState(source), count: source.count })),
      scope: 'Default suggested backups for stalled or thinly covered work, not availability or assignments.',
    };
  };
}

export function createFindPersonHandler(deps: StandbyAgentDeps) {
  return async (payload: unknown): Promise<FindPersonResult> => {
    const body = bodyOf(payload);
    const query = typeof body.query === 'string' ? body.query.trim().slice(0, 60) : '';
    if (query.length < 2) return invalid();
    try {
      return shapePeople(await deps.searchPeople(query));
    } catch {
      return internalError();
    }
  };
}
