import { expect, test } from '@playwright/test';
import { fakeAutoplay } from './fake-autoplay';

const errors: string[] = [];

test.beforeEach(async ({ page }) => {
  await fakeAutoplay(page, 'blocked');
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

test('links to the source on GitHub', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'GitHub' });
  await expect(link).toHaveAttribute(
    'href',
    'https://github.com/NAK110/doomday-countdown'
  );
  await expect(link).toHaveAttribute('target', '_blank');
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

test('keeps the End Message out of the form until Zero', async ({ page }) => {
  const field = page.getByRole('textbox', { name: 'End message' });
  const close = page.getByRole('button', { name: 'Close' });

  await page.goto('/?t=1900000000&h=Gift&e=A+bike');
  await page.getByRole('button', { name: 'Open the doors' }).click();
  await page.getByRole('button', { name: 'Create yours' }).click();
  await expect(field).toHaveValue('');

  await field.fill('A car');
  await page.getByRole('button', { name: 'Start countdown' }).click();
  await page.getByRole('button', { name: 'Edit' }).click();
  await expect(field).toHaveValue('A car');
  await close.click();
  expect(page.url()).not.toContain('car');

  await page.goto('/?t=1600000000&h=Gift&e=A+bike');
  await page.getByRole('button', { name: 'Edit' }).click();
  await expect(field).toHaveValue('A bike');
});

test('has sound on until it is turned off', async ({ page }) => {
  await page.goto('/');
  const sound = page.getByRole('button', { name: 'Sound' });
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  // * The heading has text only after hydration, and clicking it unblocks audio
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).not.toBeEmpty();
  await heading.click();
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
});

test('every control fits on screen', async ({ page }) => {
  await page.goto('/');
  for (const name of [
    'Sound',
    'Copy link',
    'Copy embed code',
    'Create yours',
  ]) {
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
