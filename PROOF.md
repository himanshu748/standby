# Judge proof

A Jira and Confluence coverage drill for work at risk during an absence.

[Try the simulated coverage drill](https://standby-walkthrough.vercel.app/).

| Claim | Evidence | How to verify |
| --- | --- | --- |
| The native drill exposed stalled work and produced a private draft. | [Open evidence](docs/evidence/forge-judge-run.md) | Read the native record and compare it with the walkthrough, which has a sample team. |
| The native Standby Drill agent was discoverable in Rovo. | [Availability receipt](docs/evidence/rovo-availability-2026-12-02.md) | The owner found the agent on a signed-in test tenant; this was not a chat invocation. |
| Standby selected an eligible backup for a synthetic issue in a native Jira drill. | [Native backup receipt](docs/evidence/native-drill-2026-12-02.md) | The single candidate was the issue reporter; Standby showed **Thin** and cited `reported STBY-1`. |

**Limits.** The earlier native run found no eligible backups. The later run verifies one Jira reporter signal and default selection with one eligible candidate; it does not test ordering between candidates, a Rovo response, or live reassignment. The walkthrough uses a separate simulated dataset.
