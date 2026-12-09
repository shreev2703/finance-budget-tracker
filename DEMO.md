# LedgerLogic demo

A walkthrough of about 2.5 minutes. Each step has a backup screenshot in [docs/demo/](docs/demo/) in case the live demo fails.

## Before you present

**Run the demo on the deployed app: https://ledgerlogic-six.vercel.app.** The final presentation is graded on the deployed app; running from `localhost` loses points.

1. **Reset the demo account (once, right before presenting).** It makes the numbers match the steps below, even after rehearsals added transactions. It deletes and re-creates **only** `demo@ledgerlogic.app`; other accounts are not touched. It needs the team's `DATABASE_URL` in `packages/backend/.env` (ask Juan S. privately; never post it in GitHub or the group chat):

   ```bash
   npm run seed -- --reset-demo
   ```

2. **Open https://ledgerlogic-six.vercel.app** and check it loads. If the first request is slow, the Supabase project may have been paused for inactivity: resume it in the Supabase dashboard.

**Demo login:** `demo@ledgerlogic.app` / `demo-password`. Use this account on screen, never a teammate's real email.

## Steps

| # | Do this | Point out | Backup |
| --- | --- | --- | --- |
| 1 | Open the app | Data routes need a login | [Login](docs/demo/1-login.png) |
| 2 | Log in with the demo account | Income is $720.00, spent is $273.83, and the chart shows where it went | [Dashboard](docs/demo/2-dashboard.png) |
| 3 | Click **+ Add transaction**: Expense, Groceries, $85, today | The form saves through the API | [Add expense](docs/demo/3-add-expense.png) |
| 4 | Click **Add expense** | Totals, the chart, and the list update right away. Groceries goes from $80.85 to $165.85 of $200 and shows **Near limit** (83%) | [Warning](docs/demo/4-budget-warning.png) |
| 5 | Click **Edit** on Groceries and change the limit to $300 | The warning clears | [Edit limit](docs/demo/5-edit-limit.png) |
| 6 | Click **View all transactions** and filter by Groceries | Filters by category and date range | [Filter](docs/demo/6-filter-transactions.png) |
| 7 | Refresh the page | You stay logged in, because the token is saved in the browser | |
| 8 | Click **Log Out**, then log in with a wrong password | Same error for a wrong password or an unknown email | [Bad token](docs/demo/7-bad-token-returns-to-login.png) |
| 9 | (Optional) In a terminal, run `npm test` | 82 backend unit and system tests run on an in-memory Postgres (no setup, never Supabase), then 10 UI tests click through logging an expense, logging in, account settings, and connecting a bank. The same tests gate every deploy | |

## If something goes wrong

- **The deployed site won't load:** check https://ledgerlogic-six.vercel.app/api/health. If it fails, run the app locally as a fallback (below) and say it's local, or use the backup screenshots.
- **Connection errors or timeouts:** the Supabase project may be paused (free projects pause after a week without use). Resume it in the Supabase dashboard.
- **Numbers don't match:** run `npm run seed -- --reset-demo` again and refresh.
- **Local fallback:** with `DATABASE_URL` and `TOKEN_SECRET` in `packages/backend/.env`, run `npm install`, then `npm run dev`, and open the address Vite prints (usually http://localhost:5173). Without a database, `VITE_DEMO=1 npm run dev:web` (Windows cmd: `set VITE_DEMO=1&& npm run dev:web`) runs the website on browser-only sample data; say it isn't using the real API.
- **Nothing works:** use the backup screenshots.
