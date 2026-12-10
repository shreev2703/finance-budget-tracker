// End-to-end "happy path" for the main user stories, in a real browser against the real
// website and API (playwright.config.js starts both, on an in-memory database).
import { test } from '@playwright/test';
import { groceryStory, newStudentStory } from './stories.js';

test('a student logs a grocery purchase, sees the budget warning, and manages it (US-01 to US-09)', async ({
  page,
}) => {
  await groceryStory(page);
});

test('a new student creates an account, and a wrong password is refused (US-07)', async ({
  page,
}) => {
  await newStudentStory(page);
});
