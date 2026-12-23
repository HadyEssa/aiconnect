// The host styles place each variant in the page: panel and page take the size of their button,
// and popup takes no room. The variant attribute is read without case or surrounding spaces, so
// its selectors must match a word of the value without case too, or variant=" Popup " would
// render in the page flow.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('every variant selector of host.css matches a word of the value without case', () => {
  const css = readFileSync(new URL('./host.css', import.meta.url), 'utf8');
  const selectors = css.match(/\[variant~='[^']*' i\]/g) ?? [];
  assert.equal(selectors.length, 3);
  for (const variant of ['panel', 'page', 'popup']) {
    assert.ok(selectors.includes(`[variant~='${variant}' i]`), variant);
  }
});
