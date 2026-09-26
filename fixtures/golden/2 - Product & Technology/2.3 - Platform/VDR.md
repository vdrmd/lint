---
Spec: https://vdrmd.org/v/2026-09-draft
Title: Kestrel Ridge Software, Inc. - Platform Operations
Version: v1.0
Last-Modified: 2026-09-12
Author: Priya Castellanos <priya.castellanos@example.com>
Access-Tier: 1
Governed-By: The confidentiality agreement each recipient signed to
  enter this data room.
Expires: 2026-12-31
Canonical: /2 - Product & Technology/2.3 - Platform/VDR.md
---

# Platform Operations - Kestrel Ridge Software, Inc.

This file covers the hosting and uptime of the RidgeTrack platform operated
by Kestrel Ridge Software, Inc. Material risks are listed in the overview,
@"../../VDR.md#risks", and the product file is @"../VDR.md".

## Uptime

Monthly uptime stayed between 0.9991 and 0.9998 from January to June 2026.
Alerts go to the on-call rotation at platform-alerts@example.com, and each
alert carries a tag in the form shown below:

```text
severity=2 route=@oncall ref=@2.3.9
```

Source: @2.3.1 rows 2-7

### Figure 2.3.1: Monthly uptime, January-June 2026 (ratio)
Source: @"2.3.1 - Uptime Report.txt" rows 2-7
```json
[
  { "month": "2026-01", "uptime": 0.9994 },
  { "month": "2026-02", "uptime": 0.9991 },
  { "month": "2026-03", "uptime": 0.9998 },
  { "month": "2026-04", "uptime": 0.9996 },
  { "month": "2026-05", "uptime": 0.9997 },
  { "month": "2026-06", "uptime": 0.9995 }
]
```
