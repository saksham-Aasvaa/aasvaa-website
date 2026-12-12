Aasvaa Innovation Labs website (www.aasvaalabs.com), version 6
=================================================================

A plain static website. No build step, no server code, no database.

What changed in version 6 (12 Dec 2026)
- Style and script links now carry a version tag (site.css?v=...), so
  browsers load the new design straight away instead of an old saved copy.
  This is why version 5 looked unstyled in places.
- Home: the four starting points are now illustrated cards, the ROI
  calculator is a full section, and the free AI score has its own band.
- ROI calculator (home and enterprise.html#roi): sliders, example teams,
  working week, optional costs with payback, and an optional email step.
  Estimates sent from it go to the same Google Sheet as the AI readiness
  check, with Industry = "ROI calculator".
- Contact page: cleaner two-step form. "Send request" saves the request to
  the same Google Sheet (Industry = "Demo request: ..."), and the visitor
  can also send it on WhatsApp or by email.
- Privacy notice updated for the two forms above.
- The AI readiness check page is not changed by this version.

What changed in version 5 (12 Dec 2026)
- Home page shortened, with four starting points: government (Request a
  workshop), enterprise (Book a technical demo), growing business (free AI
  assessment) and partners (Discuss partnership). The contact page changes
  its heading for each one.
- Enterprise page: Factory OS outcomes (marked Potential benefit) and an
  ROI calculator (enterprise.html#roi).
- New pages: partners.html (partner programme) and privacy.html.
- Platform page: integration list with the status of each system.
- vercel.json redirects common old addresses (/about, /services,
  /contact-us and similar) to the new pages.
- Page-visit counts: the pages load Vercel Web Analytics. It does nothing
  until you switch on Web Analytics for this project in Vercel.
- After going live, ask Google Search Console to re-crawl
  https://www.aasvaalabs.com/sitemap.xml so old pages drop out of search.

How to put it live (Vercel)
1. Deploy this folder as a static site (no framework, no build command,
   output directory = this folder). vercel.json is already set up:
   clean web addresses (/aari instead of /aari.html, old .html links
   redirect automatically), 404.html as the page-not-found page, and basic
   security and caching headers.
2. Add www.aasvaalabs.com (and aasvaalabs.com redirecting to www) to this
   Vercel project only. Do not touch the mmvgawa.aasvaalabs.com DNS record
   or its project: this site only links out to that portal.
3. Open the home page and click through every menu item once.
4. In Google Search Console, add the site and submit
   https://www.aasvaalabs.com/sitemap.xml

On any other host: upload everything, set 404.html as the error page. Links
work either way; the canonical addresses assume clean URLs.

Pages
- index.html                  Home: live demo, how to start (AARI, Lite, Enterprise),
                              try-a-command tabs, technology, products, security,
                              proof, free AI score, Book a demo
- platform.html               Manthaan OS, architecture, try-a-command tabs, FAQ
- government.html             Governance OS, Manthaan ONE, Manthaan Assistant
- enterprise.html             Manthaan Enterprise and Factory OS (SAP, Tally, other ERPs)
- manthaan-lite.html          Manthaan Lite: first and fastest step into AI
- viksit-rajasthan.html       Proof: RITI / Viksit Rajasthan @ 2047 case study
- aari.html                   Free AI score (AARI): what it is, sample report, start
- aari-readiness-check.html   The AI score quiz (AARI v3). Opens on a chosen type
                              with ?type=mfg, hosp, re, trade, retail, svc, edu, gov, ngo
- aari-demo.html              Sample Manthaan Lite desk (made-up data, not indexed)
- company.html                About, track record, company details
- contact.html                Book a demo form (opens WhatsApp or email, nothing is sent automatically)
- 404.html                    Page not found
- robots.txt, sitemap.xml     For search engines
- vercel.json                 Hosting settings for Vercel
- partners.html, privacy.html Partner programme and privacy notice
- assets/Aasvaa-Brochure.pdf  Downloadable brochure (16 widescreen slides)

SEO built in: page titles and descriptions, canonical links, social preview
tags, structured data (organisation, products, FAQs, breadcrumbs), a sitemap
and robots.txt.

Lead saving in the quiz stays off until the Google Apps Script web app URL is
added (leadEndpoint near the top of aari-readiness-check.html).

To change text, edit the .html files directly. Colours and layout live in
assets/site.css; the demo, tabs, animations, menu and form live in assets/site.js.
Every page still reads and works if site.js fails to load, and motion is
switched off for visitors who ask for reduced motion. Fonts load from Google Fonts.
