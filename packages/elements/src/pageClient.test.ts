// The client the elements of a page share, read from the first element's attributes or the script
// tag's data attributes: free-answers="False", as a page's templating writes a boolean, turns the
// free answers off, where reading only the exact lowercase word left them on. A blank value falls
// back to the script tag, as an empty one does.

import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import type { AiConnect } from '@tensorpass/aiconnect';
import type { ConnectionState } from '@tensorpass/aiconnect';

const GLOBALS = ['window', 'location', 'localStorage', 'document'];

// A page without the wallet, whose script tag carries the given data attributes.
function page(scriptAttributes: Record<string, string>): void {
  const stored = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => void stored.set(key, value),
    removeItem: (key: string) => void stored.delete(key),
  };
  const script = {
    getAttribute: (name: string) => (name in scriptAttributes ? scriptAttributes[name] : null),
  };
  const values = {
    window: Object.assign(new EventTarget(), { localStorage }),
    location: { href: 'https://shop.example/', origin: 'https://shop.example' },
    localStorage,
    document: Object.assign(new EventTarget(), {
      querySelector: (selector: string) => {
        const name = selector.match(/^script\[(data-[\w-]+)\]$/)?.[1];
        return name && name in scriptAttributes ? script : null;
      },
    }),
  };
  for (const [name, value] of Object.entries(values)) {
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  }
}

afterEach(() => {
  for (const name of GLOBALS) {
    delete (globalThis as Record<string, unknown>)[name];
  }
});

function fakeElement(attributes: Record<string, string>): HTMLElement {
  return {
    localName: 'aiconnect-chat',
    getAttribute: (name: string) => (name in attributes ? attributes[name] : null),
  } as unknown as HTMLElement;
}

// The shared client is kept for the page, so each case loads the module afresh.
let loads = 0;
async function clientOf(element: HTMLElement): Promise<AiConnect> {
  loads += 1;
  const { pageClient } = await import(`./pageClient.ts?case=${loads}`) as typeof import('./pageClient.ts');
  return pageClient(element);
}

function settled(client: AiConnect): Promise<ConnectionState> {
  return new Promise((resolve) => {
    const unsubscribe = client.subscribe((state) => {
      if (state.status !== 'checking') {
        unsubscribe();
        resolve(state);
      }
    });
  });
}

test('free-answers="False" on the element turns the free answers off', async () => {
  page({});
  const client = await clientOf(fakeElement({ 'site-key': 'tpk_site', 'free-answers': 'False' }));
  const state = await settled(client);
  assert.equal(state.status, 'noWallet');
  assert.equal(state.status === 'noWallet' && state.free, undefined);
});

test('data-free-answers="False" on the script tag turns the free answers off', async () => {
  page({ 'data-site-key': 'tpk_site', 'data-free-answers': 'False' });
  const client = await clientOf(fakeElement({}));
  const state = await settled(client);
  assert.equal(state.status, 'noWallet');
  assert.equal(state.status === 'noWallet' && state.free, undefined);
});

test('a blank free-answers on the element falls back to the script tag', async (t) => {
  const error = t.mock.method(console, 'error', () => undefined);
  page({ 'data-site-key': 'tpk_site', 'data-free-answers': 'False' });
  const client = await clientOf(fakeElement({ 'free-answers': ' ' }));
  const state = await settled(client);
  assert.equal(state.status, 'noWallet');
  assert.equal(state.status === 'noWallet' && state.free, undefined);
  assert.equal(error.mock.callCount(), 0);
});

test('without free-answers="false" a site key still offers the free answers', async () => {
  page({});
  const client = await clientOf(fakeElement({ 'site-key': 'tpk_site' }));
  const state = await settled(client);
  assert.equal(state.status, 'noWallet');
  assert.equal(state.status === 'noWallet' && state.free?.session?.model, 'free');
});
