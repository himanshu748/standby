import { useState } from 'react';
import { setSampleMode } from './api';
import { App } from './App';
import { sampleInvoke, sampleOpen, samplePerson, sampleSeed, sampleWindow } from './sample';

/**
 * Global-page wrapper. "Your site" is the real drill. "Sample team (synthetic)" runs the same engine in the browser
 * over a fictional team, so a judge on an empty test site can see Thin and Covered work. The sample never calls
 * the app's resolvers, Jira, Confluence or Teamwork Graph.
 */
export function SampleSwitch({ simulated }: { simulated: boolean }) {
  const [sample, setSample] = useState(false);
  if (simulated) return <App simulated />;

  const choose = (on: boolean) => {
    setSampleMode(on ? { invoke: sampleInvoke, open: sampleOpen, site: sampleSeed.site } : null);
    setSample(on);
  };

  return (
    <>
      <div className="mode-switch" role="radiogroup" aria-label="Data for the drill">
        <button type="button" role="radio" aria-checked={!sample} className={`mode ${sample ? '' : 'mode-on'}`} onClick={() => choose(false)}>
          Your site
        </button>
        <button type="button" role="radio" aria-checked={sample} className={`mode ${sample ? 'mode-on' : ''}`} onClick={() => choose(true)}>
          Sample team (synthetic)
        </button>
      </div>
      {sample && (
        <p className="sample-banner" role="status">
          Synthetic sample: a fictional team. Run {samplePerson.name}&apos;s drill for {sampleWindow.from} to {sampleWindow.to}. Nothing is read from or written to this site.
        </p>
      )}
      <App key={sample ? 'sample' : 'site'} simulated={sample} initialPerson={sample ? samplePerson : null} initialWindow={sample ? sampleWindow : undefined} />
    </>
  );
}
