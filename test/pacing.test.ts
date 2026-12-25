// ScubaBoard's web server answers a bare 403 when one address is asked for several times within about a second.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ScubaTalk } from '../src/index.ts';
import { createMockSite, page, reply } from '../src/testing.ts';

const prefs = '/account/preferences';

function guarded() {
  const hits: { method: string; path: string; at: number }[] = [];
  let ads = false;
  const site = createMockSite([
    [
      'GET',
      prefs,
      () =>
        reply.html(
          page({
            loggedIn: true,
            body: `<form action="/community/account/preferences" method="post"><input type="checkbox" name="custom_fields[Block_Ads][]" value="true"${ads ? ' checked' : ''}></form>`,
          }),
        ),
    ],
    [
      'POST',
      prefs,
      async (r) => {
        ads = (await r.clone().formData()).has('custom_fields[Block_Ads][]');
        return reply.json({ status: 'ok' });
      },
    ],
  ]);
  const fetch: typeof globalThis.fetch = (input, init) => {
    hits.push({ method: init?.method ?? 'GET', path: new URL(String(input)).pathname, at: performance.now() });
    return site.fetch(input, init);
  };
  return { hits, fetch };
}

test('a settings save spaces its requests to one address and loads the form once', async () => {
  const { hits, fetch } = guarded();
  const db = new ScubaTalk({ fetch, minIntervalMs: 300 });
  assert.equal((await db.account.preferences.update({ blockAds: true })).blockAds, true);
  assert.deepEqual(
    hits.map((h) => h.method),
    ['GET', 'POST', 'GET'],
  );
  for (let i = 1; i < hits.length; i++) assert.ok(hits[i].at - hits[i - 1].at >= 1150, `gap ${hits[i].at - hits[i - 1].at}`);
});

test('waiting for one address does not hold up others', async () => {
  const at: Record<string, number> = {};
  const fetch: typeof globalThis.fetch = async (input) => {
    at[new URL(String(input)).pathname + new URL(String(input)).search] = performance.now();
    return reply.html(page({ loggedIn: true, body: '' }));
  };
  const db = new ScubaTalk({ fetch, minIntervalMs: 100 });
  const get = (path: string) => db.request({ operation: 't', action: 'load', path });
  await Promise.all([get('/a?n=1'), get('/a?n=2'), get('/a?n=3'), get('/b')]);
  const t = (p: string) => at[`/community${p}`];
  assert.ok(t('/b') < t('/a?n=2'), 'another address goes first');
  assert.ok(t('/a?n=3') - t('/a?n=2') >= 380);
});
