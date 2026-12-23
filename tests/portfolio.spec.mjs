import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
const snapshot = JSON.parse(await readFile(new URL('../github-snapshot.json', import.meta.url), 'utf8'));

async function mockGitHub(page, fail = false) {
  await page.route('https://api.github.com/users/raghavhub-ux**', async route => {
    if (fail) return route.fulfill({ status: 403, json: { message: 'API rate limit exceeded' } });
    const path = new URL(route.request().url()).pathname;
    const json = path.endsWith('/repos') ? snapshot.repos.map(repo => ({ ...repo, pushed_at: repo.updated })) : path.endsWith('/public') ? snapshot.events : { public_repos: snapshot.publicRepos };
    return route.fulfill({ json });
  });
}

test('responsive production page, assets, keyboard and navigation', async ({ page }) => {
  const issues = [];
  page.on('pageerror', error => issues.push(error.message));
  page.on('response', response => { if (response.status() >= 400) issues.push(response.url()); });
  await mockGitHub(page);
  await page.goto('/');
  await expect(page.locator('#github-content')).toHaveAttribute('aria-busy', 'false');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.getByRole('navigation').getByText('Projects').click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('#projects article').first()).toContainText('ReviewPilot AI');
  await expect(page.getByRole('link', { name: 'Try demo' })).toHaveAttribute('href', 'https://reviewpilot-ai-sigma.vercel.app/demo/editor');
  await expect(page.locator('#github-metrics')).toContainText('Public repositories');
  await expect(page.getByRole('link', { name: '+91 9251399133' })).toHaveAttribute('href', 'tel:+919251399133');
  await expect(page.locator('#github-repos')).toContainText('ReviewPilot AI');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  for (const image of await page.locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
  }
  expect(issues).toEqual([]);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
});

test('rate limit falls back to dated public snapshot', async ({ page }) => {
  await mockGitHub(page, true);
  await page.goto('/');
  await expect(page.locator('#github-status')).toContainText('Snapshot from');
  await expect(page.locator('#github-content')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('#github-metrics')).toContainText(String(snapshot.publicRepos));
});

test('unavailable API and snapshot produce a readable error', async ({ page }) => {
  await mockGitHub(page, true);
  await page.route('**/github-snapshot.json', route => route.fulfill({ status: 500 }));
  await page.goto('/');
  await expect(page.locator('#github-status')).toContainText('temporarily unavailable');
  await expect(page.locator('#github-content')).toHaveAttribute('aria-busy', 'false');
});
