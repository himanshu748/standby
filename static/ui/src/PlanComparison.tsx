import { useState } from 'react';
import { handoverLoad } from '../../../src/core/handover';
import type { Drill } from '../../../src/core/model';
import type { Pick } from './Items';

export function PlanComparison({ drill, picks }: { drill: Drill; picks: Pick }) {
  const [alternate, setAlternate] = useState<Record<string, string>>({});
  const selected = Object.fromEntries(Object.entries(picks).map(([id, pick]) => [id, pick.to.accountId]));
  const atRisk = drill.items.filter((item) => item.coverage !== 'covered');
  const plans = [
    { name: 'Current picks', load: handoverLoad(drill, selected) },
    { name: 'Alternative plan', load: handoverLoad(drill, { ...selected, ...alternate }) },
  ];
  return (
    <details className="handover-brief plan-compare">
      <summary>Compare backup plans</summary>
      <p>Preview load for stalled or thinly covered work. Alternative choices are local to this comparison. Nothing is assigned.</p>
      <div className="plan-columns">
        {plans.map(({ name, load }) => (
          <section key={name} aria-label={name}>
            <h3>{name}</h3>
            <p>{load.unassigned} without a backup</p>
            <ul>{load.backups.map(({ id, name, n }) => <li key={id}>{name}: {n}</li>)}</ul>
            {!load.backups.length && <p>No suggested load.</p>}
          </section>
        ))}
      </div>
      <p>Shared source coverage: {drill.sources.map((source) => `${source.label} (${source.ok ? source.count + ' items' : 'partial'})`).join(' · ') || 'none reported'}</p>
      <fieldset>
        <legend>Alternate backups</legend>
        {atRisk.filter((item) => item.backups.length > 1).map((item) => (
          <label key={item.id}>
            {item.key ? `${item.key} · ` : ''}{item.title}
            <select aria-label={`Alternative backup for ${item.title}`} value={alternate[item.id] ?? ''}
              onChange={(event) => {
                const value = event.target.value;
                setAlternate((previous) => value ? { ...previous, [item.id]: value }
                  : Object.fromEntries(Object.entries(previous).filter(([id]) => id !== item.id)));
              }}>
              <option value="">Use current pick</option>
              {item.backups.map(({ person }) => <option key={person.accountId} value={person.accountId}>{person.name}</option>)}
            </select>
          </label>
        ))}
        {!atRisk.some((item) => item.backups.length > 1) && <p>No alternative candidates in this drill.</p>}
      </fieldset>
    </details>
  );
}
