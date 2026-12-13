import { expect, test } from '@playwright/test';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { fakeAutoplay } from './fake-autoplay';

const link = '/embed?t=1900000000&h=Launch+day&c=red';

test('other sites can frame the embed but not the main page', async ({
  request,
}) => {
  const main = await request.get('/');
  expect(main.headers()['x-frame-options']).toBe('SAMEORIGIN');
  const embed = await request.get(link);
  expect(embed.headers()['x-frame-options']).toBeUndefined();
  expect(embed.headers()['x-content-type-options']).toBe('nosniff');
});

test('loads inside a page on another origin', async ({ page, baseURL }) => {
  // * A real server: Chrome refuses to let a page faked with `page.route` frame localhost
  const host = createServer((_, response) => {
    response.setHeader('Content-Type', 'text/html');
    response.end(`<iframe src="${baseURL}${link}"></iframe>`);
  });
  await new Promise<void>(resolve => host.listen(0, '127.0.0.1', resolve));
  const { port } = host.address() as AddressInfo;

  await page.goto(`http://127.0.0.1:${port}/`);
  const frame = page.frameLocator('iframe');
  await expect(frame.getByRole('heading', { level: 1 })).toHaveText(
    'Launch day'
  );
  await expect(frame.getByRole('timer')).toHaveText(/\d/);
  host.close();
});

test('shows only the countdown, and a click starts its sound', async ({
  page,
}) => {
  await fakeAutoplay(page, 'blocked');
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      document.documentElement.dataset.sounded = 'yes';
      start.call(this, when);
    };
  });
  await page.goto(link);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Launch day'
  );
  await expect(page.locator('main')).toHaveAttribute('data-theme', 'red');
  await expect(page.getByRole('link')).toHaveCount(0);
  await expect(page.getByRole('button')).toHaveCount(1);
  await expect(page.locator('html')).not.toHaveAttribute('data-sounded');

  const sound = page.getByRole('button', { name: 'Sound' });
  await sound.click();
  await expect(page.locator('html')).toHaveAttribute('data-sounded', 'yes');
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
});

test('copies the embed code from the main page', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await fakeAutoplay(page, 'allowed');
  await page.goto('/?t=1900000000&h=Launch+day&c=red');
  await page.getByRole('button', { name: 'Copy embed code' }).click();
  await expect(
    page.getByRole('button', { name: 'Embed code copied' })
  ).toBeVisible();

  const code = await page.evaluate(() => navigator.clipboard.readText());
  expect(code).toContain(
    '<iframe src="http://localhost:3112/embed?t=1900000000'
  );
  expect(code).toContain('allow="autoplay"');
});
