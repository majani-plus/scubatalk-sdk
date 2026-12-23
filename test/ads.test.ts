import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Ad, isScubaTalkError, ScubaTalk } from '../src/index.ts';
import { createMockSite, page, reply } from '../src/testing.ts';

const ad: Ad = {
  id: 31,
  position: 'thread_view_below_messages',
  imageUrl: 'https://scubaboard.com/a.gif',
  url: 'https://dan.example/',
  countsViews: true,
  countsClicks: true,
};

test('ads.trackView and trackClick send what the site script sends; an ad without an id is refused unsent', async () => {
  const site = createMockSite([
    ['GET', '/misc/style', () => reply.html(page({ loggedIn: true }))],
    ['POST', '/sam-item/31/track-view', () => reply.json({ status: 'ok' })],
    ['POST', '/sam-item/31/track-click', () => reply.json({ status: 'ok' })],
  ]);
  const db = new ScubaTalk({ fetch: site.fetch, minIntervalMs: 100 });
  await db.ads.trackView(ad);
  await db.ads.trackClick(ad, 'https://scubaboard.com/community/threads/1/');
  const sent = async (path: string) => await site.calls('POST', path)[0].formData();
  assert.equal((await sent('/sam-item/31/track-view')).get('position_id'), ad.position);
  assert.equal((await sent('/sam-item/31/track-click')).get('page_url'), 'https://scubaboard.com/community/threads/1/');
  await assert.rejects(db.ads.trackView({ ...ad, id: undefined }), (e: unknown) => isScubaTalkError(e, 'CONFIG'));
});
