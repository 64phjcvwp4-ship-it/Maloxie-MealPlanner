import { expect, test, type Page } from '@playwright/test';

async function assertNoHorizontalOverflow(page: Page) {
  const { scrollWidth, innerWidth, clippedHeaderRects } = await page.evaluate(() => {
    const headerButtons = Array.from(document.querySelectorAll('header button, header a'));
    const clippedHeaderRects = headerButtons
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: (el.textContent || '').trim(),
          right: Math.round(r.right),
          width: Math.round(r.width),
        };
      })
      .filter((r) => r.width > 0 && r.right > window.innerWidth + 1);

    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      clippedHeaderRects,
    };
  });
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
  expect(clippedHeaderRects).toEqual([]);
}

test.describe('Maloxie visual regression across iPad & phone viewports', () => {
  test('intro auth gate renders cleanly with new-tab fallback', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Plan meals that/i })
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Sign in with Google/i })
    ).toBeVisible();
    await expect(page.getByRole('button', { name: /Use Demo/i })).toBeVisible();

    const newTabLink = page.getByRole('link', { name: /Sign in in a new tab/i });
    await expect(newTabLink).toBeVisible();
    await expect(newTabLink).toHaveAttribute('target', '_blank');

    const homeScreenBtn = page.getByRole('button', {
      name: /How to add Maloxie to your home screen/i,
    });
    await expect(homeScreenBtn).toBeVisible();

    await page.waitForTimeout(400);
    await assertNoHorizontalOverflow(page);
    await expect(page).toHaveScreenshot('intro-auth-gate.png', {
      mask: [page.locator('main canvas')],
      timeout: 12_000,
    });

    await homeScreenBtn.click();
    await expect(
      page.getByRole('heading', { name: /Add Maloxie to Home Screen/i })
    ).toBeVisible();
    await page.getByRole('tab', { name: /iPhone \/ iPad/i }).click();
    await expect(page.getByText(/Add to Home Screen/i).first()).toBeVisible();
    await page.getByRole('tab', { name: /Android/i }).click();
    await expect(page.getByText(/Add to home screen/i).first()).toBeVisible();
    await page.getByRole('button', { name: /Close home screen guide/i }).click();
    await expect(
      page.getByRole('heading', { name: /Add Maloxie to Home Screen/i })
    ).toBeHidden();
    expect(pageErrors).toEqual([]);
  });

  test('empty calendar, recipe modal, and prep timers/reminders match baselines', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.getByRole('button', { name: /Use Demo/i }).click();

    // 1. Empty calendar with build-your-own guide & example preview picture
    await expect(
      page.getByRole('heading', { name: /Make your own meal calendar/i })
    ).toBeVisible();
    await expect(
      page.getByRole('img', { name: /Small example picture showing a filled weekly/i })
    ).toBeVisible();
    await expect(page.locator('[role="status"]')).toBeHidden({ timeout: 5_000 });
    await page.waitForTimeout(250);
    await assertNoHorizontalOverflow(page);
    await expect(page).toHaveScreenshot('empty-calendar.png', {
      timeout: 12_000,
    });

    // 2. Recipe Library & Recipe Detail Modal
    await page.getByRole('button', { name: /Recipe Library/i }).click();
    await expect(
      page.getByRole('heading', { name: /Recipe Showcase/i })
    ).toBeVisible();
    await page.waitForTimeout(700);
    await assertNoHorizontalOverflow(page);
    await expect(page).toHaveScreenshot('recipe-library.png', {
      mask: [page.locator('main canvas')],
      timeout: 15_000,
    });

    // Open the active recipe in the showcase modal and verify instructions are visible
    await page.getByRole('button', { name: /Open Full Recipe/i }).click();
    await expect(
      page.getByRole('heading', { name: /Instructions/i })
    ).toBeVisible();
    await page.waitForTimeout(300);
    await expect(page).toHaveScreenshot('recipe-detail-modal.png', {
      mask: [page.locator('[role="status"]')],
      timeout: 12_000,
    });
    await page.getByRole('button', { name: /Close recipe details/i }).click();

    // 3. Prep Guide: Cooking Timers & Habit Reminders
    await page.getByRole('button', { name: /Prep & Kitchen Guide/i }).click();
    await expect(
      page.getByRole('heading', { name: /Cooking & Prep Timers/i })
    ).toBeVisible();

    await page.getByRole('button', { name: '+15m', exact: true }).click();
    // Pause immediately so the countdown timestamp stays deterministic for visual diffing
    await page
      .getByRole('button', { name: /Pause 15m Prep Timer/i })
      .click();

    const switchBtn = page.getByRole('switch', {
      name: /Toggle Morning Meal Check-in/i,
    });
    await switchBtn.click();
    await expect(switchBtn).toHaveAttribute('aria-checked', 'true');

    await page.waitForTimeout(500);
    await assertNoHorizontalOverflow(page);
    await expect(page).toHaveScreenshot('prep-timers-reminders.png', {
      mask: [page.locator('[role="status"]')],
      timeout: 12_000,
    });

    // 4. Nutrition & Targets -> TDEE Calculator button containment check
    await page.getByRole('button', { name: /Nutrition & Targets/i }).click();
    await page.getByRole('button', { name: /TDEE Calculator/i }).click();
    const tdeeTabBtn = page.getByRole('button', { name: /Daily Estimate|Daily Needs Estimator/i });
    await expect(tdeeTabBtn).toBeVisible();
    const fitsInBlock = await tdeeTabBtn.evaluate((btn) => {
      const card = btn.closest('section');
      if (!card) return false;
      const bRect = btn.getBoundingClientRect();
      const cRect = card.getBoundingClientRect();
      return bRect.left >= cRect.left - 1 && bRect.right <= cRect.right + 1;
    });
    expect(fitsInBlock).toBe(true);
    await assertNoHorizontalOverflow(page);
    expect(pageErrors).toEqual([]);
  });

  test('PWA manifest and app icons are served cleanly', async ({ request }) => {
    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = (await manifestRes.json()) as {
      short_name?: string;
      display?: string;
      icons?: Array<{ sizes?: string }>;
    };
    expect(manifest.short_name).toBe('Maloxie');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons?.some((i) => i.sizes === '192x192')).toBe(true);
    expect(manifest.icons?.some((i) => i.sizes === '512x512')).toBe(true);

    const appleIconRes = await request.get('/apple-touch-icon.png');
    expect(appleIconRes.status()).toBe(200);

    const vapidRes = await request.get('/api/push/vapid-public-key');
    expect(vapidRes.status()).toBe(200);
    const vapidData = (await vapidRes.json()) as { publicKey?: string };
    expect(typeof vapidData.publicKey).toBe('string');
    expect((vapidData.publicKey || '').length).toBeGreaterThan(20);

    const ssrfRes = await request.post('/api/push/subscribe', {
      data: {
        subscription: {
          endpoint: 'https://127.0.0.1/push',
          keys: { p256dh: 'BEl62iUYgUivxIkv69yViEuiBIa', auth: 'tBHItJI5svbp' },
        },
      },
    });
    expect(ssrfRes.status()).toBe(400);
  });
});
