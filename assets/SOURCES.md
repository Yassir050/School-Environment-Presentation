# Asset sources and licences

Every image, icon, font, and audio file in this project must appear in the table below **before** it is added to the repository. An asset whose licence is not verified is not used.

## Rules

1. Allowed sources: AI-generated content from a tool whose terms permit commercial and educational use, or royalty-free material with a licence that allows modification and redistribution.
2. For each AI-generated image, record the tool, the date, and a short summary of the prompt.
3. For each royalty-free file, record the original URL, author, and licence name, and keep a copy of the licence text.
4. "Verified" means a person has checked the licence terms and confirmed the asset may be used in this project.
5. Fonts are recorded here with their OFL or other licence file.

## Register



|File|Type|Used on|Source|Author or tool|Licence|Obtained|Verified|Notes|
|-|-|-|-|-|-|-|-|-|
|assets/icons/favicon.svg|Logo / Icon|Cover + Browser tab|Original user-provided asset|User|User-provided (licence not independently verified)|Not recorded (date was invalid; owner to supply)|Pending|Existing SVG logo. Phase 1 checked that it is a 64×64 SVG with no external references; licence still unverified|
|assets/fonts/Cairo-Variable.woff2|Font|Body text + Interface|https://github.com/Gue3bara/Cairo (distributed via https://fontsource.org/fonts/cairo)|Cairo Project Authors / Fontsource|SIL Open Font License 1.1 (OFL-1.1) — assets/fonts/LICENSE-Cairo.txt|2026-12-04|Licence file checked; owner sign-off pending|Arabic variable WOFF2; Fontsource package @fontsource-variable/cairo@5.3.0. Phase 1 checked: WOFF2 signature present; licence file names OFL 1.1 and the copyright holder|
|assets/fonts/ReemKufi-Variable.woff2|Font|Display + Headings + Quotes|https://github.com/aliftype/reem-kufi (distributed via https://fontsource.org/fonts/reem-kufi)|Reem Kufi Project Authors / Fontsource|SIL Open Font License 1.1 (OFL-1.1) — assets/fonts/LICENSE-Reem-Kufi.txt|2026-12-04|Licence file checked; owner sign-off pending|Arabic variable WOFF2; Fontsource package @fontsource-variable/reem-kufi@5.3.0. Phase 1 checked: WOFF2 signature present; licence file names OFL 1.1 and the copyright holder|
|Google Fonts stylesheet (IBM Plex Sans Arabic + Tajawal)|Web fonts|Cover headings + presentation body/UI|https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Tajawal:wght@400;500;600;700;800&display=swap|IBM Plex Project Authors; Tajawal Project Authors; Google Fonts distribution|SIL Open Font License 1.1 (OFL-1.1; font project licences)|2026-12-05|Pending local font-file and licence bundle|Loaded remotely from index.html. IBM Plex Sans Arabic is requested at weights 400–700 (700 is the available maximum; no true 800 face). Tajawal is requested at 400–800. Tahoma/sans-serif fallback is used when offline; exact selected fonts require internet|
|assets/img/cover-earth-fallback.svg|Illustration (SVG)|Cover 3D globe fallback when WebGL is unavailable|Original procedural SVG authored in this project session; no external image source|AI assistant, vector authored directly as SVG|Original project work; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Stylized globe fallback with ocean/land gradients, cloud strokes, atmosphere and botanical leaves. Not a satellite photograph|
|Cover 3D globe texture|Procedural canvas texture|Cover slide 1|Generated locally in js/scenes/scenes.js at runtime; no external texture file|AI assistant, deterministic Canvas 2D drawing|Original project code; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Illustrative simplified continent shapes and cloud streaks mapped onto a Three.js sphere. This first implementation is not photorealistic or a scientific Earth dataset|


## Slide illustrations (replacement set)

These eight images replace the earlier files. The earlier files were PNG data stored under a `.webp` name and had no verifiable provenance, so they were removed from the project. Their originals remain only in the backup taken before this change.

|File|Type|Used on|Source|Author or tool|Licence|Obtained|Verified|Notes|
|-|-|-|-|-|-|-|-|-|
|assets/img/slide-03-environment.webp|Illustration (WebP, 1280×720, quality 80)|Slide 3 (3D scene fallback and 2D image)|Original work: flat illustration written as SVG source at assets/img-src/slide-03-environment.svg; no external source, no photograph|AI assistant (Claude) in this project session, from the SVG source above; rendered with Chromium and converted with Pillow|Original project work; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Environmental scene: sky, sun, hills, trees, river, fish. Contains no text; the Arabic alt text carries the meaning|
|assets/img/slide-06-clean-environment.webp|Illustration (WebP, 1280×720, quality 80)|Slide 6 (clean side; 3D scene fallback)|Original work: flat illustration written as SVG source at assets/img-src/slide-06-clean-environment.svg; no external source, no photograph|AI assistant (Claude) in this project session, from the SVG source above; rendered with Chromium and converted with Pillow|Original project work; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Clean park with trees, a lake, bins and litter-free ground. Contains no text; the Arabic alt text carries the meaning|
|assets/img/slide-06-polluted-environment.webp|Illustration (WebP, 1280×720, quality 80)|Slide 6 (polluted side; 3D scene fallback)|Original work: flat illustration written as SVG source at assets/img-src/slide-06-polluted-environment.svg; no external source, no photograph|AI assistant (Claude) in this project session, from the SVG source above; rendered with Chromium and converted with Pillow|Original project work; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Smog, dead trees, litter, oil on soil and water. Contains no text; the Arabic alt text carries the meaning|
|assets/img/slide-08-air-pollution.webp|Illustration (WebP, 1280×720, quality 80)|Slide 8 (matching item: air)|Original work: flat illustration written as SVG source at assets/img-src/slide-08-air-pollution.svg; no external source, no photograph|AI assistant (Claude) in this project session, from the SVG source above; rendered with Chromium and converted with Pillow|Original project work; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Factory chimneys and smoke. Contains no text; the Arabic alt text carries the meaning|
|assets/img/slide-08-noise-pollution.webp|Illustration (WebP, 1280×720, quality 80)|Slide 8 (matching item: noise)|Original work: flat illustration written as SVG source at assets/img-src/slide-08-noise-pollution.svg; no external source, no photograph|AI assistant (Claude) in this project session, from the SVG source above; rendered with Chromium and converted with Pillow|Original project work; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Traffic, sound-wave arcs. Contains no text; the Arabic alt text carries the meaning|
|assets/img/slide-08-soil-pollution.webp|Illustration (WebP, 1280×720, quality 80)|Slide 8 (matching item: soil)|Original work: flat illustration written as SVG source at assets/img-src/slide-08-soil-pollution.svg; no external source, no photograph|AI assistant (Claude) in this project session, from the SVG source above; rendered with Chromium and converted with Pillow|Original project work; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Soil layers with buried cans, bags and bottles. Contains no text; the Arabic alt text carries the meaning|
|assets/img/slide-08-water-pollution.webp|Illustration (WebP, 1280×720, quality 80)|Slide 8 (matching item: water)|Original work: flat illustration written as SVG source at assets/img-src/slide-08-water-pollution.svg; no external source, no photograph|AI assistant (Claude) in this project session, from the SVG source above; rendered with Chromium and converted with Pillow|Original project work; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|River with floating bottles, bags and fish. Contains no text; the Arabic alt text carries the meaning|
|assets/img/slide-12-recycling.webp|Illustration (WebP, 1280×720, quality 80)|Slide 12 (scenario image; 3D scene fallback)|Original work: flat illustration written as SVG source at assets/img-src/slide-12-recycling.svg; no external source, no photograph|AI assistant (Claude) in this project session, from the SVG source above; rendered with Chromium and converted with Pillow|Original project work; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Three coloured bins, recycling arrows, bottles. Contains no text; the Arabic alt text carries the meaning|

Verification: each file is a real WebP (RIFF/WEBP signature), 1280×720. Sizes are between 5 and 11 KB. SVG sources are in `assets/img-src/`.

## Libraries and generated sound

|File|Type|Used on|Source|Author or tool|Licence|Obtained|Verified|Notes|
|-|-|-|-|-|-|-|-|-|
|vendor/three/three.module.js|Library: Three.js 0.187.0 (module build)|Slides 3, 6, 12 (3D scenes)|npm package three@0.187.0 (npm pack)|three.js authors|MIT (vendor/three/LICENSE)|2026-12-05|Licence text copied; owner to confirm|658,900 bytes; sha256 104f56145899722094556490d787aae0617cc2fc3382f31df02d724ea1aee341|
|vendor/three/three.core.js|Library: Three.js 0.187.0 (core)|Slides 3, 6, 12 (3D scenes)|npm package three@0.187.0 (npm pack)|three.js authors|MIT (vendor/three/LICENSE)|2026-12-05|Licence text copied; owner to confirm|1,474,799 bytes; sha256 613e370f76638fdef83926642bf256dc9615684922de1ce1f63a8583e5d78578|
|vendor/three/LICENSE|Licence text|Three.js|npm package three@0.187.0|three.js authors|MIT|2026-12-05|Copied|sha256 8b378ebe60e2fe500158cb0ac71cb5e8b7d92953c2abcc63a0eb90499653b5bc|

Sound: the presentation's sound effects are generated in the browser with the Web Audio API (js/presenter/sound.js). No audio file is used, so no audio licence applies.
