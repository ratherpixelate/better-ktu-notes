import { test, expect } from '@playwright/test';

test.describe('BetterKTUNotes Production PWA Offline Suite', () => {
  test('Offline reload serves previously visited module and precached shell', async ({
    page,
    context,
  }) => {
    // 1. Visit note page under production basePath (/better-ktu-notes/)
    await page.goto('/better-ktu-notes/s3/ds/module-1/');
    await expect(page).toHaveTitle(/DS Module 1/);

    // 2. Wait until the Service Worker installs and activates
    await page.evaluate(() => navigator.serviceWorker.ready);

    // 3. Reload once online so the active SW controls the page and caches this module HTML
    await page.reload({ waitUntil: 'networkidle' });
    const isControlled = await page.evaluate(() =>
      Boolean(navigator.serviceWorker.controller)
    );
    expect(isControlled).toBe(true);

    // 4. Simulate complete offline mode in exam hall / zero connectivity
    await context.setOffline(true);

    // 5. Reload the visited module offline and confirm full content still renders
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle(/DS Module 1/);
    await expect(page.locator('#t-asym')).toBeVisible();
    await expect(page.locator('input.rev').first()).toBeVisible();

    // 6. Navigate offline to precached homepage shell
    await page.goto('/better-ktu-notes/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.hero-title')).toContainText('BetterKTUNotes');

    await context.setOffline(false);
  });
});
