# Source footage quality for scroll-scrubbed architectural films (AI video generators, upscalers, interpolators, Blender) — state as of 4 December 2026

Notes on method and reliability (read first):
- All pages were accessed on 4 December 2026. Official Google, Topaz, GitHub and Artificial Analysis pages were fetched directly and are the most reliable items here. Most competitor specs and prices come from third-party aggregator or reseller pages, which often disagree; these are flagged.
- Where a finding is marked "(search summary)", I saw it only in a search-result digest and could not pin it to one page with certainty; the linked page is the most likely origin. Treat those as leads to verify, not as settled facts.
- Biggest single finding: Google Flow's model line-up changes on 5 December 2026 (the day after these notes). After that date Flow's video models are Omni Flash 1.2 and Veo 3.1 Lite, both native 720p. The 1080p Veo 3.1 Fast/Quality models used for the current films are retired in Flow.

## 1. Google Veo / Flow as of late 2026 (models, resolution, portrait, length, controls, upscaling, pricing, watermarks)

### Takeaway
From 5 December 2026 Flow generates natively at 720p at most (Omni Flash 1.2 or Veo 3.1 Lite), in both 16:9 and 9:16, with 1080p and 4K delivered as upscales (4K only on Ultra); native 1080p/4K Veo 3.1 survives only on Google's enterprise platform. Portrait is generated natively, the visible watermark can now be switched off officially (since August 2026), and SynthID plus C2PA metadata always remain.

### Cited Findings
Model line-up and retirements
- Flow's default video model is Omni Flash 1.2. Google's Flow help states: on 5 November 2026 Veo Extend was retired (extending now needs a Plus/Pro/Ultra subscription and Omni Flash 1.2); on 5 December 2026 Veo 3.1 Fast, Veo 3.1 Quality and Omni Flash 1.1 are retired. — [Google Flow Help: models and supported features](https://support.google.com/flow/answer/16352836?hl=en)
- The official credits page repeats: "On December 5, 2026, Veo 3.1 Fast, Veo 3.1 Quality, and Omni Flash 1.1 will be retired." — [Google Flow Help: manage credits](https://support.google.com/flow/answer/16526234)
- In the Gemini API, Veo 3.1 Preview models (`veo-3.1-generate-preview`, `-fast-`, `-lite-`) were shut down on 22 October 2026; the suggested migration is Gemini Omni Flash or the GA Veo models on the Gemini Enterprise Agent Platform. Current API video model: `gemini-omni-1.2-flash`, 3 to 15 second clips with native audio, multi-turn refine/extend. — [Google AI Studio video docs](https://aistudio.google.com/docs/video)
- Omni 1.1 Flash API requests route automatically to Omni 1.2 Flash from 3 December 2026. — [Google AI Studio pricing](https://aistudio.google.com/docs/pricing)
- Veo 3.1 GA (`veo-3.1-generate-001`, launched 17 November 2025) on the Gemini Enterprise Agent Platform: output 720p, 1080p and 4K; aspect ratios 16:9 and 9:16; lengths 4, 6 or 8 s (reference-image-to-video 8 s only); 24 fps; text-to-video, image-to-video, first and last frame, video extension, reference images, C2PA credentials; region us-central1; retirement "May 4, 2027 or later". `veo-3.1-fast-generate-001` is the same but without 4K. The page (as extracted) says pay-as-you-go is not a supported consumption option (Provisioned Throughput and fixed quota are), which, if accurate, makes it awkward for a small team. — [Google Cloud: Veo 3.1 generate](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/veo/3-1-generate)

Native resolution and upscaling
- Veo 3.1 Lite in Flow is "720p" baseline; Omni Flash 1.2 generates at 360p or 720p (360p costs one-third of 720p). Flow can "Upscale Omni 360p videos" for both aspect ratios "up to 1080p (4K for Ultra)". — [Google Flow Help: models and supported features](https://support.google.com/flow/answer/16352836?hl=en)
- Google's API price list labels Omni 1.2 Flash higher resolutions as "1080p (with upsampling)" and "4K (with upsampling)", i.e. 1080p and 4K are upsampled from a lower native resolution, not generated natively. — [Google AI Studio pricing](https://aistudio.google.com/docs/pricing)
- Third-party docs agree: "360p or 720p native; 1080p and 4K upscaled" (search summary). — [Morphic: Omni Flash 1.2 vs 1.1](https://morphic.com/resources/compare/gemini-omni-flash-1-2-vs-1-1)
- A hands-on test output of Omni 1.2 Flash was a 10.03 s, 1280x720 H.264 MP4 at 24 fps with AAC audio (single observed output, not a documented spec; search summary). — [flaviocopes.com: Omni 1.2 Flash](https://flaviocopes.com/gemini-omni-1-2-flash/)

Aspect ratio, length, controls (Flow, Omni Flash 1.2)
- Text to video, frames to video, ingredients/references to video and video-to-video editing all support "both aspect ratios"; 3 to 10 s for free users, 3 to 15 s for Plus/Pro/Ultra. Frames to video is web only. Omni Extend adds 3 to 10 s extensions with up to 3 images (subscribers, web only). — [Google Flow Help: models and supported features](https://support.google.com/flow/answer/16352836?hl=en)
- Veo 3.1 Lite in Flow: text to video and frames to video (first, or first and last) at 4/6/8 s in both aspect ratios; ingredients 8 s only; no video-to-video editing, no extend. — [Google Flow Help: models and supported features](https://support.google.com/flow/answer/16352836?hl=en)
- Flow supports start and end frames ("Frames to video") and "Ingredients to video" with reference images or videos referenced by `@name`. — [Google Flow Help: create videos](https://support.google.com/flow/answer/16353334?hl=en)
- With Omni 1.2 Flash, one first frame supports 3 to 15 s, while a first-and-last-frame pair supports 3 to 10 s; reference image limits are reported inconsistently (up to 6 in one source, up to 10 in others); aspect ratios are 16:9 and 9:16 only (no 4:5 or 1:1) (search summary of third-party docs). — [EvoLink: Omni 1.2 Flash image-to-video](https://evolink.ai/docs/en/api-manual/video-series/gemini-omni-1.2-flash/gemini-omni-1.2-flash-image-to-video); [Morphed: Omni 1.2](https://morphed.app/blog/gemini-omni-1-2)
- Omni 1.1 (28 August 2026) added: scene extension that analyses up to 10 s of the existing video (not just the last second), extensions in 10 s increments up to 40 s cumulative, first/last frame control, up to 3 s of reference video, and 360p drafts up to 60% faster at one-third the cost. — [Android Authority, 28 Aug 2026](https://www.androidauthority.com/google-flow-gemini-omni-1-1-flash-video-update-3704288/)

Pricing and credits (official, Flow)
- Omni Flash 1.2: 720p costs 3 credits per second up to 10 s and 6 credits per extra second (11 to 15 s); 360p costs 1 credit per second up to 10 s and 2 per extra second. Extend costs the same per second added. Upscale to 720p/1080p: 0 credits for 1 to 10 s, 1 credit per extra second (Plus/Pro/Ultra). Upscale to 4K: 50 credits flat for 1 to 10 s plus 5 per extra second (Ultra only). — [Google Flow Help: manage credits](https://support.google.com/flow/answer/16526234)
- Veo 3.1 Lite: 10 credits per 4/6/8 s 720p clip (5 on Ultra); Veo 3.1 Fast 20 (10 on Ultra); Veo 3.1 Quality 100 per 8 s clip (the last two until 5 December 2026). — [Google Flow Help: manage credits](https://support.google.com/flow/answer/16526234)
- Monthly credits: AI Plus 200, AI Pro 1,000, AI Ultra $100 tier 10,000, AI Ultra $200 tier 25,000; everyone gets 50 daily credits; nothing rolls over. — [Google Flow Help: manage credits](https://support.google.com/flow/answer/16526234)
- US plan prices as tracked on 1 December 2026: AI Plus $4.99/month, AI Pro $19.99/month, AI Ultra $99.99 or $199.99/month; free tier limited to 720p and 10 s; 4K only on Ultra. — [CostGoat: Google Flow pricing](https://costgoat.com/pricing/google-flow)
- API price for `gemini-omni-1.2-flash` per second of output: 360p $0.023; 720p $0.07; 1080p (with upsampling) $0.104; 4K (with upsampling) $0.209. — [Google AI Studio pricing](https://aistudio.google.com/docs/pricing)

Watermarks
- Original 2025 rule: a visible watermark on all Veo videos "except those generated by Ultra members in Flow". — [Google blog: Veo 3 expansion](https://blog.google/products/gemini/veo-3-expansion-mobile/)
- On 14 August 2026 Google announced a toggle for visible watermarks on AI images, videos (Omni) and songs in Gemini and Flow ("You can now toggle visible watermarks on or off in Gemini and Flow"). The article names no plan restriction; the option is unavailable where law requires a visible mark (EU and South Korea named). "Invisible SynthID watermarks and C2PA metadata will always stay embedded in the background." — [GIGAZINE, 17 Aug 2026](https://gigazine.net/gsc_news/en/20260817-google-visible-watermarks/)

### Inferences
- The current films (1920x1080 Veo output) cannot simply be "regenerated at higher quality" inside Flow after 5 December 2026: the remaining Flow models are native 720p, so Flow's 1080p and 4K are upscales of a 720p render. Native 1080p/4K Veo 3.1 requires the enterprise platform, or a competitor with native 1080p/4K.
- Portrait arithmetic: a centre 9:16 crop of a 1920x1080 frame is about 608x1080 pixels. A natively generated 9:16 clip is 720x1280 at 720p, and 1080x1920 after Flow's free 1080p upscale; 4K portrait would be 2160x3840. Generating natively in portrait therefore gives roughly 1.2x the real pixel width of the current crop at 720p, plus a far better base for upscaling, and it uses the model's whole field of view for the tower instead of a third of it.
- Budget example (my arithmetic from the official rates): a 10 s 720p Omni Flash 1.2 clip is 30 credits; a 15 s clip is 60; AI Pro's 1,000 credits cover about 33 ten-second clips a month; a 4K upscale adds 50 credits per clip and needs Ultra.
- The delogo watermark paint-out in the current pipeline is no longer necessary: turn the visible watermark off with the official toggle before generating (subject to region).

### Gaps
- No official statement found on explicit camera-control presets in Flow as of December 2026 (the help pages fetched do not mention camera control or insert/remove object).
- Whether Flow's 4K upscale of 9:16 clips yields 2160x3840 was not confirmed on an official page; the help page only says upscaling works for both aspect ratios.
- Whether a "Veo 4" exists or is announced: nothing found; Google's direction appears to be the Gemini Omni family. A pro-tier Omni model (non-Flash) was not found.
- Veo 3.1 GA per-second pricing on the enterprise platform was not retrieved; one aggregator cites a $0.05 (720p Lite) to $0.60 (4K) per second range. — [CostGoat: Google Veo](https://costgoat.com/pricing/google-veo) (search summary)
- Whether the watermark toggle is available on all plans and in India/UAE was not confirmed from a Google page.

## 2. Competing generators for photoreal architectural camera moves

### Takeaway
As of late 2026 the only widely available generator consistently reported with native 4K, 9:16, 30 s clips and first/last-frame plus multi-keyframe control is Kling 4.0; Seedance 2.5 and MAGI-2 top the image-to-video preference arena, Luma Ray3.2 has the richest keyframe and video-restyle controls but tops out at 1080p. No independent benchmark measures architectural geometry fidelity, so any choice needs a small paid pilot on the actual shots.

### Cited Findings
Arena ranking (general preference, not architecture-specific)
- Artificial Analysis image-to-video leaderboard (AA-Video-I2V v2.1, with audio), accessed 4 December 2026, top entries with Elo and API price per minute: 1 MAGI-2 (Sand.ai, Nov 2026) 1163, $4.80; 2 Dreamina Seedance 2.5 (ByteDance, Jul 2026) 1161, $34.12; 3 Utopai X 1149, no API; 4 Boreal-H3 (Creatify, Oct 2026) 1142, $2.42; 5 Seedance 2.0 (Mar 2026) 1140, $22.45; 6 Kling 4.0 (Oct 2026) 1137, $12.60; 7 MiniMax H3 768p (Jul 2026) 1135, $4.80; 8 Seedance 2.5 Flash 720p (Nov 2026) 1130, $9.00; 9 HiDream-O1-Video-1.1 1128, $6.00; 10 SkyReels V4 1124, $21.00. No Google model appears in the top 15. — [Artificial Analysis image-to-video leaderboard](https://artificialanalysis.ai/video/leaderboard/image-to-video)

Kling 4.0 (Kuaishou)
- Announced 27 September 2026; 3 to 30 s clips; 720p, 1080p and native 4K (on the Morphic host); first and last frame; up to 15 references (10 images, 5 video clips); stereo audio; 21:9 added; Flash variant is 3 to 20 s and 720p only; Kling's 10-keyframe control and 10-bit HDR are not exposed on that host. — [Morphic: Kling 4.0](https://morphic.com/resources/models/kling-4)
- One API reseller lists Kling 4.0 aspect ratios Auto, 16:9, 9:16, 1:1, 21:9, 4:3, 3:4; resolutions 720P/1080P/4K ("4K takes noticeably longer to generate"); first frame, last frame and up to 8 to 10 keyframes; official launch stated as 15 October 2026. Price per second without video input: 720p $0.1425, 1080p $0.2125, 4K $0.495. — [kie.ai: Kling 4.0](https://kie.ai/kling-4-0)
- Some reviewers report that 4K is on the spec sheet but that Kling's own API was outputting 720p and 1080p at the time of writing; prices vary widely by host (e.g. Artlist 175 credits/s at 720p vs 650 at 4K) (search summary, September to October 2026 sources). — [Zeely: Kling 4.0 review](https://zeely.ai/blog/kling-4-0-review/); [Artlist help: Kling 4.0](https://help.artlist.io/hc/en-us/articles/40075326862237-Kling-4-0)
- Kling plans (approximate, 30 October 2026): Free; Standard about $10; Pro about $37; Premier about $92; Ultra about $180 per month. Free plan output is watermarked; Standard and above remove it. An editorial comparison calls Kling 4.0 "too new for reliable independent rankings". — [AI BirdView, 30 Oct 2026](https://aibirdview.com/blog/runway-vs-kling-vs-luma)

Seedance 2.5 (ByteDance)
- Live since 7 August 2026; 4 to 30 s in one generation; aspect ratios 16:9, 4:3, 1:1, 3:4, 9:16, 21:9; first and last frame supported; image, video and audio references; billing assumes 24 fps. On OpenRouter it is offered at 480p and 720p only ("No 1080p or 4K output, unlike Seedance 2.0"); about $0.103/s at 480p and $0.231/s at 720p; "not frame-exact or reliably repeatable". — [OpenRouter: Seedance 2.5 review, updated 24 Sep 2026](https://openrouter.ai/blog/insights/seedance-2-5-review/)
- Conflict: other hosts list 480p/720p/1080p/4K tiers (fal about $1.164/s at 1080p and $1.840/s at 4K; kie.ai $0.79/s at 1080p and $1.255/s at 4K), one guide says 1080p and 4K on some platforms are upscales, and another says 4K is not supported on the BytePlus API (search summary). — [fal: what is Seedance 2.5](https://fal.ai/learn/tools/what-is-seedance-2-5); [kie.ai: Seedance 2.5](https://kie.ai/seedance-2-5); [CamClo3D: Seedance pricing](https://camclo3d.com/blog/seedance-pricing)

Runway (Gen-4.5, Aleph 2.0)
- Editorial comparison, 30 October 2026: Runway native 1080p with 4K via upscaling; clips about 2 to 10 s; first-frame image input (no end frame noted); praised for controlled, cinematic camera work; Aleph 2.0 does targeted video-to-video edits; about $0.29/s at 1080p (12 credits/s); plans Free, Standard $15, Pro $35, Max $95; free plan watermarked, paid plans remove it; no native audio. — [AI BirdView, 30 Oct 2026](https://aibirdview.com/blog/runway-vs-kling-vs-luma)
- Conflict: another source cites Runway's help centre as 720p for Gen-4.5 and warns to "verify export and upscale options before promising 4K delivery" (search summary). — [Kenerate: Kling vs Runway vs Luma](https://kenerateai.com/blogs/kling-vs-runway-vs-luma-2026)

Luma (Ray3.2, Ray3.14)
- October 2026: Ray3.2 outputs 360p to 1080p (no 4K listed); 5 or 10 s clips; up to 16 keyframes at chosen points; 16-bit HDR (2x credits) and EXR (3x credits); no audio on new shots. Ray3.14 is native 1080p with Extend. Modify Video (video-to-video restyle with Motion and Structure sliders 1 to 9) returns the source length up to 20 s at 24 fps and costs 36 to 144 credits per second of source. Reframe outputs 9:16, 3:4, 1:1, 4:3, 16:9, 21:9. Plans: Plus $30/month (10,000 credits), Pro $90 (40,000), Ultra $300 (150,000). — [The Post Flow: Luma AI models](https://thepostflow.com/ai/luma-ai-models/)
- Luma price about $0.24/s at 1080p SDR and about $0.06/s at 720p. — [AI BirdView, 30 Oct 2026](https://aibirdview.com/blog/runway-vs-kling-vs-luma)

Others
- Sora 2: reported delisted from the leaderboard and being discontinued by OpenAI; Hailuo 2.3 6 to 10 s at 768p to 1080p; Wan 2.6 open weights (Apache 2.0) up to 1080p, 10 to 15 s (search summary; mixed-date sources). — [Techsy: best AI video models 2026](https://techsy.io/en/blog/best-ai-video-models)
- Wan 3.0 is mentioned as costing about half of Seedance 2.5 at the same lengths. — [OpenRouter: Seedance 2.5 review](https://openrouter.ai/blog/insights/seedance-2-5-review/)

Architecture and real-estate fidelity
- A 16 September 2026 real-estate guide (explicitly editorial, no measured fidelity scores) lists failure modes: rooms looking larger than they are, stretched proportions, changed walls, vanished fixtures, altered windows, a window frame bending mid-clip, and stitched scenes implying a walkthrough "the model never knew". It rates Kling the first generative model to pilot for short, restrained hero clips, Runway when iteration and editing control matter, and Luma for start/end-frame control but medium to high risk when the move reveals unseen geometry. It advises a "motion budget" per shot and tracking "cost per accepted clip". — [DIY AI: best AI real estate video generators](https://diyai.io/ai-tools/video-generation/best-ai-real-estate-video-generators/)
- The same guide proposes a pilot protocol: 4 source images x 2 motion requests x 3 repeats = 24 clips per model, judged pass/fail on windows, doorways, proportions, fixed fittings, floors and walls, external context, furniture scale and temporal stability. — [DIY AI](https://diyai.io/ai-tools/video-generation/best-ai-real-estate-video-generators/)

### Inferences
- For a portrait phone hero that must be sharp, Kling 4.0 is the only option here with corroborated native 9:16 at 4K (2160x3840 if the host honours it) and a 30 s single take with first/last frame and keyframes; verify on Kling's own app that 4K is actually delivered, since two sources dispute availability.
- A 30 s single take (Kling 4.0 or Seedance 2.5) could cover the whole aerial arrival in one generation, removing the ffmpeg joins between 8 s Veo clips and the visible seams they cause while scrubbing.
- The walk-through film (entrance, lobby, apartment, roof terrace) is the high-risk case identified by the real-estate guide: room-to-room moves from stills force the model to invent geometry. It is the shot most likely to benefit from a 3D-guided or fully rendered approach (sections 3 and 7).
- Arena Elo rewards general appeal with audio; it says nothing about straight lines, repeating windows or stable interiors, so rank order should not be read as architectural suitability.

### Gaps
- No independent, measured benchmark of geometric/temporal consistency on buildings or interiors was found for any 2026 model.
- Kling's own pricing page and release notes were not fetched (third-party hosts only); credit cost per 4K second on Kling's own plans is unverified.
- MAGI-2, Boreal-H3, MiniMax H3 and HiDream-O1 specs (resolution, portrait, clip length, start/end frames) were not researched beyond the leaderboard.
- Frame rate for Kling 4.0 and Seedance 2.5 output is not stated in the sources (Seedance billing assumes 24 fps).

## 3. Keeping a building consistent across shots

### Takeaway
The dependable techniques are to drive every clip from fixed still images (image-to-video with first and last frames chained between shots, plus reference images), and, for the strongest lock on geometry and camera path, to render a simple Blender blockout as a depth or clay control video and let a video model only supply the look. Text-only generation and stitched independent clips are the main cause of a building that changes between shots.

### Cited Findings
- Flow offers both mechanisms: "Frames to video" with start and end frames, and "Ingredients to video" with reference images or videos tagged by `@name`. — [Google Flow Help: create videos](https://support.google.com/flow/answer/16353334?hl=en)
- Omni extension analyses up to 10 s of the previous video rather than only the final second "to keep visual consistency", in 10 s increments up to 40 s. — [Android Authority, 28 Aug 2026](https://www.androidauthority.com/google-flow-gemini-omni-1-1-flash-video-update-3704288/)
- Multi-keyframe control: Kling 4.0 up to 10 keyframes and 15 references; Luma Ray3.2 up to 16 keyframes. — [Morphic: Kling 4.0](https://morphic.com/resources/models/kling-4); [The Post Flow: Luma AI models](https://thepostflow.com/ai/luma-ai-models/)
- Limits of keyframing: "more control does not guarantee accuracy"; keyframed orbits still require the model to invent what the source images do not show, and a feature can be correct in the first frame and wrong later. — [DIY AI](https://diyai.io/ai-tools/video-generation/best-ai-real-estate-video-generators/)
- Depth-guided workflow (27 November 2026 write-up): block out the scene in Blender 5.3 with grey boxes, animate a real camera, render a depth pass (near white, far black; Cycles at 1 sample), pack to `depth.mp4` at 16 fps, feed it as the control video to Wan 2.1 VACE in ComfyUI with a restyled first frame as reference and a prompt describing only the look. Tested at 832x480, 81 frames (about 5 s at 16 fps); the 1.3B model variant targets a 6 GB VRAM GPU. Claimed benefit: "depth exported from Blender is exact, and it does not flicker between frames", so geometry, camera path and prop placement hold across shots. Limits: informal tests on a simple blockout, no metrics; depth near/far range must match the set. — [DEV Community: Blender script for depth-guided video models](https://dev.to/neeraj_sharma_757fbb49aa7/make-ai-video-follow-your-camera-a-tested-blender-script-for-depth-guided-video-models-5890)
- Wan 2.2 VACE accepts depth and pose control video "to keep motion and structure locked frame to frame"; depth, OpenPose and Canny passes feeding ComfyUI are the "advanced local route" (search summary). — [Flick: Blender for AI filmmaking, 2026 guide](https://flick.art/blog/blender-ai-filmmaking)
- A clay pass (every object plain grey, clean shapes and light) is described as a simpler control input that works well for camera-move animations with a hosted model (search summary). — [Morphic: how to turn a Blender render into AI video](https://morphic.com/resources/how-to/blender-ai-video)
- Luma Modify Video restyles an input video with Structure and Motion sliders (1 to 9), up to 20 s at 24 fps, up to 1080p. — [The Post Flow: Luma AI models](https://thepostflow.com/ai/luma-ai-models/)
- Flow's Omni Flash 1.2 supports video-to-video editing for both aspect ratios, 3 to 15 s for subscribers. — [Google Flow Help: models and supported features](https://support.google.com/flow/answer/16352836?hl=en)
- For architecture stills, the ControlNet preprocessors commonly used are depth, Canny, lineart, MLSD (straight-line detection) and segmentation (search summary; course page). — [Udemy: Archviz with Blender and Stable Diffusion](https://www.udemy.com/course/archviz-with-blender-and-stablediffusion/)

### Inferences
- A practical chain for the two films: produce a small set of approved, high-resolution portrait keyframe stills of the same tower (from an image model with the tower as a reference, or from a Blender render), then generate each shot as first-frame to last-frame, using the last frame of shot N as the first frame of shot N+1 so joins are pixel-continuous for scrubbing.
- The open depth-guided route (Wan VACE) gives the best geometric lock but is demonstrated only at 480p-class resolution, so it would need heavy upscaling; hosted restyle tools (Luma Modify at 1080p, Flow video-to-video at 720p, Kling edit mode) trade some lock for resolution.
- The clay or depth pass costs almost nothing to render (seconds for 81 frames in the cited test), so a rough massing model of the tower and a single camera path is a cheap way to make both the portrait and landscape versions share identical camera motion.

### Gaps
- No source measured how well Flow/Omni, Kling or Luma hold a specific building's facade (window count, balcony rhythm) across separately generated shots.
- No tested 2026 example was found of depth-guided video at 1080p or higher for architecture; Wan 2.6/3.0 control-video capabilities were not researched.
- Whether Flow's video-to-video editing preserves the input's camera path and geometry strictly enough for a clay-to-photoreal restyle is undocumented.

## 4. AI video upscaling in late 2026

### Takeaway
Diffusion upscalers (Topaz Starlight Precise 2.6, SeedVR2, FlashVSR) now add plausible fine texture where GAN upscalers such as Real-ESRGAN mostly sharpen, but that detail is invented, they are slow on a consumer GPU (roughly 0.2 to 1 frame per second at high resolution), and small text or fine repeating patterns can be misread as texture. Generating natively at the highest available resolution, then upscaling modestly, beats upscaling a centre crop.

### Cited Findings
Topaz Video (formerly Topaz Video AI)
- Pricing (page accessed 4 December 2026): Topaz Video desktop for Mac and PC at $59/month, $39/month on annual commitment, or $299/year, with unlimited local rendering and 25 monthly cloud credits; commercial use for organisations under $1M annual revenue. Topaz Video Pro $74/month (annual) or $699/year. No perpetual licence is mentioned. — [Topaz Labs pricing](https://www.topazlabs.com/pricing)
- Local models listed: Starlight Precise 2.6, Starlight Mini, Proteus, Proteus Natural, Iris, Nyx, Rhea, Rhea XL, Artemis, Gaia, Gaia 2, Theia, Apollo, Chronos, Aion, Themis, Hyperion 2.5 (SDR to HDR), Stabilization. Cloud-only: Starlight Sharp, Starlight HQ, Starlight Fast 2. — [Topaz Labs pricing](https://www.topazlabs.com/pricing)
- Starlight Precise 2.5/2.6 is a diffusion model for "medium to high quality content, including generated, live-action, and restoration footage"; it improves AI-generated video that looks "soft, plastic, or slight artificial" provided the content has solid structure. Output up to 4K; scale options Minimum, 2x, 3x, 4x. Hardware: Nvidia or AMD 12 GB VRAM minimum with 32 GB RAM, 16 GB VRAM recommended; Apple Silicon 16 GB minimum. Runs locally with all licences. Known limits: "Text that is too small, blurry, or inconsistent may not process correctly" because the model can read it as texture or pattern; heavy motion blur may be rendered as texture; cannot be combined with other filters; long render times expected. Version 2.6 adds three sharpness levels, better temporal consistency and up to 15% faster local rendering. — [Topaz docs: Starlight Precise 2.5/2.6](https://docs.topazlabs.com/topaz-video/project-starlight-series/starlight-precise-25)
- Speed reports: a Topaz-cited test took 18 min 45 s to bring a 15 s, 30 fps clip to 4K with Precise 2.6 (search summary); an RTX 4090 user reported 0.2 frames per second for 1080p60 to 4K60 with Starlight Precise 2.6. — [Creatide: Starlight Precise 2.6 vs 2.5](https://creatide.ai/blog/starlight-precise-2-6-vs-2-5-what-changed); [Topaz Community: Topaz Video 1.7.0 thread](https://community.topazlabs.com/t/topaz-video-1-7-0/104328?page=11)
- Hosted Starlight pricing via an API marketplace: $1.20 per 10 s for output up to 1080p and $2.60 per 10 s for 4K (search summary). — [fal: video-to-video upscalers](https://fal.ai/learn/tools/video-to-video-upscalers)

SeedVR2 (open source, Apache 2.0)
- Independent RTX 4090 test: a 451-frame 640x480 clip upscaled to 1440x1080 took 9.0 minutes (0.83 fps) with VRAM peaking at 15.2 GB. — [Pixedi lab: SeedVR2 vs ESRGAN on one RTX 4090](https://pixedi.com/lab/seedvr2-vs-esrgan-4090)
- Guides put 24 GB VRAM as the comfortable level for the 7B model at 1080p and above; quantised GGUF/FP8 variants and block swap lower this, with 4K quoted as needing at least 12 GB at batch size 5; vendor blogs quote 12 to 45 minutes for a 30 s clip at 4K on an RTX 4090 (search summary; commercial sources whose figures do not reconcile). — [seedvr2.net: GGUF 4K guide](https://seedvr2.net/blog/tutorials/seedvr2-gguf-4k-upscaling-guide-2026)
- Hosted price: SeedVR2 $0.001 per megapixel of video; FlashVSR $0.0005 per megapixel. — [fal: video-to-video upscalers](https://fal.ai/learn/tools/video-to-video-upscalers)
- A research paper notes SeedVR2 "may occasionally produce over-sharpened results" (search summary). — [arXiv 2603.22998: VQ-Jarvis](https://arxiv.org/pdf/2603.22998)

FlashVSR (open source)
- Authors' figures: about 17 fps at 768x1408 on a single A100; 11.8x faster than SeedVR2-3B with peak memory 11.1 GB versus 52.9 GB on a 101-frame clip; leads on perceptual metrics (MUSIQ, CLIPIQA, DOVER). — [arXiv 2510.12747: FlashVSR](https://arxiv.org/pdf/2510.12747)
- v1.1 released November 2025 with "enhanced stability + fidelity"; maintainers strongly recommend the 4x setting. — [Hugging Face: FlashVSR v1.1](https://huggingface.co/Minxw/FlashVSR-v1.1)
- A vendor comparison (sells both, not independent) says FlashVSR handles smaller text more gracefully while SeedVR2 has a slight edge when text is already legible. — [Upsampler: SeedVR vs FlashVSR](https://upsampler.com/blog/seedvr-vs-flashvsr-ai-video-super-resolution-2026)

In-generator upscaling
- Flow: free upscale to 1080p for clips up to 10 s (subscribers); 4K for 50 credits (Ultra). — [Google Flow Help: manage credits](https://support.google.com/flow/answer/16526234)

### Inferences
- The current Real-ESRGAN x4plus pass on stills is a per-frame GAN upscale with no temporal model; applied to a frame sequence that is scrubbed, it risks frame-to-frame shimmer on window grids. Video diffusion upscalers process frames in temporal batches and are the more appropriate class for a scrubbed sequence.
- Workload estimate (my arithmetic): two films of roughly 20 to 40 s at 24 fps are about 500 to 1,000 frames each. At the reported 0.2 to 0.8 fps on an RTX 4090, a 4K-class upscale is roughly 10 to 80 minutes per film locally, or a few dollars per film on hosted Starlight ($2.60 per 10 s at 4K). Compute cost is not the constraint; artefact review is.
- Because diffusion upscalers hallucinate detail, facade elements such as mullions, signage and balcony rails should be compared against the source at several frames; upscaling factor should be kept low (for example native 1080x1920 portrait to 2160x3840, 2x) rather than 4x from a 608-pixel-wide crop.
- For phones, a final delivered frame around 1080 to 1440 pixels wide in portrait is the realistic target (assumption: typical phone panels are roughly 1080 to 1320 physical pixels wide), so a clean native 1080x1920 source may need no upscaling at all for the mobile version.

### Gaps
- No controlled, independent test of upscaler artefacts specifically on architecture (straight lines, repeating windows, small signage) was found; evidence is vendor documentation and anecdote.
- No measurement of how much true (non-hallucinated) detail any upscaler recovers from 1080p to 4K; by construction, diffusion upscalers synthesise it.
- Real-ESRGAN video temporal behaviour in 2026 and Topaz Starlight Mini speed/quality were not sourced.
- FlashVSR and SeedVR2 consumer-GPU timings at true 4K output are not independently benchmarked.

## 5. Frame interpolation for smooth scrubbing

### Takeaway
RIFE v4.6 is several generations old; the RIFE author recommends 4.25 (4.26 is the newest listed, September 2024) and notes 4.24+ suits diffusion-generated video, while GIMM-VFI and FILM are the slower fallbacks for fast pans and large motion. For scroll scrubbing, tutorials converge on roughly 60 to 180 frames per section, so interpolation is often unnecessary if clips are generated long enough at 24 fps.

### Cited Findings
- Practical-RIFE model list (README accessed 4 December 2026): 4.26 (2024-09-21), 4.25.lite (2024-10-20), 4.25 (2024-09-19), 4.22, 4.21, 4.20, 4.18, 4.17 (adds gram loss from FILM), 4.15, 4.14, v4.9.2 (2023-11-01), v4.3 (2022-08-17). "Currently, it is recommended to choose 4.25 by default for most scenes." A 2024.08 note says 4.24+ is "quite suitable for post-processing" some diffusion-generated videos. No model newer than late 2024 is listed. — [GitHub: hzwer/Practical-RIFE](https://github.com/hzwer/Practical-RIFE)
- GIMM-VFI models motion implicitly and predicts flow for arbitrary timesteps at any resolution. — [arXiv 2407.08680: Generalizable Implicit Motion Modeling](https://arxiv.org/html/2407.08680v5)
- Benchmark (2025 Disney Research supplement, SNU-FILM subset): GIMM-VFI PSNR 20.82 and LPIPS 0.2232 versus FILM (large) PSNR 18.99 and LPIPS 0.2887 (search summary). — [Disney Research supplemental paper](https://studios.disneyresearch.com/app/uploads/2025/07/Controllable-Tracking-Based-Video-Frame-Interpolation-Supplemental-Paper.pdf)
- Community reports (anecdotal): GIMM-VFI holds up better on fast pans and occlusions where RIFE ghosts; on a matched clip RIFE took about 9 s, FILM about 12 s and GIMM-VFI variants 25 to 53 s; on the most extreme frames GIMM-VFI can produce a "cottage cheese" texture where GMFSS is smoother (search summary). — [Wanx Troopers: frame interpolation notes](https://wanx-troopers.github.io/vfi.html)
- A 2026 ComfyUI guide recommends rife49 as the all-round choice, rife426 for newer results, and switching to FILM when RIFE ghosts or warps on large motion (search summary). — [FreakyJolly: ComfyUI frame interpolation](https://freakyjolly.com/comfyui-frame-interpolation/)
- PSNR/SSIM do not reliably reflect how acceptable interpolated frames look. — [arXiv 2508.09078: motion-based metrics for VFI](https://arxiv.org/html/2508.09078v2)
- Topaz Video includes the Apollo, Chronos and Aion interpolation models locally in the $299/year plan. — [Topaz Labs pricing](https://www.topazlabs.com/pricing)
- Scroll sequences: tutorials suggest roughly 60 to 150 frames, or 60 to 180 frames, per section; one works from a 6 s clip at 24 fps (about 144 frames); one argues more frames add page weight without looking smoother because visitors scroll in jumps; scrubbing a video element needs frequent keyframes, which is why canvas image sequences are preferred; a coarse first pass (every 8th frame) then filling gaps is a recommended loading pattern (search summary of tutorial and vendor pages). — [Scrollhaus: image sequence scroll animation with canvas](https://scrollhaus.ai/blog/image-sequence-scroll-animation-canvas/); [GSAP Vault: scroll image sequence tutorial](https://gsapvault.com/blog/scroll-image-sequence-tutorial); [Builder.io: 3D scrolling animation with GSAP and Veo 3](https://www.builder.io/blog/3d-gsap)

### Inferences
- RIFE v4.6 falls between v4.3 (August 2022) and v4.9.2 (November 2023) in the author's list, so the current pipeline's interpolator is roughly three to four years old; moving to 4.25/4.26 is a free quality gain if interpolation is kept at all.
- With 15 s (Flow Omni) or 30 s (Kling 4.0, Seedance 2.5) native clips at 24 fps, a single shot yields 360 to 720 real frames, already well above the 60 to 180 frames tutorials call sufficient; the better lever is to generate slower, longer camera moves and then drop frames, rather than doubling frames by interpolation.
- Interpolation is most error-prone exactly where architecture is unforgiving: fast lateral moves past repeating windows and thin rails (large displacement plus periodic patterns invite ghosting). Slower camera motion in the source reduces per-frame displacement and makes any interpolation, and any scrub, look cleaner.
- If a scrubbed sequence is paused on an interpolated frame, ghosting is far more visible than in playback, so interpolated frames deserve stricter review for a scrub than for a video.

### Gaps
- No controlled 2026 comparison of RIFE 4.25/4.26, GIMM-VFI, FILM and Topaz Apollo/Chronos on fast architectural camera moves was found.
- No quantitative guidance exists on source frames per second needed per unit of scroll; the 60 to 180 frame range is tutorial consensus, not measurement.
- No quality data on Topaz Apollo/Chronos/Aion in 2026 was retrieved.

## 6. Portrait and landscape versions of the same shot

### Takeaway
Generating a native 9:16 version (from the same keyframes and, ideally, the same control video) is the highest-quality route; cropping only works from a genuinely high-resolution master; AI reframing/outpainting invents about two-thirds of the vertical frame and is the riskiest for architecture.

### Cited Findings
- Flow's Omni Flash 1.2 and Veo 3.1 Lite both generate in "both aspect ratios" for text, frames and ingredients modes. — [Google Flow Help: models and supported features](https://support.google.com/flow/answer/16352836?hl=en)
- Kling 4.0 lists 16:9, 9:16, 1:1, 21:9, 4:3, 3:4; Seedance 2.5 lists 16:9, 4:3, 1:1, 3:4, 9:16, 21:9. — [kie.ai: Kling 4.0](https://kie.ai/kling-4-0); [OpenRouter: Seedance 2.5 review](https://openrouter.ai/blog/insights/seedance-2-5-review/)
- Luma Reframe outputs 9:16, 3:4, 1:1, 4:3, 16:9 and 21:9 and works on uploaded footage; the source-length limit is stated inconsistently (12 s vs 16 s). — [The Post Flow: Luma AI models](https://thepostflow.com/ai/luma-ai-models/)
- Runway's Expand Video generates new canvas around an existing clip (first shipped late 2024) (search summary). — [Magic Hour: best AI video expanders](https://magichour.ai/blog/best-ai-video-expanders)
- A 16:9 to 9:16 outpaint means roughly two-thirds of the vertical video is newly generated; the trade-off is the risk of invented or inconsistent objects, textures and motion, and generated background can shift geometry (search summary). — [HackerNoon: reframe AI-generated video for any aspect ratio](https://hackernoon.com/how-to-reframe-ai-generated-video-for-any-aspect-ratio-without-regenerating-it)
- A plain 9:16 crop of 16:9 footage keeps only the middle third of the frame; a 4K landscape source cropped to 9:16 still gives a full 1080x1920 clip, a 720p source does not (search summary). — [MomentClip: convert landscape video to vertical](https://www.momentclip.studio/blog/video-editing/how-to-convert-landscape-video-to-vertical)

### Inferences
- Pixel budgets for the crop route (my arithmetic): a 16:9 master cropped to 9:16 yields about 405x720 from 720p, 608x1080 from 1080p and 1215x2160 from 4K. Only a native 4K landscape master (Kling 4.0, or Veo 3.1 GA on the enterprise platform) makes crop-to-portrait viable for phones; a Flow 4K upscale of a 720p render would be cropping upscaled pixels.
- Generating twice gives the best portrait composition (a tower is a vertical subject, so 9:16 lets it fill the frame), but the two versions will differ unless both are pinned to the same first/last keyframes or the same Blender control video; minor differences between breakpoints are invisible to visitors since nobody sees both versions.
- A middle route: generate one master in 1:1, 4:3 or 3:4 at the highest resolution and crop both ways. This loses fewer pixels per crop than 16:9 to 9:16 but is only available on generators offering those ratios (Kling 4.0, Seedance 2.5; not Flow).
- Outpainting a landscape tower shot to portrait would require the model to invent the sky above and the ground or podium below, which is precisely the property-specific content that should not be invented.

### Gaps
- No resolution or quality specs were found for Runway Expand Video or Luma Reframe output in 2026, and no test of either on architectural footage.
- Flow has no documented reframe/outpaint tool in the help pages fetched; whether Omni video-to-video editing can re-aspect a clip is unknown.

## 7. Conventional alternative: Blender render, and hybrid Blender plus AI

### Takeaway
A Blender render is the only route that guarantees identical geometry in every frame, any resolution and aspect ratio from one scene, and frame-perfect scrub continuity, at the cost of modelling and lighting effort and render time (minutes per Cycles frame for interiors, seconds for Eevee). The hybrid (Blender geometry and camera, AI for the look) is credible but currently proven only at low resolution in open tools.

### Cited Findings
- Render-time ranges (vendor table, no test scene given): typical 1080p frame 5 to 60 s in Eevee Next versus 2 to 30 minutes in Cycles. — [Super Renders Farm: Eevee vs Cycles, 2026](https://superrendersfarm.com/article/eevee-vs-cycles-cloud-render-farm-comparison-2026)
- A studio comparison (March 2026) reports Blender Cycles with OptiX denoising taking 17 min 48 s for a complex interior on an RTX 4090 (V-Ray GPU 14 min 22 s), and says Eevee is fine for exteriors and presentation animations but interiors with complex global illumination still need Cycles for reliable photorealism. (The same article makes a doubtful claim about Blender's GPU backend, so treat it cautiously.) — [Phoenix 3D Art: Blender vs 3ds Max for archviz 2026](https://www.phoenix3dart.com/2026/03/blender-vs-3ds-max-archviz-2026.html)
- One controlled data point: an RTX 4090 Cycles scene at 1080p took 8.37 s per image; platform medians were 5.54 s (Cycles) and 0.76 s (Eevee) across very different customer scenes. — [Turna: Eevee vs Cycles](https://geturna.com/en/guides/eevee-vs-cycles)
- Community test (Blender 4.2, older): 1920x1080, Cycles 512 samples with OIDN about 1:14 to 1:26 per frame versus about 6 s for Eevee Next at 128 samples, with differences mainly in colour balance. — [Blender Artists: Cycles vs Eevee Next comparison](https://blenderartists.org/t/cycles-vs-eevee-next-comparison/1540799)
- Render-farm cost: roughly $0.08 to $0.65 per frame for a mid-range 1080p archviz walkthrough. — [Super Renders Farm: cloud rendering cost per frame 2026](https://superrendersfarm.com/article/cloud-rendering-cost-per-frame-2026)
- Outsourced studio prices for walkthrough animation (vendor marketing pages, wide spread): from $2,200 per minute; about $25 to $40 per second for simple walkthroughs and $100 to $250+ per second for complex ones; other pages quote $35 to $350 per second (search summary). — [Maverick Frame: 3D walkthrough animation cost 2026](https://maverickframe.com/blog/3d-walkthrough-animation-cost/); [VizCraft: architectural animation cost 2026](https://vizcraft.ai/blog/posts/architectural-animation-cost)
- Hybrid: a Blender blockout plus depth pass drives Wan VACE so that "geometry, camera path, and prop size/placement stay fixed across shots"; tested at 832x480 and 81 frames. — [DEV Community: depth-guided video from Blender](https://dev.to/neeraj_sharma_757fbb49aa7/make-ai-video-follow-your-camera-a-tested-blender-script-for-depth-guided-video-models-5890)
- A comparison of the two routes notes the Blender pipeline "can produce more polished, fully custom 3D renders, but it demands real 3D skill and patience with render times" (search summary). — [MindStudio: Cozy Clay previz tool](https://www.mindstudio.ai/blog/cozy-clay-free-3d-previz-tool)

### Inferences
- Render budget estimate (my arithmetic, using the cited ranges): two films totalling about 60 s at 24 fps are 1,440 frames per aspect ratio, 2,880 for portrait plus landscape. At 1 to 2 minutes per Cycles frame on a single high-end GPU that is roughly 2 to 4 days of continuous rendering; at 5 to 10 s per Eevee frame it is 4 to 8 hours; on a farm at $0.08 to $0.65 per frame it is about $230 to $1,870. The dominant cost is therefore modelling, materials and lighting labour, not rendering.
- Because a scrubbed film can be rendered at a lower frame count (for example 12 fps of camera motion, 150 to 300 frames per film), the render budget can be cut by half or more with no visible loss in a scroll-driven presentation.
- A split strategy fits the two films: the aerial arrival is a single exterior object with sky and context, which AI generators handle well and Eevee could also render cheaply; the entrance-to-roof walk-through crosses four spaces, where AI consistency is weakest and a modelled scene (or at least a modelled blockout as control) gives the most benefit.
- A Blender scene makes the portrait and landscape versions trivial: same camera path, two resolutions (for example 2160x3840 and 3840x2160), identical geometry.
- Cycles animations need per-frame denoising, and denoiser inconsistency between frames is a known source of shimmer; no source quantified it, so a short test sequence should be scrubbed before committing to a full render.

### Gaps
- No sourced estimate of person-days for a small team to model a tower plus lobby, apartment and roof terrace to photoreal standard in Blender.
- Asset libraries (for furniture, vegetation, HDRI skies, materials) and AI-assisted modelling tools (text or image to 3D, AI material generation) were not researched; no 2026 sources were collected on their quality for archviz.
- No direct, tested comparison of sharpness and consistency between a Cycles render and 2026 AI video for the same architectural shot was found.
- No source on temporal denoising behaviour for Cycles in Blender 5.x.

## 8. Compression of final frames for the web

### Takeaway
For fine architectural detail and dusk gradients, AVIF is the stronger format because it supports 4:4:4 chroma and 10-bit depth, whereas lossy WebP is fixed at 8-bit 4:2:0; current, authoritative quality-number guidance is thin, so settings must be chosen by testing the actual sky frames.

### Cited Findings
- Lossy WebP works exclusively with 8-bit YCbCr 4:2:0 (lossless WebP uses RGBA). — [Smashing Magazine: modern image formats AVIF and WebP (2021)](https://www.smashingmagazine.com/2021/09/modern-image-formats-avif-webp/)
- In a comparison, JPEG showed blocky artefacts and visible colour banding in clouds and water, with noticeably less in WebP and AVIF. — [Smashing Magazine (2021)](https://www.smashingmagazine.com/2021/09/modern-image-formats-avif-webp/)
- Jake Archibald disabled chroma subsampling in AVIF "to keep the colours sharp" in his comparison images. — [jakearchibald.com: AVIF has landed (2020)](https://jakearchibald.com/2020/avif-has-landed/)
- libavif documentation summaries: 4:4:4 is the maximum-quality option at notably higher encode cost; 4:2:0 is the standard web choice; a Sharp YUV downsampling method (originally from WebP) reduces colour bleeding at 4:2:0; 10-bit encoding reduces gradient banding in skies and shadows; dithering can be applied when reducing bit depth (search summary; site is not the official libavif repository). — [libavif chroma subsampling article](https://libavif.web.app/article/libavif-chroma-subsampling-4-4-4-4-2-2-and-4-2-0); [libavif bit depths article](https://libavif.web.app/article/supported-bit-depths-in-libavif-image-encoding)
- GDAL's AVIF driver defaults to quality 60 with 4:4:4 subsampling and supports 8, 10 and 12-bit output. — [GDAL AVIF driver](https://gdal.org/drivers/raster/avif.html)
- A low-authority guide suggests quality 80 to 85 with 4:4:4 for graphics with text. — [openaviffile.com: best settings for AVIF encoding](https://openaviffile.com/best-settings-for-avif-encoding/)
- Sequence practice: serve frames compressed as WebP or AVIF at display size, keep a poster visible until the first frame paints, and load a coarse subset first (search summary). — [Scrollhaus: image sequence scroll animation with canvas](https://scrollhaus.ai/blog/image-sequence-scroll-animation-canvas/)

### Inferences
- Thin, high-contrast coloured edges (warm window light against a blue dusk facade, red aircraft-warning lights, signage) are where 4:2:0 chroma subsampling visibly softens architecture; 4:4:4 AVIF, or at minimum sharp-YUV conversion for 4:2:0, protects them.
- Banding risk is compounded upstream: Veo/Omni outputs are 8-bit H.264 with their own compression, and delogo, interpolation and upscaling each re-quantise. Extracting frames to a lossless intermediate (PNG, ideally 16-bit after any upscaling), adding light grain or dither before the final encode, and encoding 10-bit AVIF are the standard countermeasures; these are engineering inferences, not sourced test results.
- Canvas decoding cost matters on phones: AVIF frames decode more slowly than WebP or JPEG, so a 10-bit 4:4:4 AVIF sequence should be tested for scrub latency on a mid-range Android device before being adopted; a WebP or JPEG fallback at higher quality may scrub more smoothly.
- Encoding portrait frames at the displayed size (about 1080 to 1290 pixels wide for phones, on the assumption above) keeps bytes per frame low enough to afford higher quality settings than a downscaled-in-browser 4K frame.

### Gaps
- No authoritative 2025 to 2026 source gives recommended AVIF/WebP/JPEG quality numbers for architectural image sequences or for avoiding sky banding; nothing compared 4:4:4 versus 4:2:0 on gradient banding directly.
- No data found on AVIF versus WebP decode speed for canvas scrubbing on 2026 phones, or on browser support for 10-bit AVIF rendering in canvas.
- JPEG XL status for this use was not researched.

## 9. Legal and labelling: watermark removal and AI-generated property imagery (UAE, India)

### Takeaway
Google itself now lets users switch off the visible watermark (announced 14 August 2026), so painting it out is unnecessary, but SynthID and C2PA provenance always remain and should not be stripped. India has binding 2026 rules on labelling synthetic audio-visual content aimed mainly at platforms and tools; the UAE has no confirmed AI-specific labelling law but has advertising permit and content rules; nothing specific to AI property renders was found for RERA, so this needs local legal confirmation.

### Cited Findings
Generator terms and practice
- Google: visible watermark toggle in Gemini and Flow announced 14 August 2026; unavailable where law requires visible marks (EU, South Korea named); invisible SynthID and C2PA metadata "will always stay embedded". — [GIGAZINE, 17 Aug 2026](https://gigazine.net/gsc_news/en/20260817-google-visible-watermarks/)
- Before the toggle, the visible mark applied to all Veo videos except those made by Ultra members in Flow. — [Google blog: Veo 3 expansion](https://blog.google/products/gemini/veo-3-expansion-mobile/)
- SynthID is described as built into the pixels and designed to survive cropping, filters, compression and re-encoding; cropping or inpainting the visible mark does not remove it (search summary; third-party guide). — [veo3ai.io: remove Google Flow watermark](https://www.veo3ai.io/blog/remove-google-flow-watermark)
- Google's Generative AI Prohibited Use Policy (dated 17 December 2024) does not mention watermarks or SynthID by name; it prohibits circumventing abuse protections or safety filters and misrepresenting provenance, for example claiming content was created solely by a human in order to deceive (search summary). — [Google: Generative AI Prohibited Use Policy](https://policies.google.com/terms/generative-ai/use-policy?hl=en-IN)
- Runway and Kling: free-plan output is watermarked; paid plans (Runway paid tiers; Kling Standard and above) remove it. — [AI BirdView, 30 Oct 2026](https://aibirdview.com/blog/runway-vs-kling-vs-luma)

India
- The IT (Intermediary Guidelines and Digital Media Ethics Code) Amendment Rules 2026 were notified by MeitY on 10 February 2026 (G.S.R. 120(E)) and came into force on 20 February 2026. They define "synthetically generated information" (SGI) covering audio, visual and audio-visual content; AI tools and large platforms must ensure SGI is clearly and prominently labelled; intermediaries are barred from providing any feature that lets users remove or obscure the label; content should carry permanent provenance metadata that cannot be stripped; exact form and placement of the label are not prescribed; takedown windows are compressed to as little as two to three hours (search summary of law-firm and commentary pages, not the gazette text). — [Finnovate: SGI labelling rules explained](https://www.finnovate.in/learn/blog/sgi-labelling-india-it-rules-2026-explained); [BRB Legal: IT Rules 2026](https://www.brb-legal.com/insights/it-rules-2026-ai-generated-content-deepfakes.html); [Global Law Experts: IT Amendment Rules guide](https://globallawexperts.com/news/it-amendment-rules-india)

UAE
- Dubai Media Council and ABG signed an MoU (17 September 2026) to develop a responsible-AI-in-advertising framework that is expected to include "the disclosure of AI-generated content"; this is a planned framework, not a binding rule. — [Government of Dubai Media Office, 17 Sep 2026](https://mediaoffice.ae/en/news/2026/september/17-09/dubai-media-council-abg-partner-to-advance-responsible-ai-in-advertising-and-talent-development)
- Commentary pages state that the UAE has no AI-specific labelling law and no general duty to label AI content; enforceable levers are media content standards (for example, using AI to depict national symbols or public figures without approval is a violation; fines reported at AED 5,000 to AED 1,000,000), an advertiser permit required since 1 February 2026, and the requirement that ads be identifiable as ads (search summary; secondary sources with some conflicting claims about 2024 Media Council guidelines). — [Zerosoft: AI-generated video in the UAE, approvals and labels](https://zerosoft.ae/en/blog/ai-generated-video-uae-rules-labels/); [Savage Media: AI-generated content rules in the UAE (2026)](https://savagemedia-uae.com/journal/ai-generated-content-rules-uae/)
- Platform rules (Meta, TikTok, Google ads) separately require disclosure of realistic AI content, so a paid ad may need both an ad label and an AI label (search summary). — [Rothian Digital: AI ad disclosure UAE](https://digital.rothian.com/ai-ad-disclosure-labels-uae-brands/)
- One blog states that AI-generated property marketing content requires human review and that RERA AI guidance was expected in late 2026; unverified (search summary). — [Avenella Agency: UAE AI compliance](https://avenellaagency.com/uae-ai-compliance)

### Inferences
- Using ffmpeg delogo on the visible mark was a quality cost with no remaining benefit: the mark can be disabled at source, and the provenance signals that matter legally (SynthID, C2PA) survive either way.
- Heavy post-processing (upscaling, interpolation, re-encoding to AVIF frames) will drop C2PA metadata from the delivered frames even if unintentionally, and may or may not preserve SynthID; if the Indian rules are read as requiring persistent provenance, an on-page "AI-generated visualisation / artist's impression" caption is the simple, defensible mitigation and matches ordinary practice for off-plan property renders.
- The Indian duties as summarised fall on intermediaries and generation tools; whether a business publishing AI video on its own website carries a direct labelling duty is not clear from the secondary sources. The safer reading for property marketing in both countries is to label clearly, because misleading-advertising and real-estate advertising rules apply regardless of how the image was made.

### Gaps
- The gazette text of India's G.S.R. 120(E) was not read directly (a law-firm page fetch failed); the exact scope for first-party business websites, any minimum label size, and penalties are unverified.
- No official source was found on Dubai RERA/Trakheesi or Indian RERA rules specific to AI-generated property imagery or renders; the "RERA AI guidance expected late 2026" claim is a single unverified blog line.
- Terms of service clauses of Google Flow, Kling, Runway and Luma on removing or obscuring watermarks and provenance signals were not retrieved; only plan-level watermark behaviour was found.
- Whether SynthID survives Real-ESRGAN/diffusion upscaling and frame interpolation is undocumented.
