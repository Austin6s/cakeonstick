import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';

const pages = [
  { name: 'zh', path: './', htmlLang: 'zh-Hant-TW' },
  { name: 'en', path: './en/', htmlLang: 'en' },
];
const widths = [360, 768, 1280, 1440];

const LINE_ADD = 'https://line.me/R/ti/p/@544zacuj?ts=07242156&oat_content=url';
const LINE_MESSAGE = 'https://line.me/R/oaMessage/@544zacuj/?';
const IG_DM = 'https://ig.me/m/cakeonstick';
const EMAIL = 'cakeonstick2026@gmail.com';
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

/**
 * Stands in for LINE, Instagram and the mail app: every request that would leave the
 * site is answered locally, whatever the page copies is recorded (reading the real
 * clipboard is not possible in every browser engine), and attempts to open the LINE
 * desktop app (line:// links) are recorded instead of handed to the system. With no app
 * opening, the page keeps the focus: the same as a computer without LINE.
 */
async function isolate(context: BrowserContext) {
  await context.route(/^https?:\/\/(?!localhost)/, (route) => route.fulfill({ status: 200, body: 'ok' }));
  await context.addInitScript(() => {
    const state = { copied: [] as string[], app: [] as string[] };
    (window as unknown as { __test: typeof state }).__test = state;
    document.addEventListener('copy', () => state.copied.push(String(document.getSelection())), true);
    window.addEventListener(
      'click',
      (event) => {
        const link = (event.target as Element | null)?.closest?.('a');
        if (link && link.href.startsWith('line:')) {
          state.app.push(link.href);
          event.preventDefault();
        }
      },
      true,
    );
  });
}
type TestState = { copied: string[]; app: string[] };
const copied = (page: Page) => page.evaluate(() => (window as unknown as { __test: TestState }).__test.copied);
const appOpened = (page: Page) => page.evaluate(() => (window as unknown as { __test: TestState }).__test.app);
/** What the LINE desktop app taking over looks like to the page. */
const lineAppTakesFocus = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event('blur')));
const LINE_APP_WAIT_MS = 1500;

/** A page as a phone sees it (LINE can be pre-filled there). */
async function phonePage(browser: Browser) {
  const context = await browser.newContext({
    locale: 'zh-TW',
    userAgent: IPHONE,
    viewport: { width: 390, height: 800 },
    baseURL: test.info().project.use.baseURL,
  });
  await isolate(context);
  return { context, page: await context.newPage() };
}

async function fillForm(page: Page) {
  const form = page.locator('[data-contact-form]');
  await form.locator('[name="name"]').fill('Test Person');
  await form.locator('[name="email"]').fill('test@example.com');
  await form.locator('[name="date"]').fill('2027-01-15');
  await form.locator('[name="message"]').fill('Wedding, 60 guests');
  return form;
}
const formParts = ['Test Person', 'test@example.com', '2027-01-15', 'Wedding, 60 guests'];

for (const p of pages) {
  test.describe(p.name, () => {
    test.beforeEach(async ({ context }) => isolate(context));

    for (const width of widths) {
      test(`fits ${width}px with no sideways scrolling`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(p.path);
        await expect(page.locator('html')).toHaveAttribute('lang', p.htmlLang);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBe(0);
      });
    }

    test('loads nothing from another host', async ({ page }) => {
      const foreign: string[] = [];
      page.on('request', (r) => {
        const url = new URL(r.url());
        if (url.hostname !== 'localhost' && url.protocol !== 'data:') foreign.push(r.url());
      });
      await page.goto(p.path);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForLoadState('networkidle');
      expect(foreign).toEqual([]);
    });

    test('the hero photo that is preloaded is the one the page shows', async ({ page }) => {
      await page.goto(p.path);
      await page.waitForLoadState('load');
      const hero = await page.evaluate(() => {
        const shown = (document.querySelector('.hero-photo') as HTMLImageElement).currentSrc;
        // The sizes the preload link offers the browser. Exactly one of them may be
        // fetched, and it must be the one the hero shows.
        const preload = document.querySelector('link[rel="preload"][as="image"]') as HTMLLinkElement;
        const offered = preload.imageSrcset.split(',').map((one) => new URL(one.trim().split(/\s+/)[0], location.href).href);
        const fetched = performance
          .getEntriesByType('resource')
          .map((e) => e.name)
          .filter((name) => offered.includes(name));
        return { shown, offered: offered.length, fetched: [...new Set(fetched)] };
      });
      expect(hero.offered).toBeGreaterThan(1);
      expect(hero.fetched).toEqual([hero.shown]);
    });

    // ---------- Quick order ----------

    test('quick order: opens, traps focus, closes with Esc and returns focus', async ({ page }) => {
      await page.goto(p.path);
      const trigger = page.locator('[data-order="set-classic"]');
      await trigger.focus();
      await page.keyboard.press('Enter');
      const dialog = page.locator('#order-set-classic');
      await expect(dialog).toBeVisible();
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');

      // Tab well past the last control: focus must still be inside the dialog.
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press('Tab');
        const inside = await page.evaluate(() => {
          const a = document.activeElement;
          return a === document.body || !!a?.closest('#order-set-classic');
        });
        expect(inside).toBe(true);
      }

      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test('quick order: backdrop click and Cancel close it', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(p.path);
      const dialog = page.locator('#order-pkg-wedding');
      await page.locator('[data-order="pkg-wedding"]').click();
      await expect(dialog).toBeVisible();
      await page.mouse.click(10, 10);
      await expect(dialog).toBeHidden();
      await page.locator('[data-order="pkg-wedding"]').click();
      await dialog.locator('[data-close]').click();
      await expect(dialog).toBeHidden();
    });

    test('quick order by LINE on a phone: the chat link carries the message', async ({ browser }) => {
      const { context, page } = await phonePage(browser);
      await page.goto(p.path);
      await page.locator('[data-order="set-classic"]').click();
      const dialog = page.locator('#order-set-classic');
      const message = (await dialog.getAttribute('data-message'))!;
      expect(message.length).toBeGreaterThan(10);
      const line = dialog.locator('[data-line-message]');
      await expect(line).toHaveAttribute('href', LINE_MESSAGE + encodeURIComponent(message));
      const popup = page.waitForEvent('popup');
      await line.click();
      expect((await popup).url()).toContain('line.me/R/oaMessage/@544zacuj/');
      await expect(dialog.locator('[data-status]')).toBeEmpty(); // nothing needed copying
      await context.close();
    });

    test('quick order by LINE on a computer without LINE: tries the app, then opens the QR page', async ({ page }) => {
      await page.goto(p.path);
      await page.locator('[data-order="set-classic"]').click();
      const dialog = page.locator('#order-set-classic');
      const message = (await dialog.getAttribute('data-message'))!;
      const line = dialog.locator('[data-line-message]');
      await expect(line).toHaveAttribute('href', LINE_ADD); // a middle click gets the QR page
      const popup = page.waitForEvent('popup');
      await line.click();
      expect(await appOpened(page)).toEqual(['line://oaMessage/@544zacuj/' + encodeURIComponent(message)]);
      expect(await copied(page)).toEqual([message]);
      await expect(dialog.locator('[data-line-qr]')).toBeVisible();
      expect((await popup).url()).toBe(LINE_ADD);
      await expect(dialog.locator('[data-status]')).toHaveText((await line.getAttribute('data-qr-opened'))!);
    });

    test('quick order by LINE on a computer with LINE: the app opens and no QR page does', async ({ page }) => {
      await page.goto(p.path);
      await page.locator('[data-order="set-love"]').click();
      const dialog = page.locator('#order-set-love');
      const line = dialog.locator('[data-line-message]');
      let popups = 0;
      page.on('popup', () => popups++);
      await line.click();
      await lineAppTakesFocus(page);
      await page.waitForTimeout(LINE_APP_WAIT_MS + 1000);
      expect(popups).toBe(0);
      expect(await appOpened(page)).toHaveLength(1);
      await expect(dialog.locator('[data-status]')).toHaveText((await line.getAttribute('data-desktop'))!);
      await expect(dialog.locator('[data-line-qr]')).toHaveAttribute('href', LINE_ADD);
    });

    test('quick order by Instagram: copies the message, opens the DM', async ({ page }) => {
      await page.goto(p.path);
      await page.locator('[data-order="set-love"]').click();
      const dialog = page.locator('#order-set-love');
      const popup = page.waitForEvent('popup');
      await dialog.locator('a[href="' + IG_DM + '"]').click();
      expect((await popup).url()).toContain('ig.me/m/cakeonstick');
      await expect(dialog.locator('[data-status]')).not.toBeEmpty();
      expect(await copied(page)).toEqual([await dialog.getAttribute('data-message')]);
    });

    test('quick order by email: a mail link with the subject and message filled in', async ({ page }) => {
      await page.goto(p.path);
      await page.locator('[data-order="pkg-birthday"]').click();
      const dialog = page.locator('#order-pkg-birthday');
      const href = (await dialog.locator('[data-order-email]').getAttribute('href'))!;
      const mail = new URL(href);
      expect(mail.protocol).toBe('mailto:');
      expect(mail.pathname).toBe(EMAIL);
      expect(mail.searchParams.get('body')).toBe(await dialog.getAttribute('data-message'));
      expect(mail.searchParams.get('subject')).toContain(await dialog.locator('h2').innerText());
    });

    test('quick order: the Copy button copies the message and says so', async ({ page }) => {
      await page.goto(p.path);
      await page.locator('[data-order="set-friend"]').click();
      const dialog = page.locator('#order-set-friend');
      const button = dialog.locator('[data-copy]');
      const label = await button.innerText();
      await button.click();
      await expect(button).not.toHaveText(label);
      expect(await copied(page)).toEqual([await dialog.getAttribute('data-message')]);
      await expect(button).toBeFocused(); // copying must not steal the focus
    });

    // ---------- Contact form ----------

    test('contact form: missing details show the error and focus the first bad field', async ({ page }) => {
      await page.goto(p.path);
      const form = page.locator('[data-contact-form]');
      await form.locator('[data-via="line"]').click();
      await expect(form.locator('[data-form-error]')).toBeVisible();
      await expect(form.locator('[name="name"]')).toBeFocused();
      await form.locator('[name="name"]').fill('Test Person');
      await form.locator('[name="email"]').fill('not-an-email');
      await form.locator('[data-via="email"]').click();
      await expect(form.locator('[data-form-error]')).toBeVisible();
      await expect(form.locator('[name="email"]')).toBeFocused();
      await expect(form.locator('[data-form-result]')).toBeHidden();
    });

    test('contact form by LINE on a phone: opens the chat with the request typed in', async ({ browser }) => {
      const { context, page } = await phonePage(browser);
      await page.goto(p.path);
      const form = await fillForm(page);
      const popup = page.waitForEvent('popup');
      await form.locator('[data-via="line"]').click();
      const url = (await popup).url();
      expect(url.startsWith(LINE_MESSAGE)).toBe(true);
      for (const part of formParts) expect(decodeURIComponent(url)).toContain(part);
      await expect(form.locator('[data-form-result]')).toBeVisible();
      await expect(form.locator('[data-form-open]')).toHaveAttribute('href', url);
      for (const part of formParts) await expect(form.locator('[data-form-message]')).toContainText(part);
      await context.close();
    });

    test('contact form by LINE on a computer without LINE: tries the app, then opens the QR page', async ({ page }) => {
      await page.goto(p.path);
      const form = await fillForm(page);
      const popup = page.waitForEvent('popup');
      await form.locator('[data-via="line"]').click();
      const text = (await copied(page))[0];
      for (const part of formParts) expect(text).toContain(part);
      expect(await appOpened(page)).toEqual(['line://oaMessage/@544zacuj/' + encodeURIComponent(text)]);
      await expect(form.locator('[data-form-result]')).toBeVisible();
      await expect(form.locator('[data-form-open]')).toHaveAttribute('href', LINE_ADD);
      expect((await popup).url()).toBe(LINE_ADD);
      await expect(form.locator('[data-form-success]')).toHaveText((await form.getAttribute('data-line-qr-opened'))!);
    });

    test('contact form by LINE on a computer, QR page blocked: says so and links to it', async ({ page }) => {
      await page.addInitScript(() => {
        window.open = () => null; // what a pop-up blocker does
      });
      await page.goto(p.path);
      const form = await fillForm(page);
      await form.locator('[data-via="line"]').click();
      await expect(form.locator('[data-form-success]')).toHaveText((await form.getAttribute('data-blocked'))!, {
        timeout: LINE_APP_WAIT_MS + 3000,
      });
      await expect(form.locator('[data-form-open]')).toBeVisible();
      await expect(form.locator('[data-form-open]')).toHaveAttribute('href', LINE_ADD);
    });

    test('contact form by Instagram: copies the request, opens the DM', async ({ page }) => {
      await page.goto(p.path);
      const form = await fillForm(page);
      const popup = page.waitForEvent('popup');
      await form.locator('[data-via="instagram"]').click();
      expect((await popup).url()).toContain('ig.me/m/cakeonstick');
      await expect(form.locator('[data-form-result]')).toBeVisible();
      await expect(form.locator('[data-form-open]')).toHaveAttribute('href', IG_DM);
      const text = (await copied(page))[0];
      for (const part of formParts) expect(text).toContain(part);
    });

    test('contact form by email: a pre-filled mail link, and the address to fall back on', async ({ page }) => {
      await page.goto(p.path);
      const form = await fillForm(page);
      await form.locator('[data-via="email"]').click();
      await expect(form.locator('[data-form-result]')).toBeVisible();
      const mail = new URL((await form.locator('[data-form-open]').getAttribute('href'))!);
      expect(mail.protocol).toBe('mailto:');
      expect(mail.pathname).toBe(EMAIL);
      expect(mail.searchParams.get('subject')).toContain('Test Person');
      for (const part of formParts) expect(mail.searchParams.get('body')).toContain(part);
      await expect(form.locator('[data-form-success]')).toContainText(EMAIL);
    });

    test('contact form: a blocked pop-up is explained and a direct link is offered', async ({ page }) => {
      await page.addInitScript(() => {
        window.open = () => null; // what a pop-up blocker does
      });
      await page.goto(p.path);
      const form = await fillForm(page);
      await form.locator('[data-via="instagram"]').click();
      await expect(form.locator('[data-form-result]')).toBeVisible();
      const blocked = (await form.getAttribute('data-blocked'))!;
      await expect(form.locator('[data-form-success]')).toContainText(blocked);
      const link = form.locator('[data-form-open]');
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', IG_DM);
      await expect(link).toHaveAttribute('target', '_blank');
      // The request was still copied, and the Copy button copies it again.
      await form.locator('[data-form-copy]').click();
      const texts = await copied(page);
      expect(texts).toHaveLength(2);
      expect(texts[1]).toBe(texts[0]);
    });

    // ---------- Everything else ----------

    test('LINE add-friend button on a computer: tries the app, then opens the QR page', async ({ page }) => {
      await page.goto(p.path);
      const popup = page.waitForEvent('popup');
      await page.locator('.hero .btn-line').click();
      expect(await appOpened(page)).toEqual(['line://ti/p/@544zacuj']);
      expect((await popup).url()).toBe(LINE_ADD);
      await expect(page).toHaveURL(new RegExp(p.path.replace('./', '/') + '$')); // still on the site
    });

    test('LINE add-friend button on a computer with LINE: no QR page', async ({ page }) => {
      await page.goto(p.path);
      let popups = 0;
      page.on('popup', () => popups++);
      await page.locator('.channel.is-line').click();
      await lineAppTakesFocus(page);
      await page.waitForTimeout(LINE_APP_WAIT_MS + 1000);
      expect(popups).toBe(0);
      expect(await appOpened(page)).toEqual(['line://ti/p/@544zacuj']);
    });

    test('LINE add-friend buttons on a phone go straight to LINE', async ({ browser }) => {
      const { context, page } = await phonePage(browser);
      await page.goto(p.path);
      const popup = page.waitForEvent('popup');
      await page.locator('.hero .btn-line').click();
      expect((await popup).url()).toBe(LINE_ADD);
      expect(await appOpened(page)).toEqual([]);
      await context.close();
    });

    test('LINE add-friend buttons are plain links to the official address', async ({ page }) => {
      await page.goto(p.path);
      for (const selector of ['.hero .btn-line', '.follow-ctas .btn-line', '.channel.is-line', '.header-actions .is-line']) {
        const link = page.locator(selector);
        await expect(link).toHaveAttribute('href', LINE_ADD);
        await expect(link).toHaveAttribute('target', '_blank');
      }
    });

    test('header: full nav from 1240px, menu button below', async ({ page }) => {
      await page.setViewportSize({ width: 1240, height: 800 });
      await page.goto(p.path);
      await expect(page.locator('.nav-desktop')).toBeVisible();
      await expect(page.locator('[data-menu-button]')).toBeHidden();

      await page.setViewportSize({ width: 1239, height: 800 });
      await expect(page.locator('.nav-desktop')).toBeHidden();
      const button = page.locator('[data-menu-button]');
      await button.click();
      await expect(page.locator('#mobile-nav')).toBeVisible();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(page.locator('#mobile-nav')).toBeHidden();
      await expect(button).toBeFocused();
    });

    test('header on a phone: the name beside the logo, in one row with the language switch and the menu', async ({ page }) => {
      for (const width of [360, 390, 430]) {
        await page.setViewportSize({ width, height: 740 });
        await page.goto(p.path);
        const name = page.locator('.site-header .brand span');
        await expect(name).toBeVisible();
        await expect(name).toHaveText('Cake on Stick');
        const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
        const [mark, text, toggle, menu] = [
          await box('.site-header .brand img'),
          await box('.site-header .brand span'),
          await box('.header-mobile .lang-toggle'),
          await box('[data-menu-button]'),
        ];
        // Left to right with nothing overlapping, the name on one line, all inside the screen.
        expect(mark.x + mark.width).toBeLessThanOrEqual(text.x);
        expect(text.x + text.width).toBeLessThanOrEqual(toggle.x);
        expect(toggle.x + toggle.width).toBeLessThanOrEqual(menu.x);
        expect(menu.x + menu.width).toBeLessThanOrEqual(width);
        expect(text.height).toBeLessThan(30);
        expect(menu.width).toBeGreaterThanOrEqual(44);
        expect(toggle.height).toBeGreaterThanOrEqual(44);
      }
    });

    test('carousel: next arrow shows the second photo', async ({ page }) => {
      await page.goto(p.path);
      const media = page.locator('[data-carousel]').first();
      await media.scrollIntoViewIfNeeded();
      await media.locator('[data-carousel-next]').click();
      await expect(media.locator('[data-carousel-dot]').nth(1)).toHaveAttribute('aria-current', 'true');
    });

    test('photos: the gift box tile, "coming soon" where there is no photo, the photo note', async ({ page }) => {
      await page.goto(p.path);
      // Eight sets to order, then the gift box: two photos and nothing to order.
      await expect(page.locator('#shop .card:not(.is-picture) button[data-order]')).toHaveCount(8);
      const box = page.locator('#shop .card.is-picture');
      await expect(box).toHaveCount(1);
      await expect(box.locator('img')).toHaveCount(2);
      await expect(box.locator('[data-order], [data-order-media]')).toHaveCount(0);
      // Its photo fills the whole tile, edge to edge (all that is left over is the card's border).
      await box.scrollIntoViewIfNeeded();
      const gap = await box.evaluate((card) => {
        const tile = card.getBoundingClientRect();
        const photo = card.querySelector('img')!.getBoundingClientRect();
        return { tile: tile.height, width: tile.width - photo.width, height: tile.height - photo.height };
      });
      expect(gap.tile).toBeGreaterThan(200);
      expect(gap.width).toBeLessThanOrEqual(2);
      expect(gap.height).toBeLessThanOrEqual(2);
      // Every package shows a photo, or says its photo is coming (the custom designs
      // that have not been made yet).
      for (const card of await page.locator('#packages .card').all()) {
        const empty = card.locator('.card-empty');
        if (await empty.count()) await expect(empty.locator('p')).toHaveText(/\S/);
        else await expect(card.locator('img.photo').first()).toBeAttached();
      }
      // The "photos may differ a little" note sits under both photo grids.
      await expect(page.locator('#shop .photo-note')).toHaveText(/\S/);
      await expect(page.locator('#packages .photo-note')).toHaveText(/\S/);
    });

    test('the Christmas set: its tag, its photo and its three pieces in the order dialog', async ({ page }) => {
      await page.goto(p.path);
      const card = page.locator('#shop .card', { has: page.locator('[data-order="set-christmas"]') });
      await expect(card.locator('.card-badge')).toHaveText(p.name === 'zh' ? '節慶限定' : 'Holiday Edition');
      await expect(card.locator('img.photo')).toHaveCount(1);
      await card.locator('[data-order="set-christmas"]').click();
      const dialog = page.locator('#order-set-christmas');
      await expect(dialog).toBeVisible();
      await expect(dialog).toContainText(p.name === 'zh' ? '雪人' : 'Snowman');
      await expect(dialog).toContainText(p.name === 'zh' ? '聖誕樹' : 'Christmas Tree');
      await expect(dialog).toContainText(p.name === 'zh' ? '麋鹿' : 'Reindeer');
      await expect(dialog).toContainText('NT$500');
    });

    // The season tests follow whichever season this build shows (src/seasons/): the
    // `season` setting on production builds, `devSeason` on dev and local ones.
    test('season: the bar and the hero lead to the season set, or to the custom-order form', async ({ page }) => {
      await page.goto(p.path);
      const name = await page.locator('html').getAttribute('data-season');
      test.skip(!name, 'no season is on in this build');
      const bar = page.locator('aside.season-bar');
      await expect(bar).toBeVisible();
      await expect(bar).toHaveAttribute('aria-label', /.+/);
      const barCta = bar.locator('.season-bar-cta');
      const setId = await barCta.getAttribute('data-order');
      if (setId) {
        // A season with a set: the bar and the hero's first button open its order dialog,
        // and the shop marks its card.
        const dialog = page.locator(`#order-${setId}`);
        for (const place of ['.season-bar', '.hero']) {
          const opener = page.locator(`${place} [data-order="${setId}"]`);
          await opener.click();
          await expect(dialog).toBeVisible();
          await page.keyboard.press('Escape');
          await expect(dialog).toBeHidden();
          await expect(opener).toBeFocused();
        }
        await expect(page.locator(`#shop .card.is-featured [data-order="${setId}"]`)).toHaveCount(1);
      } else {
        // A season with no set: both go to the custom-order form, and no card is marked.
        await expect(barCta).toHaveAttribute('href', '#contact');
        await expect(page.locator('.hero .hero-ctas a').first()).toHaveAttribute('href', '#contact');
        await expect(page.locator('#shop .card.is-featured')).toHaveCount(0);
      }
      await expect(page.locator('.hero img.hero-photo')).toHaveAttribute('alt', /.+/);
    });

    test('season: the drifting icons are decoration, and stay still when reduced motion is asked for', async ({ page }) => {
      await page.goto(p.path);
      const drift = page.locator('.hero .drift');
      test.skip((await drift.count()) === 0, 'no season with drifting icons is on in this build');
      await expect(drift).toHaveAttribute('aria-hidden', 'true');
      await expect(drift).toHaveCSS('pointer-events', 'none');
      const item = drift.locator('.drift-item').first();
      await expect(item).toHaveCSS('animation-name', 'drift-fall');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(item).toHaveCSS('animation-name', 'none');
    });

    test('party packages: the packaging note sits above the cards', async ({ page }) => {
      await page.goto(p.path);
      const note = page.locator('#packages .packages-packaging');
      await expect(note).toContainText(p.name === 'zh' ? '包裝方式：每支獨立透明袋裝' : 'Packaging: Individually packed');
      const noteBox = await note.boundingBox();
      const firstCard = await page.locator('#packages .card').first().boundingBox();
      expect(noteBox!.y + noteBox!.height).toBeLessThanOrEqual(firstCard!.y);
    });

    test('the #nutrition link lands on the nutrition facts', async ({ page }) => {
      await page.goto(p.path + '#nutrition');
      await expect(page.locator('#nutrition h2')).toBeInViewport();
    });

    test('no element id is used twice', async ({ page }) => {
      await page.goto(p.path);
      const repeated = await page.evaluate(() => {
        const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
        return ids.filter((id, i) => ids.indexOf(id) !== i);
      });
      expect(repeated).toEqual([]);
    });

    test('renders without JavaScript', async ({ browser }) => {
      const context = await browser.newContext({
        javaScriptEnabled: false,
        baseURL: test.info().project.use.baseURL,
      });
      const page = await context.newPage();
      await page.goto(p.path);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('#shop .card')).toHaveCount(9); // eight sets and the gift box
      await expect(page.locator('#packages .card')).toHaveCount(5);
      await expect(page.locator('.faq-item')).toHaveCount(4);
      await expect(page.locator('.facts')).toHaveCount(3);
      await context.close();
    });
  });
}

test.describe('language', () => {
  // The browser's language list decides: the first Chinese or English entry wins,
  // and a browser with neither gets English.
  for (const [languages, expected] of [
    [['fr-FR', 'de'], 'en'],
    [['ja', 'zh-TW', 'en'], 'zh-Hant-TW'],
    [['en-US', 'zh-TW'], 'en'],
    [['zh-TW', 'en-US'], 'zh-Hant-TW'],
    [['zh-CN'], 'zh-Hant-TW'],
  ] as const) {
    test(`browser languages ${languages.join(', ')} -> ${expected}`, async ({ page }) => {
      await page.addInitScript((list) => {
        Object.defineProperty(navigator, 'languages', { get: () => list });
        Object.defineProperty(navigator, 'language', { get: () => list[0] });
      }, languages);
      await page.goto('./');
      await expect(page.locator('html')).toHaveAttribute('lang', expected);
    });
  }

  test('an English browser is sent to /en/ on a first visit, and a choice is remembered', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-US', baseURL: test.info().project.use.baseURL });
    const page = await context.newPage();
    await page.goto('./');
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    // Choosing 中文 sticks, even though the browser is English.
    await page.locator('[data-lang="zh"]').locator('visible=true').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hant-TW');
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hant-TW');
    await context.close();
  });

  test('a Chinese browser stays on the Chinese page; choosing EN is remembered', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hant-TW');
    await page.locator('[data-lang="en"]').locator('visible=true').click();
    await expect(page).toHaveURL(/\/en\/$/);
    await page.goto('./');
    await expect(page).toHaveURL(/\/en\/$/);
  });
});
