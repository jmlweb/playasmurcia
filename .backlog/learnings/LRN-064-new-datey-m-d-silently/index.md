---
id: LRN-064
title: new Date(y, m, d) silently rolls invalid dd/MM/yyyy into a real date
status: active
tags: [dates, validation, copla]
task: TSK-204
created: 2026-12-14
---

`new Date(2026, 10, 44)` does not return Invalid Date: it rolls over to 14 Dec 2026. Day/month overflow in external feeds (COPLA `dia`) can therefore land on today and pass a freshness check. Parse with a strict regex and compare getFullYear/getMonth/getDate of the result with the inputs (see parseDia in src/lib/beach-status-112.ts). A test for "31/02/2026" proves nothing because it rolls into a stale March date; build the overflowing day so it rolls to today.
