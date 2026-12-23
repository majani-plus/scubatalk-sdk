---
'scubatalk-sdk': patch
---

When the site asks for a wait that outlasts the call's timeout, the call throws `RATE_LIMITED` with `retryAfter` and `outcome: 'not-sent'` at once. It used to wait, time out and say the write may have been saved. ScubaBoard allows one direct message every 30 seconds, so a second quick `messages.reply` hit this with the default timeout. To wait and send, pass a longer `timeout`, such as 60000.
