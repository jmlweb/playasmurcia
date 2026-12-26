---
id: LRN-065
title: Dropping a negated ask filter can turn the question into an empty name search
status: active
tags: [ask, bug]
task: TSK-216
created: 2026-12-26
---

`interpretLocally` treats a text of up to three words with no recognized filter as a beach name search. Leaving out the negated filter in "playa sin rocas" therefore produced `query: "playa sin rocas"`, which matches no beach, instead of an unfiltered list. A text with a negation word must not become a name search; no beach name in `data/beaches.json` contains one.

Negation words also appear in phrases that negate nothing ("más o menos animada", "al menos parking", "why not a quiet cove"). `HedgePhrases` removes those before the rules run. Add new phrases there, not as exceptions in each rule.
