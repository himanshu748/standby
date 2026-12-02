# Native Jira backup drill — December 2, 2026

This owner-authorized verification ran in the installed Standby Forge app on a Jira judge tenant. All seeded work was fictional. An existing signed-in owner and an existing judge account tied to the owner's Gmail plus-alias were matched between Atlassian Admin and Jira. No users were invited or granted product access, and no billing settings were changed.

| Step | Observed result |
| --- | --- |
| Seed | Created `STBY Standby Demo` and one open task, `STBY-1`, **[Synthetic] Verify the mock handoff checklist**. Jira readback confirmed the owner as assignee and the distinct owner-controlled judge account as reporter. The reporter field supplied the contributor signal; no fabricated comment or changelog entry was added. |
| Drill | Selected the owner as absent from December 2 to December 4 and clicked **Run the drill** once in native Jira. |
| Result | Standby classified `STBY-1` as **Thin** and displayed one backup. The preselected backup matched the issue reporter, and the explanation included `reported STBY-1`. |

Sanitized browser observation:

```json
{"oneRunStarting":true,"start":"2026-12-02","end":"2026-12-04"}
{"issue":"STBY-1","coverage":"Thin","selectedReporter":true,"backupCount":1,"reasonHasReporterSignal":true}
```

This verifies a native reporter-based backup suggestion, not ranking between multiple candidates, a Rovo invocation, or a reassignment. No Rovo message or handover write was made. The capture missed the card inside the Forge iframe, so the receipt records the browser observation without a screenshot.
