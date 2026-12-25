---
"scubatalk-sdk": patch
---

Saving preferences no longer fails with "you don't have permission (HTTP 403)". ScubaBoard's server refuses quick repeats of one address, and a save loaded the same page twice before sending. Requests to the same path are now spaced 1.2 seconds apart (other paths aren't held up), and `preferences.update`, `profile.update` and `privacy.update` load the form fewer times. `forms.save` takes the form as `loaded` when you already have it.
