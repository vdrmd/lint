---
Spec: https://vdrmd.org/v/2026-09-draft
Title: Kestrel Ridge Software, Inc. - Finances
Version: v1.4
Last-Modified: 2026-09-10
Author: Tomas Okafor <tomas.okafor@example.com>
Access-Tier: 1
Governed-By: The confidentiality agreement each recipient signed to
  enter this data room.
Expires: 2026-12-31
Canonical: /1 - Finances/VDR.md
---

# Finances - Kestrel Ridge Software, Inc.

This file covers the revenue, recurring revenue and margins of Kestrel Ridge
Software, Inc., a Delaware corporation that sells fleet telematics software.
The data room overview is @"../VDR.md". All monetary figures are in US
dollars (USD). The fiscal year runs from 1 January to 31 December, so FY2025
is calendar year 2025.

## Revenue

FY2025 revenue was USD 41.2 million. [Adjusted EBITDA] was USD 6.1 million
for FY2025, audited. Figures for 2026 are unaudited management accounts.

Source: @1.3 pages 4-9; @1.1 pages 1-2

### Revenue by year

#### Figure 1.1: Revenue by fiscal year, FY2023-FY2025 (USD)
Source: @1.3 pages 4-6
```json
{
  "revenue_usd": { "FY2023": 27100000, "FY2024": 33900000, "FY2025": 41200000 },
  "adjusted_ebitda_usd": { "FY2023": 2400000, "FY2024": 4300000, "FY2025": 6100000 }
}
```

#### Monthly recurring revenue

##### Figure 1.2: Monthly ARR, January-June 2026 (USD)
Source: @"1.2 - ARR Bridge.txt" sheet "ARR Bridge"
```csv
month,arr_usd
2026-01,36120000
2026-02,36580000
2026-03,37010000
2026-04,37460000
2026-05,37990000
"2026-06",38450000
```

[ARR]: <1.2 - ARR Bridge.txt> "Annual recurring revenue:
  contracted subscription fees for RidgeTrack, annualized, measured on the
  last day of each month, excluding hardware and installation"
[adjusted EBITDA]: <1.1 - Income Statement.txt> "Net income before interest,
  taxes, depreciation and amortization, plus stock-based compensation and
  the one-time costs of the 2025 office move"
