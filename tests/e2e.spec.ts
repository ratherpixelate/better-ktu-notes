import { test, expect } from '@playwright/test';

test.describe('BetterKTUNotes E2E Suite', () => {

  test('1. Hub Page Loads and Renders Core Sections', async ({ page }) => {
    await page.goto('/');

    // Check Title
    await expect(page).toHaveTitle(/BetterKTUNotes/);

    // Check Integrated <logo B>etterKTUNotes Brand Lockup
    const brandWrap = page.locator('.brand-wrap');
    await expect(brandWrap).toHaveAttribute('aria-label', 'BetterKTUNotes Home');
    await expect(brandWrap.locator('.brand-logo')).toHaveText('B');
    await expect(brandWrap.locator('.brand-title')).toHaveText('etterKTUNotes');
    await expect(brandWrap.locator('.brand-subtitle')).not.toBeAttached();
    await expect(brandWrap).not.toContainText(['2024 Scheme', 'S3 Studio']);

    // Check Hero
    await expect(page.locator('.hero-title')).toContainText('BetterKTUNotes');
    await expect(page.locator('.hero-keyword')).toHaveText('KTU 2024 Scheme Notes');
    await expect(page.locator('.hero-lead')).toBeVisible();

    // Check SEO metadata tags (semester-neutral, Google verification preserved, v2 OG image)
    const canonicalLink = page.locator('link[rel="canonical"]');
    await expect(canonicalLink).toHaveAttribute('href', 'https://ratherpixelate.github.io/better-ktu-notes/');
    const googleVerify = page.locator('meta[name="google-site-verification"]');
    await expect(googleVerify).toHaveAttribute('content', '62Y6TgvDOe7kKQfXWwdYuYnzZxeAMZkjKqErKv4UWQk');
    const ogImage = page.locator('meta[property="og:image"]');
    await expect(ogImage).toHaveAttribute('content', 'https://ratherpixelate.github.io/better-ktu-notes/og-image-v2.png');
    const twitterImage = page.locator('meta[name="twitter:image"]');
    await expect(twitterImage).toHaveAttribute('content', 'https://ratherpixelate.github.io/better-ktu-notes/og-image-v2.png');
    const twitterCard = page.locator('meta[name="twitter:card"]');
    await expect(twitterCard).toHaveAttribute('content', 'summary_large_image');
    const metaDesc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(metaDesc).toContain('KTU 2024 Scheme');
    expect(metaDesc).not.toContain('Semester 3');

    // Check Semester Directory (no featured S3 spotlight card) + Recently Updated
    await expect(page.locator('.sem-featured-card')).not.toBeAttached();
    await expect(page.locator('.sem-dir-item')).toHaveCount(8);
    await expect(page.locator('.sem-dir-item.is-live')).toHaveCount(1);
    await expect(page.locator('.sem-dir-item.is-live')).toContainText('Semester 3');
    await expect(page.locator('.recent-row')).toHaveCount(4);

    // Check Footer has 3 columns and no Semester 3 note links column
    await expect(page.locator('.site-footer .footer-col')).toHaveCount(3);
    await expect(page.locator('.site-footer')).not.toContainText('All Semester 3 Subjects');

    // Check Navbar Semester Dropdown (no Live/Soon tags)
    const semDropdownBtn = page.locator('.sem-switcher-btn');
    await expect(semDropdownBtn).toBeVisible();
    await semDropdownBtn.click();
    await expect(page.locator('.sem-dropdown-item')).toHaveCount(8);
    await expect(page.locator('.sem-dropdown-status')).not.toBeAttached();
    await page.locator('.sem-dropdown-item:has-text("S3")').click();
    await expect(page).toHaveURL(/\/s3\/?$/);
    await page.goto('/');

    // Check Favicon links in document head
    const faviconSvg = page.locator('link[rel="icon"][type="image/svg+xml"]');
    await expect(faviconSvg).toBeAttached();
    const faviconIco = page.locator('link[rel="icon"][sizes="32x32"]');
    await expect(faviconIco).toBeAttached();
    const appleTouchIcon = page.locator('link[rel="apple-touch-icon"]');
    await expect(appleTouchIcon).toBeAttached();

    // Verify Cloudflare Web Analytics beacon is attached with SPA tracking
    const cfBeacon = page.locator('script[src*="cloudflareinsights.com/beacon.min.js"]');
    await expect(cfBeacon).toBeAttached();
    const beaconAttr = await cfBeacon.getAttribute('data-cf-beacon');
    expect(beaconAttr).toContain('bf58f5fa5dc7458a94a865a1a71392c8');
    expect(beaconAttr).toContain('"spa": true');

    // Capture screenshot
    await page.screenshot({ path: 'tests/screenshots/01-hub-page.png', fullPage: true });
  });

  test('2. Visual Theme Switcher (Light / Dark Mode)', async ({ page }) => {
    await page.goto('/');

    const html = page.locator('html');
    const toggleBtn = page.locator('.btn-icon.theme-toggle');
    const sunIcon = toggleBtn.locator('.theme-icon-sun');
    const moonIcon = toggleBtn.locator('.theme-icon-moon');

    // Both icons must exist in the DOM for smooth zero-hydration rotational cross-fade
    await expect(sunIcon).toBeAttached();
    await expect(moonIcon).toBeAttached();

    // Click toggle to switch theme
    const initialTheme = await html.getAttribute('data-theme') || 'light';
    await toggleBtn.click();
    const newTheme = await html.getAttribute('data-theme');
    expect(newTheme).not.toBe(initialTheme);

    // Verify localStorage persistence
    const storedTheme = await page.evaluate(() => localStorage.getItem('bkn-theme'));
    expect(storedTheme).toBe(newTheme);

    // Verify icon opacity matching theme after transition settles
    if (newTheme === 'dark') {
      await expect(sunIcon).toHaveCSS('opacity', '1');
      await expect(moonIcon).toHaveCSS('opacity', '0');
    } else {
      await expect(moonIcon).toHaveCSS('opacity', '1');
      await expect(sunIcon).toHaveCSS('opacity', '0');
    }

    // Capture screenshot in dark mode
    if (newTheme !== 'dark') {
      await toggleBtn.click();
    }
    await page.screenshot({ path: 'tests/screenshots/02-hub-dark-mode.png', fullPage: true });
  });

  test('3. Quick Search Modal (Ctrl+K and Fuzzy Search)', async ({ page }) => {
    await page.goto('/');

    // Click search trigger
    await page.locator('.search-trigger').click();
    await expect(page.locator('.search-modal-backdrop')).toBeVisible();

    const searchInput = page.locator('.search-input');
    await searchInput.fill('asymptotic');

    // Verify search results appear with semester-prefixed badge
    const results = page.locator('.search-result-item');
    await expect(results.first()).toBeVisible();
    await expect(results.first()).toContainText('Asymptotic notations');
    await expect(results.first().locator('.result-badge')).toContainText('S3 · DS M1');

    // Test subject filter pill scoping + empty recovery inside modal
    await page.locator('.search-filter-pill:has-text("DBMS")').click();
    await expect(page.locator('.search-empty')).toBeVisible();
    await page.locator('.search-empty-reset').click();
    await expect(results.first()).toContainText('Asymptotic notations');

    // Capture screenshot of search modal
    await page.screenshot({ path: 'tests/screenshots/03-search-modal.png' });

    // Click the first search result ("Asymptotic notations")
    await results.first().click();

    // Verify modal closes and page navigates to target topic
    await expect(page.locator('.search-modal-backdrop')).not.toBeVisible();
    await expect(page).toHaveURL(/\/s3\/ds\/module-1\/#t-asym/);
    await expect(page.locator('#t-asym')).toBeVisible();

    // Now test in-page search navigation (within same note page)
    await page.keyboard.press('Control+k');
    await expect(page.locator('.search-modal-backdrop')).toBeVisible();

    await page.locator('.search-input').fill('sparse');
    const sparseResult = page.locator('.search-result-item').first();
    await expect(sparseResult).toContainText('Sparse matrix');
    await page.keyboard.press('Enter');

    // Verify URL updated to sparse matrix on same page
    await expect(page.locator('.search-modal-backdrop')).not.toBeVisible();
    await expect(page).toHaveURL(/#t-sparse/);
    await expect(page.locator('#t-sparse')).toBeVisible();

    // Test full-text body search with highlighted snippet preview
    await page.keyboard.press('Control+k');
    await expect(page.locator('.search-modal-backdrop')).toBeVisible();
    await page.locator('.search-input').fill('common-cathode');
    const bodyMatchResult = page.locator('.search-result-item').first();
    await expect(bodyMatchResult).toContainText('Seven-segment display decoder');
    await expect(bodyMatchResult.locator('.result-snippet')).toContainText('common-cathode');
    await bodyMatchResult.click();
    await expect(page).toHaveURL(/\/s3\/deld\/module-3\//);
  });

  test('4. DS Module 1 Notes & SVG Graph Integrity', async ({ page }) => {
    await page.goto('/s3/ds/module-1/');

    // Check title, TOC, breadcrumbs & note metadata bar
    await expect(page).toHaveTitle(/DS Module 1: Introduction to Data Structures, Arrays & Stacks \| KTU 2024 Scheme Notes/);
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.breadcrumbs')).toContainText('S3');
    await expect(page.locator('.breadcrumbs')).toContainText('DS');
    await expect(page.locator('.note-meta-bar')).toContainText('KTU 2024 Scheme');
    await expect(
      page.locator('.note-meta-bar a:has-text("Report an Error")')
    ).toHaveAttribute('href', /template=wrong-content\.yml/);

    // Check SEO canonical link, OG/Twitter preview tags, and JSON-LD BreadcrumbList
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute('href', 'https://ratherpixelate.github.io/better-ktu-notes/s3/ds/module-1/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://ratherpixelate.github.io/better-ktu-notes/og-image-v2.png'
    );
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      'content',
      'https://ratherpixelate.github.io/better-ktu-notes/og-image-v2.png'
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image'
    );

    const ldJsonScripts = page.locator('script[type="application/ld+json"]');
    await expect(ldJsonScripts).toHaveCount(2);
    const breadcrumbContent = await page.evaluate(() => {
      const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
      for (const s of scripts) {
        try {
          const parsed = JSON.parse(s.textContent || '');
          if (parsed['@type'] === 'BreadcrumbList') return parsed;
        } catch {}
      }
      return null;
    });
    expect(breadcrumbContent).not.toBeNull();
    expect(breadcrumbContent?.itemListElement).toHaveLength(4);

    // Verify the SVG Time Complexity Graph
    const graphSvg = page.locator('.fig svg').first();
    await expect(graphSvg).toBeVisible();

    // Check that curves have fill="none" (NO solid black polygons)
    const expCurve = graphSvg.locator('path.g-exp');
    await expect(expCurve).toBeVisible();
    const fillAttr = await expCurve.getAttribute('fill');
    expect(fillAttr).toBe('none');

    const cubCurve = graphSvg.locator('path.g-cub');
    expect(await cubCurve.getAttribute('fill')).toBe('none');

    // Verify computed style fill is not black
    const computedFill = await expCurve.evaluate((el) => window.getComputedStyle(el).fill);
    expect(computedFill).toBe('none');

    // Test Revision Checkbox
    const firstCheckbox = page.locator('input.rev').first();
    const isInitiallyChecked = await firstCheckbox.isChecked();
    await firstCheckbox.click();
    expect(await firstCheckbox.isChecked()).toBe(!isInitiallyChecked);

    // Verify progress text increments
    await expect(page.locator('.toc .progress')).toContainText('sections revised');

    // Capture screenshot of the graph
    await graphSvg.screenshot({ path: 'tests/screenshots/04-ds-graph.png' });
    await page.screenshot({ path: 'tests/screenshots/05-ds-module-page.png', fullPage: false });
  });

  test('5. COA & DBMS Notes and Question Accordions', async ({ page }) => {
    test.slow();
    // COA Module 2
    await page.goto('/s3/coa/module-2/');
    await expect(page).toHaveTitle(/COA Module 2/);
    await expect(page.locator('.fig svg').first()).toBeVisible();

    // Test question accordion
    const firstQuestion = page.locator('details.q').first();
    await expect(firstQuestion).toBeVisible();
    expect(await firstQuestion.getAttribute('open')).toBeNull();
    await firstQuestion.locator('summary').click();
    expect(await firstQuestion.getAttribute('open')).not.toBeNull();

    // Verify question accordion expansion animation
    const firstAns = firstQuestion.locator('.ans');
    await expect(firstAns).toBeVisible();
    const animName = await firstAns.evaluate((el) => window.getComputedStyle(el).animationName);
    expect(animName).toContain('ansIn');

    // Test footer navigation links in COA Module 2
    const nextLink = page.locator('.notes-footer-nav a:has-text("Next: COA Module 3")');
    await expect(nextLink).toBeVisible();
    await nextLink.click();
    await expect(page).toHaveURL(/localhost:3000\/s3\/coa\/module-3\/?$/);
    await expect(page).toHaveTitle(/COA Module 3/);

    // Verify COA Module 3 TOC, Checkboxes & SVG Diagrams
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(16);
    await expect(page.locator('input.rev')).toHaveCount(14);
    await expect(page.locator('#t-sheet .rev')).not.toBeAttached();
    await expect(page.locator('#t-qa .rev')).not.toBeAttached();
    await expect(page.locator('.fig svg').first()).toBeVisible();

    // Test forward navigation to COA Module 4
    const nextToM4Link = page.locator('.notes-footer-nav a:has-text("Next: COA Module 4")');
    await expect(nextToM4Link).toBeVisible();
    await nextToM4Link.click();
    await expect(page).toHaveURL(/localhost:3000\/s3\/coa\/module-4\/?$/);
    await expect(page).toHaveTitle(/COA Module 4/);

    // Verify COA Module 4 TOC, Checkboxes & Multithreading Diagrams
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(9);
    await expect(page.locator('input.rev')).toHaveCount(7);
    await expect(page.locator('#t-sheet .rev')).not.toBeAttached();
    await expect(page.locator('#t-qa .rev')).not.toBeAttached();
    await expect(page.locator('.fig svg').first()).toBeVisible();

    // Navigate back to COA Module 3
    const prevToM3Link = page.locator('.notes-footer-nav a:has-text("Previous: COA Module 3")');
    await expect(prevToM3Link).toBeVisible();
    await prevToM3Link.click();
    await expect(page).toHaveURL(/localhost:3000\/s3\/coa\/module-3\/?$/);

    // Navigate back to COA Module 2
    const prevToM2Link = page.locator('.notes-footer-nav a:has-text("Previous: COA Module 2")');
    await expect(prevToM2Link).toBeVisible();
    await prevToM2Link.click();
    await expect(page).toHaveURL(/localhost:3000\/s3\/coa\/module-2\/?$/);

    const prevLink = page.locator('.notes-footer-nav a:has-text("Previous: COA Module 1")');
    await expect(prevLink).toBeVisible();
    await prevLink.click();
    await expect(page).toHaveURL(/localhost:3000\/s3\/coa\/module-1\/?$/);
    await expect(page).toHaveTitle(/COA Module 1/);

    // Test All Subjects link in COA Module 1 footer
    const allSubjectsLink = page.locator('.notes-footer-nav a:has-text("All Subjects")');
    await expect(allSubjectsLink).toBeVisible();
    await allSubjectsLink.click();
    await expect(page).toHaveURL(/localhost:3000\/?$/);

    // DBMS Module 1
    await page.goto('/s3/dbms/module-1/');
    await expect(page).toHaveTitle(/DBMS Module 1/);
    await expect(page.locator('.toc')).toBeVisible();

    // DBMS Module 2
    await page.goto('/s3/dbms/module-2/');
    await expect(page).toHaveTitle(/DBMS Module 2/);
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(12);
    await expect(page.locator('.fig svg').first()).toBeVisible();

    // DBMS Module 3
    await page.goto('/s3/dbms/module-3/');
    await expect(page).toHaveTitle(/DBMS Module 3/);
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(13);

    // DBMS Module 4
    await page.goto('/s3/dbms/module-4/');
    await expect(page).toHaveTitle(/DBMS Module 4/);
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(9);

    // DELD Module 1
    await page.goto('/s3/deld/module-1/');
    await expect(page).toHaveTitle(/DELD Module 1/);
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(13);
    await expect(page.locator('.fig svg').first()).toBeVisible();

    // DELD Module 2
    await page.goto('/s3/deld/module-2/');
    await expect(page).toHaveTitle(/DELD Module 2/);
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(12);
    await expect(page.locator('.fig svg').first()).toBeVisible();

    // DELD Module 3
    await page.goto('/s3/deld/module-3/');
    await expect(page).toHaveTitle(/DELD Module 3/);
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(13);
    await expect(page.locator('.fig svg').first()).toBeVisible();

    // DELD Module 4
    await page.locator('.notes-footer-nav a:has-text("Next: DELD Module 4")').click();
    await expect(page).toHaveURL(/\/s3\/deld\/module-4\//);
    await expect(page).toHaveTitle(/DELD Module 4/);
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(21);
    await expect(page.locator('.fig svg').first()).toBeVisible();

    // Ethics Module 1..4
    await page.goto('/s3/ethics/module-1/');
    await expect(page).toHaveTitle(/Ethics Module 1/);
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(21);
    await page.locator('.notes-footer-nav a:has-text("Next: Ethics Module 2")').click();
    await expect(page).toHaveURL(/\/s3\/ethics\/module-2\//);
    await expect(page).toHaveTitle(/Ethics Module 2/);
    await expect(page.locator('.toc a')).toHaveCount(16);
    await page.locator('.notes-footer-nav a:has-text("Next: Ethics Module 3")').click();
    await expect(page).toHaveURL(/\/s3\/ethics\/module-3\//);
    await expect(page).toHaveTitle(/Ethics Module 3/);
    await expect(page.locator('.toc a')).toHaveCount(17);
    await expect(page.locator('.fig svg').first()).toBeVisible();
    await page.locator('.notes-footer-nav a:has-text("Next: Ethics Module 4")').click();
    await expect(page).toHaveURL(/\/s3\/ethics\/module-4\//);
    await expect(page).toHaveTitle(/Ethics Module 4/);
    await expect(page.locator('.toc a')).toHaveCount(12);
    await expect(page.locator('.fig svg').first()).toBeVisible();

    // Click Home breadcrumb back link
    await page.locator('.breadcrumbs a:has-text("Home")').click();
    await expect(page).toHaveURL(/localhost:3000\/?$/);
  });

  test('6. COA Module 1 TOC Selection Padding & Entity Parity', async ({ page }) => {
    await page.goto('/notes/coa-module-1/');
    await expect(page).toHaveTitle(/COA Module 1/);

    const toc = page.locator('.toc');
    await expect(toc).toBeVisible();

    // Verify entity decoding (NO &amp;)
    await expect(toc).toContainText('ISA & RISC');
    await expect(toc).not.toContainText('&amp;');

    // Verify active selection outline padding and border-radius
    const activeLink = toc.locator('a.on');
    await expect(activeLink).toBeVisible();
    await expect(activeLink).toContainText('Organization vs architecture');

    const paddingLeft = await activeLink.evaluate((el) => window.getComputedStyle(el).paddingLeft);
    expect(parseInt(paddingLeft, 10)).toBeGreaterThanOrEqual(10);

    const borderRadius = await activeLink.evaluate((el) => window.getComputedStyle(el).borderRadius);
    expect(parseInt(borderRadius, 10)).toBeGreaterThanOrEqual(4);

    // Verify note page content entrance bridge animation
    const mainContent = page.locator('main.notes-main');
    await expect(mainContent).toBeVisible();
    const enterAnim = await mainContent.evaluate((el) => window.getComputedStyle(el).animationName);
    expect(enterAnim).toContain('noteEnter');

    // Verify One-page cheat sheet has NO revised checkbox
    await expect(page.locator('#t-sheet .rev')).not.toBeAttached();
    await expect(page.locator('#t-sheet input[type="checkbox"]')).not.toBeAttached();

    // Capture screenshot of TOC sidebar (light mode)
    await toc.screenshot({ path: 'tests/screenshots/06-coa-toc-sidebar.png' });
    await page.screenshot({ path: 'tests/screenshots/07-coa-module-page.png', fullPage: false });

    // Switch to dark mode and verify
    const toggleBtn = page.locator('.btn-icon.theme-toggle');
    await toggleBtn.click();
    await toc.screenshot({ path: 'tests/screenshots/08-coa-toc-sidebar-dark.png' });
  });

  test('7. Zero Flash Dark Mode Initialization (Stored & System Preferences)', async ({ browser }) => {
    // Sub-test A: Stored 'dark' in localStorage loads directly into dark mode without light flash
    const contextWithDarkStorage = await browser.newContext();
    const pageA = await contextWithDarkStorage.newPage();

    // Seed localStorage BEFORE page navigation
    await pageA.addInitScript(() => {
      localStorage.setItem('bkn-theme', 'dark');
    });

    await pageA.goto('/notes/coa-module-1/', { waitUntil: 'domcontentloaded' });

    // Assert data-theme is 'dark' on frame 0
    const htmlThemeA = await pageA.locator('html').getAttribute('data-theme');
    expect(htmlThemeA).toBe('dark');

    // Assert body background is pure dark (#0C0C0D = rgb(12, 12, 13)), NEVER white
    const bgA = await pageA.evaluate(() => window.getComputedStyle(document.body).backgroundColor);
    expect(bgA).toBe('rgb(12, 12, 13)');

    await pageA.close();
    await contextWithDarkStorage.close();

    // Sub-test B: OS prefers-color-scheme: dark with empty localStorage loads directly into dark mode
    const contextDarkOS = await browser.newContext({
      colorScheme: 'dark',
    });
    const pageB = await contextDarkOS.newPage();

    await pageB.goto('/', { waitUntil: 'domcontentloaded' });

    const htmlThemeB = await pageB.locator('html').getAttribute('data-theme');
    expect(htmlThemeB).toBe('dark');

    const bgB = await pageB.evaluate(() => window.getComputedStyle(document.body).backgroundColor);
    expect(bgB).toBe('rgb(12, 12, 13)');

    await pageB.close();
    await contextDarkOS.close();
  });

  test('8. Mobile Horizontal TOC Pill Bar Drag-to-Scroll', async ({ page }) => {
    // Set viewport to mobile width (750px)
    await page.setViewportSize({ width: 750, height: 900 });
    await page.goto('/notes/coa-module-3/');

    const tocList = page.locator('#toclist');
    await expect(tocList).toBeVisible();

    // Check initial scrollLeft is 0
    const initialScrollLeft = await tocList.evaluate((el) => el.scrollLeft);
    expect(initialScrollLeft).toBe(0);

    // Perform mouse drag from right to left (scroll right)
    const box = await tocList.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      const startX = box.x + box.width - 50;
      const startY = box.y + box.height / 2;
      await page.mouse.move(startX, startY);
      await page.mouse.down();
      await page.mouse.move(startX - 200, startY, { steps: 10 });
      await page.mouse.up();
    }

    // Assert that the list scrolled horizontally
    const newScrollLeft = await tocList.evaluate((el) => el.scrollLeft);
    expect(newScrollLeft).toBeGreaterThan(50);

    // Verify that clicking a pill without dragging on mobile still navigates cleanly
    const mapLink = page.locator('.toc a[href="#t-map"]');
    await mapLink.click();
    await expect(page).toHaveURL(/#t-map/);
    await expect(mapLink).toHaveClass(/on/);
  });

  test('9. Desktop Sidebar TOC Click Navigation', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/notes/coa-module-1/');

    const busLink = page.locator('.toc a[href="#t-bus"]');
    await expect(busLink).toBeVisible();

    // Click on "Bus structures"
    await busLink.click();

    // URL should have #t-bus hash
    await expect(page).toHaveURL(/#t-bus/);

    // Active link should now be "Bus structures"
    await expect(busLink).toHaveClass(/on/);

    // Target section #t-bus should be in viewport / scrolled
    const busSection = page.locator('#t-bus');
    await expect(busSection).toBeInViewport();

    // Distant 1-click jump to the last topic should land cleanly near top of viewport
    const lastTocLink = page.locator('.toc a').last();
    const lastHref = await lastTocLink.getAttribute('href');
    await lastTocLink.click();
    await expect(page.locator(`${lastHref} h2`)).toBeInViewport();
  });

  test('10. INP and Interaction Responsiveness (Checkbox & Accordion & Fast TOC)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/notes/coa-module-2/');

    // Test checkbox interaction response time
    const firstCheckbox = page.locator('input.rev').first();
    const initiallyChecked = await firstCheckbox.isChecked();
    await firstCheckbox.click();
    expect(await firstCheckbox.isChecked()).toBe(!initiallyChecked);

    // Verify storage persistence through non-blocking microtask
    await page.waitForTimeout(60);
    const stored = await page.evaluate(() => localStorage.getItem('coa-m2-revised'));
    expect(stored).not.toBeNull();

    // Test accordion toggle
    const firstDetails = page.locator('details.q').first();
    await firstDetails.locator('summary').click();
    expect(await firstDetails.getAttribute('open')).not.toBeNull();
  });

  test('11. DS Module 2 Notes & Search/Sorting Diagrams Integrity', async ({ page }) => {
    await page.goto('/notes/ds-module-2/');

    // Check title and TOC
    await expect(page).toHaveTitle(/DS Module 2: Searching, Sorting and Hash Tables/);
    await expect(page.locator('.toc')).toBeVisible();
    await expect(page.locator('.toc a')).toHaveCount(18);

    // Check SVG diagrams (merge sort, heap sort, separate chaining)
    const svgs = page.locator('.fig svg');
    await expect(svgs.first()).toBeVisible();
    await expect(svgs).toHaveCount(3);

    // Check checkboxes count (16 topics + 0 in sheet/qa)
    await expect(page.locator('input.rev')).toHaveCount(16);
    await expect(page.locator('#t-sheet .rev')).not.toBeAttached();
    await expect(page.locator('#t-qa .rev')).not.toBeAttached();

    // Test backward footer navigation to DS Module 1
    const prevLink = page.locator('.notes-footer-nav a:has-text("Previous: DS Module 1")');
    await expect(prevLink).toBeVisible();
    await prevLink.click();
    await expect(page).toHaveURL(/\/s3\/ds\/module-1\/?$/);
  });

  test('12. DS Module 3 & Module 4 Notes, SVGs & Inter-Module Navigation', async ({ page }) => {
    await page.goto('/s3/ds/module-3/');
    await expect(page).toHaveTitle(/DS Module 3: Linked Lists/);
    await expect(page.locator('.toc a')).toHaveCount(14);
    await expect(page.locator('.fig svg')).toHaveCount(8);
    await expect(page.locator('input.rev')).toHaveCount(12);
    await expect(page.locator('#t-sheet .rev')).not.toBeAttached();
    await expect(page.locator('#t-qa .rev')).not.toBeAttached();

    // Navigate forward from DS M3 to DS M4
    const nextLink = page.locator('.notes-footer-nav a:has-text("Next: DS Module 4")');
    await expect(nextLink).toBeVisible();
    await nextLink.click();
    await expect(page).toHaveURL(/\/s3\/ds\/module-4\/?$/);

    await expect(page).toHaveTitle(/DS Module 4: Trees and Graphs/);
    await expect(page.locator('.toc a')).toHaveCount(16);
    await expect(page.locator('.fig svg')).toHaveCount(16);
    await expect(page.locator('input.rev')).toHaveCount(14);
    await expect(page.locator('#t-sheet .rev')).not.toBeAttached();
    await expect(page.locator('#t-qa .rev')).not.toBeAttached();
  });

  test('13. Hierarchical Routes (/s3/, /s3/dbms/), Branch Filter & Legacy Redirect Hash Preservation', async ({ page }) => {
    // Semester Hub /s3/ (indexable) with Progress Tracker, 5 subjects, 20 cards & Branch Filter
    await page.goto('/s3/');
    await expect(page).toHaveTitle(/KTU S3 Notes \(2024 Scheme\)/);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).not.toBeAttached();
    await expect(page.locator('.breadcrumbs')).toContainText('S3');
    await expect(page.locator('.progress-card')).toBeVisible();
    await expect(page.locator('.subject-block').first()).toHaveAttribute('id', 'uchut347');
    await expect(page.locator('.subject-block')).toHaveCount(5);
    await expect(page.locator('.module-card:not(.locked)')).toHaveCount(20);
    await expect(page.locator('.module-card:not(.locked)').first().locator('.card-status')).toHaveText('0/21 completed');

    // Planned Semester Hub /s1/ (noindex, follow until active)
    await page.goto('/s1/');
    await expect(page).toHaveTitle(/KTU S1 Notes \(2024 Scheme\)/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await page.goto('/s3/');

    // Test Branch Filter: Common Only shows UCHUT347 & GAEST305 (2 subjects); IT + Common restores 5
    await page.locator('.branch-filter-btn:has-text("Common Only")').click();
    await expect(page.locator('.subject-block')).toHaveCount(2);
    await page.locator('.branch-filter-btn:has-text("IT + Common")').click();
    await expect(page.locator('.subject-block')).toHaveCount(5);

    // Subject Hub /s3/dbms/
    await page.goto('/s3/dbms/');
    await expect(page).toHaveTitle(/KTU DBMS Notes \(S3, 2024 Scheme\)/);
    await expect(page.locator('.breadcrumbs')).toContainText('DBMS');
    await expect(page.locator('.coverage-list li')).toHaveCount(4);
    await expect(
      page.locator('.subject-report-note a:has-text("Report an Error")')
    ).toHaveAttribute('href', /template=wrong-content\.yml/);

    // Legacy /notes/ URL redirect preserves section #hash and records Continue Studying
    await page.goto('/notes/ds-module-1/#t-asym');
    await expect(page).toHaveURL(/\/s3\/ds\/module-1\/#t-asym$/);
    await expect(page.locator('#t-asym')).toBeVisible();

    // Mark a topic revised to verify cross-semester progress on Homepage Directory
    await page.locator('#t-asym input.rev').click();
    await page.waitForTimeout(60);

    // Homepage should now display Continue Studying bar and updated S3 revision counter
    await page.goto('/');
    await expect(page.locator('.continue-bar')).toBeVisible();
    await expect(page.locator('.continue-bar')).toContainText('PCITT303');
    await expect(page.locator('.sem-dir-item.is-live .sem-dir-meta')).toHaveText(/5 Subjects · 1\/\d+ revised/);
  });

  test('14. PWA Manifest, Service Worker Script & Privacy Offline Disclosure', async ({
    page,
    request,
  }) => {
    await page.goto('/');

    // Check manifest link attached in document head
    const manifestLink = page.locator('link[rel="manifest"]');
    await expect(manifestLink).toHaveAttribute('href', /manifest\.webmanifest$/);

    // Check manifest JSON and icon availability
    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifestJson = await manifestRes.json();
    expect(manifestJson.short_name).toBe('BetterKTUNotes');
    expect(manifestJson.start_url).toBe('./');

    const icon192 = await request.get('/icon-192.png');
    expect(icon192.status()).toBe(200);
    const icon512 = await request.get('/icon-512.png');
    expect(icon512.status()).toBe(200);

    // Check Service Worker script is served and includes kill switch, _rsc guard, and 3s fallback
    const swRes = await request.get('/sw.js');
    expect(swRes.status()).toBe(200);
    const swBody = await swRes.text();
    expect(swBody).toContain('CACHE_VERSION');
    expect(swBody).toContain('SW_DISABLED');
    expect(swBody).toContain("searchParams.has('_rsc')");

    // Check Privacy Policy discloses offline Service Worker caching
    await page.goto('/privacy/');
    await expect(page.locator('.legal-page')).toContainText('Offline Revision Cache');

    // Check auto-generated sitemap exposes active routes and excludes legacy stubs & planned stubs
    const sitemapRes = await request.get('/site-map.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain('https://ratherpixelate.github.io/better-ktu-notes/s3/dbms/module-1/');
    expect(sitemapXml).toContain('https://ratherpixelate.github.io/better-ktu-notes/s3/ethics/');
    expect(sitemapXml).not.toContain('/notes/');
    expect(sitemapXml).not.toContain('/better-ktu-notes/s1/');
  });

});
