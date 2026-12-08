import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter';
import './styles.css';
import { view } from '@forge/bridge';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SampleSwitch } from './SampleSwitch';
import { Panel } from './Panel';

const root = createRoot(document.getElementById('root')!);
void view
  .getContext()
  .catch(() => ({}))
  .then((c) => {
    const { extension, simulated } = c as { extension?: { type?: string }; simulated?: boolean };
    const panel = extension?.type === 'jira:issuePanel';
    if (panel) void view.theme.enable().catch(() => undefined);
    root.render(<StrictMode>{panel ? <Panel /> : <SampleSwitch simulated={simulated === true} />}</StrictMode>);
  });
