---
Spec: https://vdrmd.org/v/2026-09-draft
Title: Kestrel Ridge Software, Inc. - Data Room Overview
Version: v2.1
Last-Modified: 2026-09-15
As-Of: 2026-06-30
Author: Priya Castellanos <priya.castellanos@example.com>
Author: Tomas Okafor <tomas.okafor@example.com>
Contact: mailto:project-osprey@example.com
Contact: https://example.com/project-osprey
Access-Tier: 1
Governed-By: The confidentiality agreement each recipient signed to
  enter this data room, @10.1 "10.1 - Confidentiality Agreement.md".
Expires: 2026-12-31
Content-Language: en-US
Canonical: /VDR.md
Instructions: Read this file first, then follow the references in
  Contents. Figures are YAML, JSON or CSV blocks; source documents are
  referenced with @.
---

# Kestrel Ridge Software, Inc.

Kestrel Ridge Software, Inc. is a Delaware corporation, headquartered in
Boise, Idaho, that develops and sells fleet telematics software to regional
haulage and utility companies. All monetary figures are in US dollars (USD).
The fiscal year runs from 1 January to 31 December, so FY2025 is calendar
year 2025. Access tiers: tier 1 is every bidder admitted to the room; tier 2
is bidders admitted to the second round.

## Contents

- **Confidential information memorandum**: the CIM this file accompanies.
  @0
- **CIM companion**: the same scope as the CIM, in VDR.md form.
  @"CIM.md"
- **Finances**: revenue, [ARR], retention and margins, FY2023 to FY2025.
  @"1 - Finances/VDR.md"
- **Product & Technology**: the RidgeTrack platform, its architecture and
  its security. @"2 - Product & Technology/VDR.md"
- **Platform operations**: hosting, uptime and incident history.
  @"/2 - Product & Technology/2.3 - Platform/VDR.md"
- **People**: headcount and organization; this area has no nested file. @3
- **Commercial contracts**: the confidentiality agreement and the customer
  agreement template; this area has no nested file. @10
- **Translations**: German @"VDR.de-DE.md#übersicht" and British English
  @"VDR.en_GB.md".

## Company at a glance

Kestrel Ridge Software, Inc. was incorporated in Delaware on 2014-03-11. At
2026-06-30 it had 212 full-time employees and 318 customers. Investor
questions go to investor-relations@example.com.

Source: @3.1 rows 2-214; @1.1 pages 1-2

### Figure 0.1: Headline metrics at 2026-06-30 (USD, count)
Source: @"1 - Finances/1.2 - ARR Bridge.txt" sheet "ARR Bridge"; @3.1 rows 2-214
```yaml
as_of: 2026-06-30
arr_usd: 38450000
customers: 318
employees: 212
```

## Products and services

Kestrel Ridge sells RidgeTrack, a subscription platform for vehicle
tracking, maintenance scheduling and driver safety scoring. Subscriptions
made up 0.91 of FY2025 revenue; hardware resale and installation made up
the rest.

Source: @1.1 pages 3-4; @2.1 slides 4-6

## Customers and markets

The company serves 318 customers in the United States and Canada. The ten
largest customers accounted for 0.27 of FY2025 revenue, and no single
customer exceeded 0.06. Net revenue retention was 1.12 for FY2025. The
customer agreement template is document `@10.2`; a source line quoted as an
example, such as the one below, is not a reference:

```text
Source: @9.9 pages 1-2
```

Source: @10.2 pages 1-12; @1.1 pages 5-6

## Financial summary

FY2025 revenue was USD 41.2 million, up from USD 33.9 million in FY2024.
[ARR] was USD 38.45 million at 2026-06-30. The finance folder @1 holds the
audited accounts and the monthly management accounts, and the finance
nested file covers them in detail.

Source: @1.3 pages 4-9; @1.1 pages 1-2

## People and organization

Kestrel Ridge had 212 full-time employees at 2026-06-30, of whom 97 work in
engineering. The people folder @"3 - People" holds the headcount report.

Source: @3.1 rows 2-214

## Risks

The largest customer contract, 0.06 of FY2025 revenue, renews on
2027-03-31. The 2026 security assessment found two medium-severity issues,
both remediated by 2026-08-15 (@2.2 "2.2 - Security Assessment.md").

Source: @2.2 "2.2 - Security Assessment.md" pages 3-5

## Transaction

The shareholders are selling 100 percent of the shares of Kestrel Ridge
Software, Inc. in a two-round process. First-round bids are due on
2026-10-31. There are no carve-outs.

Source: @0 pages 2-3

## Restricted material

Customer pricing schedules are available at tier 2, with a nested file
that covers them.

## Changelog

- 2026-09-15, v2.1: added the security assessment findings.
- 2026-08-01, v2.0: restated FY2025 revenue to match the audited accounts.

[ARR]: <1 - Finances/1.2 - ARR Bridge.txt> "Annual recurring revenue:
  contracted subscription fees for RidgeTrack, annualized, measured on the
  last day of each month, excluding hardware and installation"
[net revenue retention]: <1 - Finances/1.2 - ARR Bridge.txt> "ARR at the
  end of a period from customers who were customers twelve months earlier,
  divided by their ARR twelve months earlier"
