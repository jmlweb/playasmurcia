---
id: LRN-067
title: impeccable URL scans fail at random unless the browser is pinned
status: active
tags: [impeccable, tooling, browser, ui-review]
task: 
created: 2026-12-29
---

## Context

Checking the impeccable integration on 2026-12-29. `impeccable detect <url>` sometimes stopped with "Failed to launch the browser process!".

## Insight

The failure comes from the browser that the engine detects on its own, not from the page or from the time between scans. On the same page, auto-detection launched 10 of 15 times. With `PUPPETEER_EXECUTABLE_PATH` set to Google Chrome it launched 15 of 15 times, and also 15 of 15 with the Playwright headless shell. Which browser auto-detection picks was not identified.

## Application

- Set `PUPPETEER_EXECUTABLE_PATH` to `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. On this Mac it is in the `env` block of `.claude/settings.local.json`. That file is not in git, so set it again on another machine or in a worktree.
- If a scan fails to launch, run it again before you treat it as a page problem.
