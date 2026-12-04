# Site diagnosis: what the current build does on a phone

These are first-hand findings from the project's own code and from loading the local build in desktop Chrome inside a 390 x 844 CSS-pixel frame (the size of a common iPhone). They are measurements of this site, not web research. Limits: the check ran in desktop Chrome, not on a real phone, so layout, sizes and picture resolution are measured, but frame rate, decode time and heat on a real phone were NOT measured.

## 1. Why the films look low quality on phones (measured)

- Phones never get the sharp tier. `js/sequence.js` line 35 picks the `hd` tier only when `min(screen.width, innerWidth) >= 1100`; every phone gets `sd`.
- The `sd` tier is 1280 x 720 landscape AVIF at quality 56, about 57 KB a frame, made from every 2nd source frame (`tools/make-frames-avif.sh`).
- The canvas is sized "cover" and is never allowed to be larger than the frame (`resize()` in `js/sequence.js`). In a 390 x 844 portrait viewport the canvas backing store measured **332 x 720 pixels**, displayed at 380 x 845 CSS pixels.
- On a real phone with a device pixel ratio of 3 (1170 x 2532 physical pixels) those 332 x 720 pixels are stretched about **3.5 times** in each direction. That is roughly 8% of the pixels the screen can show.
- Only the centre 26% of each landscape frame's width is visible on a phone (332 of 1280 pixels). The films were composed for landscape, so on a phone the tower is cut at the sides and sits off-centre in the arrival film.
- Using the `hd` tier on phones would not fix it: a 1920 x 1080 frame still gives only about 499 x 1080 visible pixels in portrait.
- A native portrait frame of 720 x 1280 would give 2.2 times the linear detail for the same decode cost; 1080 x 1920 would give 3.25 times.
- Source footage: the films were generated in Google Flow (Veo) as 1920 x 1080, 24 fps landscape clips, joined with ffmpeg; the generator's marks were painted out with ffmpeg `delogo` (`tools/build-films.sh`), and frames were doubled with RIFE v4.6. The raw clips (`assets/raw/`) are not in the repository, and the tool scripts assume macOS paths, while the current machine is Windows.

## 2. Why the films feel unsmooth on phones (from code; not timed on a phone)

- Frame count on phones: the arrival film has 180 frames spread over a pin of 9 screen heights (about 42 CSS pixels of scroll per frame at 844 px height); the tour film has 448 frames over 18 screen heights (about 34 px per frame). The research notes cite about 14 px per frame as smooth and about 35 px as visibly stepped.
- To hide the gaps, `paint()` alpha-blends the two nearest frames. On camera moves this shows as ghosting (double edges), which reads as "soft" and "laggy".
- Each frame is a separate AVIF, decoded in software on most phones, in 2 to 4 Web Workers with `createImageBitmap` and a resize; up to 30 decoded frames are kept. During a fast flick the code falls back to "coarse" frames at one third size, which are blurrier still.
- On touch devices scroll-scrub smoothing is 0.35 s (`SCRUB` in `js/main.js`), so the film trails the finger.
- Payload on phones: about 10.4 MB for the arrival film and 25.2 MB for the tour film, in 628 separate requests.
- Loader: the site waits for the first film to "warm up", capped at 8 s.

## 3. Page length and structure on a phone (measured)

- The whole page is **67.7 screens** long at 390 x 844.
- Pinned sections, in screen heights: arrival film 9, lobby tour film 18, amenities 9, wellness 1.7, water 2.6, above 2.2, home 2.2, podium 2, finale 3. The two films alone are 27 screens of scrolling.
- All full-screen sections use `height: 100vh`; there is no `svh`/`dvh` and no safe-area handling.
- There is a single CSS breakpoint (`max-width: 860px`), so a 390 px phone and an 820 px tablet get the same layout.
- No horizontal overflow was found, and the later sections (wellness, water, above, home, podium map, finale, contact) lay out cleanly in portrait. Their still images are served up to 2560 px wide; only some have a 1600 px variant and none has a phone-size variant.

## 4. Text and touch targets (measured at 390 x 844)

- Of 290 visible text elements, **163 are smaller than 11 px**, 10 are 11 to 12 px, 25 are 12 to 14 px, 7 are 14 to 16 px, and 85 are 16 px or larger. The uppercase "eyebrow" label style is 10 px with wide letter-spacing; the area figures under the floor plan are smaller again.
- The level ruler in the explorer ("01 02 03 ...") has tap targets of **13 x 27 px**.
- The "Back to floor" link is 122 x 12 px.
- Room hotspots on the unit plan range from 26 x 59 px to 165 x 28 px; several are under 44 px on one side.
- The floating "Ask Aurelle" chat button sits bottom-right on every screen and **covers content**: the level ruler from level 09 upward, the tour film captions, the "Back to top" link and the last line of the unit card.
- 22 links have no `href` (the whole menu among them).

## 5. Floor-plan explorer on a phone (measured)

- Floor plate view: the plate image is 359 x 200 px, about a quarter of the screen height, with empty dark space above and below. Unit outlines are 66 to 99 px wide, so they can be tapped, but the unit labels inside are unreadable and there is no pinch-zoom or fullscreen.
- Unit view: the plan card is about 358 px wide, but the plan drawing itself occupies only about 175 x 115 px inside it, surrounded by white space, because a landscape plan is fitted into the card with `object-fit: contain`. No pinch-zoom, no fullscreen, no rotate hint.
- Room ("dollhouse") view: the live 3D view runs in a box of about 358 x 240 px; the caption, level label, counter and arrow buttons overlap the picture and each other ("Back to plan" collides with the previous arrow).
- The building level picker on the tower image relies on tapping thin floor bands; the fallback is the 13 px-wide ruler described above.
- The explorer overlay has no dialog semantics or focus trap, and its data (prices, sold status) is static in `js/config.js`.
- The 3D view uses Three.js r128 loaded as a script tag.

## 6. What already works in the site's favour

- The film engine is carefully built (worker decoding, bounded memory, sleep/wake, coarse fallback), so a new source of frames can be swapped in without rewriting the page.
- `ScrollTrigger.config({ ignoreMobileResize: true })` and `anticipatePin` on touch are already set; Lenis leaves finger scrolling native by default.
- Still-image sections look good in portrait as they are.
- The site has no build step, so changes ship as plain files.

## 7. Not checked

- Real-phone frame rate, decode time, memory and heat (needs a real iPhone and a mid-range Android with remote debugging).
- Behaviour inside in-app browsers (Instagram, Facebook) and on slow mobile data.
- The deployed production site (only the local build was loaded).
