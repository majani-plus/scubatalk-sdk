---
'scubatalk-sdk': minor
---

Direct messages: `messages.react`, and `reactions`, `reactionsText`, `myReactionId` and `canReact` on each message. `messages.latest` loads a conversation's newest page, and `messages.find` the page with one message.

`resolveLink` returns `{ type: 'message', id }` for links to one direct message, as alerts and search results have. They were `site` before.
