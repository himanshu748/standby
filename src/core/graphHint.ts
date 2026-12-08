import type { Drill } from './model';

export type DrillHint = { kind: 'graph-empty' | 'no-cover'; text: string };

/**
 * Plain-language explanations for results that look calm but may only be empty.
 * Only conditions the drill result can show are used: a successful Teamwork Graph source with zero objects,
 * and a drill where no item has anyone else on record.
 */
export function drillHints(drill: Pick<Drill, 'person' | 'items' | 'counts' | 'sources'>): DrillHint[] {
  const hints: DrillHint[] = [];
  const graph = drill.sources.find((s) => s.source === 'graph');
  if (graph && graph.ok && !graph.failed && graph.count === 0) {
    hints.push({
      kind: 'graph-empty',
      text:
        `Teamwork Graph returned no objects for ${drill.person.name} that you can see. ` +
        'A Graph scope that was not granted returns empty results rather than an error, so an organization admin may need to check ' +
        "the app's Teamwork Graph permissions. The person may also have no Graph-linked work yet, or a recent change may still be propagating.",
    });
  }
  if (drill.items.length > 0 && drill.counts.thin === 0 && drill.counts.covered === 0) {
    hints.push({
      kind: 'no-cover',
      text:
        `Every item is in Stalls: Standby found nobody else on record for ${drill.person.name}'s work. ` +
        'On a new or test site with one active user this is expected. Use "Sample team (synthetic)" to see how Thin and Covered work and backup reasons appear.',
    });
  }
  return hints;
}
