---
"scubatalk-sdk": minor
---

Media in posts (ScubaTalk feedback #104):

- YouTube and other s9e embeds that the site hasn't turned into an `<iframe>` yet (it keeps their attributes in `data-s9e-mediaembed-iframe` until they scroll into view) are now `embed` blocks instead of being dropped. A YouTube embed that starts partway in keeps the time as `t` in its watch link.
- `Attachment.type`: `'image'`, `'video'` or `'audio'` when the site says what the file is. Attachment names are read from the current attachment list markup (`.file-name`) too.
