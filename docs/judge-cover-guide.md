# See cover appear on a test site in about five minutes

A fresh test site usually has one active user, so every item lands in **Stalls** (the November 28 judge-test run showed
9 stalled, 0 thin, 0 covered). That is correct, not a fault: nobody else is on record. These steps create the
signals Standby actually reads. They come from the code, not from a recorded run on a judge site.

Use only test accounts and fictional content.

## What counts as "someone else on record"

From `src/adapters/jira.ts`, `src/adapters/confluence.ts` and `src/service.ts`:

- **Jira issue**: another person who reported it, commented on it, or appears in its change history.
- **Confluence page**: another person among the page's version authors.
- **Teamwork Graph**: the item also appears in a colleague's graph (up to 12 colleagues near the person).

Coverage rule (`src/core/drill.ts`): 0 others → **Stalls**, 1 other → **Thin**, 2 or more → **Covered**.

## Steps

1. Have two test users with Jira and Confluence access: **A** (the person who will be "out") and **B**. A third user **C** is needed for Covered.
2. In a test project, create issue 1 assigned to A, with a due date inside the absence window. Leave it alone → **Stalls**.
3. Create issue 2 assigned to A. As B, add a comment → **Thin**, and B appears as a suggested backup ("commented on …").
4. Create issue 3 assigned to A. As B and C, each add a comment → **Covered**.
5. Optional: as A, create a Confluence page. As B, edit it once → the page is **Thin**.
6. As an admin, open Standby, choose A and an absence window that contains the due dates, and run the drill.

Teamwork Graph overlap depends on the site's graph data. Graph results can lag recent changes. If the **Teamwork Graph** row
in "Where this came from" shows 0 items, see [Install permissions](../README.md#install-permissions).

UNKNOWN: whether these steps reproduce Graph-driven ranking on any particular judge site. To see that path without
setting up data, use **Sample team (synthetic)** in the app.
