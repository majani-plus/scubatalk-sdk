---
title: Being a good citizen
description: Pace requests, act only on a real user's intent, and leave the site's protections alone.
sidebar:
  order: 11
---

:::caution[Unofficial, as is]
Provided as is under the MIT license, with no warranty and no liability for its use or misuse. ScubaTalk is an open-source community project published by Majani Plus, and isn't affiliated with or endorsed by ScubaBoard; the SDK can break whenever the site changes. You're responsible for how you use it: following ScubaBoard's terms and rules and the law, your accounts and credentials, and anything you post. It isn't for spam, scraping, automated posting or getting around the site's limits. Majani Plus runs no service for SDK users: the SDK talks directly to ScubaBoard. Read the [disclaimer and responsible use](https://github.com/majani-plus/scubatalk-sdk/blob/main/DISCLAIMER.md).
:::

The SDK works because it uses the site the way a person in a browser does. Keep it that way: an app built on the SDK should look, to ScubaBoard, like one member using the site.

## Pace

The client spaces and limits requests for you:

| Option          | Default  | Notes                                                    |
| --------------- | -------- | -------------------------------------------------------- |
| `minIntervalMs` | 300 ms   | Minimum gap between requests. Below 100 throws `CONFIG`. |
| `maxConcurrent` | 2        | Requests in flight at once                               |
| `priority`      | `'high'` | Per call. `'low'` waits behind user-facing requests      |

Requests to the same path are spaced further apart: see [Quick repeats of one address](#quick-repeats-of-one-address).

```ts
// An app: the defaults are fine.
const db = new ScubaTalk();

// A script or a test against the live site: slow down.
const script = new ScubaTalk({ minIntervalMs: 1000, maxConcurrent: 1 });
```

- **Apps:** keep the defaults. Mark background work (badge polling, prefetching, the chat poll) `{ priority: 'low' }` so taps go first. `auth.refreshVisitor()` and `members.find()` are low priority by default.
- **Scripts:** use `minIntervalMs` of 1000 or more.
- **Polling:** only while the screen that needs it is visible. Stop in the background, and back off when nothing is happening. Push is better than polling (see [Alerts & push](./alerts-and-push.md)).
- **Cache** what you've already loaded. A middleware can do it (see [Getting started](./getting-started.md)).

## Quick repeats of one address

ScubaBoard's web server refuses quick repeats of one address. It isn't documented by the site; this is what we saw (December 2026): three requests to `/account/preferences` within about 0.6 seconds, and the third got a 403. The same requests 1.2 seconds apart all worked.

**What it looks like.** The refusal comes from the web server (Apache), before the forum software, so it says nothing about the member's permissions:

- HTTP 403 with a short HTML page: "You don't have permission to access this resource."
- The SDK can't tell it from other server refusals: it throws `FORBIDDEN` with "you don't have permission (HTTP 403)" and empty `e.details`. A real permission error has the site's sentence in `e.details[0]`.

**What the SDK does.** Requests to one path wait until 1.2 seconds after the one before started. The query and the method don't matter: `GET /x?page=1` and `POST /x` count as one address. Other paths go ahead meanwhile. The gap is four times `minIntervalMs`, at most 1200 ms, or `minIntervalMs` itself if that's higher.

**What it means for your app:**

- **Settings saves take about 2.5 seconds** (load the form, send it, reload to check). Show progress, and don't set a `timeout` under 10 seconds on them.
- **Use one client.** Each `ScubaTalk` instance paces only its own requests.
- **Requests outside the SDK aren't paced:** your own `fetch`, a WebView or a browser opening an address the SDK has just used. Leave 1.2 seconds between them. For example, `resources.download` has already opened the link it returns.
- **Don't lower the pace.** With `minIntervalMs` under 300, the gap is too short for the live site. Use that only with the mock site.

## No scraping, crawling or archiving

The SDK has no bulk helpers, and none will be accepted. Don't loop over every page of a forum, mirror threads, harvest member profiles or build a search index. Load what the user is looking at.

## Leave the site's protections alone

Don't work around captchas, Cloudflare challenges, bans or rate limits. When you hit one:

- **`CHALLENGE`:** open the site in a WebView so the person can pass it, then retry.
- **`RATE_LIMITED`:** wait `e.retryAfter` seconds. Don't rotate accounts, IPs or clients to dodge it.
- **`FORBIDDEN`:** show the site's reason (`e.details[0]`) and stop. With no reason, it may be the server refusing [quick repeats of one address](#quick-repeats-of-one-address).

The SDK doesn't duplicate the site's rules. ScubaBoard enforces them, and its own wording comes back in `e.details` (see [Errors & retries](./errors.md)). New accounts awaiting approval, for example, can read but not post, and the site says so.

## Act on a real user's intent

Anything public or that notifies someone needs a person who meant to do it: posts, threads, DMs, reactions, poll and question votes, follows, reviews, reports, chat messages, even leaving the chat (it posts a public line).

- Don't post, react or follow automatically, on a schedule, or "on behalf of" anyone who didn't ask.
- Prefer previews and dry runs. `threads.preview` and `resources.preview` render without posting.
- Prefer reversible, private actions when you test: bookmarks, watches, read state and settings you put back afterwards.

:::caution
In this project, live tests that post, react, message or otherwise notify people need the maintainer's explicit approval and wording first. Read-only checks and private, reversible actions on your own test account are fine.
:::

## Accounts and credentials

- **Failed logins add up.** Repeated wrong passwords may lock the account. Don't retry logins in a loop; ask the user.
- **Keep credentials out of logs.** Never print, log or commit passwords, and keep `xf_user` (a one-year login token) in the keychain or keystore. Log `e.toJSON()`, not raw errors or requests. The SDK masks tokens and passwords in error URLs, events and recordings (see [Errors & retries](./errors.md#keeping-secrets-out-of-logs)).
- **Live scripts** read credentials from the environment, never from files in the repo.
- **Use a test account** with nothing personal in it for development, and don't record other people's private messages into fixtures.

## Staying on the site

The client only ever talks to ScubaBoard. It refuses to send requests (and cookies) to other hosts, or over plain http unless that is exactly the `baseUrl` you set, and it never follows a redirect off the site. Links that lead elsewhere, such as resource downloads, are handed back to your app to open in a browser. Leave that in place. If you need a proxy (web apps do, because the site sends no CORS headers), point `baseUrl` at it.
