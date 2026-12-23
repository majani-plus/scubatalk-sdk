---
'scubatalk-sdk': minor
---

Pages now carry ScubaBoard's image ads: `ads` on `threads.get`, `threads.unread`, `threads.latest`, `threads.watched`, `posts.get`, `forums.get`, `members.get`, `feeds.newPosts`, `feeds.unreadPosts` and `feeds.newMedia`, and `parseAds(html)` for any other page. Google and HTML ads are left out. `ads.trackView` and `ads.trackClick` count them as the site's script does.

Post authors and member profiles have `badges`: the site's labels, such as "ScubaBoard Supporter".

`account.upgrades.list` reads ScubaBoard's paid memberships with prices, and `account.upgrades.checkout` returns the payment page. For supporting members: `preferences.blockAds`, and `profile.customTitle`.

`forums.index` is `forums.list` with the page's ads. `ads.home` reads the home page's, the only place with ScubaBoard's own event banners.
