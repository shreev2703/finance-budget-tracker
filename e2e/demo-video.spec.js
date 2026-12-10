// The demo video: every user story in one recorded browser session, slowed down with
// captions. Runs only through `npm run demo:video` (see playwright.config.js).
import { test } from '@playwright/test';
import {
  accountSettingsTour,
  groceryStory,
  newStudentStory,
} from './stories.js';

test('LedgerLogic demo', async ({ page }) => {
  test.setTimeout(5 * 60_000);
  await groceryStory(page);
  await accountSettingsTour(page);
  await newStudentStory(page);
});
