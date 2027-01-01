---
id: TSK-226
title: Fix: Ask keyword rules list every beach when the question is a beach name of four words or more
status: pending
priority: P4
tags: [bug, ask]
created: 2027-01-01
source: report/RPT-099
depends-on: []
---

# Fix: Ask keyword rules list every beach when the question is a beach name of four words or more

## Description

### Scope

`interpretLocally` (`src/features/ask/interpret-locally.ts`) decides by word count whether a text can be a beach name, and 81 of the 193 names are longer than its limit. `answerQuestion` already has the beaches, so the decision can rest on the real names instead.

TSK-217 changes the same function for names that start with "Cala". Do the two together or one right after the other: a check against real names may settle both.

Evidence and reproduction are in the source report: `.backlog/reports/complete/RPT-099-ask-keyword-rules-list-every.md`

## Acceptance Criteria

- [ ] Without a model, asking for "Playa de La Torre Derribada" or "Playa de La Llana" returns the named beaches through a name search, not all beaches
- [ ] Without a model, no full beach name in data/beaches.json is read as an empty filter
- [ ] A long sentence with no known word and no beach name still filters nothing
- [ ] A question with a negation still never becomes a name search
- [ ] Regression tests in src/features/ask cover these cases and fail before the fix
- [ ] docs/business-rules.md no longer describes a three-word limit that real names exceed
- [ ] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

## Progress Log

- [2027-01-01] Created