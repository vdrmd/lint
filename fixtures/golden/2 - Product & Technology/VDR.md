---
Spec: https://vdrmd.org/v/2026-09-draft
Title: Kestrel Ridge Software, Inc. - Product & Technology
Version: v1.1
Last-Modified: 2026-09-12
Author: Priya Castellanos <priya.castellanos@example.com>
Access-Tier: 1
Governed-By: The confidentiality agreement each recipient signed to
  enter this data room.
Expires: 2026-12-31
Canonical: /2 - Product & Technology/VDR.md
---

# Product & Technology — Kestrel Ridge Software, Inc.

This file describes RidgeTrack, the fleet telematics platform that Kestrel
Ridge Software, Inc. develops and sells (@"/VDR.md").

## Contents

- **Platform operations**: hosting, uptime and incident history.
  @"2.3 - Platform/VDR.md"
- **Architecture overview**: the platform architecture deck. @2.1

## Architecture

RidgeTrack runs in two cloud regions and ingests data from 41,000 vehicle
units. Revenue from the platform is recorded as [ARR].

Source: @2.1 slides 2-11

### Figure 2.1: Connected vehicle units by region at 2026-06-30 (count)
Source: @2.1 slides 12-13
```yaml
as_of: 2026-06
vehicle_units:
  us_west: 23800
  us_east: 17200
```

## Security

An independent assessment in 2026 found two medium-severity issues and no
high-severity issues. Both were remediated by 2026-08-15.

Source: @2.2 "2.2 - Security Assessment.md" pages 3-5

[ARR]: <../1 - Finances/VDR.md> "Annual recurring revenue:
  contracted subscription fees for RidgeTrack, annualized, measured on the
  last day of each month, excluding hardware and installation"
