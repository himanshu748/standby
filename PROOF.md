# Judge proof

A Jira and Confluence coverage drill for work at risk during an absence.

[Try the simulated coverage drill](https://standby-walkthrough.vercel.app/).

| Claim | Evidence | How to verify |
| --- | --- | --- |
| The November 28 judge-test site exposed stalled work and produced a private draft. | [Native judge-site receipt](docs/evidence/forge-judge-run.md) | 9 stalled, 0 thin and 0 covered initially; 10 stalled after assigning KAN-2. No backups were proposed. |
| A separate, larger development site recorded shared work across colleagues’ graphs. | [Development-site evidence](docs/development.md#demo-evidence) | 173 items: 106 stalled, 46 thin and 21 covered. 49 shared-work links across nine colleagues’ graphs. |
| The native Standby Drill agent was discoverable in Rovo. | [Availability receipt](docs/evidence/rovo-availability-2026-12-02.md) | The owner found the agent on a signed-in test tenant; this was not a chat invocation. |
| Standby selected an eligible backup for a synthetic issue in a native Jira drill. | [Native backup receipt](docs/evidence/native-drill-2026-12-02.md) | The single candidate was the issue reporter; Standby showed **Thin** and cited `reported STBY-1`. |
| The browser fixture shows ranked backup suggestions. | [Local judge walkthrough](README.md#local-judge-walkthrough) | 9 sample items: 5 stalled, 3 thin and 1 covered. Compare the top two suggestions for MOBL-31 and their different reasons. |

**Limits.** The earlier native run found no eligible backups. The later run verifies one Jira reporter signal and default selection with one eligible candidate; it does not test ordering between candidates, a Rovo response, or live reassignment. The walkthrough uses a separate simulated dataset.
