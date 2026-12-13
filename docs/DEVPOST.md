# Devpost submission copy — Standby

- **Category:** Apps for Business Teams
- **Bonus:** Best apps with Teamwork Graph integration
- **Devpost URL:** https://devpost.com/software/standby-ng4uxi
- **Demo video:** https://youtu.be/7HAcyNG6KVs
- **Interactive browser walkthrough:** https://standby-walkthrough.vercel.app/
- **Repository:** https://github.com/himanshu748/standby

## Tagline

If this person is out, what stalls? A one-click bus-factor drill for Jira and Confluence, built on Teamwork Graph.

## Gallery captions (update caption #1 in Devpost web UI)

1. **UPDATED (fixes 105/46/22 → 106/46/21):** Larger development-site drill: 106 stalled, 46 thin, 21 covered across 173 items, with 49 shared-work links across nine colleagues' graphs.
2. Issue panel in Jira: who else knows this issue and who could pick it up.
3. Filter the work by key, title or project; every card explains its urgency.
4. Before a drill: what Standby reads from Jira, Confluence and Teamwork Graph.
5. Hover the orbit to see each item and who else touched it.
6. Teamwork Graph first: 100 objects, 49 shared with 9 colleagues.
7. One confirmation drafts the Confluence handover.
8. The handover draft in Confluence, with chosen backups.

---

## Project description (paste into Devpost)

### Run the coverage drill

**Category:** Apps for Business Teams. **Bonus:** Best apps with Teamwork Graph integration.

- [Interactive browser walkthrough](https://standby-walkthrough.vercel.app/) (no Atlassian account needed): run **Priya Shah's December 8–19** drill and open **MOBL-31**. **Jonah Ellis** ranks first via the sample Graph link; select **Omar Haddad** next to compare his same-project and same-team reasons. Fixture totals: **9 items (5 stalled, 3 thin, 1 covered)**.
- [Install Standby on a Jira and Confluence test site](https://github.com/himanshu748/standby#installation-link) as an **organization admin** so `read:graph:*` scopes are granted. Inside the installed global page, you can also switch between **Your site** and **Sample team (synthetic)** to inspect the 5/3/1 drill immediately without seeding data or writing to your site.
- To create live coverage signals on a fresh test site in ~5 minutes, follow the [judge cover guide](https://github.com/himanshu748/standby/blob/main/docs/judge-cover-guide.md).
- [Watch the demo](https://youtu.be/7HAcyNG6KVs) · [Judge proof and limits](https://github.com/himanshu748/standby/blob/main/PROOF.md) · [Source on GitHub](https://github.com/himanshu748/standby).

### Three separate installed-site checks

1. **November 28 judge-test tenant:** 9 stalled, 0 thin, 0 covered initially (10 stalled after assigning synthetic `KAN-2`); created a private Confluence handover draft ([receipt](https://github.com/himanshu748/standby/blob/main/docs/evidence/forge-judge-run.md)).
2. **December 2 native Jira receipt:** Synthetic `STBY-1` scored **Thin** with its reporter as the single eligible backup candidate; this did not test Graph-driven ranking across multiple candidates ([receipt](https://github.com/himanshu748/standby/blob/main/docs/evidence/native-drill-2026-12-02.md)).
3. **Larger development site:** Recorded drill across 173 items (**106 stalled, 46 thin, 21 covered**) and **49 shared-work links across nine colleagues' graphs** ([details](https://github.com/himanshu748/standby/blob/main/docs/development.md#demo-evidence)).

### Inspiration

Every team has someone whose week off quietly freezes three projects. Leave lives in calendars, while real operational risk lives in Jira assignees, Confluence page owners, and project leads that nobody else has touched. Standby is a pre-leave fire drill you run before the out-of-office turns on.

### What it does

Pick a teammate and their dates away. Standby queries their neighborhood in **Teamwork Graph** (pages, posts, work items, projects, goals, teams), adds Jira and Confluence REST details (due dates, priority, edit history), and walks up to 12 nearby colleagues' graphs to see who shares each item. Everything sorts into three coverage rings:

- **Stalls** — nobody else is on record for it.
- **Thin** — exactly one other person is on record.
- **Covered** — two or more others are on record.

Each item gets an explained urgency score (due during absence, overdue, high priority, in review, named owner) and up to three suggested backups with explicit reasons (`works on it too, per Teamwork Graph`, same project/space, shared team). Open **Handover brief** to copy the distribution, or use explicit confirmation to draft a private Confluence handover page or reassign ticked Jira issues (revalidating ownership and backup eligibility before writing).

### Rovo agent (`Standby Drill`)

`manifest.yml` also declares the read-only **Standby Drill** Rovo agent (`run-drill`, `find-person`, `handover-load`), discoverable on the test tenant ([availability receipt](https://github.com/himanshu748/standby/blob/main/docs/evidence/rovo-availability-2026-12-02.md); native chat invocation not verified). `handover-load` previews suggested backup load, unassigned work, and source coverage without verifying calendar availability or writing anything.

### How it differs

- **Teamwork Graph drives the coverage result:** Overlapping objects across up to 12 colleagues' graphs move items from Stalls to Thin or Covered.
- **Honest empty-Graph handling:** Because Teamwork Graph returns empty results rather than an error when an org admin hasn't granted `read:graph:*` scopes, Standby isolates every source and surfaces explicit empty-Graph / all-Stalls hints (`src/core/graphHint.ts`) instead of showing a falsely calm picture.
- **Stateless and local to Atlassian:** Runs entirely as the signed-in user (`asUser()`), stores nothing, sends no data outside Atlassian, and uses no LLM.
- **Distinct from Said & Done (same author, Business Teams):** Standby is an on-demand absence bus-factor drill built on Teamwork Graph with no persistent ledger; Said & Done is an event-driven Forge KVS promise ledger with no Teamwork Graph integration. They share zero source code.

### How we built it

Forge Custom UI (React + Vite) across a Jira global page, Confluence global page, and Jira issue panel sharing one resolver and one pure TypeScript scoring engine. Uses `requestTeamworkGraph` curated queries (`atlassianUserWorkQuery`, `atlassianUserInTeams`, `atlassianTeamMembers`, `atlassianUserAssignedJiraWorkItems`, `atlassianUserGoalsAndProjects`), Jira REST (`/search/jql`, project leads, user search, assignee update), and Confluence REST v1/v2. Covered by Vitest unit tests on trimmed real responses plus browser checks for the in-app synthetic sample (`test/browser-sample.mjs`).

## Built With

`atlassian-forge`, `atlassian-rovo`, `confluence`, `custom-ui`, `jira`, `react`, `teamwork-graph`, `typescript`, `vite`, `vitest`
