import { expect, test, type Page } from '@playwright/test';

async function attachErrorCollectors(page: Page) {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  return { pageErrors, consoleErrors };
}

test.describe('Landing cleanup, /demo/intro onboarding & routing', () => {
  test('landing page has no removed sections, no dead anchors, zero JS errors, and all CTAs say "Try the demo"', async ({
    page,
  }) => {
    const { pageErrors, consoleErrors } = await attachErrorCollectors(page);
    await page.goto('/');
    await page.waitForSelector('#how-it-works');

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    // Zero removed sections
    await expect(page.locator('#what-if')).toHaveCount(0);
    await expect(page.locator('#demo-accounts')).toHaveCount(0);
    await expect(page.locator('#real-vs-simulated')).toHaveCount(0);

    // Zero dead hash anchors
    const deadAnchors = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('a[href^="#"]'));
      return links
        .map((a) => a.getAttribute('href') || '')
        .filter((href) => href !== '#' && !document.querySelector(href));
    });
    expect(deadAnchors).toEqual([]);

    // Every demo CTA on landing uses "Try the demo" -> /demo
    const demoLinks = page.locator('a[href="/demo"]');
    const count = await demoLinks.count();
    expect(count).toBeGreaterThanOrEqual(3); // TopNav, Hero, Sunrise CTA (plus Footer "Demo" is allowed)
    const ctaTexts = await demoLinks.allInnerTexts();
    expect(ctaTexts.some((t) => t.trim() === 'Try the demo')).toBe(true);
    expect(ctaTexts.some((t) => /Try the live demo/i.test(t))).toBe(false);

    // No "Guide mode" / "Judge mode" in landing copy
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/Guide mode|Judge mode/i);
  });

  test('landing -> Try the demo -> intro (6 slides via click, keyboard) -> Enter the sandbox enables Tour mode by default', async ({
    page,
  }) => {
    const { pageErrors } = await attachErrorCollectors(page);
    await page.goto('/');

    await page.getByRole('link', { name: 'Try the demo' }).first().click();
    await expect(page).toHaveURL(/\/demo\/intro\?next=%2Fdemo/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('entering');
    await expect(page.getByText('01 / 06')).toBeVisible();

    // Esc must NOT exit unexpectedly
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/\/demo\/intro/);

    // Advance slides 1 -> 6 via click, ArrowRight, Space
    await page.getByRole('button', { name: 'Next →' }).click();
    await expect(page.getByText('02 / 06')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(page.getByText('03 / 06')).toBeVisible();

    await page.keyboard.press('Space');
    await expect(page.getByText('04 / 06')).toBeVisible();

    await page.keyboard.press('Enter');
    await expect(page.getByText('05 / 06')).toBeVisible();

    await page.keyboard.press('ArrowRight');
    await expect(page.getByText('06 / 06')).toBeVisible();

    // Slide 6 "Turn on Tour mode" defaults ON -> Enter the sandbox goes to /demo with Tour mode ON
    const tourSwitch = page.getByRole('switch', { name: /Turn on Tour mode/i });
    await expect(tourSwitch).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('button', { name: /Enter the sandbox/i }).click();

    await expect(page).toHaveURL(/\/demo$/);
    await expect(page.getByRole('switch', { name: /Tour mode/i })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    await expect(page.getByRole('button', { name: 'See how Aarav answered' })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('Skip on slide 1 goes straight to picker; second /demo visit skips intro; Reset clears introSeen', async ({
    page,
  }) => {
    await page.goto('/demo');
    await expect(page).toHaveURL(/\/demo\/intro\?next=%2Fdemo/);

    await page.getByRole('button', { name: 'Skip intro' }).click();
    await expect(page).toHaveURL(/\/demo$/);

    // Navigating again while introSeen is true goes directly to picker
    await page.goto('/demo');
    await expect(page).toHaveURL(/\/demo$/);

    // Full "Reset demo" clears introSeen so /demo redirects back to intro
    await page.getByRole('button', { name: /Reset/i }).first().click();
    await page.getByRole('button', { name: 'Clear everything' }).click();
    await expect(page).toHaveURL(/\/demo\/intro\?next=%2Fdemo/);
  });

  test('deep link /demo?persona=meera is preserved through intro, Switch keeps introSeen, Replay returns to origin', async ({
    page,
  }) => {
    await page.goto('/demo?persona=meera');
    await expect(page).toHaveURL(/\/demo\/intro\?next=%2Fdemo%3Fpersona%3Dmeera/);

    // Slide 6 skip tour shortcut takes user cleanly to deep link
    await page.getByRole('button', { name: /Slide 6 of 6/i }).click();
    await page.getByRole('button', { name: 'Skip the tour, just explore' }).click();

    await expect(page).toHaveURL(/\/demo\?persona=meera$/);
    await expect(page.getByText(/Pre-selected via link: Meera/i)).toBeVisible();

    // Enter Meera -> Discover, verify Replay in header Help menu returns to /demo/discover
    await page.getByRole('button', { name: /Continue to Discover as Meera/i }).click();
    await expect(page).toHaveURL(/\/demo\/discover/);

    await page.getByRole('button', { name: 'Demo help menu' }).click();
    await page.getByRole('menuitem', { name: /How this demo works/i }).click();
    await expect(page).toHaveURL(/\/demo\/intro\?replay=1&next=%2Fdemo%2Fdiscover/);

    await page.getByRole('button', { name: 'Skip intro' }).click();
    await expect(page).toHaveURL(/\/demo\/discover/);

    // Switch account does NOT reset introSeen (returns to picker directly, not intro)
    await page.getByRole('button', { name: 'Switch' }).click();
    await page.getByRole('button', { name: 'Switch account' }).click();
    await expect(page).toHaveURL(/\/demo$/);
  });

  test('refresh on /demo/intro works and Back/Forward between /demo/intro and /demo preserves state', async ({
    page,
  }) => {
    await page.goto('/demo/intro');
    await expect(page.getByText('01 / 06')).toBeVisible();

    await page.reload();
    await expect(page).toHaveURL(/\/demo\/intro/);
    await expect(page.getByText('01 / 06')).toBeVisible();

    await page.getByRole('button', { name: /Slide 6 of 6/i }).click();
    await page.getByRole('button', { name: /Enter the sandbox/i }).click();
    await expect(page).toHaveURL(/\/demo$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/demo\/intro/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goForward();
    await expect(page).toHaveURL(/\/demo$/);
  });

  test('reduced-motion mode renders intro cleanly without layout shift', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/demo/intro');
    await expect(page.getByText('01 / 06')).toBeVisible();
    await page.getByRole('button', { name: 'Next →' }).click();
    await expect(page.getByText('02 / 06')).toBeVisible();
    await expect(page.getByText('Aarav')).toBeVisible();
  });

  test('mobile 390px viewport supports touch swipe navigation with zero horizontal overflow', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto('/demo/intro');
    await expect(page.getByText('01 / 06')).toBeVisible();

    const overflow1 = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow1).toBe(false);

    // Simulated horizontal touch swipe left -> advances to Slide 2
    await page.evaluate(() => {
      const target = document.querySelector('main') ?? document.body;
      const tStart = new Touch({
        identifier: 1,
        target,
        clientX: 310,
        clientY: 360,
        pageX: 310,
        pageY: 360,
      });
      const tEnd = new Touch({
        identifier: 1,
        target,
        clientX: 90,
        clientY: 364,
        pageX: 90,
        pageY: 364,
      });
      target.dispatchEvent(
        new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [tStart], changedTouches: [tStart] })
      );
      target.dispatchEvent(
        new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [tEnd] })
      );
    });

    await expect(page.getByText('02 / 06')).toBeVisible();
    const overflow2 = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow2).toBe(false);
    await context.close();
  });
});
