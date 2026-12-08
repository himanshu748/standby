import { escapeXml } from '../../../src/core/handover';
import type { Person } from '../../../src/core/model';
import { walkthrough } from '../../../src/proof/walkthrough';
import type { Seed } from '../../../src/proof/world';
import seed from '../../../test/fixtures/seed-team.json';

/**
 * In-app synthetic sample. Runs the same drill engine in the browser over the fixture team used by the
 * public walkthrough. It never calls Forge resolvers, Jira, Confluence or Teamwork Graph, and writes nothing.
 */
const run = walkthrough(seed as Seed);
export const sampleSeed = seed as Seed;
export const samplePerson: Person = run.sample.person;
export const sampleWindow = run.sample.window;

const documentUrl = (html: string) => URL.createObjectURL(new Blob(['<!DOCTYPE html>', html], { type: 'text/html;charset=utf-8' }));

export async function sampleInvoke(name: string, payload?: Record<string, unknown>): Promise<unknown> {
  const result = await run.invoke(name, payload);
  if (name !== 'handover') return result;
  const draft = result as { id: string; html: string };
  const preview = new DOMParser().parseFromString(draft.html, 'text/html');
  for (const link of preview.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    link.title = link.href;
    link.removeAttribute('href');
  }
  return { id: draft.id, url: documentUrl(preview.documentElement.outerHTML) };
}

export function sampleOpen(url: string) {
  const target = url.startsWith('blob:')
    ? url
    : documentUrl(`<html lang="en"><meta charset="utf-8"><title>Sample source</title><h1>Sample source</h1><p>${escapeXml(url)}</p><p>This source belongs to the synthetic sample team.</p></html>`);
  window.open(target, '_blank', 'noopener');
}
