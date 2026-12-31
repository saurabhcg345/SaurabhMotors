# Final production-readiness audit · Saurabh Motors V1.0

31 December 2026 · Local static demonstration · **Hold publication**

The complete post-fix command was `python tests/test_website.py`. The table counts groups once per target, with one shared integrity group. Three skips were unavailable browser targets.

| Target | Groups passed | Failed | Width checks | Initial axe scans |
|---|---:|---:|---:|---:|
| Project integrity | 1 | 0 | — | — |
| Chrome 159.0.8154.113 | 13 | 0 | 98 | 14 |
| Edge 159.0.4402.78 | 13 | 0 | 98 | 14 |
| Total | 27 | 0 | 196 | 28 |

Standalone Playwright Chromium, Firefox and WebKit were unavailable. Both installed browsers use Chromium. No document or header overflow was detected at the seven specified widths. No selected axe violations, console errors, failing resource responses or initial broken internal links were recorded. The tests used the /SaurabhMotors/ subdirectory on loopback. GitHub hosting itself was not tested.

## Parameterized checks inside the groups

| Financial matrix | Distinct inputs | Chrome passed | Edge passed | Failed |
|---|---:|---:|---:|---:|
| EMI and ledger | 24 | 24 | 24 | 0 |
| Ownership | 30 | 30 | 30 | 0 |
| Exchange | 20 | 20 | 20 | 0 |
| Total | 74 | 74 | 74 | 0 |

These 148 executions are included in the groups above. They exclude separate validation probes and the earlier smoke examples. The independent loan reference discounts each unit payment with 70-digit Python Decimal arithmetic and compares every displayed instalment, interest, principal and closing balance. The matrix spans 0–60%, 1–240 months, zero principal, half-paise ties, small balances, maximum charges, upfront-only and financed-only fees. It checks payment totals and fee inclusion once. Ownership references split distance before pricing each fuel, check five energy types, six plug-in splits and three input profiles, then verify all eleven outputs. Invalid shares and resale limits are checked separately. Exchange checks all four condition levels over five price, usage and age profiles including clamped extremes.

## Inventory and persistence

Verified 14 HTML pages, 80 models in five equal collections, six fictional marques, 240 variants, 40 accessories and 20 gallery entries. Checked fuel and powertrain mapping, dimensions, EV range arithmetic, units, applicable fields, equipment differences and compatible IDs. These checks establish internal consistency only. They cannot establish real-world engineering accuracy. All 240 fully equipped saved builds were independently summed in three batches per browser. Duplicate accessory IDs and incompatible model, trim, paint and accessory restores were rejected. Checked invalid storage, two-tab deletion, comparison limits and two three-car comparison tables across 23 fields including N/A values and difference markers. Seven budget cutoffs include zero and the cheapest model ±₹1. The tests do not exhaust all accessory subsets or possible preference combinations.

## Corrections in this audit

- Fixed decimal rounding of annual energy. ₹1.13 divided by 2 now rounds to ₹0.57. Loan and signed exchange calculations also use exact integer ratios for half ties.
- Cleared stale build labels and variant-specific finance summaries after incompatible edits. Finance links carry fees and down payment, and the enquiry page recomputes EMI before accepting the estimate. This is consistency validation, not authentication.
- Recheck IST before opening a prepared mail draft. The tests include same-minute expiry, opening and closing boundaries, and date rollover.
- Added a checked-in SHA-256 manifest. The independent source review matched all 182 files to their generated sources, with 181 distinct decoded scenes. See IMAGE_CREDITS.md. The asset directory measured 3,617,078 bytes, including 3,321,546 bytes of WebP files. Historical page-transfer measurements below predate these script changes.

## Release decision and residual risks

No common credential patterns were found in the 34 non-WebP project files outside .qa. Test names, phone and email did not appear in either browser storage API checked. The draft is created in the DOM and an external mail client may retain it. Finance and build inputs can remain in URL history. No claim of comprehensive secret detection or penetration testing is made. Keep private QA materials off the public host.

Release requires explicit owner approval and rights and brand review of generated imagery, logos and fictional names. No publication clearance is asserted. Confirm appearance, keyboard and assistive technology behaviour, physical-device touch, print and native mail-client operation manually. Automated scans do not establish WCAG conformance. Small image crops, hypothetical specifications and financial assumptions, local-only saves, modern JavaScript requirements and non-deliverable email drafts limit the site to demonstration use. No live reservations, lending, appraisal or payment capability is available. No redesign, photographic changes, commit, push or deployment occurred.

---

## Historical development run · superseded by the audit above


Run on 31 December 2026 using Python Playwright 1.66.1 and axe-core 4.14.1. The script starts an isolated HTTP server with a /SaurabhMotors/ prefix. No public deployment was made.

## Coverage and counting

One shared project integrity group checks page names, counts, unique keys, dataset joins, equipment references, powertrain nullability and electric range, all WebP references, file hash uniqueness, JavaScript syntax and selected secret/remote URL patterns. Each available browser runs nine groups — layout and accessibility, catalogue and comparison, configuration, recommendations, financing, ownership and exchange, gallery, enquiry and accumulated runtime errors. An assertion failure fails the enclosing group. Parameter iterations are not additional passes.

The responsive matrix is 14 pages × 7 widths × 2 browsers. Widths are 320, 375, 425, 768, 1024, 1440 and 1920 CSS pixels, at 900 high. The suite checks document and header width and mobile menu activation. Axe scans run on the initial page states at 1920 with WCAG 2 A/AA and 2.1 A/AA tags. This does not prove WCAG compliance or rule out all visual overlap. Manual screenshot spot checks covered desktop and mobile home, desktop catalogue and gallery, mobile finance and configurator. Physical touch devices, native email clients, screen readers, actual print output and every possible dialog or filter combination were not manually verified.

Catalogue probes include search, invalid parameters, 11 numeric/selection filters, seven sort choices, five collection counts, pagination, detail N/A, four attempted comparison selections and saved favourites. Configuration probes include price, toggling an accessory, restore, two-tab removal and five invalid stored builds. Finder tests include budget zero, impossible seats and BEV combinations, no home charger, ranking repeatability and preferred equipment.

The finance reference independently computes a 60-month 9% schedule using Python Decimal and compares every payment, principal, interest and remaining balance. Zero-rate, zero-principal, excess down payment, invalid tenure, financed and upfront fees, comparison limits and draft handoff have separate exercises. Ownership checks five energy scenarios including plug-in allocation, costs per km, depreciation, financing interest, excessive resale and exchange adjustments/transfer. Gallery exercises filtering, keyboard, synthetic swipe, save, Escape and focus return. Enquiry probes use a fixed IST instant, opening hours, mobile and email validity, encoding and localStorage checks.

## Findings and corrections

- Measured uneven generated gallery boundaries and adjusted cropping.
- Synthetic swipe exposed unreliable touch property handlers in desktop Chromium. Replaced them with explicit event listeners.
- Separated the two efficiency filter units. Updated the new numeric field's test driver.
- Corrected test inputs for the first compatible accessory (₹670) and a disabled EV efficiency input in petrol mode.
- Initial suite had 13 groups passing and six failing. The expanded intermediate run had 17 passing and two failing. Both runs skipped three unavailable engines.

## Performance, privacy and release review

The static assets directory totals 3,615,506 bytes. In fresh local Chrome contexts at network idle, Resource Timing encoded subresource bodies excluding the HTML totalled 630,305 bytes on desktop home and 416,297 bytes at 375px. Desktop catalogue measured 434,470 bytes and gallery 690,069 bytes. These are local observations, not field speed measurements. All nine JSON files load on each page. Images are local WebP, with lazy loading beyond the hero and a smaller hero source for phones.

The application uses bundled JSON and resolves selection IDs against allowed records. User text goes into the encoded mailto draft. No site backend receives it. Browser or external mail-client history and drafts are outside this site's control. The local checks cover common secret patterns, runtime error events, off-origin resource responses and rendered internal destinations. They are not a full security audit. The application assumes trusted static project files.

The project is suitable for static subdirectory preview. Check generated brand resemblance, image rights, visual fidelity, illustrative copy and publishing approval before a public release.

## Earlier development results

| Target | Passed groups | Failed groups | Width checks | Axe scans |
| --- | ---: | ---: | ---: | ---: |
| Project integrity | 1 | 0 | — | — |
| Google Chrome 159.0.8154.113 | 9 | 0 | 98 | 14 |
| Microsoft Edge 159.0.4402.78 | 9 | 0 | 98 | 14 |

Total 19 passed, 0 failed. Three unavailable browser targets skipped — standalone Playwright Chromium, Firefox and WebKit. All 196 page-width combinations passed the overflow checks. The 28 initial-state scans reported no violations in the selected rules. No captured console or page errors, failed resource responses or invalid initial internal links in the final suite.
