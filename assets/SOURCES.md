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
|assets/img/school-logo.png|Image (PNG)|Cover, school-logo area (js/ui/slide-view.js; css/app.css `.cover__school-logo`)|Pending owner confirmation|Pending owner confirmation|Pending owner confirmation|Pending owner confirmation|Pending owner confirmation|Existing file. Provenance not recorded; owner to supply source, author, licence and date|
|assets/img/background-organic-wave.png|Image (PNG)|Background of Slides 2–18 (css/app.css, under a 25% forest-green overlay)|Pending owner confirmation|Pending owner confirmation|Pending owner confirmation|Pending owner confirmation|Pending owner confirmation|Existing file. Provenance not recorded; owner to supply source, author, licence and date|
|assets/img/cover-earth-fallback.svg|Illustration (SVG)|Cover 3D globe fallback when WebGL is unavailable|Original procedural SVG authored in this project session; no external image source|AI assistant, vector authored directly as SVG|Original project work; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Stylized globe fallback with ocean/land gradients, cloud strokes, atmosphere and botanical leaves. Not a satellite photograph|
|Cover 3D globe texture|Procedural canvas texture|Cover slide 1|Generated locally in js/scenes/scenes.js at runtime; no external texture file|AI assistant, deterministic Canvas 2D drawing|Original project code; no third-party licence applies. Owner to confirm|2026-12-05|Pending owner confirmation|Illustrative simplified continent shapes and cloud streaks mapped onto a Three.js sphere. This first implementation is not photorealistic or a scientific Earth dataset|


## Slide illustrations (replacement set)

These eight images replace the earlier files. The earlier files had no verifiable provenance, so they were removed from the project. Their format and content are pending owner confirmation. No backup of the original illustration files has been confirmed. `/tmp/claude-0/SOURCES.md.before` is a backup of the previous `SOURCES.md` only, not of the image files. Pending owner confirmation of whether original files exist.

|File|Type|Used on|Source|Author or tool|Licence|Obtained|Verified|Notes|
|-|-|-|-|-|-|-|-|-|
|assets/img/slide-03-environment.webp|Illustration (WebP; 1672×941 observed; 2.0–3.9 MB observed range across the eight files)|Slide 3 (2D slide image)|Flat illustration; origin pending owner confirmation. SVG source not kept in this project folder (pending owner confirmation of location)|Recorded as AI assistant (Claude); generation tool, prompt and method pending owner confirmation|Pending owner confirmation|Pending owner confirmation (register: 2026-12-05; file modified 2026-12-08)|Pending owner confirmation|Environmental scene: sky, sun, hills, trees, river, fish. Contains no text; the Arabic alt text carries the meaning. Actual format: WebP (PIL reports WEBP). Conversion status pending owner confirmation|
|assets/img/slide-06-clean-environment.webp|Illustration (image file with .webp name; 1672×941 observed; 2.0–3.9 MB observed range across the eight files)|Slide 6 (clean side; 2D slide image)|Flat illustration; origin pending owner confirmation. SVG source not kept in this project folder (pending owner confirmation of location)|Recorded as AI assistant (Claude); generation tool, prompt and method pending owner confirmation|Pending owner confirmation|Pending owner confirmation (register: 2026-12-05; file modified 2026-12-06)|Pending owner confirmation|Clean park with trees, a lake, bins and litter-free ground. Contains no text; the Arabic alt text carries the meaning. Actual format: PNG data under a .webp name (PIL reports PNG). Conversion status pending owner confirmation|
|assets/img/slide-06-polluted-environment.webp|Illustration (image file with .webp name; 1672×941 observed; 2.0–3.9 MB observed range across the eight files)|Slide 6 (polluted side; 2D slide image)|Flat illustration; origin pending owner confirmation. SVG source not kept in this project folder (pending owner confirmation of location)|Recorded as AI assistant (Claude); generation tool, prompt and method pending owner confirmation|Pending owner confirmation|Pending owner confirmation (register: 2026-12-05; file modified 2026-12-06)|Pending owner confirmation|Smog, dead trees, litter, oil on soil and water. Contains no text; the Arabic alt text carries the meaning. Actual format: PNG data under a .webp name (PIL reports PNG). Conversion status pending owner confirmation|
|assets/img/slide-08-air-pollution.webp|Illustration (image file with .webp name; 1672×941 observed; 2.0–3.9 MB observed range across the eight files)|Slide 8 (matching item: air)|Flat illustration; origin pending owner confirmation. SVG source not kept in this project folder (pending owner confirmation of location)|Recorded as AI assistant (Claude); generation tool, prompt and method pending owner confirmation|Pending owner confirmation|Pending owner confirmation (register: 2026-12-05; file modified 2026-12-06)|Pending owner confirmation|Factory chimneys and smoke. Contains no text; the Arabic alt text carries the meaning. Actual format: PNG data under a .webp name (PIL reports PNG). Conversion status pending owner confirmation|
|assets/img/slide-08-noise-pollution.webp|Illustration (image file with .webp name; 1672×941 observed; 2.0–3.9 MB observed range across the eight files)|Slide 8 (matching item: noise)|Flat illustration; origin pending owner confirmation. SVG source not kept in this project folder (pending owner confirmation of location)|Recorded as AI assistant (Claude); generation tool, prompt and method pending owner confirmation|Pending owner confirmation|Pending owner confirmation (register: 2026-12-05; file modified 2026-12-06)|Pending owner confirmation|Traffic, sound-wave arcs. Contains no text; the Arabic alt text carries the meaning. Actual format: PNG data under a .webp name (PIL reports PNG). Conversion status pending owner confirmation|
|assets/img/slide-08-soil-pollution.webp|Illustration (image file with .webp name; 1672×941 observed; 2.0–3.9 MB observed range across the eight files)|Slide 8 (matching item: soil)|Flat illustration; origin pending owner confirmation. SVG source not kept in this project folder (pending owner confirmation of location)|Recorded as AI assistant (Claude); generation tool, prompt and method pending owner confirmation|Pending owner confirmation|Pending owner confirmation (register: 2026-12-05; file modified 2026-12-06)|Pending owner confirmation|Soil layers with buried cans, bags and bottles. Contains no text; the Arabic alt text carries the meaning. Actual format: PNG data under a .webp name (PIL reports PNG). Conversion status pending owner confirmation|
|assets/img/slide-08-water-pollution.webp|Illustration (image file with .webp name; 1672×941 observed; 2.0–3.9 MB observed range across the eight files)|Slide 8 (matching item: water)|Flat illustration; origin pending owner confirmation. SVG source not kept in this project folder (pending owner confirmation of location)|Recorded as AI assistant (Claude); generation tool, prompt and method pending owner confirmation|Pending owner confirmation|Pending owner confirmation (register: 2026-12-05; file modified 2026-12-06)|Pending owner confirmation|River with floating bottles, bags and fish. Contains no text; the Arabic alt text carries the meaning. Actual format: PNG data under a .webp name (PIL reports PNG). Conversion status pending owner confirmation|
|assets/img/slide-12-recycling.webp|Illustration (image file with .webp name; 1672×941 observed; 2.0–3.9 MB observed range across the eight files)|Slide 12 (scenario image; 2D slide image)|Flat illustration; origin pending owner confirmation. SVG source not kept in this project folder (pending owner confirmation of location)|Recorded as AI assistant (Claude); generation tool, prompt and method pending owner confirmation|Pending owner confirmation|Pending owner confirmation (register: 2026-12-05; file modified 2026-12-06)|Pending owner confirmation|Three coloured bins, recycling arrows, bottles. Contains no text; the Arabic alt text carries the meaning. Actual format: PNG data under a .webp name (PIL reports PNG). Conversion status pending owner confirmation|

Verification (observed 2026-12-11 by file signature and PIL): seven files contain PNG data under a `.webp` name; `slide-03-environment.webp` contains WebP data. All eight measure 1672×941 and are 2.0–3.9 MB. The earlier register entries (1280×720, quality 80, 5–11 KB, real WebP for all eight) were incorrect. Intended format, conversion status, generation tool, prompts and generation dates are pending owner confirmation. SVG sources are not kept in this project folder (pending owner confirmation of location).

## Libraries and generated sound

|File|Type|Used on|Source|Author or tool|Licence|Obtained|Verified|Notes|
|-|-|-|-|-|-|-|-|-|
|vendor/three/three.module.js|Library: Three.js 0.187.0 (module build)|Slide 1 (cover 3D scene)|npm package three@0.187.0 (npm pack)|three.js authors|MIT (vendor/three/LICENSE)|2026-12-05|Licence text copied; owner to confirm|658,900 bytes; sha256 104f56145899722094556490d787aae0617cc2fc3382f31df02d724ea1aee341|
|vendor/three/three.core.js|Library: Three.js 0.187.0 (core)|Slide 1 (cover 3D scene)|npm package three@0.187.0 (npm pack)|three.js authors|MIT (vendor/three/LICENSE)|2026-12-05|Licence text copied; owner to confirm|1,474,799 bytes; sha256 613e370f76638fdef83926642bf256dc9615684922de1ce1f63a8583e5d78578|
|vendor/three/LICENSE|Licence text|Three.js|npm package three@0.187.0|three.js authors|MIT|2026-12-05|Copied|sha256 8b378ebe60e2fe500158cb0ac71cb5e8b7d92953c2abcc63a0eb90499653b5bc|

Sound: no audio file is shipped, and no sound-effect code was found in the project. Pending owner confirmation that no sound is intended.

## Slide 14 fallback image

|File|Type|Used on|Source|Author or tool|Licence|Obtained|Verified|Notes|
|-|-|-|-|-|-|-|-|-|
|assets/img/slide-14-recycling-process-fallback.svg|Illustration (SVG)|Slide 14 (recycling process): 2D fallback when 3D is off, on reduced motion, or on phones (not shown there)|Original procedural SVG authored in this project session; no external image source|AI assistant, vector authored directly as SVG|Original project work; no third-party licence applies. Owner to confirm|2026-12-10|Pending owner confirmation|Simple stylised bins, hopper, shelf and path shapes in Dark Forest and Emerald colours. Contains no text. The former Slide 14 3D scene was removed. Verify whether this asset is still used elsewhere.|

## Slide 14 3D models (experimental round, 2026-12-10)

No external models downloaded. Poly Haven, ambientCG and GitHub were blocked by the sandbox network policy (HTTP 403). No licence could be verified, so all stages keep the procedural primitives. Re-check when the hosts are allowed.

## Slide 14 images (AI-generated)

These four images are AI-generated, not photographs. They replace the Slide 14 Three.js scene. Source files were supplied by the project owner in the upload folder, under the names listed below. Each is stored as a 1600×900 WebP (converted from 1672×941 PNG, resized with Lanczos). The owner confirmed the stage mapping on 2026-12-10.

| Stage | Local file | Original upload name | Content |
|---|---|---|---|
| 1 Collection | `assets/img/slide-14/slide-14-stage-1-collection.webp` | `0fbbf83c-image.png` | Recycling collection |
| 2 Sorting and cleaning | `assets/img/slide-14/slide-14-stage-2-sorting.webp` | `fee4e198-image.png` | Sorting and cleaning |
| 3 Reprocessing | `assets/img/slide-14/slide-14-stage-3-reprocessing.webp` | `4df7d8aa-image.png` | Reprocessing |
| 4 New products | `assets/img/slide-14/slide-14-stage-4-products.webp` | `44c006b7-image.png` | New products |

Licence and attribution: owner-supplied AI-generated images. No photographer and no third-party licence. Owner to confirm rights before public release.

AI tool: Pending owner confirmation. Tool terms for commercial and educational use: Pending owner confirmation. Generation date: Pending owner confirmation. Prompt summary: Pending owner confirmation. Rights for public distribution: Pending owner confirmation.
