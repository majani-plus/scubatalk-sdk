---
'scubatalk-sdk': minor
---

Pages now carry ScubaBoard's image ads: `ads` on `threads.get`, `threads.unread`, `threads.latest`, `threads.watched`, `posts.get`, `forums.get`, `members.get`, `feeds.newPosts`, `feeds.unreadPosts` and `feeds.newMedia`, and `parseAds(html)` for any other page. Google and HTML ads are left out. `ads.trackView` and `ads.trackClick` count them as the site's script does.

Post authors and member profiles have `badges`: the site's labels, such as "ScubaBoard Supporter".
