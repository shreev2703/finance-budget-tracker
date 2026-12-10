// The main user stories as browser steps, shared by the end-to-end tests
// (happy-path.spec.js) and the demo video (demo-video.spec.js).
import { expect } from '@playwright/test';

export const DEMO = {
  email: 'demo@ledgerlogic.app',
  password: 'demo-password',
};
const VIDEO = Boolean(process.env.E2E_VIDEO);

/** In the demo video, shows a caption at the bottom of the screen for a few seconds. */
export async function caption(page, text) {
  if (!VIDEO) return;
  await page.evaluate((message) => {
    let box = document.getElementById('e2e-caption');
    if (!box) {
      box = document.createElement('div');
      box.id = 'e2e-caption';
      Object.assign(box.style, {
        position: 'fixed',
        left: '50%',
        bottom: '24px',
        transform: 'translateX(-50%)',
        maxWidth: '80%',
        padding: '12px 22px',
        borderRadius: '10px',
        background: 'rgba(18, 59, 45, 0.92)',
        color: '#fff',
        font: '600 20px/1.35 "Segoe UI", Arial, sans-serif',
        textAlign: 'center',
        zIndex: '99999',
        pointerEvents: 'none',
      });
      document.body.appendChild(box);
    }
    box.textContent = message;
  }, text);
  await page.waitForTimeout(5500);
}

export async function logIn(page, { email, password }) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Log In' }).click();
}

const budgetCard = (page, name) =>
  page.locator('article.budget-card', {
    has: page.locator('b', { hasText: name }),
  });

/** US-01 to US-09 on the demo account. Leaves the demo data as it found it. */
export async function groceryStory(page) {
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/');
  await caption(
    page,
    'LedgerLogic: a budget tracker for college students. Every page needs a login.',
  );

  await logIn(page, DEMO);
  await expect(
    page.getByRole('heading', { name: 'Welcome back, Demo Student!' }),
  ).toBeVisible();
  await expect(page.getByText('$720.00')).toBeVisible();
  await expect(page.getByText('$446.17 left')).toBeVisible();
  await caption(
    page,
    'The dashboard: this month’s income, spending, and balance (US-04).',
  );
  await caption(
    page,
    'A chart shows where the money went, by category (US-05).',
  );

  // US-01: log an expense.
  await page.getByRole('button', { name: '+ Add transaction' }).click();
  await caption(page, 'A student buys $85 of groceries and logs it (US-01).');
  await page.getByLabel('Amount ($)').fill('85');
  await page.getByLabel('Category').selectOption({ label: 'Groceries' });
  await page.getByLabel('Note').fill('Costco run');
  await page.getByRole('button', { name: 'Add expense' }).click();

  // US-09: the 80% warning.
  await expect(page.getByText('$361.17 left')).toBeVisible();
  const groceries = budgetCard(page, 'Groceries');
  await expect(groceries.getByText('$165.85 of $200.00')).toBeVisible();
  await expect(groceries.getByText('Near limit')).toBeVisible();
  await groceries.scrollIntoViewIfNeeded();
  await caption(
    page,
    'Totals update right away, and Groceries passes 80% of its limit: “Near limit” (US-09).',
  );

  // US-08: change a category's limit.
  await groceries.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Monthly budget limit').fill('300');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(groceries.getByText('$165.85 of $300.00')).toBeVisible();
  await expect(groceries.getByText('On track')).toBeVisible();
  await caption(
    page,
    'Raising the Groceries limit to $300 clears the warning (US-08).',
  );

  // US-06: filter the history; US-03: edit and delete.
  await page.getByRole('button', { name: 'View all transactions' }).click();
  await expect(
    page.getByRole('heading', { name: 'All transactions' }),
  ).toBeVisible();
  await page.getByLabel('Category').selectOption({ label: 'Groceries' });
  const costco = page.locator('.table > div', { hasText: 'Costco run' });
  await expect(costco).toBeVisible();
  await expect(page.getByText(/Campus library paycheck/)).toHaveCount(0);
  await caption(page, 'The full history, filtered to Groceries (US-06).');

  await costco.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Amount ($)').fill('90');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(costco.getByText('−$90.00')).toBeVisible();
  await caption(page, 'Fixing a typo: the purchase was really $90 (US-03).');

  await costco.getByRole('button', { name: 'Delete' }).click();
  await expect(
    page.locator('.table > div', { hasText: 'Costco run' }),
  ).toHaveCount(0);
  await caption(page, 'Deleting it puts everything back (US-03).');

  // Put the Groceries limit back so the demo data is unchanged for the next run.
  await page.getByRole('button', { name: '← Back to dashboard' }).click();
  await expect(page.getByText('$446.17 left')).toBeVisible();
  await budgetCard(page, 'Groceries')
    .getByRole('button', { name: 'Edit' })
    .click();
  await page.getByLabel('Monthly budget limit').fill('200');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(
    budgetCard(page, 'Groceries').getByText('$80.85 of $200.00'),
  ).toBeVisible();
}

/** In the demo video only: the Account dialog (change password, delete account). */
export async function accountSettingsTour(page) {
  await page.getByRole('button', { name: 'Account' }).click();
  await expect(
    page.getByRole('heading', { name: 'Account', exact: true }),
  ).toBeVisible();
  await caption(
    page,
    'Account settings: change the password or delete the account, both need the current password.',
  );
  await page.getByRole('button', { name: 'Close' }).click();
}

/** US-07: a new student signs up, logs out, and a wrong password is refused. */
export async function newStudentStory(page) {
  const email = `maya.chen.${Date.now()}@student.edu`;
  if (await page.getByRole('button', { name: 'Log Out' }).count()) {
    await page.getByRole('button', { name: 'Log Out' }).click();
  } else {
    await page.goto('/');
  }
  await page.getByRole('button', { name: 'Create one' }).click();
  await caption(page, 'A new student creates an account (US-07).');
  await page.getByLabel('Name').fill('Maya Chen');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('maya-secret-123');
  await page.getByRole('button', { name: 'Sign Up' }).click();

  await expect(
    page.getByRole('heading', { name: 'Welcome back, Maya Chen!' }),
  ).toBeVisible();
  await expect(page.getByText('$0.00 left')).toBeVisible();
  await caption(
    page,
    'Her account starts empty: nobody else’s data is visible.',
  );

  await page.getByRole('button', { name: 'Log Out' }).click();
  await logIn(page, { email, password: 'not-her-password' });
  await expect(page.getByRole('alert')).toHaveText(
    'Incorrect email or password.',
  );
  await caption(page, 'A wrong password is refused with a plain message.');

  await logIn(page, { email, password: 'maya-secret-123' });
  await expect(
    page.getByRole('heading', { name: 'Welcome back, Maya Chen!' }),
  ).toBeVisible();
  await caption(
    page,
    'LedgerLogic: React, Express, and Supabase PostgreSQL, deployed on Vercel.',
  );
}
