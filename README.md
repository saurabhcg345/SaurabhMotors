# Saurabh Motors V1.0

Static multi-brand showroom demonstration for Ravet, Pune, India. English (India), INR and Asia/Kolkata. All inventory, specifications, warranty assumptions, generated imagery, prices, financing examples, staff and customer stories are illustrative. No manufacturer authorisation, genuine showroom photographs, lender relationship, appraisal, financial advice, sale or appointment is implied.

## Run locally

From D:\work\SaurabhMotors run

    python -m http.server 8127 --bind 127.0.0.1

Open http://127.0.0.1:8127/ or select another free port. Serve over HTTP because ES modules and fetch load local JSON. No compilation, third-party runtime service, database or credentials are required.

## Page map

| HTML files | Experience |
| --- | --- |
| index, about | Homepage, showroom concept, fictional team and testimonials |
| vehicles, hatchbacks, sedans, suvs, electric, luxury | Search, URL filters, category browsing, details and three-way comparison |
| configurator | Model-specific variants, paint schematic, trims, compatible extras, saved price summaries and handoff |
| vehicle-finder | Hard filters and explained preference ranking |
| finance | EMI, amortization, sample inputs, print and scenario comparison |
| ownership-cost | Editable energy and running costs, depreciation, resale and trade-in credit |
| gallery | Filterable gallery, keyboard and swipe viewer |
| test-drive | IST-validated consultation and purchase email drafts |

Each entry has its own HTML document. Shared behaviour is grouped by feature in assets/js/main.js. CSS uses local system fonts and responsive grids. The SVG mark doubles as favicon.

## Data and behaviour

assets/data contains vehicles (80 across six invented marques and five collections), variants (240), colours (12), trims (12), accessories (40), finance-scenarios (12), gallery (20), staff (6) and testimonials (12). Model ID links to variants. Variant IDs restrict trims and accessories. Vehicle IDs restrict paint. The bill adds each adjustment once. Photos illustrate the general model class. The SVG shows paint only. Compare configurations in the saved list or use the finance and enquiry links to carry a selection forward.

Favourites, comparison IDs and saved builds use browser localStorage keys beginning with sm. Storage events refresh other tabs on the same origin. Finance and ownership comparisons are temporary. Email drafts use showroom@example.invalid. The site sends nothing and stores no personal form fields. Opening a draft hands the supplied text to the user's email client.

The finder filters budget, seats, fuel and powertrain first. One point each covers body, transmission, boot, environment, distance, charging and features. Unrestricted preferences count as matches. Rank by points then ascending price, displaying the first six. No home charger reduces the EV score by one point. See CALCULATION_RULES.md for the separate financial models.

## Verification

Use Python 3 and Playwright, with Chrome and/or Edge installed. For a clean checkout, install QA-only packages locally

    python -m pip install playwright --target .qa
    npm.cmd install --prefix .qa --no-audit --no-fund --ignore-scripts axe-core
    python tests/test_website.py

Node enables syntax checking and npm installs the optional axe scans. The suite serves an ephemeral loopback URL under /SaurabhMotors/ independently of the preview. It also checks installed Playwright browser engines. See AUDIT.md for results and scope.

## Publishing after approval

Review generated imagery, names, disclaimers, accessibility and mobile layouts before approval. For GitHub Pages, use repository SaurabhMotors and publish the root containing all 14 HTML documents and assets/ with paths and case preserved. Exclude .qa and development files. No base URL change is needed. Verify /SaurabhMotors/index.html and direct links after publication. Publication has not been authorised.

## Limits

JavaScript is required. There is no account sync, booking service or email delivery. Saved data is local to the origin. Charts and rankings use hypothetical assumptions. Small contact-sheet crops soften when enlarged. Vehicle colours and interior details may differ from the selected configuration. Consult IMAGE_CREDITS.md before any public use.

## Production-readiness review

Keep the HTML, assets and JavaScript together and use a modern browser with BigInt and native dialog support. The audit adds a development-only SHA-256 file in docs/ for image regression checks. Keep it with the test suite. See AUDIT.md for actual group and scenario counts. The suite uses independent Python Decimal reference calculations, rendered instalment rows, all 240 full-option builds, comparison cells, budget boundaries and IST rollover checks.

Finance links carry nonpersonal inputs including the separate charges, processing fee and down payment. The enquiry page checks the term, amounts and recomputed EMI before displaying the estimate. Older links missing fee inputs open without a verified estimate. Avoid entering personal information on a shared device. Enquiry data is passed to a local mail application only when the draft link is opened. Browser history can contain nonpersonal configuration and finance inputs.

**Publication is on hold.** Generated-image clearance, brand review and explicit owner approval are outstanding. Serve only the 14 HTML files and assets/ publicly. Exclude the private QA workspace, source archive, tests and local logs.
