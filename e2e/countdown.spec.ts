import { expect, test } from '@playwright/test';

const errors: string[] = [];

test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test('makes a countdown, keeps it, and shares it as a link', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Create yours' }).click();
  await page.getByRole('textbox', { name: 'Headline' }).fill('Launch day');
  await page.getByRole('radio', { name: 'red' }).click();
  await page.getByRole('button', { name: 'Start countdown' }).click();

  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('Launch day');
  await expect(page.locator('main')).toHaveAttribute('data-theme', 'red');
  expect(new URL(page.url()).searchParams.get('h')).toBe('Launch day');

  await page.goto('/');
  await expect(heading).toHaveText('Launch day');
  await expect(page.getByRole('button', { name: 'Edit' })).toBeVisible();

  await page.goto('/?t=1900000000&h=Friend&e=Done&c=blue');
  await expect(heading).toHaveText('Friend');
  await page.goto('/');
  await expect(heading).toHaveText('Launch day');
});

test('shows the headline to chat previews', async ({ request }) => {
  const html = await (await request.get('/?t=1900000000&h=Sophy+30')).text();
  expect(html).toContain('<meta property="og:title" content="Sophy 30"');
});

test('reaches Zero and shows the End Message', async ({ page }) => {
  const moment = Math.floor(Date.now() / 1000) + 3;
  await page.goto(`/?t=${moment}&h=Soon&e=It+is+here`);
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('It is here', { timeout: 6000 });
  await expect(page.getByRole('timer')).toHaveText(/00\D*00\D*00\D*00\D*00/);
});

test('refuses a date in the past', async ({ page }) => {
  await page.goto('/?t=1600000000&h=Old&e=Gone');
  await page.getByRole('button', { name: 'Create yours' }).click();
  await page.getByRole('button', { name: 'Start countdown' }).click();
  await expect(page.getByText('Pick a moment in the future.')).toBeVisible();
});

test('every control fits on screen', async ({ page }) => {
  await page.goto('/');
  for (const name of ['Sound', 'Copy link', 'Create yours']) {
    await expect(page.getByRole('button', { name })).toBeInViewport({
      ratio: 1,
    });
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true);
});
