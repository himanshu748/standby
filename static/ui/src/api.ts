import { invoke as raw, router, view } from '@forge/bridge';
import type { Drill, IssueCover, Person } from '../../../src/core/model';

let sampleMode: null | { invoke: (name: string, payload?: Record<string, unknown>) => Promise<unknown>; open: (url: string) => void; site: string } = null;

/** Route every call to the in-browser synthetic sample (no Forge resolver, no site reads or writes), or back to the site. */
export const setSampleMode = (mode: typeof sampleMode) => {
  sampleMode = mode;
};
export const inSampleMode = () => sampleMode !== null;

const invoke = <T>(name: string, payload?: Record<string, unknown>) =>
  (sampleMode ? sampleMode.invoke(name, payload) : raw(name, payload)) as Promise<T>;

export type Space = { id: string; key: string; name: string };
export type Receipt = { key: string; to: Person; ok: boolean; error?: string };
export type Window = { from: string; to: string };

let site: Promise<string> | undefined;
/** The Jira global page, from this module's id: ari:cloud:ecosystem::extension/<app>/<env>/static/<key>. */
export const fullDrillPath = () =>
  view.getContext().then((c) => {
    const m = /extension\/([^/]+)\/([^/]+)\//.exec(String((c as { localId?: string }).localId ?? ''));
    return m ? `/jira/apps/${m[1]}/${m[2]}` : null;
  });

export const siteUrl = () => (sampleMode ? Promise.resolve(sampleMode.site) : site ??= view.getContext()
  .then((c) => String((c as { siteUrl?: string }).siteUrl ?? ''))
  .catch((error: unknown) => {
    site = undefined;
    throw error;
  }));

export const api = {
  me: () => invoke<Person | null>('me'),
  people: (query: string) => invoke<Person[]>('people', { query }),
  drill: async (accountId: string, w: Window) => invoke<Drill>('drill', { accountId, ...w, siteUrl: await siteUrl() }),
  issue: async (w: Window) => invoke<IssueCover>('issue', { ...w, siteUrl: await siteUrl() }),
  spaces: () => invoke<Space[]>('spaces'),
  handover: async (accountId: string, w: Window, spaceId: string, reviewedBackups: Record<string, string | null>) =>
    invoke<{ id: string; url: string }>('handover', { accountId, ...w, siteUrl: await siteUrl(), spaceId, reviewedBackups, confirmed: true }),
  reassign: async (accountId: string, w: Window, changes: { key: string; to: Person }[]) =>
    invoke<Receipt[]>('reassign', { accountId, ...w, siteUrl: await siteUrl(), changes, confirmed: true }),
  open: (url: string) => (sampleMode ? sampleMode.open(url) : router.open(url)),
  go: (path: string) => router.navigate(path),
};
