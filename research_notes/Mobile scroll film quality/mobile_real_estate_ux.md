# Mobile-first design and interaction patterns for luxury real-estate project websites (floor-plan and unit-explorer focus), as of December 2026

Reading notes for the report writer:

- "Fetched" means the page was opened and read. "Snippet" means the figure came from a search-result summary and the page itself was not opened (several pages returned HTTP 403 or were too large). Treat snippet figures as needing a second check before they are quoted to a client.
- Most vendor pages are marketing. Their feature lists are reliable as descriptions of the pattern; their performance claims are self-reported.
- Evidence older than 2025 is marked with its date.

## 1. Floor plans on phones: viewing, navigating, tap targets, and how areas, prices and availability sit beside the plan

### Takeaway
The dependable phone pattern is a plan canvas that supports both pinch and double-tap zoom (with a short, fading hint), a list of units that stays in sync with the plan as an alternative to tapping outlines, and a compact details panel (non-modal bottom sheet) that keeps the plan visible. Targets should be 44-48 px on the phone; 24 px is only the WCAG compliance floor, and dense plan outlines must have an equivalent large control elsewhere on the page.

### Cited Findings

**Zoom, pan and gestures**
- Baymard's mobile testing found users try pinch, double-tap and swipe on images; 40% of the 50 top-grossing US mobile commerce sites did not support pinch or tap zoom, about 4% supported zoom but with images too low in resolution to be useful, and of the 60% that supported zoom only about half told users it was available. Dated January 2016 (old, but still the main public benchmark; fetched). — [Baymard: mobile image gestures](https://baymard.com/blog/mobile-image-gestures)
- Baymard's recommendations: support both pinch and double-tap; load a higher-resolution image when zoom begins; show a temporary hint on load that fades after a few seconds; for international audiences label it "Double-Tap to Zoom" or pair the word "pinch" with a gesture icon, because "pinch" is not understood by all non-native speakers (2016; fetched). — [Baymard: mobile image gestures](https://baymard.com/blog/mobile-image-gestures)
- Half of mobile users who found product images too small tried rotating the phone to landscape (Baymard; snippet, undated in the result but from the same 2016-era research). — [Baymard: scale mobile product images in landscape](https://baymard.com/blog/scale-mobile-product-images-in-landscape)
- Bayut's "3D Live" floor plans (UAE portal) use "drag with one finger to rotate and pinch to zoom" on touch devices, and tapping a room marker zooms into that room; it sits beside standardised 2D and 3D floor plans in a listing's Floor Plans tab and is available on desktop and mobile (fetched; no launch date or usage figures given). — [Bayut: 3D Live feature](https://www.bayut.com/mybayut/3d-live-bayut-feature)
- HomeDiary's mobile floor plans let users tap a room icon to open that room's photo; the photo appears beside or below the plan depending on how the phone is held, and pinch-zoom is used to read room dimensions (snippet). — [HomeDiary Pro](https://homediary.com/pro/?p=53865)
- Rentsync's Floorplan Navigator (Fall 2025 update) added "Pan & Zoom Controls" for building layouts and floor plans, unit favourites for comparing, amenity photos/video/360 media, and tour-booking integration; the page says the design "adapts beautifully across desktop, tablet, and mobile" but gives no phone-specific detail (fetched). — [Rentsync: Floorplan Navigator Fall 2025 update](https://lp.rentsync.com/floorplan-navigator-fall-2025-update)

**Details panel and list sync**
- Framer's Floor Plan Selector component: "On smaller screens, tap a unit to reveal its details in a clear, compact layout"; includes "Mobile pan, zoom and tap interactions", reset control, unit cards kept in sync with the plan ("Choose a property from the list and the matching area lights up"), filters for availability, bedrooms, price and size, floor or phase switching, a per-unit CTA link, shareable links to a selected unit, and "Keyboard controls and a readable property list give visitors another way to explore" (fetched). — [Framer Marketplace: Floor Plan Selector](https://www.framer.com/marketplace/components/floor-plan-selector/)
- NN/g defines a bottom sheet as an overlay anchored to the bottom edge that shows extra details or actions, and calls it "especially useful when users are likely to need to refer to the main, background information". Non-modal sheets (Google Maps' destination sheet is the example) let users keep interacting with the background; expandable sheets usually start non-modal and become modal when expanded (fetched; article dated June 2023 per the page). — [NN/g: Bottom sheets](https://www.nngroup.com/articles/bottom-sheet/)
- NN/g rules for sheets: use them for short interactions only ("a sheet is inherently a transient UI element"); always include a visible Close button (X or "Close") and do not rely on the grab handle; make the Back button or gesture dismiss the sheet; do not stack sheets; do not use a sheet in place of a page-to-page flow (fetched). — [NN/g: Bottom sheets](https://www.nngroup.com/articles/bottom-sheet/)
- NN/g found accidental overlay dismissal to be a common mobile problem: users pick the wrong dismissal method, lose work, and stacked overlays can close all at once. Recommendations: prefer partial overlays for short non-scrolling content, do not stack, include a visible Close button, and make system Back dismiss the overlay (September 2022; fetched). — [NN/g: Accidental overlay dismissal](https://www.nngroup.com/articles/accidental-overlay-dismissal/)
- Material Design: tall bottom sheets should not open full-screen because that puts the top content out of reach (snippet). — [Material: Sheets, bottom](https://material.io/components/sheets-bottom)
- eBay's design system advises against launching another modal (including another bottom sheet) from a bottom sheet (snippet). — [eBay Playbook: Bottom sheet](https://playbook.ebay.com/design-system/components/bottom-sheet)

**Tap-target sizes**
- WCAG 2.2 SC 2.5.8 Target Size (Minimum), Level AA: "The size of the target for pointer inputs is at least 24 by 24 CSS pixels", with exceptions for spacing (a 24 px circle centred on each undersized target must not intersect another target), equivalent (another control on the same page does the same job and meets the size), inline, and essential (fetched). — [W3C: Understanding SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)
- The same W3C document notes that densely packed map pins and interactive data visualisations may fall under the "essential" exception, and that authors are strongly encouraged to offer equivalent functionality by other means (fetched). — [W3C: Understanding SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)
- WCAG SC 2.5.5 Target Size (Enhanced), Level AAA, asks for 44 by 44 CSS pixels (snippet). — [W3C: Understanding SC 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced)
- Platform guidance is larger than the WCAG floor: Google recommends a minimum of 48 by 48 dp for Android controls and Apple recommends 44 by 44 pt for iOS (snippet, via an accessibility guidance site rather than the vendors' own pages). — [NZ Government web accessibility guidance: touch and pointer target sizing](https://govtnz.github.io/web-a11y-guidance/ka/accessible-ux-best-practices/mobile-apps/mobile-app-a11y-by-feature-type/touch-and-pointer-target-sizing.html)

**What sits alongside the plan (areas, price, status)**
- A typical vendor flow (Maverick Frame): building render with clickable floors (hover shows free-unit count and starting price for the floor) -> floor plan with each apartment coloured by status (available / reserved / sold) and labelled with number, bedrooms and area -> unit plan with named rooms and areas, furniture for scale, balcony, windows -> finish packages with live price update -> one-page unit sheet savable as PDF. Area in m2, sq ft or both; price in the project currency; filters by bedrooms, budget and availability; prices and availability editable in a table or synced from a CRM, appearing "within minutes" (fetched; the page says it is "tested on phones and desktops before launch" but describes no phone layout). — [Maverick Frame: interactive apartment selector](https://maverickframe.com/services/interactive-apartment-selector/)
- Apartments247-style floor selectors show available units highlighted and sold units at a glance on a live floor plan (snippet). — [Apartments247: Floor Selector](https://www.apartments247.com/multilevel_sitemap/)
- Hey Visual lists live CRM availability sync and side-by-side unit comparison (snippet). — [Hey Visual: digital sales environment](https://hey-visual-v3.pages.dev/services/real-time-explorer)

### Inferences
- A plan made of thin SVG outlines over an image is the "dense targets" case in WCAG 2.5.8. The clean way to comply and to be usable with a thumb is the "equivalent" route: keep the outlines tappable, but also give a synced unit list or chip row with 44-48 px rows, so nobody has to hit a small polygon.
- Hover-only cues (highlight on hover, tooltip with unit facts) have no touch equivalent. On a phone the first tap should select and highlight the unit and raise the details sheet; a second action in the sheet ("View unit") should navigate. This follows from the Framer and Maverick Frame descriptions plus NN/g's sheet guidance; no source states it as a rule.
- A non-modal bottom sheet fits unit facts (number, bedrooms, area, price or "price on request", status, CTA) because the buyer needs to see the plan while reading them. The 2D/3D plan viewer itself is better as a full page or full-screen viewer with a Close button and Back support, since NN/g warns against long or deep content in sheets and against stacking.
- Room hotspots should behave like Bayut's room markers: tap to zoom to the room, with dimensions shown as text in the panel rather than only inside the image.
- A rotate-to-landscape prompt is supported only indirectly (Baymard: half of users with too-small images rotate unprompted). Treat landscape as something to support well, not something to demand.
- Swipe left/right between units of the same floor is a natural extension of "floor or phase switching" and "shareable links to a selected unit", but no source in this research documents it as a tested pattern.

### Gaps
- No public usability study specific to floor plans on phones (as opposed to product images) was found. Baymard's gesture data is from 2016 and concerns e-commerce product images.
- No source gave tested snap heights for a details sheet, or guidance on resolving the conflict between pinch/pan on the plan and drag on the sheet.
- No evidence was found for or against a forced "rotate your phone" prompt.
- Apple's and Google's own pages for the 44 pt and 48 dp figures were not opened; the figures are quoted from secondary accessibility guidance.

## 2. Building and unit selectors on phones: replacing "click a floor on the tower"

### Takeaway
Vendors and award-winning developer sites converge on offering two selectors side by side: a visual one (facade, floor plate or 3D model) and a parametric one (filters and a list by bedrooms, price, area, floor, availability). On phones the parametric route carries the load, and the visual route is kept with pan, zoom and large hit areas. No source documents a dedicated "floor scrubber" control; that remains a design inference.

### Cited Findings
- Vide Infra's review of its award-winning property sites states "The apartment or office selector is the primary tool that brings prospective buyers back" and describes Likova as having two selectors, "a visual one and a parametric one with filtering by specific criteria"; Springs has "a visual selector" built on a full-screen building render; Poklonnaya 9 has "visual apartment selection with easy filtering by parameter"; AIR has a configurator that merges adjacent offices with area and price updating live (article dated August 2026; fetched). — [Vide Infra: best real estate websites](https://videinfra.com/blog/best-real-estate-websites-examples)
- Silver Pinewood Residences (Awwwards Site of the Day, 9 October 2025, score 7.25) shows a mobile apartment selector and a mobile interactive map in its case-study images; the agency says "With an optimized mobile version of the website design, the animation performs smoothly on all devices". Live site: https://silver-pinewood.com/ (fetched; no detail on how the mobile selector differs). — [Vide Infra: Silver Pinewood Residences](https://videinfra.com/work/silver-pinewood-residences); award date from [Awwwards: Silver Pinewood Residences](https://www.awwwards.com/sites/silver-pinewood-residences)
- Render Vision: units are selectable directly from the building facade, with real-time availability management (snippet). — [Render Vision: apartment selector](https://render-vision.com/apartment-selector)
- ArchiCGI's unit finder lets buyers filter by price, size, floor, number of bedrooms or availability and then pick the unit on the map (snippet). — [ArchiCGI: interactive real estate platform](https://archicgi.com/interactive-real-estate-platform/)
- Planpoint offers an embeddable interactive stacking plan with filters by price and availability updated in real time, 9 themes and 6 display modes "ranging from a flat 2D plan to a fully immersive 3D building" (snippets from directory listings). — [SourceForge: Planpoint Viewer](https://sourceforge.net/software/product/Planpoint-Viewer/); [Software Advice: Planpoint](https://www.softwareadvice.co.uk/software/558552/Planpoint)
- Commercial Observer (October 2026) reports Planpoint emerging from stealth with 24.7 million unit views (snippet). — [Commercial Observer](https://commercialobserver.com/2026/10/floor-plans-platform-planpoint/)
- Volume Vision's self-serve off-plan tool links floor plates to the unit list so availability and key features stay in step (snippet). — [Volume Vision preview](https://offplan-preview.pages.dev/landing-v1)
- Framer's Floor Plan Selector supports floor or phase switching, filters (availability, bedrooms, price, size), a synced list and shareable deep links to a selected unit (fetched). — [Framer Marketplace: Floor Plan Selector](https://www.framer.com/marketplace/components/floor-plan-selector/)
- UAE: VisEngine's Sobha One interactive 3D master plan lets users "freely view the space, zone it, select apartments by parameters (area, floor, layout), and immediately view the floor plan"; it is "browser-accessible". The vendor claims a 263% increase in buyer engagement and a 65% reduction in decision-making time, with no baseline, period or method given (fetched; undated, 2025-2026 assets). — [VisEngine: Sobha One case study](https://visengine.com/case-study-sobha-one-interactive-3d-master-plan-as-a-sales-transformation-tool/)
- UAE: VisEngine's interactive map for Deyaar is described as easy to open on any device, including phones, tablets and touch kiosks (snippet). — [VisEngine: Deyaar interactive map](https://visengine.com/portfolio/interactive-map-deyaar/)
- UAE: DAMAC's own e-commerce platform integrates 3D virtual tours, live inventory tracking and instant unit reservations, tied to its internal inventory systems (snippet). — [Economy Middle East](https://economymiddleeast.com/news/damac-launches-middle-easts-first-fully-experiential-real-estate-e-commerce-platform)
- UAE/India: PropVR (owned by Square Yards) built a digital twin for DAMAC where buyers move from masterplan to floor plans, unit layouts and interiors, connected to inventory and CRM; it offers a web sales tool delivered by pixel streaming as well as touchscreen galleries. Its India clients are listed as DLF, Prestige, Puravankara and CapitaLand in a company deck (snippets; vendor claims). — [Unreal Engine spotlight: PropVR](https://www.unrealengine.com/en-US/spotlights/propvrs-digital-twins-help-real-estate-developer-boost-revenue-by-10x); [PropVR deck](https://www.slideshare.net/slideshow/propvr/263187634)
- UAE: Bayut Studios sells "Prop Plan 3D", an immersive 3D off-plan sales experience for developers (snippet). — [Bayut Studios](https://www.bayut.sa/en/bayutstudios/)
- Awwwards lists a "Product selector" among the featured elements of Sobha Privy Collection (Dubai luxury property; Site of the Day 23 September 2026; Three.js, WebGL) (fetched). — [Awwwards: Sobha Privy Collection](https://www.awwwards.com/sites/sobha-privy-collection)

### Inferences
- Thin floor bands on a tower image cannot reach 44-48 px each on a phone (a 30-plus-storey tower in roughly 500 px of height gives well under 20 px per floor). Options consistent with the sources: (a) a vertical floor scrubber or wheel beside the tower, where dragging anywhere on the tower selects the nearest floor and a large label shows "Level 18, 4 available, from ..."; (b) grouping floors into 3-5 large bands (low, mid, high, penthouse) and then a stepper within the band; (c) a stacking-plan grid of floor-by-unit cells; (d) list and filters first, with the tower as a visual confirmation that highlights the chosen floor. Options (a) and (b) are inferences; (c) and (d) match what Planpoint, ArchiCGI, Framer and the Vide Infra sites ship.
- The per-floor summary that vendors show on hover (free units and starting price) should become persistent text next to the floor control on phones.
- Shareable deep links to a floor or unit matter more than usual here, because the sales flow runs through WhatsApp: an agent can send the link to one unit, and that link needs its own preview title and image.
- Pixel-streamed 3D (PropVR style) depends on a steady connection and server capacity; a WebGL or image-based selector degrades more gracefully on mobile data. This is a general engineering judgement, not a sourced finding.

### Gaps
- No vendor page opened in this research describes its phone layout in detail (gestures, sheet behaviour, filter presentation). Live demos would need to be checked on a real phone.
- No named Indian developer website with a strong phone unit selector was confirmed. Awwwards' real-estate category was reported (snippet) to include 2026 winners "Hubtown" and "Vaulk", but those pages were not opened.
- No independent data on selector usage (for example the share of visitors who use filters versus the visual picker) was found.

## 3. Evidence on what property buyers want on mobile

### Takeaway
Surveys consistently put floor plans, photos and video at the top of what buyers use, with rankings that shift by survey; the most concrete behavioural figure is Zillow's report that listings with interactive floor plans get about 40% more page views, 49% more saves and 47% more shares. The UAE and India are mobile-majority markets (about 80% of UAE web traffic is mobile; 96% of Indian internet users go online by phone), but no reliable public figure was found for the share of project-site visits arriving from WhatsApp or other in-app browsers.

### Cited Findings

**Floor plans versus tours versus video**
- WAV Group survey of 400 consumers, June 2025: 93% of buyers say a floor plan makes it easier to envision living in the home; described as "overwhelming" demand (snippet; the PDF is hosted by a floor-plan vendor and could not be opened, so sponsorship should be checked). — [WAV Group floor plan survey (PDF)](https://homediary.com/pro/wp-content/uploads/2025/09/WAV-Group-floor-plan-survey-gdr1w1.pdf)
- Homes.com / YouGov survey: Google Maps or Street View was the most used virtual tool (64% of respondents), then videos of a home or community (50%), then interactive floor plans (47%) (snippet; page returned 403, date not confirmed). — [Homes.com: virtual tools are a hit with homebuyers](https://www.homes.com/news/virtual-tools-are-a-hit-with-homebuyers/1117963135)
- Homes.com survey of new-construction buyers (press release dated 10 September 2026): videos of homes and communities were the most popular virtual search tool (42%), followed by interactive floor plans (36%) and interactive site plans (29%) (snippet). — [Homes.com survey press release](https://www.financialcontent.com/article/bizwire-2026-9-10-new-construction-buyers-prioritize-space-financial-confidence-and-function-homescom-survey-finds)
- Zillow's new-construction team reported that listings with interactive floor plans drive 40% more page views, 49% more saves and 47% more shares than similar listings without them (2025 conference takeaway, not a survey; snippet, page returned 403). — [Zillow Group: New Construction Forum 2025 takeaways](https://www.zillowgroup.com/news/new-construction-forum-2025-takeaways)
- Zillow's 2025 agents report: 75% of sellers were more likely to hire agents who provide virtual tours and interactive floor plans, and 78% for high-resolution photography (snippet). — [Zillow press release, 30 December 2025](https://zillow.mediaroom.com/2025-12-30-Zillow-report-Online-research-now-shapes-how-most-agent-relationships-begin); [HousingWire](https://www.housingwire.com/articles/why-most-buyers-hire-the-first-agent-they-talk-to/)
- Older NAR-based summary (2022 write-up of earlier NAR data): photos were rated most useful (84%), and floor plans ranked above virtual tours (43%), neighbourhood information (37%), interactive maps (34%) and videos (28%) (snippet; the floor-plan percentage itself was not captured). — [F8 Real Estate Media](https://www.f8re.com/post/the-surprising-importance-of-floor-plans-in-the-home-search-process)
- Industry commentary in a builder trade article: "Video consistently outperforms static imagery in terms of clicks and leads" (expert opinion, snippet). — [Builder: 6 tips for a customer-first website](https://www.builderonline.com/?p=177732)
- Vide Infra (agency opinion): "Real estate isn't bought on a single visit", and the selector is what brings buyers back (August 2026; fetched). — [Vide Infra: best real estate websites](https://videinfra.com/blog/best-real-estate-websites-examples)

**Share of browsing on phones: UAE and India**
- UAE: mobile accounted for approximately 80% of web traffic as of December 2024 (Statista citing DataReportal, We Are Social and Meltwater; snippet, chart is paywalled). — [Statista: UAE mobile share of web traffic](https://statista.com/statistics/1390435/uae-mobile-share-of-web-traffic-growth)
- UAE: 21.9 million cellular mobile connections in early 2025, equal to 195% of the population (snippet). — [DataReportal: Digital 2025 UAE](https://datareportal.com/reports/digital-2025-united-arab-emirates)
- UAE property portals, mobile share of website traffic per Semrush (period not stated; third-party estimates; excludes native apps): bayut.com 61.16%, dubizzle.com 59.61%, propertyfinder.ae 49.05% (snippet). — [Semrush: trending real-estate websites, UAE](https://www.semrush.com/trending-websites/ae/real-estate)
- UAE: a secondary blog attributes to DataReportal a WhatsApp reach of 85.8% in 2025; this was not verified against DataReportal (snippet, low confidence). — [AUN Digital: UAE social media statistics 2025](https://aundigital.ae/blog/uae-social-media-statistics)
- India: 96% of Indians access the internet via mobile phones (Meltwater write-up of the Digital 2025 report; snippet). — [Meltwater: social media statistics India](https://www.meltwater.com/en/blog/social-media-statistics-india)
- India: 1.12 billion cellular connections in early 2025 (76.6% of the population); median mobile download speed 100.78 Mbps versus 63.55 Mbps fixed (snippet). — [DataReportal: Digital 2025 India](https://datareportal.com/reports/digital-2025-india)
- India: a CRM vendor's "WhatsApp-first real estate" playbook cites more than 500 million WhatsApp users in India (vendor marketing claim; snippet). — [Sell.do blog](https://www.sell.do/blog/whatsapp-first-real-estate-2026-playbook)
- India: JLL Homes describes WhatsApp marketing and targeted display ads as delivering effective reach for residential sales, without lead figures (snippet). — [JLL Homes India blog](https://www.jllhomes.co.in/blogs/from-scrolls-to-sales-the-digital-shift-in-indias-residential-real-estate)

**Load-time and bounce sensitivity**
- Google research (2016): 53% of mobile visits are abandoned if a page takes longer than 3 seconds to load; a related Google finding (2017) is that the probability of bounce rises 32% as load time goes from 1 to 3 seconds. Both are cross-industry and old (snippets). — [Think with Google: mobile page speed](https://business.google.com/aunz/think/marketing-strategies/mobile-page-speed-load-time/)
- Core Web Vitals: Largest Contentful Paint of 2.5 seconds or less is "good", over 4 seconds is "poor" (snippet). — [Chromium blog: the science behind Web Vitals](https://blog.chromium.org/2020/05/the-science-behind-web-vitals.html)
- A 2026 statistics roundup citing Chrome UX Report data says that on mobile 83% of sites pass CLS, 80% pass INP and 66% pass LCP (secondary source, not verified against CrUX). — [Colorlib: site speed statistics 2026](https://colorlib.com/wp/site-speed-statistics/)

### Inferences
- For an off-plan tower there is nothing to photograph, so the floor plan carries even more of the decision than in the resale surveys above. The plan and unit explorer deserve the most polish on phones, ahead of the films.
- Median mobile speeds in India are high, but the median hides weak indoor and congested connections; UAE buyers skew to iPhones and fast networks while many Indian buyers use mid-range Android phones. The site should be budgeted for a mid-range Android on a variable connection, not for the median.
- Because Zillow's figures show floor-plan listings are shared 47% more, a "Share this unit" action (WhatsApp first) inside the unit view is a cheap, on-pattern addition.

### Gaps
- No reliable public figure was found for the share of property-site traffic arriving through WhatsApp or other in-app browsers in the UAE or India. The team's own analytics (referrer plus user-agent) is the only dependable source.
- No 2025-2026 survey isolating phone behaviour for property browsing in the UAE or India was found; Property Finder, Bayut, Housing.com and Magicbricks publish market reports, but none surfaced with device or channel splits. ANAROCK's H1 2025 consumer survey and Knight Frank's "Beyond Bricks" 2025 report do not cover search channels.
- NAR's 2025 Profile of Home Buyers and Sellers (released 4 November 2025) has a home-search chapter, but its website-feature and device figures could not be retrieved.
- No real-estate-specific bounce or load-time study was found; the Google figures are from 2016-2017 and cross-industry.

## 4. Award-level mobile execution (2025-2026) and how mobile differs from desktop

### Takeaway
Recent award-winning property sites are WebGL- and scroll-heavy on desktop, and their makers stress that the phone version must run without a single stutter; published scores show responsive design is their weakest area (about 7.0-7.2 out of 10). Where teams document mobile changes, they simplify: different, lighter animations on mobile, smooth-scroll libraries switched off, and pinned effects replaced with simpler reveals.

### Cited Findings

**Named winners (Awwwards real-estate category, page 1 of 5 as of December 2026; fetched)**
- Sobha Privy Collection, by Vide Infra: Site of the Day 23 September 2026, score 7.37; Dev Award 7.39 with Animations/Transitions 7.80, WPO 7.60, Accessibility 7.20, Responsive Design 7.20; tags Luxury, Parallax, 3D, WebGL, Three.js; elements include a 3D WebGL gallery, a 3D WebGL map, zoom on scroll and a product selector; palette pure white and black. Live: https://sobha-privy-collection.com/ — [Awwwards: Sobha Privy Collection](https://www.awwwards.com/sites/sobha-privy-collection)
- ERA Residence (boutique residence near Marbella), by The First The Last: Site of the Day 31 August 2026, score 7.61; listed as Site of the Month August 2026 on the category page; Dev Award 7.31 with Animations 8.00, WPO 7.00, Responsive Design 7.00, Accessibility 7.20; built with GSAP and Webflow; elements include a pre-loader, horizontal scroll, gallery, day/night theme and property cards. Live: https://www.era-residence.com/ — [Awwwards: ERA Residence](https://www.awwwards.com/sites/era-residence)
- Silver Pinewood Residences, by Vide Infra: Site of the Day 9 October 2025, 7.25; WebGL lobby sculpture, mobile apartment selector and map. Live: https://silver-pinewood.com/ — [Awwwards: Silver Pinewood Residences](https://www.awwwards.com/sites/silver-pinewood-residences); [Vide Infra case study](https://videinfra.com/work/silver-pinewood-residences)
- Other recent Sites of the Day in the category: Casa Momo (2 December 2026), Belgrade Arbor by Square43 Studio (17 October 2026), Realevate (27 September 2026), Kononenko Architectural Bureau (23 August 2026), LIKOVA by Vide Infra (19 August 2026). Honorable Mentions include Pyzhevsky by Vide Infra (31 October 2026), Lenval Properties by The First The Last (9 October 2026) and Mejuma Tuscany (8 October 2026). None of the 31 entries on the first page carries a Mobile Excellence label. — [Awwwards: real-estate inspiration search](https://www.awwwards.com/inspiration_search/real-estate/)
- Springs (club residence) is listed as Site of the Day dated 8 March 2026, and Ever (residential complex) scored 7.35 (snippets). — [Vide Infra: Springs](https://videinfra.com/work/springs); [Awwwards: Ever](https://www.awwwards.com/sites/ever)
- Awwwards also hosts mobile-specific inspiration clips for property sites, for example a mobile capture of Emarat Realty (snippet; not opened). — [Awwwards inspiration: mobile Emarat Realty](https://www.awwwards.com/inspiration/mobile-emarat-realty)

**What the makers say about mobile**
- Vide Infra (August 2026): "heavy WebGL scenes and renders stay smooth on any device, not just a powerful desktop"; the Silver Pinewood WebGL sculpture "rotates without a single hitch on a phone"; "the most refined aesthetic collapses the instant an animation stutters or a layout shifts awkwardly on a phone"; animations are calibrated so "nothing catches or snags between screens and scenarios" (fetched). — [Vide Infra: best real estate websites](https://videinfra.com/blog/best-real-estate-websites-examples)
- ERA (Vide Infra's six-tower project, distinct from ERA Residence) is described as having won Site of the Day at FWA, CSS Design Awards and Awwwards, with a WebGL "line of light", a live 3D neighbourhood map and a hero render of roughly 8,000 pixels (fetched; award dates not given). — [Vide Infra: best real estate websites](https://videinfra.com/blog/best-real-estate-websites-examples)

**How mobile differs in documented builds (not real-estate specific)**
- Chrome's scroll-driven animation case studies: redBus "has different animations for mobile and desktop" on a landing page, and one gallery uses an image reveal on mobile and a cover-flow effect on desktop (snippet). — [Chrome for Developers: scroll-driven animations case studies](https://developer.chrome.com/blog/css-ui-ecommerce-sda)
- Codrops case study of a motion-heavy Webflow build (10 June 2026): Lenis smooth scrolling on mobile gave "glitchy scroll, jittery sticky sections, pinned elements desyncing from their triggers"; the advice was to disable Lenis on mobile (snippet; page returned 403). — [Codrops: Building Horeca](https://tympanus.net/codrops/2026/06/10/building-horeca-advanced-motion-design-in-webflow-without-the-performance-trade-offs/)
- Chrome's scrollytelling guidance: gate scroll-driven effects with `@supports ((animation-timeline: view()) and (animation-range: entry))`, treat decorative animation as progressive enhancement that can simply be absent, and avoid the scroll-timeline polyfill, which "is not feature complete" (snippet). — [Chrome for Developers: scrollytelling guide](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/scrollytelling)

### Inferences
- Even the winners score lowest on Responsive Design and WPO (7.0-7.6), while Animations score 7.8-8.0. A site whose phone version is genuinely designed for the phone would stand out against this field; the bar on mobile is lower than the desktop showreels suggest.
- For a scroll-scrubbed film on phones, the sourced direction is: no smooth-scroll hijacking, shorter scroll distance, fewer pinned sections, and native horizontal swipe carousels with scroll-snap in place of vertical-scroll-driven horizontal galleries. The last point is an inference from the Codrops and Chrome material; no source states "swipe carousel instead of pinned horizontal scroll" for a property site.
- ERA Residence still ships a pre-loader and horizontal scroll and won Site of the Month, so juries tolerate loaders. A buyer arriving from a WhatsApp link on mobile data is less patient than a jury member on office Wi-Fi.

### Gaps
- No jury comment or case study was found that itemises desktop-versus-mobile differences (scroll length, media crops, motion removed) for a specific 2025-2026 property winner. The live sites listed above need to be opened on a phone and recorded.
- FWA and CSS Design Awards listings for 2025-2026 property sites were not retrieved directly; only the agency's own statement of those awards was found.
- Awwwards entries reported in a snippet as 2026 real-estate winners ("Hubtown", "Vaulk") were not verified.

## 5. Vertical (9:16) media art direction for phones

### Takeaway
Serving a separate portrait video file to phones is technically straightforward again: `media` attributes on video `<source>` elements are back in the HTML standard and in browsers as of late 2024, with the caveat that the source is chosen only at page load. No evidence was found that quantifies how portrait crops or separately shot portrait footage change perceived quality.

### Cited Findings
- Scott Jehl, "Getting Oriented with HTML Video" (19 December 2024): add `media` attributes to `<source>` elements inside `<video>`; the browser uses the first matching source; orientation can be combined with width, for example `(min-width: 721px) and (orientation: landscape)`; put WebM before the MP4 fallback and order width tiers from largest to smallest (fetched). — [HTMHell advent calendar 2024, day 19](https://htmhell.dev/adventcalendar/2024/19/)
- Same article: Chrome and Firefox agreed in mid-2023 to reintroduce the feature, and by December 2024 it is "back in the HTML standard and built back into browsers"; WebKit never removed it. Limitation: sources are chosen only at page load and are not re-evaluated on resize or rotation; a `responsive-video` web component works around this and keeps the timecode in sync, at the cost of a script (fetched). — [HTMHell advent calendar 2024, day 19](https://htmhell.dev/adventcalendar/2024/19/)
- Filament Group's html-video-responsive repository documents the proposal and includes a portrait-video example (snippet). — [GitHub: filamentgroup/html-video-responsive](https://github.com/filamentgroup/html-video-responsive)
- For still images, web.dev's art-direction guidance uses `<picture>` with `media` on `<source>` to serve different crops by viewport, and notes art direction is an aesthetic choice rather than a performance one (snippet). — [web.dev: art direction codelab](https://web.dev/articles/codelab-art-direction)
- A Shopify developer thread reports a full-screen video in an in-app browser being cropped with a white band below it; the suggested fix was `-webkit-fill-available` for height (single forum report; not tested against WhatsApp) (snippet). — [Shopify Community: video height on mobile](https://community.shopify.com/t/issue-with-video-height-on-mobile-dawn-theme/409745)

### Inferences
- A 16:9 film shown with `object-fit: cover` in a 9:16 viewport keeps only about a third of the frame width. For architecture this usually cuts off the tower or the room, so a separate portrait render (the camera re-framed in the 3D scene, not a centre crop) is the higher-quality route when the films are CGI and can be re-rendered.
- Because the source is fixed at load, pick the file by orientation at load and do not try to swap on rotation; for a scroll-scrubbed film, a swap mid-scroll would also break the scrub position.
- Scroll-scrubbed video on phones needs files encoded for seeking (short keyframe interval) or an image sequence; portrait files at around 720 x 1280 keep decode cost and bytes down. This is engineering practice, not a sourced finding.
- Posters and Open Graph images need their own portrait and landscape versions for the same reason.

### Gaps
- No study, A/B test or case study was found on perceived quality of portrait-native versus cropped landscape media on property or luxury sites.
- No documented example was found of a named 2025-2026 property site stating that it serves separately rendered portrait films; this has to be confirmed by inspecting network requests on the live sites listed in section 4.

## 6. Mobile typography and layout for luxury brands: sizes, contrast, sticky CTAs, thumb zone, safe areas, sheets

### Takeaway
Platform type scales put body text at 16-17 px equivalent and the smallest caption at 11-12, so 10 px uppercase labels are below every published floor. A sticky bottom action bar is supported by several (non-property, vendor-run) tests, but NN/g disputes the usual "thumb zone" justification, so the bar should be judged on visibility and persistence rather than reach, and it must respect the iOS safe area.

### Cited Findings

**Type sizes and contrast**
- Apple's typography guidance lists Body at 17 pt and Caption 1 and Caption 2 at 12 pt and 11 pt, and says to maintain a minimum font size most people can read easily; secondary sources describe 11 pt as Apple's floor (snippets; Apple's page was returned via a mirror URL). — [Apple HIG: Typography](https://developer-mdn.apple.com/design/human-interface-guidelines/foundations/typography); [Learn UI Design: iOS font size guidelines](https://www.learnui.design/blog/ios-font-size-guidelines.html)
- "16 px minimum for body text" on mobile web is a widely used rule of thumb, not a platform rule (snippets). — [Toptal: typography for mobile apps](https://www.toptal.com/designers/typography/typography-for-mobile-apps); [Learn UI Design: mobile and desktop website font size guidelines](https://learnui.design/blog/mobile-desktop-website-font-size-guidelines.html)
- Material's uppercase "overline" label style is 12 px, medium weight (snippet from a developer doc). — [Material Design: the type system](https://material.io/design/typography)
- Text over imagery: Material advises scrims as "text protection" and says to target specific areas rather than blanket the entire image; for text colour it recommends white or black at reduced opacity rather than grey over coloured backgrounds (snippets; older Material 1 and 2 pages). — [Material: imagery](https://m1.material.io/style/imagery.html); [Material: text legibility](https://m2.material.io/design/color/text-legibility.html)

**Sticky bottom CTA bars**
- Conversion Rate Experts reports a sticky call to action that increased sales by 25% (agency case study; snippet). — [Conversion Rate Experts: sticky CTA win report](https://conversion-rate-experts.com/sticky-cta-win-report/)
- Zipify split test: mobile sticky button gave +10% add-to-carts and +9% order conversions at 95% confidence (vendor test; snippet). — [Zipify: mobile sticky button split test](https://zipify.com/mobile-sticky-button-split-test-results/)
- Blend Commerce test: a bottom-placed mobile sticky CTA converted 8% better than a top-placed one; the authors credit one-handed reach (agency test; snippet). — [Blend Commerce](https://blendcommerce.com/blogs/ab-tests-shopify/better-placed-sticky-add-to-cart-product-page-conversion)
- A homepage sticky-CTA case study reports +20.4% conversions at 95.1% probability and cautions that a sticky bar adds clutter when the CTA is already visible at the decision point (snippet). — [Convertibles: homepage sticky CTA case study](https://convertibles.dev/blogs/case-studies/homepage-sticky-cta-case-study)
- All of these are e-commerce or SaaS tests published by agencies or vendors; none is from real estate or tests a WhatsApp button. — [GoodUI pattern 41: sticky call to action](https://goodui.org/patterns/41)

**Thumb zone**
- NN/g says the common claim that bottom-anchored UI improves reachability is "largely incorrect": "the middle of the screen represents the most easily tappable area for the wide variety of ways users hold mobile devices" (June 2023; fetched). — [NN/g: Bottom sheets](https://www.nngroup.com/articles/bottom-sheet/)

**Safe areas and viewport units**
- `env(safe-area-inset-bottom)` is 0 on desktop and non-zero on devices such as iPhones; the inset can change as browser UI appears or retracts, and `safe-area-max-inset-*` gives a static maximum (snippet). — [MDN: env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env); [MDN: using environment variables](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_environment_variables/Using_environment_variables)
- A common fixed-bar recipe is `bottom: 0` followed by `bottom: env(safe-area-inset-bottom)` (developer tutorial; snippet). — [DEV: bottom tab bars on Safari iOS 15](https://dev.to/samuelkraft/using-bottom-tab-bars-on-safari-ios-15-53fa)
- On iOS Safari, when the toolbar hides on scroll only `dvh`-sized areas change while `svh` stays fixed; a 2024 WebKit report describes a fixed bottom nav being covered when the address bar auto-expanded on iOS 18 (snippets). — [WebKit bug 261185](https://bugs.webkit.org/show_bug.cgi?id=261185); [WebKit bug 281071](https://bugs.webkit.org/show_bug.cgi?id=281071)
- In WhatsApp's in-app browser on iOS 26, a developer reported a fixed-position bar not appearing on page load, while the same link rendered correctly in Safari (single report; snippet). — [Apple Support Communities thread](https://discussions.apple.com/thread/256179014)

**Sheets for chat and forms**
- NN/g: sheets suit short interactions; add a Close button; Back must dismiss; never stack; do not use a sheet for flows users navigate onward from (fetched). — [NN/g: Bottom sheets](https://www.nngroup.com/articles/bottom-sheet/)
- NN/g: accidental dismissal loses user input; partial overlays are safer than full-screen overlays that look like pages (September 2022; fetched). — [NN/g: Accidental overlay dismissal](https://www.nngroup.com/articles/accidental-overlay-dismissal/)

### Inferences
- Practical floor for this kind of site on phones: body 16-17 px, secondary text 13-14 px, uppercase tracked labels no smaller than 11-12 px (and uppercase with wide tracking reads smaller than its nominal size, so 12-13 px is safer). Ten-pixel labels fail Apple's and Material's smallest styles.
- Line length was not sourced in this research. On a 360-390 px phone with 20-24 px side margins, 16-17 px body text naturally lands at roughly 35-45 characters per line, which is within the commonly taught comfortable range; treat this as a general typographic convention, not a cited finding.
- A sticky bottom bar with two or three actions (Enquire, WhatsApp, Book a visit) is consistent with the tests above, but it competes with the chat launcher, the unit details sheet and any cookie notice for the same edge. One bar should own the bottom edge; the chat entry point should live inside it instead of floating above it.
- An enquiry form with three or four fields fits a sheet. A chat conversation is long-form and uses the keyboard, so a full-height view with a clear Close and Back behaviour is the safer container; a tap outside should not discard a half-typed message.
- Given the single WhatsApp iOS report, do not make the only route to "Enquire" depend on a fixed bar rendering on first paint; keep an in-flow CTA in the hero as well, and test in the WhatsApp in-app browser on both platforms.

### Gaps
- No test of sticky CTA bars, WhatsApp buttons or click-to-chat on property sites was found.
- No luxury-brand-specific typography research (as opposed to platform guidance) was found; claims that luxury sites can use smaller type are unsupported either way.
- No sourced guidance on line length for mobile was captured.
- Whether `viewport-fit=cover` is required for safe-area insets to be non-zero in current iOS versions was not confirmed.

## 7. First impression from a shared link: WhatsApp preview, load targets, posters, the first three seconds

### Takeaway
WhatsApp builds its preview from four Open Graph tags placed early in the HTML, with an image under 600 KB, at least 300 px wide and no wider than 4:1; the description should be 80 characters or fewer. After the tap, the hero should be a preloaded poster image that paints within the 2.5-second LCP budget, with muted inline video starting over it, not a loader.

### Cited Findings

**Link preview**
- Meta's WhatsApp documentation (fetched): required tags are `og:title`, `og:description`, `og:url` and `og:image`, all in the `<head>`; `og:title` should be the content title without branding; `og:description` suggested at 80 characters or fewer; `og:url` should be the canonical URL without session or tracking parameters; `og:image` must be an absolute URL. — [Meta: WhatsApp link previews](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/)
- Image limits: under 600 KB, at least 300 px wide, aspect ratio (width to height) 4:1 or less. The `<head>` containing the tags must appear within the first 300 KB of the HTML (fetched). — [Meta: WhatsApp link previews](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/)
- Display: title in bold, up to 2 lines; description up to 1-2 lines. WhatsApp fetches with an HTTP GET using the user agent `WhatsApp/2.x.x.x A|I|N` (Android, iOS, web) and sends Accept-Language in the recipient's language, so content can be localised. Preview generation is best effort and not guaranteed (fetched). — [Meta: WhatsApp link previews](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/)
- Verification per Meta: if no preview appears above the composer within 10 seconds, recheck all requirements; if it appears but not in large size, recheck the image requirements (fetched). — [Meta: WhatsApp link previews](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/)
- 1200 x 630 px (about 1.91:1) is the usual cross-platform Open Graph size, a practical default rather than a rule; Facebook says images smaller than 600 x 315 display much smaller (snippets). — [Screenhance: OG image size guide 2026](https://screenhance.com/blog/og-image-size-guide); [Meta: sharing images for webmasters](https://developers.facebook.com/documentation/sharing/webmasters/images)
- A forum report claims a stricter limit of about 300 KB for WhatsApp images (user report; conflicts with Meta's 600 KB). — [Flarum discussion](https://discuss.flarum.org/d/39207/5); contradicted by [Meta: WhatsApp link previews](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/)

**Load targets and poster strategy**
- LCP of 2.5 seconds or less is the "good" threshold (snippet). — [Chromium blog: the science behind Web Vitals](https://blog.chromium.org/2020/05/the-science-behind-web-vitals.html)
- web.dev: a video's poster image can be the LCP element; raise its priority with a preload hint plus `fetchpriority="high"`; do not lazy-load a video that is the LCP element, because that delays both the poster and the video data (snippets). — [web.dev: video performance](https://web.dev/learn/performance/video-performance); [web.dev: lazy loading video](https://web.dev/articles/lazy-loading-video)
- Chrome guidance: use `fetchpriority="high"` on at most one or two critical preloads so the boost is not diluted (snippet). — [Chrome for Developers: optimize preload priority](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/optimize-preload-priority)
- For videos below the fold, use `preload="none"` with a poster so nothing downloads until needed (snippet). — [web.dev: lazy loading video](https://web.dev/articles/lazy-loading-video)
- Inline autoplay on iOS requires the video to be muted and marked `playsinline`; autoplaying videos start only when visible on screen (WebKit policy, originally 2016; snippet). — [WebKit: new video policies for iOS](https://webkit.org/blog/6784/new-video-policies-for-ios/)
- One guide says mobile webviews block autoplay unless the video is muted, `playsinline` and in a format the webview supports, and that third-party embeds sometimes refuse to autoplay in webviews, making self-hosted MP4 more dependable (vendor help page about TikTok's webview; snippet). — [link.boo help: video not autoplaying](https://link.boo/help/video-not-autoplaying-in-tiktok)
- Google (2016): 53% of mobile visits are abandoned beyond 3 seconds of load (old, cross-industry; snippet). — [Think with Google: mobile page speed](https://business.google.com/aunz/think/marketing-strategies/mobile-page-speed-load-time/)

### Inferences
- Budget the Open Graph image at 1200 x 630, JPEG, well under 300 KB. That satisfies Meta's 600 KB rule and the stricter user-reported limit at once. Put the building and the project name inside the central area, since chat apps may crop.
- Give deep links (a specific floor or unit) their own `og:title`, `og:description` and image, served in the initial HTML. WhatsApp's fetcher reads the HTML response and there is no indication it runs JavaScript, so tags injected client-side in a single-page app are unlikely to be seen; this needs server-side or pre-rendered tags per shareable URL.
- Because WhatsApp sends Accept-Language, the preview could be localised (for example Arabic or Hindi) at low cost.
- A "wow" first three seconds without a loader, assembled from the sourced pieces: the hero is a sharp portrait poster of the tower that is the LCP element and is preloaded; the project name and one line of text paint with it; the muted inline film starts over the poster once enough has buffered; Three.js, the dollhouse, plan images and chat load after first paint or on first interaction. The poster should be the first frame of the film so the hand-off is invisible.
- Skeletons suit data panels (unit list, availability). For imagery, a real low-weight poster or blurred placeholder reads as more premium than grey blocks. This is a design judgement; no source compared them.

### Gaps
- No source was found that measures what makes a strong first impression on property sites specifically, or that compares loader, skeleton and poster-first approaches on perceived quality.
- WhatsApp's in-app browser engine versions, cache behaviour and autoplay settings are undocumented in what was found; real-device testing on iOS and Android is required.
- Whether WhatsApp's link fetcher executes JavaScript was not stated in Meta's documentation; the assumption that it does not is an inference.
- The "Pitfalls of In-App Browsers" article (Frontend Masters) could not be opened because of chained redirects, so its detail on in-app browser breakage is missing. — [Frontend Masters blog](https://frontendmasters.com/blog/?p=3008)

## 8. Accessibility and reduced-motion expectations on mobile

### Takeaway
Scroll-triggered motion and parallax are explicitly named by W3C as non-essential animation that users must be able to switch off (Level AAA), and `prefers-reduced-motion` is the accepted mechanism in both CSS and JavaScript. For interactive plans, the binding requirements are 24 px minimum targets with an equivalent alternative (Level AA), a visible Close and working Back on overlays, and a readable list alternative to the graphic.

### Cited Findings
- WCAG SC 2.3.3 Animation from Interactions is Level AAA; its Understanding document names parallax scrolling as non-essential animation and lists the CSS `prefers-reduced-motion` query (technique C39) and a JavaScript equivalent (SCR40) as sufficient techniques (snippet). — [W3C: Understanding SC 2.3.3](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions); [W3C technique C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39)
- WebKit's guidance for vestibular triggers covers multi-speed and multi-directional movement, not only parallax, and suggests serving a variant without scroll-triggered offsets to reduced-motion users (2017; snippet). — [WebKit: responsive design for motion](https://webkit.org/blog/7551/responsive-design-for-motion/)
- web.dev: use `@media (prefers-reduced-motion: reduce)` to disable or swap animations; for script-driven effects check `matchMedia`, skip the animation or apply the end state, and listen for changes to the setting (snippet). — [web.dev: animation and motion](https://web.dev/learn/accessibility/motion)
- Essential motion (for example progress indication) is exempt and can be given a subtler form; decorative parallax should be removed under reduced motion (snippet). — [W3C: Understanding SC 2.3.3](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions)
- On iOS the setting is under Settings > Accessibility > Motion (sources differ slightly on the exact path) (snippet). — [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- WCAG 2.2 SC 2.5.8 (AA): targets at least 24 x 24 CSS px, with spacing, equivalent, inline and essential exceptions; authors of dense interactive graphics are encouraged to provide equivalent functionality by other means (fetched). — [W3C: Understanding SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)
- NN/g: a Close button on sheets also supports screen-reader and keyboard access; swipe-down alone is not enough and can clash with system gestures (fetched). — [NN/g: Bottom sheets](https://www.nngroup.com/articles/bottom-sheet/)
- Framer's selector pairs the plan with "Keyboard controls and a readable property list" as another way to explore (fetched). — [Framer Marketplace: Floor Plan Selector](https://www.framer.com/marketplace/components/floor-plan-selector/)
- Awwwards Dev Award accessibility scores for two 2026 property winners are both 7.20 out of 10 (fetched). — [Awwwards: Sobha Privy Collection](https://www.awwwards.com/sites/sobha-privy-collection); [Awwwards: ERA Residence](https://www.awwwards.com/sites/era-residence)

### Inferences
- For a scroll-scrubbed film, the reduced-motion version should show a still (or a short sequence of stills that cross-fade) with the same text, not a scrubbing video; the drag-to-look 3D view is user-initiated and can stay, but any automatic camera drift should stop.
- The same simplified path can double as the low-power and slow-connection path (Data Saver, low battery, weak devices), so building it once serves three audiences. This is a design inference; no source ties them together.
- Text zoom matters on phones: many users raise the system font size. Layouts built around 10 px fixed labels and full-screen overlays tend to break at 130-200% text size; labels should use relative units and containers should be allowed to grow. General accessibility practice; not sourced in this research.
- SVG unit outlines need accessible names (for example "Unit 1204, 2 bedroom, 1,180 sq ft, available") and status must not be conveyed by colour alone; a text status in the list and sheet covers both.

### Gaps
- No data was found on the share of mobile users with Reduce Motion enabled.
- No accessibility audit of a named property unit selector was found, and no UAE- or India-specific legal accessibility requirement for private developer websites was researched.
- WCAG contrast thresholds for text over moving imagery were not retrieved in this research; only Material's scrim guidance was captured.
