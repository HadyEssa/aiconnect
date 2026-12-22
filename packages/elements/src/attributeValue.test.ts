// The on/off attribute reader: `false` in any case a page's templating writes it, such as the `False` Django
// and Jinja render, turns the setting off, and a value that is neither word is reported and leaves it on.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readsOff } from './attributeValue.ts';

test('false in any case or spacing reads off, and true, empty and absent read on', (t) => {
  const error = t.mock.method(console, 'error', () => undefined);
  for (const value of ['false', 'False', 'FALSE', ' false ']) {
    assert.equal(readsOff(value, '<aiconnect-chat> free-answers'), true, value);
  }
  for (const value of ['true', 'True', '', null, undefined]) {
    assert.equal(readsOff(value, '<aiconnect-chat> free-answers'), false, String(value));
  }
  assert.equal(error.mock.callCount(), 0);
});

test('a value that is neither word is reported and leaves the setting on', (t) => {
  const error = t.mock.method(console, 'error', () => undefined);
  for (const value of ['0', 'no', 'off']) {
    assert.equal(readsOff(value, '<aiconnect-chat> free-answers'), false, value);
  }
  assert.equal(error.mock.callCount(), 3);
  assert.equal(error.mock.calls[0].arguments[0], '<aiconnect-chat> free-answers reads "false" or "true", not "0".');
});
