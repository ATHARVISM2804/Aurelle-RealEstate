# Making long, pinned, scroll-driven pages smooth on phones (state as of December 2026)

Notes on method: about 40 searches and page fetches on 4 Dec 2026. Items marked "(snippet only)" come from search-result summaries where the page itself could not be opened (403/404) and should be treated as weaker. Items marked "(older)" predate 2025 and may be outdated. Library versions seen in the live docs: GSAP docs selector shows v3.15; the Lenis README install snippets reference lenis@1.3.30.

## 1. GSAP ScrollTrigger on mobile: pinning, scrubbing, address-bar jitter

### Takeaway
GSAP's own position is that there is no complete fix for iOS scroll jitter: the root cause is that the browser scrolls and repaints on a separate thread before JavaScript can apply a pin or scrub update. `ignoreMobileResize: true` is the confirmed fix for address-bar "stalls/jumps"; `normalizeScroll` removes thread-mismatch jitter but is experimental, cannot stop the address bar on portrait iPhones, and some users found it made iOS scrolling unusable.

### Cited Findings
- `anticipatePin` exists because "If you pin large sections/panels you may notice what looks like a slight delay in pinning when you scroll quickly"; most browsers handle scroll repaints on a separate thread, so a pinned section can flash for about 1/60 s. — [GSAP ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- `pinType`: "by default, `position: fixed` is used for pinning only if the scroller is the `<body>`"; with any other scroller ScrollTrigger "never uses `position: fixed` ... so it uses pure transforms". — [GSAP ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- Docs FAQ on "Why not just use transforms and avoid `position: fixed`?": "Many browsers don't render consistently using that technique" because "scroll repaints are handled on a different thread in most modern browsers". — [GSAP ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- An ancestor with a `transform` or `will-change` breaks `position: fixed` pinning ("browsers treat it just like having a transform applied, breaking `position: fixed` elements"; "It's a browser thing, not a ScrollTrigger thing"). — [GSAP ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- Numeric `scrub` is "The amount of time (in seconds) that the playhead should take to 'catch up'". No mobile-specific value is recommended in the docs. — [GSAP ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- `pinSpacing`: "By default, padding will be added to the bottom ... to push other elements down." `pinnedContainer`: "nested pinning is not supported". — [GSAP ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- `ignoreMobileResize` (added in 3.10.0): "if `true`, vertical resizes (of 25% of the viewport height) on touch-only devices won't trigger a ScrollTrigger.refresh()", "avoiding the jumps that can happen when the start/end values are recalculated". The page does not state a default. — [ScrollTrigger.config() docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.config()/)
- `syncInterval`: "by default, ScrollTrigger checks the scroll position every 200ms"; `limitCallbacks` default is `false`. — [ScrollTrigger.config() docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.config()/)
- `normalizeScroll()` "Forces scrolling to be done on the JavaScript thread"; it targets (a) address-bar show/hide resizing the viewport, (b) pin jitter where the browser repaints "as if the page was scrolled past the point of the pinning" before JS applies the pin, (c) iOS Safari mis-reporting scroll position and touch coordinates (ScrollTrigger skips every other `touchmove` on iOS and tracks position itself), (d) inconsistent momentum/overscroll. — [normalizeScroll docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.normalizeScroll()/)
- `normalizeScroll` caveats: marked experimental; on recent iOS in portrait on phones the address bar show/hide is still forced; it gives up control during multi-touch or when the page is zoomed; it is opt-in "because ScrollTrigger avoids scroll-jacking by default". — [normalizeScroll docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.normalizeScroll()/)
- Forum case (Jan 2024, older): ScrollTrigger sites "stalling" every few scrolls on iPhone; GSAP staff traced it to the Safari address bar resizing the viewport and triggering refresh; `ScrollTrigger.config({ ignoreMobileResize: true })` solved it. Staff: "It's not a silver bullet. iOS has a bunch of major scroll-related bugs." A user reported `normalizeScroll(true)` made iOS scrolling "pretty much a no-go". Staff also said "Most (if not all) mobile browsers keep 100vh consistent regardless of the address bar showing/hiding." — [GSAP forum thread 39457](https://gsap.com/community/forums/topic/39457-persistent-issue-with-gsap-scroll-trigger-on-iphone-in-battery-save-mode/)
- Same thread, a community member (Jul 2025, not staff) fixed residual jitter under `normalizeScroll(true)` by adding `will-change: transform` to the jittering element. — [GSAP forum thread 39457](https://gsap.com/community/forums/topic/39457-persistent-issue-with-gsap-scroll-trigger-on-iphone-in-battery-save-mode/)
- GSAP "common mistakes" list: create ScrollTriggers in scroll order or use `refreshPriority` when pinning; call `ScrollTrigger.refresh()` after images/content load; use function-based values plus `invalidateOnRefresh: true`; `scroll-behavior: smooth` on `html` causes offsets (override with `scroll-behavior: auto !important`); lengthen a scrub by moving `end`, not `duration`. No mobile-specific advice on the page. — [GSAP ScrollTrigger tips and mistakes](https://gsap.com/resources/st-mistakes/)
- A 2026 agency write-up reports that on mobile "the pinning would desync when the address bar collapsed" and advises against a GSAP pin on every card (snippet only; page returned 403). — [Codrops, Building Horeca (10 Jun 2026)](https://tympanus.net/codrops/2026/06/10/building-horeca-advanced-motion-design-in-webflow-without-the-performance-trade-offs/)

### Inferences
- The site already has the two cheapest settings (`ignoreMobileResize`, `anticipatePin: 1`), so remaining lag is unlikely to be a missing ScrollTrigger flag. More likely causes: number and length of pinned/scrubbed sections, paint cost of what is scrubbed, and the scroll-thread vs rAF mismatch described in section 5.
- Check that no ancestor of any pinned element has `transform`, `filter`, `perspective` or `will-change`: per the docs that silently breaks `position: fixed` pinning, which on touch shows up as visible jitter.
- A 0.35 s scrub means scrubbed visuals trail the finger by up to about a third of a second. That hides small frame-time variation but can read as "laggy" on phones where the page itself moves instantly under the finger. A/B on a real phone against `scrub: true` and against a shorter value (about 0.1 to 0.2 s). GSAP publishes no recommended number.
- `normalizeScroll` should not be stacked on top of another library that also owns scroll input; treat it as an either/or experiment on a real iPhone, not a default.

### Gaps
- No GSAP documentation or staff statement was found giving recommended mobile `scrub` values, a maximum number of pins, or guidance on combining `normalizeScroll` with Lenis.
- The specific forum thread on touch pin jitter in Safari (topic 35157) returned 404, so staff wording on `pinType: "fixed"` vs `"transform"` on touch could not be quoted.
- Whether `ignoreMobileResize` became default-on for touch devices in 3.13 to 3.15 is unconfirmed (staff floated the idea in Jan 2024; the docs page states no default).

## 2. Lenis on touch devices

### Takeaway
With default settings (`syncTouch: false`) Lenis smooths wheel input only and leaves finger scrolling native, so on phones it adds little beyond its per-frame loop; the maintainers document Safari frame caps and `syncTouch` instability on old iOS as known limitations. Agencies writing in 2026 report turning Lenis off on phones.

### Cited Findings
- Defaults: `lerp: 0.1`, `duration: 1.2` (ignored when `lerp` is set), `smoothWheel: true`, `syncTouch: false`, `syncTouchLerp: 0.075`, `touchInertiaExponent: 1.7`, `touchMultiplier: 1`, `autoRaf: false`, `overscroll: true`, `autoResize: true`, `respectReducedMotion: true`. — [Lenis README](https://github.com/darkroomengineering/lenis/blob/main/README.md)
- `syncTouch`: "Mimic touch device scroll while allowing scroll sync (can be unstable on iOS<16)." — [Lenis README](https://github.com/darkroomengineering/lenis/blob/main/README.md)
- The `scrollTo` lock note describes the default touch path as native: "It can't stop a native touch scroll that is already under way (touch without `syncTouch`): the finger then wins". — [Lenis README (raw)](https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md)
- Stated limitations: "capped to 60fps on Safari and 30fps on low power mode"; "touch events may behave unexpectedly when `syncTouch` is enabled on iOS < 16"; "position fixed seems to lag on MacOS Safari pre-M1"; no CSS scroll-snap support; smoothing stops over iframes. — [Lenis README (raw)](https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md)
- Lenis "Runs on native scroll", wrapping the browser's own scroll "so position: sticky, anchor links, and accessibility keep working". — [Lenis README (raw)](https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md)
- Official GSAP integration: `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add((time) => lenis.raf(time * 1000))`, `gsap.ticker.lagSmoothing(0)`. — [Lenis README](https://github.com/darkroomengineering/lenis/blob/main/README.md)
- `data-lenis-prevent-touch` opts an element out of touch handling; `infinite` mode requires `syncTouch: true` on touch devices. — [Lenis README (raw)](https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md)
- A 2026 agency case study says Lenis was unreliable on phones ("glitchy scroll, jittery sticky sections, pinned elements desyncing from their triggers") and the fix was to turn it off on mobile (snippet only; page returned 403). — [Codrops, Building Horeca (10 Jun 2026)](https://tympanus.net/codrops/2026/06/10/building-horeca-advanced-motion-design-in-webflow-without-the-performance-trade-offs/)
- A Lenis GitHub discussion about mobile performance with GSAP and R3F exists; one report there says enabling `syncTouch` fixed an FPS drop (snippet only, not opened). — [Lenis discussion 431](https://github.com/darkroomengineering/lenis/discussions/431)

### Inferences
- On this site (default touch settings) Lenis is probably not what makes phones lag, because finger scrolling is already native. Not instantiating Lenis on touch-primary devices (`matchMedia('(pointer: coarse)')` or `ScrollTrigger.isTouch === 1`) removes one per-frame callback and one source of desync at no visual cost. ScrollTrigger works on native scroll without it.
- Do not enable `syncTouch` to "fix" phones: it moves touch scrolling onto the main thread, which is then subject to Safari's 60 fps cap and 30 fps Low Power Mode cap, and is the mode the maintainers flag as unstable on older iOS.
- `gsap.ticker.lagSmoothing(0)` (part of the Lenis recipe) disables GSAP's protection against long frames; if Lenis is removed on phones, the default lag smoothing can be restored there.

### Gaps
- No explicit maintainer statement "disable Lenis on phones" was found; the README only implies native touch by default. The wording above is an inference from the options table and lock note.
- Lenis changelog between 1.3.0 and 1.3.30 was not reviewed for touch-related fixes.

## 3. Viewport units and safe areas

### Takeaway
`100vh` on mobile Safari and Chrome equals the large viewport, so it is stable but its bottom edge sits under the toolbar when the toolbar is showing; `dvh` changes while scrolling and is throttled, so it is the wrong unit for pinned sections. In some in-app browsers every unit behaves like `dvh`, which reflows `100vh` sections whenever the toolbar moves.

### Cited Findings
- Definitions: large viewport = UA toolbars retracted; small viewport = toolbars expanded; dynamic viewport moves between them and `dvh` is "clamped between their `lv*` and `sv*` counterparts". — [web.dev, large/small/dynamic viewport units](https://web.dev/blog/viewport-units)
- "Although the viewport size can change, the `vw` and `vh` sizes do not. As a result, elements sized to be `100vh` tall will bleed out of the viewport." — [web.dev viewport units](https://web.dev/blog/viewport-units)
- `dvh` caveats: "The values for the dynamic viewport do not update at 60fps. In all browsers updating is throttled as the UA UI expands or retracts. Some browsers even debounce updating entirely depending on the gesture". — [web.dev viewport units](https://web.dev/blog/viewport-units)
- Support: Chrome 108, Edge 108, Firefox 101, Safari 15.4. The on-screen keyboard is not part of the UA UI and does not change these units. — [web.dev viewport units](https://web.dev/blog/viewport-units)
- In the Facebook in-app browser, `100vh`, `100svh`, `100lvh` and `100dvh` all resolve to the current visible height (all behave like `dvh`), and because `100vh` is dynamic "it causes reflow when the user changes scroll direction". Cause: apps using WKWebView must set viewport insets themselves (`setMinimumViewportInset(_:maximumViewportInset:)`) and many do not. Filed Apr 2023, status still NEW, last modified 21 Oct 2026. — [WebKit bug 255852](https://bugs.webkit.org/show_bug.cgi?id=255852)
- Safari 26.0 (15 Sep 2025): "Fixed `lvh` and `vh` viewport units getting incorrectly sized relative to the small viewport in SFSafariViewController." — [WebKit features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- iOS 26's floating bottom toolbar caused reports of `position: fixed; bottom: 0` elements and `100dvh` overlays leaving a gap or being clipped. — [Apple developer forum thread 800125](https://developer.apple.com/forums/thread/800125); [Apple developer forum thread 803987](https://developer.apple.com/forums/thread/803987)
- Safari 26.1 (3 Nov 2025): "Fixed a bottom gap appearing on layouts with viewport-sized fixed containers on iOS." — [Safari 26.1 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-26_1-release-notes.md)
- Safari 26.4 (24 Mar 2026): "Fixed an issue where overconstrained sticky elements were not properly adjusting their insets when the sticky box rectangle was larger than the viewport." — [Safari 26.4 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-26_4-release-notes.md)

### Inferences
- For pinned full-screen sections use `height: 100svh` with `100vh` as the fallback line before it. `svh` never changes during scroll in conforming browsers, so pin positions stay valid and nothing important hides under the toolbar. Use `lvh` only for decorative backgrounds that should bleed behind the toolbar. Avoid `dvh` on anything pinned or scrubbed.
- In-app browsers that treat every unit as dynamic will still resize sections as the toolbar moves. `ignoreMobileResize` stops the ScrollTrigger refresh but not the CSS reflow. A defensive option is to measure `window.innerHeight` once at load and on orientation change and set a CSS custom property in px for pinned heights (unverified against a source; needs device testing).
- Pin durations expressed as multiples of the viewport (9 and 18 viewport heights) shrink in absolute pixels with `svh` on phones, which also shortens the scroll distance slightly.

### Gaps
- Safe-area insets (`env(safe-area-inset-*)`, `viewport-fit=cover`) were not researched from a primary source in this pass; no cited guidance is offered.
- No source confirmed how Instagram's or WhatsApp's in-app browsers size viewport units in late 2026; the WebKit bug names Facebook only.
- Android Chrome and Android WebView behaviour for `vh` under a collapsing toolbar was not separately verified.

## 4. Native CSS scroll-driven animations and `position: sticky` instead of JS pinning

### Takeaway
By late 2026 `animation-timeline` works in Chrome (115+) and Safari (26.0+, September 2025), and Safari has run scroll-driven animations on a separate thread since 26.4 (March 2026); Firefox status is unclear. This is now a realistic replacement for JS scrubbing of simple transform/opacity effects on phones, with a JS or static fallback for iOS 18 and earlier.

### Cited Findings
- caniuse lists `animation-timeline` support from Chrome 115, Safari 26.0, Safari iOS 26.0, Samsung Internet 23, with 90.07% global usage. — [caniuse animation-timeline](https://caniuse.com/mdn-css_properties_animation-timeline)
- Safari 26.0 shipped scroll-driven animations on 15 Sep 2025 (`animation-timeline: view()`, `animation-range`), with a fix so they "animate correctly" on pages using `requestAnimationFrame`. — [WebKit features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- Safari 26.4 (iOS 26.4, 24 Mar 2026): "Added support for threaded scroll-driven animations, improving performance." — [Safari 26.4 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-26_4-release-notes.md)
- Safari 26.5 fixed named scroll timeline ranges, `animation-play-state` pausing, and wrong view-timeline progress near 0% and 100% (snippet only). — [WebKit features for Safari 26.5](https://webkit.org/?p=17938)
- Chrome: classic scroll-linked JS runs on the main thread and "Main thread animations are subject to jank"; scrolling "is performed on a separate thread and therefore delivers scroll events asynchronously"; in a heavy-JS test "the CSS version is completely unaffected by the heavy JavaScript work"; gains "available from Chrome 116". No numeric figures are given. — [Chrome for Developers, scroll animation performance case study](https://developer.chrome.com/blog/scroll-animation-performance-case-study)
- Mozilla: scroll listeners run on the main thread, and "in many cases, scroll-linked effects can be reimplemented using CSS and made to run on the compositor thread" (snippet only). — [Firefox source docs, scroll-linked effects](https://firefox-source-docs.mozilla.org/performance/scroll-linked_effects.html)
- Firefox: MDN's experimental-features page lists scroll-driven animations as enabled by default in Nightly 136 only, with `timeline-scope` and `animation-range` not yet supported (snippet only). — [MDN, Experimental features in Firefox](https://developer.mozilla.org/Firefox/Experimental_features); the caniuse fetch above returned "Firefox 159 / Firefox Android 161", which conflicts and could not be reconciled. — [caniuse animation-timeline](https://caniuse.com/mdn-css_properties_animation-timeline)
- Lenis wraps native scroll "so position: sticky ... keep working". — [Lenis README (raw)](https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md)
- Chrome on Android cut the frequency of janky scrolls by 48% between 2023 and 2026 by moving input handling off the browser main thread onto the Viz compositor thread ("Input Vizard") (published 23 Jul 2026). — [Chromium blog, halving scroll jank on Android](https://blog.google/chromium/smoother-scrolling-how-we-halved-scroll-jank-in-chrome-on-android/)

### Inferences
- `position: sticky` pins are resolved by the browser's scroll machinery, so a sticky "stage" inside a tall wrapper cannot flash or desync the way a JS pin can. Replacing ScrollTrigger pins with sticky wrappers and keeping ScrollTrigger only for the scrub (`pin: false`) removes the pin-jitter class of bug on every phone, including old iOS.
- Moving simple scrubbed effects (fades, translates, scale, progress bars) to `animation-timeline: view()` or `scroll()` takes them off the main thread on Chrome Android and on iOS 26.4+. Complex sequenced timelines, SplitText staggers and canvas frame sequences still need JS.
- In-app browsers on iOS use the system WebKit, so support there should follow the iOS version (26.0+ supported, 26.4+ threaded); not confirmed by a source.
- Use `@supports (animation-timeline: view())` to branch; on unsupported browsers fall back to the JS version or to a static layout.

### Gaps
- No published benchmark was found comparing sticky plus CSS scroll timelines against GSAP pin plus scrub on phones.
- Which properties stay off the main thread (commonly stated as transform and opacity only) was not confirmed from a fetched primary source.
- Firefox release-channel status in December 2026 is unresolved (sources conflict). Firefox is a small share of phone traffic but should be checked on MDN before relying on it.
- Share of iPhone users still on iOS 18 or earlier in December 2026 was not researched; it determines how much the fallback path matters.

## 5. iOS specifics: Low Power Mode, 120 Hz, memory, canvas, in-app browsers

### Takeaway
On iPhones, JavaScript-driven animation runs at most 60 fps and at 30 fps in Low Power Mode, with no way to detect that mode by media query; these are deliberate WebKit policies. Memory kills (silent tab reloads) happen around 1.5 to 2 GB per page process, and in-app browsers add viewport-unit bugs and cannot be inspected.

### Cited Findings
- WebKit engineers state that throttling `requestAnimationFrame` to 30 fps in Low Power Mode is intentional; the higher rate on iOS 13 was a bug (2020, older but still cited by Lenis in 2026). — [WebKit bug 215745](https://bugs.webkit.org/show_bug.cgi?id=215745)
- Lenis maintainers: scroll smoothing is "capped to 60fps on Safari and 30fps on low power mode". — [Lenis README (raw)](https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md)
- GSAP staff (Jan 2024, older): in Low Power Mode the rate "is reduced to around 30Hz", scrubbed animations are expected to be affected, and "It's unfortunate there's not a media query for low power mode." — [GSAP forum thread 39457](https://gsap.com/community/forums/topic/39457-persistent-issue-with-gsap-scroll-trigger-on-iphone-in-battery-save-mode/)
- CSS `linear()` and Web Animations API animations are also capped at 30 fps in Low Power Mode and 60 fps on 120 Hz iPhone Pro/iPad Pro screens (snippet only). — [WebKit bug 281429](https://www2.webkit.org/show_bug.cgi?id=281429)
- Safari is locked to 60 fps page rendering by default on ProMotion devices; users can lift it by turning off the "Prefer Page Rendering Updates near 60fps" feature flag (Settings > Safari > Advanced > Feature Flags). — [MacRumors how-to](https://www.macrumors.com/how-to/enable-smoother-120hz-browsing-in-safari/); long-standing request at [WebKit bug 173434](https://bugs.webkit.org/show_bug.cgi?id=173434)
- That flag affects Safari only, "not hybrid apps using WKWebView" (bug report, snippet only). — [WebKit bug 272226](https://bugs.webkit.org/show_bug.cgi?id=272226)
- Memory: a WebKit engineer describes a soft limit of "around 1.5GB" per WebContent process on iPhone, lower on models with less RAM, after which the process can be killed by jetsam (snippet only; attribution to this thread is from a search summary). — [WebKit bug 277848](https://bugs.webkit.org/show_bug.cgi?id=277848)
- A 2026 developer report describes a WebContent process killed at an "ActiveHard 2048 MB" limit on an iPhone 17 Pro with 12 GB RAM, with iPads getting a larger budget (user observation, snippet only). — [Apple developer forum thread 823061](https://developer.apple.com/forums/thread/823061)
- WebGL/texture-heavy pages on iOS 26 can hit reload loops after a memory kill (snippet only). — [three.js forum, memory limit crash on iOS 26](https://discourse.threejs.org/t/memory-limit-crash-on-ios-26/86978)
- Canvas: Safari cannot handle a canvas with more than 16,777,216 pixels (2022, older); total canvas memory cap was 384 MB on iOS 15, lower earlier. — [pqina, Canvas area exceeds the maximum limit](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/); [pqina, Total canvas memory use exceeds the maximum limit](https://www.pqina.nl/blog/total-canvas-memory-use-exceeds-the-maximum-limit/)
- A March 2024 WebKit bug proposes raising the iOS canvas limit from 4096 x 4096 to 8192 x 8192; whether it shipped is unconfirmed. — [WebKit bug 271002](https://bugs.webkit.org/show_bug.cgi?id=271002)
- In-app browsers: viewport units are often wrong in WKWebView-based browsers (Facebook named). — [WebKit bug 255852](https://bugs.webkit.org/show_bug.cgi?id=255852)
- WhatsApp: an in-app browser for qualifying business links rolled out in beta in 2025; links in free-form messages "will continue to open in the phone's default browser". — [Wati help article](https://support.wati.io/en/articles/12867737-meta-introduces-in-app-browser-iab-experience-for-whatsapp); [WABetaInfo](https://wabetainfo.com/whatsapp-is-testing-an-in-app-browser-for-chats-on-ios/)
- October 2026: WhatsApp is developing an optional in-app browser for any chat link on iPhone; seen in a TestFlight build, not yet released, no Android word. — [9to5Mac (19 Oct 2026)](https://9to5mac.com/2026/10/19/whatsapp-may-soon-let-iphone-users-open-any-link-in-an-in-app-browser/); [MacRumors (21 Oct 2026)](https://macrumors.com/2026/10/21/whatsapp-developing-browser-for-chat-links)

### Inferences
- On a ProMotion iPhone the page content scrolls natively while rAF-driven scrub and transform updates arrive at 60 fps (30 fps in Low Power Mode). Anything positioned by JavaScript relative to scrolling content therefore visibly stutters; sticky positioning and threaded CSS scroll timelines avoid this. This mismatch, plus Low Power Mode (commonly on when battery is low), is a plausible main cause of "it lags on phones" reports. The native 120 Hz scroll rate itself was not confirmed from a source.
- Design for 30 fps: a scrubbed film must still read acceptably at half frame rate. Prefer fewer, larger moves over many small simultaneous ones, and avoid animating layout properties, large blurs or filters during scroll.
- Film sections built from image sequences are the main memory risk. Decoded frames cost width x height x 4 bytes regardless of file size, so cap phone frame resolution and count, draw to one canvas no larger than CSS size times a device-pixel-ratio capped at about 2, and release frames from sections that have been passed.
- As of December 2026 a link tapped in an ordinary WhatsApp chat most likely opens in the phone's default browser (Safari or Chrome), not a webview, but this is changing on iPhone. Test matrix: iOS Safari, Android Chrome, plus Instagram and Facebook in-app browsers, plus the WhatsApp in-app browser once it ships.

### Gaps
- Apple publishes no official per-tab memory figure; the numbers above are from bug threads and forum posts.
- Whether iOS 26 or 27 changed the default 60 fps cap in Safari could not be confirmed; the latest material found (2026 blog posts) says the flag is still on by default.
- No source was found on frame-rate or JIT differences inside Instagram's or Facebook's in-app browsers in 2026, or on which engine WhatsApp's Android in-app browser uses.
- Current iOS canvas dimension limit (4096 vs 8192) is unconfirmed.

## 6. How long can a pinned scroll section be on a phone

### Takeaway
The only solid research found (Nielsen Norman Group, 2023) says scroll-hijacked sections are tolerated when short and when one or two scroll gestures produce a visible change, that problems are worse on mobile because the same sequence takes longer on a small screen, and it recommends avoiding the pattern on mobile. No source gives a numeric maximum length.

### Cited Findings
- NN/g defines scrolljacking as "a design pattern that changes the speed and, sometimes, the direction of scrolling on a web page" (Sara Paul, 6 Aug 2023, usability-testing study; participant count and devices not stated). — [NN/g, Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/)
- "The smaller mobile screen translates to scrolljacks that are longer in duration"; "Most usability issues observed on desktop were exacerbated on mobile." — [NN/g, Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/)
- "This disorientation was severely exacerbated when scrolljacks were excessively lengthy"; with short ones "users were able to maintain a sense of orientation". Lengthy scrolljacks led some users to think the page or their scrolling was broken. — [NN/g, Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/)
- Tolerated when: short; progressively disclosing relevant information; users see results from one or two scroll interactions; sticky navigation is present; no text has to be read during the effect. — [NN/g, Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/)
- Task-focused users were least patient; one said he would "get severely agitated and just move on". — [NN/g, Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/)
- NN/g recommendations: use it only where it has a functional purpose; test the scroll rate; include normal-scrolling sections; do not change scroll direction; limit text and keep important content out of scrolljacks; use it only below the fold; avoid scrolljacking on mobile because in most cases the benefit does not justify the cost. Collapsed mobile menus made recovery harder. — [NN/g, Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/)
- Practitioner pattern: a portfolio case study uses `gsap.matchMedia()` to build a separate, simpler timeline for mobile where the immersive effect "wouldn't work as well" (snippet only). — [Codrops, Built to Move (29 Jul 2025)](https://tympanus.net/codrops/2025/07/29/built-to-move-a-closer-look-at-the-animations-behind-eduard-bodaks-portfolio/)
- Practitioner pattern: a 2026 agency build disabled smooth scroll on phones and reduced per-card pinning (snippet only). — [Codrops, Building Horeca (10 Jun 2026)](https://tympanus.net/codrops/2026/06/10/building-horeca-advanced-motion-design-in-webflow-without-the-performance-trade-offs/)
- GSAP itself treats scroll hijacking as something to avoid by default: `normalizeScroll` is opt-in "because ScrollTrigger avoids scroll-jacking by default". — [normalizeScroll docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.normalizeScroll()/)

### Inferences
- Pins of 9 and 18 viewport heights are long by the NN/g standard. On a phone each swipe covers roughly one screen or less, so an 18-screen pin is many swipes during which the page appears not to advance, which matches the "is it broken?" reaction NN/g observed. Phones should get substantially shorter pins (for example a third to a half of the desktop length via `gsap.matchMedia()`), or the film should become an autoplaying muted inline video or a short swipeable sequence.
- Every swipe inside a pin should produce an obvious change; a visible progress indicator and a persistent way out (sticky enquiry button, skip link) reduce the disorientation NN/g describes. These two specific aids are inferences, not NN/g recommendations.
- With 15 sections mostly pinned, the page has few "normal scrolling" stretches, which NN/g explicitly recommends including.
- Visitors arriving from a WhatsApp message on a property page are closer to task-focused (price, location, contact) than exploratory, the group NN/g found least tolerant.

### Gaps
- No quantitative study was found on abandonment versus pinned-section length, or on total page scroll length for scroll-told marketing pages on phones.
- Baymard material was not found for this topic.
- Awwwards-level case studies that state explicit desktop-versus-mobile pin lengths were not found; the Codrops items are snippet-level only.

## 7. Measuring scroll jank on real phones

### Takeaway
INP does not measure scrolling, so scroll smoothness has to be judged from frame timing: frames presented within the display interval on real devices, and no long animation frames during scroll. Tools differ by platform, and in-app browsers on iOS generally cannot be inspected.

### Cited Findings
- INP thresholds at the 75th percentile: good is "200 milliseconds or less", poor is "greater than 500 milliseconds". Scrolling, hovering and zooming are "not observed for the purposes of INP"; only taps, clicks and key presses count. — [web.dev, Interaction to Next Paint](https://web.dev/articles/inp)
- A long animation frame is "when a rendering update is delayed beyond 50 milliseconds". Shipped in Chrome 123 (and Edge 123); not supported in Firefox or Safari. Entries expose `duration`, `blockingDuration`, `renderStart`, `styleAndLayoutStart`, and `scripts[]` with `sourceURL`, `invoker`, `forcedStyleAndLayoutDuration`. Observe with `new PerformanceObserver(cb).observe({ type: 'long-animation-frame', buffered: true })`. — [Chrome for Developers, Long Animation Frames API](https://developer.chrome.com/docs/web-platform/long-animation-frames)
- Chrome's definition of scroll jank: a frame with an updated scroll position is not shown on time, so the old position repeats for a full refresh cycle (about 16.7 ms at 60 Hz); "consistency is the real key". The Chrome team measures it with Perfetto traces of the input-to-display pipeline. — [Chromium blog, halving scroll jank on Android](https://blog.google/chromium/smoother-scrolling-how-we-halved-scroll-jank-in-chrome-on-android/)
- Safari Web Inspector on a real iPhone: enable Settings > Safari > Advanced > Web Inspector, connect to a Mac, then use Safari's Develop menu. WKWebView content in third-party apps is not inspectable unless the app sets `isInspectable = true` (default `false`, iOS 16.4+). — [WebKit blog, Enabling the inspection of web content in apps (2023)](https://webkit.org/blog/13936/enabling-the-inspection-of-web-content-in-apps/)
- Safari 26.4 Web Inspector added "actual composited layer snapshots in the 3D Layers view". — [Safari 26.4 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-26_4-release-notes.md)
- GSAP's debugging advice: "it's helpful to get things working without ScrollTrigger/any scroll effects" first. — [GSAP ScrollTrigger tips and mistakes](https://gsap.com/resources/st-mistakes/)

### Inferences
- Suggested targets (derived, not from a published standard): scripting plus style plus paint per scroll frame well under 16.7 ms on a mid-range Android phone at 60 Hz; still coherent at 33 ms frames (iOS Low Power Mode); zero `long-animation-frame` entries while scrolling through any pinned section on Chrome Android; INP at or under 200 ms for taps on navigation and calls to action; no tab reload after scrolling the full page twice on an older iPhone.
- Field measurement: ship a small `long-animation-frame` observer on Chrome Android that records the worst frames and the ScrollTrigger section active at the time; `forcedStyleAndLayoutDuration` in `scripts[]` exposes layout thrash inside scroll callbacks. iOS has no equivalent API, so iOS needs lab testing with Web Inspector Timelines and the Layers view.
- Because in-app webviews on iOS cannot be inspected, test them by behaviour (screen recording) and add an on-page debug overlay (frame-time counter, `innerHeight`, measured `100vh`/`100svh`) behind a query-string flag.
- Always test iPhone with Low Power Mode both off and on, and with the address bar both expanded and collapsed.

### Gaps
- Chrome DevTools remote debugging (`chrome://inspect`, Performance panel, CPU throttling) was not fetched in this pass; standard documentation is at developer.chrome.com/docs/devtools/remote-debugging and was not verified here.
- No official numeric "smooth scroll" target (for example a percentage of dropped frames) from Google or Apple was found for web pages.
- The Safari Web Inspector Timelines workflow for frame analysis was not verified against current documentation.

## 8. Mobile presentation basics that affect perceived quality

### Takeaway
"Not optimised for mobile" is as likely to be about presentation as frame rate: 10 px labels are below every guideline found, touch targets should be 44 to 48 px, and a single 860 px breakpoint treats a 360 px phone the same as a small tablet. Layer promotion, image bytes and font loading are the remaining controllable costs.

### Cited Findings
- WCAG 2.2 SC 2.5.8 (AA) sets a minimum pointer target of 24 x 24 CSS px, with spacing and inline exceptions. — [W3C, Understanding Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- The enhanced level (SC 2.5.5, AAA) is 44 x 44 CSS px; Apple's guideline is 44 x 44 pt and Material Design's is 48 x 48 dp. — [Smashing Magazine, minimum WCAG-conformant interactive element size (2024)](https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/)
- US government mobile guidance recommends 16 px body text and says text smaller than 12 points may be challenging to read on mobile. — [Digital.gov mobile principles](https://digital.gov/guides/mobile-principles/tap-targets)
- The 16 px body-text norm is practitioner advocacy based on reading distance, not a controlled study (2011, older). — [Smashing Magazine, 16 pixels for body copy](https://www.smashingmagazine.com/2011/10/07/16-pixels-body-copy-anything-less-costly-mistake/)
- Grip research: of 1,300+ observed people touching phone screens, 49% held one-handed, 36% cradled, 15% two-handed (2013, older; the author later revised his guidelines). — [UXmatters, How do users really hold mobile devices?](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)
- Later summary of the same research: people look at and touch the centre of the screen most accurately, corners are least accurate, and the classic "thumb zone" map is now considered outdated. — [Addy Osmani, Modern touch-friendly design](https://addyosmani.com/blog/touch-friendly-design/)
- `will-change`: "Use the `will-change` property as a last resort ... Don't use it to anticipate performance problems"; "Excessive use of `will-change` will result in excessive memory use and will cause more complex rendering"; it applies to the whole subtree; best practice is to switch it on and off in script around the change. — [MDN, will-change](https://developer.mozilla.org/en-US/docs/Web/CSS/will-change)
- `will-change` or `transform` on an ancestor also breaks `position: fixed` pinning. — [GSAP ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- Images: width-descriptor `srcset` requires a `sizes` attribute; cap candidates so phones are not sent more pixels than needed ("limited to image-500.jpg or image-1000.jpg, even on devices with a DPR of 3"); WebP is supported in all modern browsers and AVIF compresses better; `loading="lazy"` defers offscreen images; `decoding="async"` matters mainly for very large images. — [web.dev, Learn Performance: image performance](https://web.dev/learn/performance/image-performance)
- Safari 26.4 added `min()`, `max()` and `clamp()` support in the `sizes` attribute, and "Improved drop-shadow and blur effects rendering performance". — [Safari 26.4 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-26_4-release-notes.md)
- Fonts: Chromium and Firefox block text up to 3 s for an unloaded web font and Safari blocks indefinitely; `font-display: optional` is "the most performant approach"; with `swap`, deliver the font early to avoid layout shift; use WOFF2 only; subset; preload only the most important font; use `size-adjust` on fallbacks to cut layout shift. — [web.dev, Best practices for fonts](https://web.dev/articles/font-best-practices)
- Late content changes need `ScrollTrigger.refresh()`, so font swaps and late images shift pin positions unless handled. — [GSAP ScrollTrigger tips and mistakes](https://gsap.com/resources/st-mistakes/)

### Inferences
- Raise the 10 px uppercase labels to at least 12 px (preferably 12 to 13 px with letter-spacing) and keep body copy at 16 px or more on phones.
- Give links, navigation and calls to action a 44 to 48 px hit area; place the primary action in the lower-centre of the screen where it is reachable in a one-handed grip, clear of the iOS 26 floating toolbar.
- Add phone-specific breakpoints or fluid `clamp()` sizing around 360 to 430 px in addition to the single 860 px breakpoint.
- SplitText plus late-loading web fonts is a known interaction risk: split after `document.fonts.ready` and refresh ScrollTrigger afterwards so line breaks and pin positions are computed with final metrics.
- Keep the number of simultaneously promoted layers small: apply `will-change` only to the element being scrubbed in the active section and remove it on leave. Full-screen layers at 3x device pixel ratio cost tens of megabytes each, which compounds the iOS memory limits in section 5 (the per-layer figure is arithmetic, not from a source).

### Gaps
- No source gave a hard number for the maximum composited layers or GPU memory on current phones.
- No readability study specific to small uppercase letter-spaced labels on phone screens was found.
- Guidance on not lazy-loading the hero image, `fetchpriority="high"` and explicit `width`/`height` attributes was not present on the fetched web.dev page and is not cited here.
- Apple Human Interface Guidelines and Material Design pages were not fetched directly; their figures come via the Smashing Magazine article.
