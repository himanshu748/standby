import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { router } from './bridge';
import { runWalkthrough } from './transport';
import { handoverLoad } from '../../../src/core/handover';
import type { Drill } from '../../../src/core/model';
import seed from '../../../test/fixtures/seed-team.json';

const windows = [
  { from: seed.window.from, to: '2026-12-11' },
  seed.window,
];

function Replay() {
  const [drills, setDrills] = useState<Drill[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    void Promise.all(windows.map(async (window) => await runWalkthrough('drill', {
      accountId: seed.out, ...window,
    }) as Drill)).then(setDrills, () => setFailed(true));
  }, []);
  return (
    <section className="handover-brief" style={{ maxWidth: '64rem', margin: '1rem auto' }} aria-labelledby="load-replay-title">
      <h2 id="load-replay-title">Handover load replay</h2>
      <p>No login. Replay of the bundled team fixture using Standby’s handover-load calculation, not a native Rovo run. Nothing is assigned.</p>
      {failed && <p role="alert">Could not replay the sample drills.</p>}
      {!failed && drills.length === 0 && <p role="status">Loading sample drills…</p>}
      <div className="plan-columns" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 24rem), 1fr))' }}>
        {drills.map((drill) => {
          const directOnly = { ...drill, items: drill.items.map((item) => ({
            ...item, backups: item.backups.filter((backup) => backup.reasons.some(({ kind }) => kind === 'touched')),
          })) };
          const plans = [
            { name: 'Default suggestions', load: handoverLoad(drill, {}) },
            { name: 'Direct contributors only', load: handoverLoad(directOnly, {}) },
          ];
          return (
            <section key={drill.window.to} aria-label={`${drill.window.from} to ${drill.window.to}`}>
              <h3>{drill.window.from} → {drill.window.to}</h3>
              <div className="plan-columns">
                {plans.map(({ name, load }) => (
                  <section key={name} aria-label={name}>
                    <h4>{name}</h4>
                    <p>{load.unassigned} without a backup</p>
                    <ul>{load.backups.map(({ id, name, n }) => <li key={id}>{name}: {n}</li>)}</ul>
                  </section>
                ))}
              </div>
              <p>Source coverage: {drill.sources.map(({ label, count, ok }) => `${label}: ${count}${ok ? '' : ' (partial)'}`).join(' · ')}</p>
              <p>Direct contributors only excludes suggested backups who have not touched the item.</p>
              <p>Uncovered work under that plan:</p>
              {directOnly.items.filter((item) => item.coverage !== 'covered' && item.backups.length === 0).map((item) => (
                <p key={item.id}>{item.title} · {item.urgencyNotes.join(', ')} · <button className="btn ghost" type="button"
                  onClick={() => router.open(item.url)}>Sample source: {item.key ?? item.sources.join(', ')}</button></p>
              ))}
            </section>
          );
        })}
      </div>
    </section>
  );
}

const root = document.getElementById('handover-replay');
if (root) createRoot(root).render(<Replay />);
