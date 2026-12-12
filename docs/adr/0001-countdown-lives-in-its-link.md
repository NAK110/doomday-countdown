# A Countdown lives only in its link

We keep no database and no accounts: the Countdown Link holds the whole Countdown, so the project has nothing to store, back up or secure. The alternative was short links backed by a database, which would allow editing after sharing.

Consequences: editing a Countdown produces a new link and cannot change one already sent. The link format must stay readable for as long as old links are in circulation. Link preview text comes from the link too, so the Headline can appear in server logs.

The End Message is written as Base64url under `m`, so it is not readable at a glance before Zero. Anyone can still decode it: real secrecy would need a server or timelock encryption. Links that carry it as plain text under `e` still open.
