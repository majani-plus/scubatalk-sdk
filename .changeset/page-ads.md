---
'scubatalk-sdk': minor
---

Pages now carry ScubaBoard's image ads: `ads` on `threads.get`, `threads.unread`, `threads.latest`, `threads.watched`, `posts.get`, `forums.get`, `feeds.newPosts`, `feeds.unreadPosts` and `feeds.newMedia`, and `parseAds(html)` for any other page. Google and HTML ads are left out. The SDK doesn't report views or clicks.
