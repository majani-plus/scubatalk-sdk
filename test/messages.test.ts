import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseConversation, resolveLink, ScubaTalk } from '../src/index.ts';
import { createMockSite, page, reply } from '../src/testing.ts';

const message = (id: number, footer: string) =>
  `<article class="message message--conversationMessage" data-author="member1"><span id="convMessage-${id}"></span><div class="message-user"><a class="username" data-user-id="1001" href="/community/members/member1.1001/">member1</a></div><div class="message-attribution-main"><time data-timestamp="1714055190"></time></div><div class="bbWrapper">Hi</div>${footer}</article>`;
const like = (id: number, more = '') =>
  `<a href="/community/direct-messages/replies/${id}/react?reaction_id=1" class="reaction actionBar-action actionBar-action--reaction${more}" data-reaction-id="1"></a>`;
const reacted = `<div class="reactionsBar js-reactionsList is-active"><ul class="reactionSummary"><li><span class="reaction reaction--1" data-reaction-id="1"><img title="Like"></span></li></ul><a class="reactionsBar-link" href="#">You and member2</a></div>`;
const conversation = page({
  loggedIn: true,
  canonical: 'https://scubaboard.com/community/direct-messages/trip.9/',
  body: message(5, '') + message(6, like(6, ' has-reaction') + reacted),
});

test('messages carry reactions; your own message has no reaction button', () => {
  const [mine, theirs] = parseConversation(conversation).items;
  assert.equal(mine.canReact, false);
  assert.deepEqual(mine.reactions, []);
  assert.deepEqual(theirs.reactions, [{ id: 1, title: 'Like' }]);
  assert.equal(theirs.reactionsText, 'You and member2');
  assert.equal(theirs.myReactionId, 1);
  const real = parseConversation(readFileSync(new URL('./fixtures/dm-view.html', import.meta.url), 'utf8')).items[0];
  assert.equal(real.canReact, true);
  assert.equal(real.myReactionId, undefined);
});

test('messages.latest, find and react use the site routes; alert links to a message resolve', async () => {
  const site = createMockSite([
    ['GET', '/misc/style', () => reply.html(page({ loggedIn: true }))],
    ['GET', '/direct-messages/9/latest', () => reply.html(conversation)],
    ['GET', '/direct-messages/replies/6/', () => reply.html(conversation)],
    ['POST', '/direct-messages/replies/6/react', () => reply.json({ status: 'ok', reactionId: 4 })],
  ]);
  const db = new ScubaTalk({ fetch: site.fetch, minIntervalMs: 100 });
  assert.equal((await db.messages.latest(9)).items.length, 2);
  const target = resolveLink('https://scubaboard.com/community/direct-messages/replies/6/');
  assert.deepEqual(target, { type: 'message', id: 6 });
  const found = await db.messages.find(6);
  assert.deepEqual([found.id, found.focusMessageId], [9, 6]);
  assert.deepEqual(await db.messages.react(6, 4), { reactionId: 4 });
  assert.match(site.calls('POST', /react/)[0].url, /reaction_id=4$/);
  assert.deepEqual(resolveLink('/community/direct-messages/trip.9/'), { type: 'conversation', id: 9 });
});
