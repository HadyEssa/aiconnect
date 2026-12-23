// The spelling of `variant` a page's templating may write: the word is read without its case or the spaces
// around it, in the element, in the host styles that place it in the page and in the loader. `variant="Popup"`
// and `variant=" popup "` draw the popup and their host takes no room (`display: contents`), and a padded
// ` Panel ` or ` Page ` draws its form with the host at the size of its button (`inline-block`). With the
// loader, `variant=" Popup "` draws the popup's stand-in button, and pressing it loads the Web Components
// script and opens the chat. Each case is a page holding the one element, as a site's templating writes it,
// so no layout of the bookshop page, whose header is a flex row that blockifies its items, stands in the way
// of reading the host's own display.

import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const FORMS = [
  { form: 'popup', written: 'Popup', opener: '.aic-fab', layer: '.aic-popup', display: 'contents' },
  { form: 'popup', written: ' popup ', opener: '.aic-fab', layer: '.aic-popup', display: 'contents' },
  { form: 'panel', written: ' Panel ', opener: '.aic-launcher', layer: '.aic-panel', display: 'inline-block' },
  { form: 'page', written: ' Page ', opener: '.aic-launcher', layer: '.aic-page', display: 'inline-block' },
];

// A page with the one chat, written with the given variant and loading the given script: the Web Components
// script itself, or the loader, which reads the script's address from the element.
async function chatPage(page: Page, written: string, script: string) {
  await page.route('/variant-spelling.html', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><html lang="en"><body>
      <aiconnect-chat variant="${written}" data-elements-src="/aiconnect-elements.js" mcp="/api/mcp"></aiconnect-chat>
      <script src="${script}"></script>
    </body></html>`,
  }));
  await page.goto('/variant-spelling.html');
}

for (const { form, written, opener, layer, display } of FORMS) {
  test(`variant="${written}" draws the ${form} and its host is ${display}`, async ({ page }) => {
    await chatPage(page, written, '/aiconnect-elements.js');
    const chat = page.locator(`aiconnect-chat[variant="${written}"]`);
    await expect(chat.locator(opener)).toBeVisible();
    await expect(chat).toHaveCSS('display', display);

    await chat.locator(opener).click();
    await expect(chat.locator(layer)).toBeVisible();
  });
}

test('the loader draws the popup stand-in for variant=" Popup " and a press opens the chat', async ({ page }) => {
  await chatPage(page, ' Popup ', '/aiconnect-loader.js');

  const standIn = page.locator('span[data-variant="popup"]');
  await expect(standIn.locator('.aic-fab')).toBeVisible();
  await expect(standIn).toHaveCSS('display', 'contents');

  await standIn.locator('.aic-fab').click();
  const chat = page.locator('aiconnect-chat');
  await expect(chat.locator('.aic-popup')).toBeVisible();
  await expect(chat).toHaveCSS('display', 'contents');
  await expect(standIn).toHaveCount(0);
});
