import { expect, test } from '@playwright/test';
import { fakeAutoplay } from './fake-autoplay';

const link = '/?t=1900000000&h=Gift&e=A+bike&c=red';

test('a shared link opens behind doors until a tap', async ({ page }) => {
  await fakeAutoplay(page, 'blocked');
  await page.goto(link);
  const open = page.getByRole('button', { name: 'Open the doors' });
  const controls = page.locator('main > div:has([data-slot="toggle"])');
  const countdown = page.locator('main > div:has([role="timer"])');
  await expect(open).toBeVisible();
  await expect(controls).toHaveAttribute('inert');
  await expect(countdown).toHaveAttribute('inert');

  await open.click();
  await expect(open).toBeHidden();
  // * Removed rather than hidden would mean the doors vanished without swinging
  await expect(page.getByText('Open the doors')).toBeAttached();
  await expect(controls).not.toHaveAttribute('inert');
  await expect(countdown).not.toHaveAttribute('inert');
  await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});

test('has no doors on your own countdown or a finished one', async ({
  page,
}) => {
  const open = page.getByRole('button', { name: 'Open the doors' });
  const heading = page.getByRole('heading', { level: 1 });

  await fakeAutoplay(page, 'blocked');
  await page.goto('/');
  await page.getByRole('button', { name: 'Create yours' }).click();
  await page.getByRole('textbox', { name: 'Headline' }).fill('Mine');
  await page.getByRole('button', { name: 'Start countdown' }).click();
  await expect(heading).toHaveText('Mine');
  await page.reload();
  await expect(heading).toHaveText('Mine');
  await expect(page.locator('main > [inert]')).toHaveCount(0);
  await expect(open).toBeHidden();

  await page.goto('/?t=1600000000&h=Old&e=Gone');
  await expect(heading).toHaveText('Gone');
  await expect(page.locator('main > [inert]')).toHaveCount(0);
  await expect(open).toBeHidden();
});

test('a shared link needs no doors where sound is allowed', async ({
  page,
}) => {
  await fakeAutoplay(page, 'allowed');
  await page.goto(link);
  await expect(page.getByRole('timer')).toHaveText(/\d/);
  await expect(page.locator('main > [inert]')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Open the doors' })
  ).toBeHidden();
});
