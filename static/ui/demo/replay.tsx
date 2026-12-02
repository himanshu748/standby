import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { router } from './bridge';
import { runWalkthrough } from './transport';
import { handoverLoad } from '../../../src/core/handover';
import type { Drill } from '../../../src/core/model';
import seed from '../../../test/fixtures/seed-team.json';
import drillCapture from '../../../docs/evidence/drill.jpg';
import panelCapture from '../../../docs/evidence/issue-panel.jpg';
import draftCapture from '../../../docs/evidence/handover-draft.jpg';

const windows = [
  { from: seed.window.from, to: '2026-12-11' },
  seed.window,
];

const nativeCaptures = [
  { id:'drill', title:'Absence drill', image:drillCapture, detail:'Nine items stalled initially. After assigning test issue KAN-2 to the teammate, ten stalled; none had suggested backups.' },
  { id:'issue', title:'Jira issue panel', image:panelCapture, detail:'KAN-2 showed Stalls, no other people on record and no suggested backups. Jira and Teamwork Graph were listed as sources.' },
  { id:'draft', title:'Confluence handover draft', image:draftCapture, detail:'Standby created and opened a private handover draft in the test space. It remained unpublished.' },
];

function NativeEvidence() {
  const [captureID, setCaptureID] = useState('drill');
  const capture = nativeCaptures.find(({id}) => id === captureID) ?? nativeCaptures[0];
  return (
    <section aria-labelledby="native-capture-title">
      <h3 id="native-capture-title">Recorded Jira and Confluence evidence</h3>
      <p>28 November 2026 · Standby 2.3.0 · Recorded Forge test site, separate from the fixture replay above. Viewing these captures does not run Forge or Rovo.</p>
      <label>Choose a recorded result <select value={captureID} onChange={event => setCaptureID(event.currentTarget.value)}>
        {nativeCaptures.map(({id,title}) => <option key={id} value={id}>{title}</option>)}
      </select></label>
      <figure aria-live="polite" style={{margin:'1rem 0'}}>
        <img src={capture.image} alt={`Recorded ${capture.title}`} style={{display:'block',maxWidth:'100%',height:'auto'}} />
        <figcaption>{capture.detail}</figcaption>
      </figure>
      <p><a href="https://github.com/himanshu748/standby/blob/main/docs/evidence/forge-judge-run.md">Read the native judge run notes</a></p>
    </section>
  );
}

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
      <NativeEvidence />
    </section>
  );
}

const root = document.getElementById('handover-replay');
if (root) createRoot(root).render(<Replay />);
