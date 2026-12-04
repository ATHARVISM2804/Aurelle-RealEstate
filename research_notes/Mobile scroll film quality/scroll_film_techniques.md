# Scroll-scrubbed film playback on mobile browsers: delivery techniques (state as of December 2026)

Reading notes for the report writer:

- "Possibly outdated" marks any source older than 2024.
- "Snippet only" marks a fact taken from a search-result summary where the page itself could not be opened (HTTP 403/404) or was not opened.
- Most published "phone" benchmarks found are desktop Chrome with CPU throttling, not real phones. This is flagged at each use. No source found tested iOS Safari on a real device with numbers for 2026.
- Figures about the site's own current setup (57 KB frames, 180 and 448 frames, 1280x720, 333x720 visible crop) come from the assignment brief, not from web sources. Arithmetic built on them is listed under Inferences.

## 1. Image frame sequences on canvas: what the best implementations do

### Takeaway
A preloaded image sequence drawn to one canvas is still the most widely recommended technique for phones, but published guidance puts a phone sequence at roughly 60-150 frames at about 960-1280 px wide, far below the 180 and 448 frames the site ships now. Apple generates separate small, medium and large sequences per breakpoint and, at least historically, served a single fallback image instead of the sequence on some mobile devices.

### Cited Findings
- Apple's AirPods Pro hero sequence used 148 JPEG frames named `0001.jpg` onwards, served from a path containing a size tier (`.../anim/sequence/large/01-hero-lightpass/NNNN.jpg`); the article author gives about 31 KB per image. Possibly outdated (May 2020). — [CSS-Tricks](https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/)
- The same article says Apple chose to load a single fallback image instead of the full sequence on some devices, and that the AirPods Pro page on mobile over slow 3G transferred 347 KB of 2.6 MB. It also shows a page with several such sequences costing 1,609 requests and 55.8 MB. Possibly outdated (2020). — [CSS-Tricks](https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/)
- Apple's "Flow" system (reverse-engineered by one author, not confirmed by Apple) ships keyframes plus diff frames as JPEG sequences with a JSON manifest, rebuilds frames on the client (sometimes in a Web Worker) and draws them as WebGL textures. Flow sequences are produced in small, medium and large sizes per breakpoint, each with its own manifest and images. The author observed that Flow on mobile appeared limited to Safari on iOS, and that the CPU-heavy reconstruction appears limited to more powerful devices. No frame counts, sizes or savings are given. Possibly outdated (August 2023), single-author analysis. — [Graydon Pleasants](https://graydonpleasants.com/posts/flow-apples-secret-weapon/)
- A scroll-sequence vendor's October 2026 guidance: desktop about 100-150 frames at 1400-1920 px wide; mobile about 60-80 frames (or every second desktop frame) at about 960 px wide; JPG or AVIF at about q80 on desktop, JPG on mobile; draw only when the frame index changes; cap canvas DPR at 2 on mobile. It recommends separate size tiers (960, 1280, 1920 px) matched to screen and container width, and contrasts an "800 KB mobile batch" with a "20 MB 4K sequence". — [Scrollsequence blog](https://beta.scrollsequence.com/blog/video-on-scroll-why-scrubbing-stutters-mp4-vs-image-sequence)
- A July 2026 developer write-up used 61 frames per clip at 12 fps, 1280x720, WebP `cwebp -q 68 -m 6` (about 20% smaller than the JPEG frames), four sequences (244 frames) totalling 9.8 MB of media, canvas backing store capped at DPR 1.5, progress mapped directly to a frame index with no blending. — [DEV Community](https://dev.to/pratham7711/how-i-made-a-scroll-scrubbed-video-portfolio-fast-nextjs-15-gsap-canvas-1mj6)
- A 2025 tutorial states that scroll sequences are "often 100-300 images" (snippet only). — [Apple scroll zoom effects tutorial](https://tech-blog-final-rho.vercel.app/articles/apple-scroll-zoom-effects-tutorial)
- Scroll distance per frame matters: one test measured about 14 px of scroll per frame with a 400vh track on a 900 px viewport (192 frames), and reports visible stepping at about 35 px per frame with a 1000vh track. — [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)
- An October 2025 Codrops case study describes abandoning HTML5 video scrubbing because of stutter and lag on mobile and switching to extracted frames on a canvas (snippet only; page returned HTTP 403). — [Codrops](https://tympanus.net/codrops/2025/10/16/creating-smooth-scroll-synchronized-animation-for-optikka-from-html5-video-to-frame-sequences/)

### Inferences
- The site's phone payload today is about 180 x 57 KB = 10.3 MB for film one and 448 x 57 KB = 25.5 MB for film two, about 35.8 MB in total. That is several times the phone budgets in the published guidance above (0.8-10 MB).
- Separate per-breakpoint sequences are standard at the high end (Apple small/medium/large; vendor 960/1280/1920 tiers). None of the sources found states explicitly that the phone tier is re-cropped to portrait rather than only scaled down, so "portrait-cropped phone sequence is standard practice" is supported only indirectly.
- A portrait crop is still the largest single quality gain available here. Showing a 333x720 region of a 1280x720 frame on a full phone screen means only about 26% of each decoded frame's pixels are visible, and that region is stretched about 3.5x on a 1170 px wide phone screen. A 720x1280 portrait frame has the same pixel count (same decode cost and decoded memory) and gives 720 visible columns instead of 333, about 2.2x the linear detail.
- Published guidance draws exact frames and changes the canvas only when the frame index changes. None of the implementations found blends adjacent frames.

### Gaps
- No current (2024-2026) teardown of an Apple product page with measured phone frame counts, frame dimensions and total bytes was found. The Apple numbers above are from 2020 and 2023.
- No source gives a "frames per screen of scroll" norm. The only numbers are the px-per-frame figures from one test.

## 2. Decode cost on phones: AVIF vs WebP vs JPEG, createImageBitmap on iOS, canvas and memory limits

### Takeaway
The evidence that AVIF decodes slower than WebP and JPEG on weak CPUs is consistent in direction but poor in quality: every benchmark found is throttled desktop Chrome or an unsourced blog figure, and none is from a real phone. Decoded memory, not file size, is the hard limit: each frame costs width x height x 4 bytes, and iOS Safari has a hard total-canvas cap (reported between 224 and 448 MB depending on version) and terminates pages under memory pressure.

### Cited Findings
- Throttled-desktop benchmark (September 2026, 75 images, quality 80, Chrome with DevTools CPU throttling, image dimensions not stated, no real phones). Median decode times: desktop 1x: original 1.2 ms, WebP 2.2 ms, AVIF 7.6 ms; "mid-tier" 4x: 1.6, 2.5, 3.9 ms; "low-end" 6x: 2.3, 3.4, 31.9 ms. AVIF is about 9x WebP on the low-end tier. The 4x AVIF figure being lower than the 1x figure suggests noisy data. — [21-breakincode](https://21-breakincode.com/en/writing/webp-vs-avif-decode-cost-flips-the-winner/)
- Contradicting result: a Rust benchmark decoded a 1280x720 photo in about 10 ms as AVIF and about 12 ms as WebP, but its AVIF path used `rav1d` with assembly disabled, so it does not represent a browser (snippet only). — [vaam-apps/image-resizer issue 166](https://github.com/vaam-apps/image-resizer/issues/166)
- Unverified blog figures: a mid-range Android phone at 24 ms for WebP and 38 ms for AVIF; dav1d on a mid-range ARM device at 28 ms for 800x600 and 84 ms for 1920x1080; WebP "3x to 5x faster" than AVIF. No methodology given (snippets only; the search summary did not tie each figure to one page). — [openaviffile.com](https://openaviffile.com/avif-vs-webp/); [resizeme.in](https://resizeme.in/blog/avif-vs-webp-vs-jpeg-comparison)
- AVIF still images are software-decoded on iPhones without an AV1 hardware decoder: an Apple statement on the HLS interest list said iOS 17 supports software AV1 decode only for still images (AVIF). AV1 hardware decode arrived with the A17 Pro (iPhone 15 Pro). — [IETF hls-interest archive](https://mailarchive.ietf.org/arch/msg/hls-interest/yGhxnphS6jYWmHHa14BZMk2sB8o/); [Bitmovin](https://bitmovin.com/blog/apple-av1-support/)
- Decoded memory is roughly width x height x 4 bytes x frame count; the vendor article states 150 decoded Full HD frames can exceed 1 GB and crash the mobile Safari tab. — [Scrollsequence blog](https://beta.scrollsequence.com/blog/video-on-scroll-why-scrubbing-stutters-mp4-vs-image-sequence)
- iOS Safari total canvas memory: 384 MB on iOS 15, lower on earlier versions and probably device-specific; a single canvas was capped at 4096x4096 (64 MB). When exceeded, the console logs "Total canvas memory use exceeds the maximum limit", `getContext('2d')` returns `null` and canvases draw transparent. Safari frees canvas memory lazily; shrinking the canvas (width and height to 1 or 0) before dropping it is the workaround. Possibly outdated (January 2022). — [PQINA](https://www.pqina.nl/blog/total-canvas-memory-use-exceeds-the-maximum-limit/)
- Other reported values of the same cap: 224 MB, 256 MB and 448 MB in different WebKit versions (snippet only). Possibly outdated (2018-2022). — [WebKit bug 195325](https://bugs.webkit.org/show_bug.cgi?id=195325); [Apple Developer Forums](https://developer.apple.com/forums/thread/112218)
- WebKit bug 271002 (2024) proposed raising the iOS maximum canvas size from 4096x4096 to 8192x8192 and is reported as fixed (snippet only). — [WebKit bug 271002](https://bugs.webkit.org/show_bug.cgi?id=271002)
- WebKit bug 300782 (October 2025): pages with heavy WebGL use and many textures are terminated under memory pressure and reload in a loop (snippet only). — [WebKit bug 300782](https://bugs.webkit.org/show_bug.cgi?id=300782)
- `createImageBitmap` support: Safari and iOS Safari 15-16.x partial, 17.0 onwards full; Chrome for Android supported; 97.27% global. The page does not say what "partial" excluded. — [caniuse createImageBitmap](https://caniuse.com/createimagebitmap)
- Known iOS `createImageBitmap` problems: a memory leak in Safari 15 on iOS (bug 229825, 2021; at least one game engine fell back to a polyfill on iOS), and "createImageBitmap with resize option fails on Mac and iOS" (bug 182424, 2019). Current status of both not confirmed. Possibly outdated. — [WebKit bug 229825](https://bugs.webkit.org/show_bug.cgi?id=229825); [WebKit bug 182424](https://bugs.webkit.org/show_bug.cgi?id=182424)
- ImageBitmap to WebGL on iOS was slow: on an iPhone 12 Pro (iOS 15.2) two upload calls kept the main thread busy about 25 ms; a WebKit engineer explained that each `texImage2D` call copies the bitmap across processes because ImageBitmap and 2D canvas live in the GPU process while WebGL ran in the content process. Possibly outdated (2022). — [WebKit bug 234920](https://bugs.webkit.org/show_bug.cgi?id=234920)

### Inferences
- Decoded size per frame: 1280x720 or 720x1280 = 3.7 MB; 1080x1920 = 8.3 MB. The site's 30-frame decoded window is therefore about 111 MB at 720p and would be about 249 MB at 1080x1920. At 1080x1920 the window should shrink to roughly 10-12 frames to stay near 100 MB.
- AVIF decode is a plausible contributor to the reported lag on mid-range Android and on iPhones older than the 15 Pro, because it is software-decoded there. With a 30-frame window, a fast flick needs many new frames at once; at tens of milliseconds per frame even 2-4 workers fall behind and the playhead shows stale frames. This is not proven: no real-phone measurement was found.
- A direct A/B test on two or three real phones (AVIF vs WebP vs JPEG at the target size, timing `createImageBitmap` in a worker) would settle the format choice faster than further reading. WebP or JPEG costs more bytes per frame than AVIF, so the trade is bytes against decode time.

### Gaps
- No trustworthy real-device decode numbers for AVIF, WebP and JPEG at 720x1280 or 1080x1920 on a mid-range Android phone or an iPhone were found.
- No current (iOS 18 or 26) figure for the total canvas memory cap or per-tab memory limit was found. All numbers are from 2018-2022.
- Whether `createImageBitmap` in a worker with `resizeWidth`/`resizeHeight` is reliable on current iOS Safari could not be confirmed. caniuse lists full support from 17.0 but gives no detail, and the old bug reports have no confirmed resolution in the material read.

## 3. Seeking a `<video>` element via currentTime on scroll

### Takeaway
Scrubbing `video.currentTime` gives by far the smallest payload (about 0.85-2.5 MB for an 8-second 720p clip against 4-11 MB as frames), and with dense keyframes it is smooth in Chromium. iOS is the weak point: iOS Safari does not honour `preload="auto"`, the best-known library for this technique states it does not work at all in iOS Low Power Mode, and no 2026 real-iPhone measurement was found.

### Cited Findings
- Cause of stutter: seeks land cheaply only on keyframes, and a normal encode places one every 2-10 seconds (250 frames is a common default). Throttling or debouncing does not fix it; denser keyframes do. — [Hon Tran, July 2026](https://www.hontran.dev/blog/scroll-scrubbed-video-stutters-fix)
- Recommended all-intra encode: `scale=1280:-2`, `-r 30`, `-movflags faststart`, `libx264 -crf 23 -g 1 -pix_fmt yuv420p -an`. Illustrative sizes: all-intra 1280 px wide at 30 fps about 8 MB (MP4) or 13 MB (VP9 WebM); normal encode 1-2 MB; all-intra 1080p can exceed 100 MB. Omitting `yuv420p` may give a black box in Safari. Safari does not reliably play VP9, so MP4 is the fallback source. Use `muted`, `playsInline`, `preload="auto"` and never call `.play()`. — [Hon Tran, July 2026](https://www.hontran.dev/blog/scroll-scrubbed-video-stutters-fix)
- Measured keyframe trade-off (8 s, 24 fps, 192 frames, 720p H.264, CRF 28, preset slow): default 468 KB; `-g 24` 580 KB; `-g 12` 718 KB; `-g 8` 847 KB; `-g 4` 1,266 KB; `-g 1` 2,453 KB; 1080p `-g 4` 3,436 KB. The author shipped `-g 8 -keyint_min 8 -sc_threshold 0` with `+faststart`. — [LearnWithHasan, July 2026](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)
- Seek cost in the same test (desktop Chromium with 4x CPU throttle, median of 40 seeks): 57 ms with one keyframe against 14 ms with 24 keyframes, against a 16.7 ms frame budget. — [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)
- Same clip as an image sequence (192 frames): JPEG q85 11,148 KB; JPEG q75 7,603 KB; WebP q60 4,008 KB; video `-g 8` 847 KB. Emulated phone (412x915, 4x throttle): WebP canvas sequence 4,010 KB, 193 requests, hero drawable after 585 ms; scrubbed video 849 KB, 2 requests, drawable after 117 ms; 60-step scroll 2,081 ms against 1,884 ms, with run-to-run spread 626 ms against 43 ms. No real phone was used, and the author says to "treat iOS as unmeasured". — [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)
- Seeks must be queued: without a queue 2 of 9 seeks were dropped and 8 of 40 scroll updates arrived during an in-flight seek. Waiting for `seeked` before issuing the next seek and gating updates with `requestAnimationFrame` brought both to zero. — [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)
- The server must support HTTP Range requests, otherwise `video.seekable` is `[0, 0]` and seeking fails. — [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)
- Vendor view (October 2026): iOS Safari is "the harshest case" with stricter seek throttling, memory pressure and hardware-decoder throttling; if video must be kept, use a keyframe about every 2 frames, clips of 8-12 seconds, width capped near 1280 px, and expect "pretty good", not frame-perfect, results. Backward scrubbing is the worst direction. — [Scrollsequence blog](https://beta.scrollsequence.com/blog/video-on-scroll-why-scrubbing-stutters-mp4-vs-image-sequence)
- ScrollyVideo README: the `currentTime` method needs keyframe = 1 encoding; an alternative method plays the video and varies `playbackRate` (smooth forward, impossible backward); mobile Safari does better with `currentTime` than with `playbackRate`; known issue: "doesn't work on iOS when battery saver mode is on", with no workaround. — [scrolly-video README](https://unpkg.com/scrolly-video/README.md)
- iOS Safari honours only `preload="metadata"`, so a paused, non-autoplaying video does not fetch or render even its first frame; the bug is still open (last comment May 2023). Appending a media fragment such as `#t=5` to the `src` was reported as a workaround. Possibly outdated (2019-2023). — [WebKit bug 197608](https://bugs.webkit.org/show_bug.cgi?id=197608)
- iOS Low Power Mode disables autoplay of silent videos by design and shows a play button over them; `muted` and `playsinline` do not override it (snippets only). — [WebKit bug 216887](https://bugs.webkit.org/show_bug.cgi?id=216887); [Apple Developer Forums](https://developer.apple.com/forums/thread/813352)
- A common forum workaround for iOS is to call `play()` then `pause()` inside a one-time `touchstart` handler so the video is activated before scrubbing (snippet only, forum code). — [GSAP forum](https://gsap.com/community/forums/topic/38762-can-gsap-scrolltrigger-scrub-a-video-on-scroll/)
- Related WebKit seek bugs: setting `currentTime = 0` on `loadedmetadata` makes the video disappear on iOS 14.5 and later, re-confirmed on iOS 17.0.3 (bug 225963); Home Screen web apps stuck on the first frame, reported October 2025 (bug 301485) (snippets only). — [WebKit bug 225963](https://bugs.webkit.org/show_bug.cgi?id=225963); [WebKit bug 301485](https://bugs.webkit.org/show_bug.cgi?id=301485)
- Codec support for a `<video>` source: HEVC is supported in iOS Safari 11 onwards and Samsung Internet 21 onwards, but only "partial" in Chrome and Chrome for Android (94.8% global including partial). H.264 MP4 is the safe baseline. — [caniuse HEVC](https://caniuse.com/hevc)
- AV1 video on iPhone needs hardware decode (A17 Pro, iPhone 15 Pro, and later); older iPhones cannot play AV1 video because Apple ships no general software AV1 video decoder. — [Bitmovin](https://bitmovin.com/blog/apple-av1-support/)
- In-app browsers: iOS in-app browsers are WKWebView. Developers report WKWebView on iOS 17+ not playing inline even with `allowsInlineMediaPlayback` set, and MP4 playback problems in the Instagram iOS browser (snippets only). On Android, Meta apps can use their own Chromium-based WebView instead of the system one. — [Apple Developer Forums](https://developer.apple.com/forums/thread/739686); [Shopify community](https://community.shopify.com/t/mp4-video-doesn-t-play-on-instagram-ios-browser/408539); [Engineering at Meta](https://engineering.fb.com/2022/09/30/android/launching-a-new-chromium-based-webview-for-android/)

### Inferences
- For films this long, `<video>` scrubbing is the cheapest in bytes but the riskiest on iPhone: no preload before interaction, Low Power Mode, and in-app WKWebView inline rules are all outside the page's control. A `<video>` path needs a tested fallback (poster image or frame sequence) on iOS.
- Scaling the measured 8-second sizes linearly to the site's frame counts at 720p (an approximation; content differs): film one (180 frames) about 0.8 MB at `-g 8` and about 2.3 MB at `-g 1`; film two (448 frames) about 2.0 MB at `-g 8` and about 5.7 MB at `-g 1`. Against about 10.3 MB and 25.5 MB today, that is roughly a 4-12x reduction.
- A small GOP (4-8) rather than all-intra is a reasonable middle setting: it keeps most of the size saving and bounds a seek to decoding at most 3-7 extra frames. All-intra is only needed where backward scrubbing must be exact.

### Gaps
- No 2026 measurement of `currentTime` seek latency on a real iPhone or real mid-range Android phone was found.
- Whether a never-played, muted, inline video on current iOS (18 or 26) decodes frames on `currentTime` changes without a prior user gesture could not be confirmed. Sources are forum posts and old bugs.
- No source on HEVC vs H.264 seek speed for scrubbing. No source on how WhatsApp's in-app browser handles inline video.

## 4. WebCodecs (VideoDecoder) plus a demuxer for scroll scrubbing

### Takeaway
`VideoDecoder` is available on iOS Safari from 16.4 (video-only "partial" WebCodecs until 18.7, full from 26.0), Chrome for Android and Samsung Internet 17+, but not Firefox for Android. It gives one small video file with frame-accurate canvas output and no dependence on `<video>` playback rules. Several small open-source libraries now do exactly this, but none publishes real-phone performance or memory figures.

### Cited Findings
- WebCodecs support: iOS Safari 16.4-18.7 partial, 26.0 onwards full; Chrome for Android supported; Samsung Internet 17.0 onwards; Firefox for Android not supported; 95.86% global including partial. — [caniuse WebCodecs](https://caniuse.com/webcodecs)
- Safari 26.0 "expands support for WebCodecs API by adding AudioEncoder and AudioDecoder", which indicates the earlier partial support was the video half. — [WebKit blog, Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- Safari HEVC through WebCodecs has been unreliable: "Config is not valid" on Safari 16.4, and `isConfigSupported()` returning true while decoding then fails (snippets only; possibly outdated, 2023). — [Apple Developer Forums](https://developer.apple.com/forums/thread/729464); [WebKit bug 262950](https://bugs.webkit.org/show_bug.cgi?id=262950)
- Memory: "VideoFrame objects are large enough that applications can crash with fewer than 100 active frames in memory"; frames must be closed explicitly; the decoder "may not return the last few VideoFrame objects until flush() is called"; a new decoder's first chunk must be a key frame. Page last modified May 2026. — [MDN, Using the WebCodecs API](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Using_the_WebCodecs_API)
- Drawing: MDN says 2D canvas `drawImage` of a VideoFrame has "inconsistent and generally worse performance across browsers", while `createImageBitmap(frame)` plus a `bitmaprenderer` context's `transferFromImageBitmap` makes "a single copy of the frame in graphics memory" with more consistent performance. — [MDN, Using the WebCodecs API](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Using_the_WebCodecs_API)
- Chrome guidance: VideoFrame is a `CanvasImageSource` usable with `drawImage()` and `texImage2D()`; call `close()` as soon as a frame is not needed; do frame handling in a worker (VideoFrame is transferable); browser codecs are "often accelerated by hardware". — [Chrome for Developers](https://developer.chrome.com/docs/web-platform/best-practices/webcodecs)
- Mediabunny API for this job: `VideoSampleSink.getSample(timestamp)` returns the last frame at or before a timestamp; `samples(start, end)` iterates a range; `samplesAtTimestamps()` is more efficient than repeated `getSample` because it avoids decoding the same packet twice; `CanvasSink` supports `width`/`height` with `fit: 'cover'`, `crop`, and a `poolSize` that reuses canvases to keep VRAM constant; a `hardwareAcceleration: 'prefer-software'` option exists; every sample must be `close()`d. The page does not cover Safari. — [Mediabunny docs](https://mediabunny.dev/guide/media-sinks)
- Reference implementation: `webcodecs-scroll-sync` (122 stars) depends on Mediabunny, exposes `init(url)`, `seek(fraction)` and `drawFrame(ctx, w, h)`, keeps a frame buffer around the playhead and frees unused frames; "the required buffer range is highly dependent on the density of keyframes"; lists Chrome/Edge 94+, Safari 16.4+, Firefox 130+, no Firefox for Android. — [diffusionstudio/webcodecs-scroll-sync](https://github.com/diffusionstudio/webcodecs-scroll-sync)
- Other examples (snippets only): a React hook that demuxes with mp4box.js, decodes every frame with `VideoDecoder`, caches frames as WebP blobs in an LRU bank and falls back to native seeking without hardware decode; `vidscroll`, which re-encodes sparse-keyframe videos in the browser to 720p with a keyframe every 0.25 s. Smoothness claims in these READMEs are not benchmarks. — [DexAi3000/scroll-tied-video-section](https://github.com/DexAi3000/scroll-tied-video-section); [nikhilswain/vidscroll](https://github.com/nikhilswain/vidscroll)
- ScrollyVideo's WebCodecs method decodes all frames up front (fastest once ready, but not available immediately on load) and its README says WebCodecs is "only supported in Chrome". This conflicts with caniuse and appears to be stale documentation. — [scrolly-video README](https://unpkg.com/scrolly-video/README.md); contradicted by [caniuse WebCodecs](https://caniuse.com/webcodecs)
- General pattern from a March 2026 research write-up (no benchmarks of its own): random access means finding the preceding keyframe and decoding deltas up to the target; keep at most one pending seek; decode in a worker; always close frames. — [roman01la/ripley research note](https://github.com/roman01la/ripley/blob/master/docs/video-scrubbing-webcodecs-research.md)

### Inferences
- WebCodecs is the technique that best combines the small payload of video with the exact-frame control of a canvas sequence, and it sidesteps `<video>` preload, autoplay and Low Power Mode rules because no media element is involved. That last point follows from how the API works and is not stated by any source read.
- Decoding every frame up front (the ScrollyVideo approach) does not fit a 448-frame film on a phone: 448 frames at 720x1280 is about 1.65 GB decoded. A sliding window around the playhead with a short GOP is required.
- With a GOP of N, reaching an arbitrary frame costs up to N decodes. A short GOP (about 4-8) plus a decoded window of roughly 10-20 frames keeps both seek cost and memory bounded; the same window logic the site already has for AVIF frames can be reused.
- H.264 is the safest codec for the WebCodecs path on phones, given the Safari HEVC reports and Chrome's partial HEVC support. `isConfigSupported()` should be checked and decode errors handled, with a frame-folder or poster fallback.
- iOS in-app browsers use the system WebKit, so WebCodecs availability there should follow the iOS version. Android in-app browsers depend on the WebView the host app ships. Neither was confirmed by a source.

### Gaps
- No published real-phone numbers for `VideoDecoder` throughput, random-access latency, or how many VideoFrames can be held on iPhone or mid-range Android were found.
- No confirmation of WebCodecs behaviour inside WhatsApp or Instagram in-app browsers was found.
- Whether iOS Safari's `VideoDecoder` uses hardware decode for H.264 at phone resolutions, and any limit on concurrent decoder instances, was not documented in the sources read.
- No Mediabunny GitHub issues about iOS Safari were reviewed.

## 5. Other options: sprite sheets, WebGL textures, GPU video textures, CSS scroll-driven animations

### Takeaway
None of these helps a long film much. CSS scroll-driven animations are now in all major mobile engines (Safari 26, Chrome 115, Firefox 159) and are useful for overlays and text around the film, not for the film frames. Sprite sheets suit only about 10-20 frames, and WebGL upload of video or bitmaps has a history of being slow on iOS.

### Cited Findings
- `animation-timeline: scroll()` support: Chrome 115 onwards, Safari and iOS Safari 26.0 onwards (not in 18.7 or earlier), Firefox 159 onwards, Samsung Internet 23 onwards; 90.07% global. — [caniuse animation-timeline: scroll()](https://caniuse.com/mdn-css_properties_animation-timeline_scroll)
- Safari 26.0 added scroll-driven animations; Safari 26.5 shipped four reliability fixes for them (second point snippet only). — [WebKit blog, Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/); [WebKit blog, Safari 26.5](https://webkit.org/?p=17938)
- Scroll-driven animations are suited to fades, parallax and progress bars; CSS `steps()` sprite sheets "suit only about 10-20 frames". — [Scrollsequence blog](https://beta.scrollsequence.com/blog/video-on-scroll-why-scrubbing-stutters-mp4-vs-image-sequence)
- Sprite sheets: a single sheet must be fully downloaded before the first frame can show, so it does not clearly help loading (commenter, 2020; possibly outdated). — [CSS-Tricks](https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/)
- iOS canvas and texture size limits constrain atlases: maximum canvas 4096x4096 historically, raised towards 8192x8192 in 2024 (second point snippet only). — [PQINA](https://www.pqina.nl/blog/total-canvas-memory-use-exceeds-the-maximum-limit/); [WebKit bug 271002](https://bugs.webkit.org/show_bug.cgi?id=271002)
- WebGL uploads on iOS (possibly outdated, 2021-2023; snippets except bug 234920): `texImage2D` from video about 6.9 ms on iPhone 12 Pro against 0.4 ms on a Galaxy S10; updating a 2048x2048 texture via `texSubImage2D` about 36 ms on a 9th-generation iPad; ImageBitmap upload copied across processes. — [WebKit bug 226830](https://bugs.webkit.org/show_bug.cgi?id=226830); [WebKit bug 260460](https://bugs.webkit.org/show_bug.cgi?id=260460); [WebKit bug 234920](https://bugs.webkit.org/show_bug.cgi?id=234920)
- "Poor video texture upload performance" (filed August 2024, still open): a 60 fps video drawn to canvas ran at about 60 fps in Chrome and Firefox but 30 fps or less in Safari, in both WebGL and 2D; WebKit engineers could not reproduce it on newer hardware. Measured on a Mac, not a phone. — [WebKit bug 277603](https://bugs.webkit.org/show_bug.cgi?id=277603)
- Apple's Flow draws reconstructed frames as WebGL textures, so WebGL is viable when carefully engineered. Possibly outdated (2023). — [Graydon Pleasants](https://graydonpleasants.com/posts/flow-apples-secret-weapon/)
- WebGPU shipped in Safari 26.0 on iOS; WebKit says it "supersedes WebGL" and is preferred for new sites. — [WebKit blog, Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)

### Inferences
- A 4096x4096 atlas holds only fifteen 720x1280 frames (5 x 3), and costs 64 MB decoded as one block. Atlases reduce request count but not decode cost, and they block the first frame behind a large download, so they are a poor fit for 180-448 frames.
- For a full-screen film with no shader effects, WebGL adds an upload step and gains nothing over a 2D or `bitmaprenderer` canvas. It is only worth it if a shader effect is wanted (for example a GPU cross-dissolve or grading).
- Scroll-driven CSS can move captions and overlays off the main thread, which helps perceived smoothness, but support starts at iOS 26, so a JavaScript fallback is still needed for older iPhones.

### Gaps
- No current measurements of WebGL or WebGPU texture upload cost for ImageBitmap or VideoFrame on iOS 26 were found.
- No source describes anyone driving a `<video>` element's time from a CSS scroll timeline; no evidence this is possible was found.

## 6. Blending or crossfading adjacent frames versus exact frames

### Takeaway
Blending two neighbouring frames is a known source of ghosting wherever motion is fast, and none of the scroll-sequence implementations found does it; they draw exact frames and get smoothness from more frames, smaller scroll steps and easing of the frame index. No web source directly compares the two for scroll films.

### Cited Findings
- Frame blending "creates ghosting around all fast moving features": this is the documented behaviour of a compositing tool's frame-blend node, which adds the frames before and after (snippet only; film post-production documentation, not web-specific). — [Foundry Nuke FrameBlend reference](https://learn.foundry.com/nuke/11.3/content/reference_guide/time_nodes/frameblend.html)
- Typical implementations compute `Math.floor(scrollFraction * frameCount)` and draw that exact frame. Possibly outdated (2020). — [CSS-Tricks](https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/)
- Recommended draw logic is "draw only when frame index changes". — [Scrollsequence blog](https://beta.scrollsequence.com/blog/video-on-scroll-why-scrubbing-stutters-mp4-vs-image-sequence)
- A commercial frame-scrub component offers a "smooth" setting that eases the displayed position towards the scroll position, alongside a blend mode option (snippet only). — [ReactBits Frame Scrub](https://pro.reactbits.dev/docs/components/frame-scrub)
- Scroll step size determines visible stepping: about 14 px of scroll per frame looked acceptable, about 35 px per frame showed visible stepping. — [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)
- A 2026 write-up maps progress straight to a frame index with no blending or interpolation. — [DEV Community](https://dev.to/pratham7711/how-i-made-a-scroll-scrubbed-video-portfolio-fast-nextjs-15-gsap-canvas-1mj6)

### Inferences
- The site's alpha blend of adjacent frames is likely to soften the picture: any pixel that moves between two frames is shown as a double image, and on a slow scroll the film sits between two frames most of the time. Combined with the 3.5x upscale of the 333 px crop, this plausibly explains much of the "low quality" report. It should be tested by turning blending off on a phone.
- Blending also doubles the draw work per rendered frame (two `drawImage` calls with alpha), which adds to lag on weak GPUs.
- Better substitutes: more real frames per scroll distance (target near 14 px per frame or less), easing the frame index over time, and, if in-between frames are needed, generating them at production time with motion-compensated interpolation and shipping them as real frames. With a video-based delivery (sections 3 and 4) extra frames are cheap in bytes because of inter-frame compression.

### Gaps
- No source directly tests crossfade against exact frames for scroll-scrubbed films, and no source documents production-time motion interpolation for scroll sequences. The interpolation recommendation is an inference.

## 7. Payload budget on mobile data and progressive loading

### Takeaway
No authority publishes a byte budget for a scroll film, but the reference points are clear: the median mobile page is about 2.2 MB and the 90th percentile about 8.3 MB, published phone scroll sequences range from about 0.8 MB to about 10 MB, and the site's current phone payload is about 36 MB for the two films. Progressive loading practice is a poster or first frame immediately, the first film at high priority, later sequences at low priority as the user approaches, and immutable caching.

### Cited Findings
- 2025 Web Almanac: median mobile page weight 2,164 KB; 90th percentile mobile 8,337 KB; median mobile home page 2,559 KB (2,362 KB in another passage of the same chapter); median mobile video bytes on pages with video 512 KB (home pages); median mobile image bytes 911 KB (home pages). The chapter recommends no budget and notes that data is "a metered commodity" in many regions. — [HTTP Archive Web Almanac 2025, Page Weight](https://almanac.httparchive.org/en/2025/page-weight)
- Published sequence payloads: Apple's 148 frames at about 31 KB is roughly 4.6 MB (2020, possibly outdated); a vendor's "800 KB mobile batch"; four 61-frame WebP sequences at 9.8 MB total; a 192-frame WebP sequence at 4.0 MB against 0.85 MB for the same clip as video. — [CSS-Tricks](https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/); [Scrollsequence blog](https://beta.scrollsequence.com/blog/video-on-scroll-why-scrubbing-stutters-mp4-vs-image-sequence); [DEV Community](https://dev.to/pratham7711/how-i-made-a-scroll-scrubbed-video-portfolio-fast-nextjs-15-gsap-canvas-1mj6); [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)
- Time to first drawable frame on an emulated phone: 585 ms for a 193-request WebP sequence against 117 ms for a 2-request video. — [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)
- Loading pattern used in practice: start a sequence when the user is within 800 px of it (IntersectionObserver root margin); defer decoding with `requestIdleCallback`; give the hero sequence default fetch priority and the others `fetchPriority = 'low'`; cache frames with `Cache-Control: public, max-age=31536000, immutable` so a repeat visit makes zero media requests. — [DEV Community](https://dev.to/pratham7711/how-i-made-a-scroll-scrubbed-video-portfolio-fast-nextjs-15-gsap-canvas-1mj6)
- Other loading options: a single fallback image on constrained devices, smaller files for some devices, or a user opt-in control. Possibly outdated (2020). — [CSS-Tricks](https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/)
- For video delivery, `+faststart`, HTTP Range support, and not downloading large files before the section nears the viewport. — [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/); [Scrollsequence blog](https://beta.scrollsequence.com/blog/video-on-scroll-why-scrubbing-stutters-mp4-vs-image-sequence)
- Respect `prefers-reduced-motion` with a static frame. — [LearnWithHasan](https://learnwithhasan.com/guide/ai-video-scroll-animation-page/)

### Inferences
- A defensible phone target is about 2-4 MB for film one and about 5-8 MB for film two, for a total at or below the 90th-percentile mobile page weight (about 8.3 MB), with only the first film's opening section loaded before interaction. This is a judgement built from the reference points above, not a published standard.
- Ways to reach that target, in order of payload: a single short-GOP H.264 file per film decoded with WebCodecs (estimated 1-6 MB per film at 720x1280, by linear scaling of one test's sizes); or a thinned frame folder (for example every second or third frame, portrait-cropped), which at today's 57 KB per frame would be about 5 MB and 8.5-13 MB.
- A two-pass frame load fits a frame folder well: first every Nth frame across the whole film (so any scroll position has something sharp to show), then fill in the frames nearest the playhead, then the rest in the background. With a single video file the equivalent is a poster image plus a `faststart` file fetched by range around the playhead.
- Checking `navigator.connection.saveData` or `effectiveType` to choose a lighter tier is a common approach, but no source read covers it and it is not available in Safari, so it can only be an Android-side refinement.

### Gaps
- No authoritative recommended byte budget for scroll-scrubbed media on mobile data was found.
- No source found describes a low-resolution-first pass followed by a high-resolution pass for scroll sequences; the two-pass idea above is an inference.
- The remaining 63,000 characters of the Web Almanac chapter were not read, so any budget or data-cost statements there are not captured.
