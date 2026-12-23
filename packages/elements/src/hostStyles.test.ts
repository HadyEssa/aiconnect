// The host styles place each variant in the page: panel and page take the size of their button,
// and popup takes no room. The variant attribute is read without case, so its selectors must
// ignore the case of the value too, or variant="Popup" would render in the page flow.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('every variant selector of host.css ignores the case of the value', () => {
  const css = readFileSync(new URL('./host.css', import.meta.url), 'utf8');
  const selectors = css.match(/\[variant='[^']*'[^\]]*\]/g) ?? [];
  assert.equal(selectors.length, 3);
  for (const selector of selectors) {
    assert.match(selector, / i\]$/, selector);
  }
});
