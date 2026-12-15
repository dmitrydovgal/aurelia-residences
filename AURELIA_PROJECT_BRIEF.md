# AURELIA RESIDENCES — Project Brief
**Version:** 1.0  
**Status:** Production brief / source of truth  
**Project type:** Premium real-estate immersive landing page  
**Brand:** AURELIA RESIDENCES  
**Tagline:** THE ART OF LIVING  
**Creative direction:** Warm cinematic luxury  
**Primary tools:** Higgsfield (visual production), Claude Code (website development)

---

## 1. Project vision

Create a premium, cinematic real-estate landing page for the fictional residential development **AURELIA RESIDENCES**.

The website should feel like an architectural film that the visitor explores through scrolling. It is not a conventional property listing page. The experience moves from the city and the building's exterior, into its private spaces and interiors, then back out to a wide view of the tower.

**Core message:** sell the feeling and quality of living at AURELIA, not just square metres.

**Brand line:**  
*Luxury isn't what you own. It's how you feel at home.*

### Experience principles
- Cinematic, but restrained: slow, deliberate camera movement rather than flashy effects.
- Warm luxury: golden-hour light, ivory stone, champagne bronze, glass, greenery, walnut and water.
- One recognisable building throughout all exterior scenes.
- Clear editorial typography and minimal interface.
- Video creates atmosphere; real HTML text and controls provide legibility, accessibility and conversion.
- The experience must remain usable on mobile and on devices with reduced-motion or limited-performance settings.

---

## 2. Source of truth: supplied Master Reference Pack

The user supplied `Master Reference Pack.zip`. It contains **seven PNG images**. These supplied files—not earlier illustrative search thumbnails—are the visual source of truth for this project.

| Asset in archive | Dimensions | Role |
|---|---:|---|
| `Ауреlia Residences на закате.png` | 1672 × 941 | **Primary tower reference**; main three-quarter exterior view |
| `Аурелия на закате_ террасы и город.png` | 1671 × 941 | Alternate three-quarter exterior view; terraces, podium and city context |
| `Роскошная башня на закате.png` | 1199 × 1312 | Near-frontal / vertical tower composition; useful for silhouette and frontal read |
| `Роскошный фасад башни на закате.png` | 1672 × 941 | Facade close-up; curved balconies, glazing, bronze details and planting |
| `Роскошный атриум с водным садом.png` | 1672 × 941 | **Inner courtyard / atrium**; arch framing a protected garden and reflecting water |
| `Розкішна тераса басейну на заході сонця.png` | 1671 × 941 | Rooftop terrace and pool; lifestyle / amenity reference |
| `Роскошный пентхаус на закате.png` | 1672 × 941 | Penthouse interior; warm materials, panoramic glazing and city view |

### Visual observations from the supplied pack
- The tower has a sculptural, rounded vertical silhouette, flowing curved balconies, warm illuminated glazing and a prominent glazed podium.
- The palette is warm ivory / champagne / bronze, with golden architectural lighting and landscaped greenery.
- The supplied primary tower view and alternate tower view are the key exterior references.
- The portrait tower image provides a more frontal composition, but it should be treated as a visual angle reference—not as a precise CAD elevation.
- The atrium image clearly depicts an **internal courtyard framed by a large architectural arch**. This is the intended reference for Screen 03. Do not substitute an open exterior forecourt.
- The rooftop image is the reference for the pool terrace and lounge experience.
- The penthouse image is a separate interior reference. It does not need to reproduce exterior facade geometry.

### Important consistency note
Earlier concept copy described the tower as “42 stories”. The supplied images do not establish an exact floor count, and the visible floor rhythm should take priority over that unverified number. **Do not force “42 floors” into image/video prompts.** Describe it as a luxury residential tower unless an exact count is deliberately established later.

### Reference usage by scene
- Screen 01 — Arrival: primary tower reference + alternate tower view if the model supports multiple references.
- Screen 02 — Architecture: facade close-up + primary tower reference.
- Screen 03 — Garden: atrium image; optionally facade reference for building language.
- Screen 04 — Interior: penthouse image.
- Screen 05 — Experience: rooftop image.
- Screen 06 — Details: facade close-up; generate material macro shots consistent with it.
- Screen 07 — City Above: primary tower reference + alternate exterior view.
- Screen 08 — Finale: primary tower reference or portrait tower image, depending on desired composition.

Do not attach every reference image to every generation. Use the smallest relevant reference set supported by the chosen Higgsfield model. If only one reference image is supported, use the scene-specific primary reference.

---

## 3. Brand and art direction

### Positioning
- Category: premium / luxury residential real estate.
- Character: elegant, confident, calm, architectural, warm.
- Desired feeling: considered luxury, privacy, natural light, calm above the city.
- Brand archetype: Creator + Ruler (creative architecture with confident premium positioning).

### Visual language
- Warm ivory and limestone.
- Champagne bronze and warm metallic details.
- Walnut wood and natural stone in interiors.
- Clear glass, soft reflections and warm interior glow.
- Landscaped greenery, water and mature trees.
- Golden-hour / sunset / warm evening lighting.
- Realistic architectural materials and physically plausible lighting.

### Suggested web palette
| Token | Hex | Usage |
|---|---|---|
| Warm Ivory | `#E9E3D8` | Main light background |
| Sandstone | `#C9B99F` | Secondary surfaces |
| Champagne | `#A58C6B` | Accent |
| Walnut | `#51483D` | Warm dark text / surfaces |
| Forest Charcoal | `#252A26` | Dark sections |
| Sage | `#82917C` | Secondary natural accent |

These are proposed web-design tokens, not sampled or guaranteed exact values from the supplied images. Tune them against the actual assets during design.

### Typography direction
- Display: elegant editorial serif, e.g. Cormorant Garamond or a licensed Canela-like alternative.
- UI/body: Manrope.
- Navigation and labels: restrained uppercase with moderate letter spacing.
- Keep all text as live HTML, never baked into generated video.

---

## 4. Eight-screen film and storyboard

The film is structured as eight scroll chapters. The planned source footage consists of **11 clips**: one clip for each screen except Screen 06, which uses four short macro clips.

| Screen | Chapter | Planned footage | Camera / scene |
|---:|---|---:|---|
| 01 | The Arrival | 8–10 sec | Aerial approach through clouds, then reveal of tower and city |
| 02 | The Architecture | ~7 sec | Smooth lateral tracking along the curved facade |
| 03 | The Garden | ~8 sec | Camera passes through the monumental arch into the enclosed inner courtyard |
| 04 | The Interior | ~8 sec | Slow forward dolly through the penthouse toward panoramic windows |
| 05 | The Experience | ~7 sec | Low glide across infinity pool, then gentle crane-up to reveal rooftop |
| 06 | The Details | 4 × ~3 sec | Macro details: stone, bronze, walnut, water |
| 07 | The City Above | ~9 sec | Aerial pullback / slight rise; tower in city context at sunset into blue hour |
| 08 | The Finale | ~8 sec | Nearly static hero composition with subtle push-in |

**Planned source-footage runtime:** approximately **67–69 seconds**, depending on the final duration chosen for Screen 01 and the macro clips. This is the sum of source clips, not a promise that the visitor must watch the entire duration; scroll timing and transitions determine the actual experience.

### Screen 01 — THE ARRIVAL
**Purpose:** establish scale, atmosphere and the first emotional connection.

**Visual sequence:**
1. Start high above a modern city at warm early morning / golden hour.
2. The camera moves forward toward a soft, volumetric cloud bank.
3. The drone enters and travels through the clouds. Visibility briefly softens; cloud layers pass close to the lens, creating depth and parallax.
4. The camera emerges from the cloud layer.
5. The city skyline becomes visible and AURELIA is revealed as the visual anchor.
6. End on a clear, elegant wide aerial view of the full tower and its surroundings.

**Camera:** one continuous stabilized aerial drone shot; slow forward push-in with a gentle descent. No orbit, no sudden roll, no abrupt acceleration. The tower should be clearly visible in the final part of the shot.

**Atmosphere:** warm sunrise / golden-hour light, soft champagne and peach tones, volumetric cloud, atmospheric haze, realistic sunlight and reflections.

**On-screen copy:**
- Eyebrow: `A NEW STANDARD OF LIVING`
- Headline: `Live beyond the ordinary.`
- Supporting line: `Discover AURELIA Residences.`
- Scroll cue: `SCROLL TO EXPLORE`

**Scroll behavior:** full-screen pinned video; copy enters with restrained motion. The video can play as a controlled chapter while text animates. Do not force exact frame-by-frame scrubbing unless the final video is encoded and tested for that use.

#### Screen 01 — Higgsfield prompt
Use Image-to-Video with the supplied primary tower reference. If the model supports a second reference, add the alternate exterior view only as supporting architectural context.

> Create an ultra-premium cinematic architectural film introducing AURELIA RESIDENCES, a sculptural luxury residential tower in a sophisticated modern metropolitan city. Preserve the exact building identity shown in the reference image: the same rounded vertical silhouette, flowing curved balconies, warm illuminated glazing, bronze architectural details, landscaped terraces and glazed podium. Do not redesign or reinterpret the building.
>
> **Environment:** a beautiful modern city skyline at warm early morning / golden sunrise. A soft, expansive layer of volumetric clouds hangs between the camera and the city. The cloud bank has natural depth, gentle movement and realistic atmospheric density. Warm sunlight creates delicate champagne and peach highlights, with soft haze over the distant skyline.
>
> **Camera movement:** one continuous, uninterrupted, stabilized cinematic drone shot. Begin from a high, distant aerial establishing perspective above the city. Move slowly forward toward the cloud bank while gently descending. Enter the clouds and fly through them; for a brief moment, the view becomes softly diffused as layers of cloud pass close to the lens. Continue forward and gradually emerge from the cloud layer. As visibility clears, reveal the city skyline and AURELIA RESIDENCES in the distance. Continue a smooth, restrained forward push-in toward the tower. End with a clear, elegant medium-wide aerial composition in which the entire tower is visible and recognisable against the city.
>
> **Cinematography:** premium luxury real-estate brand film, photorealistic architectural visualization, natural atmospheric perspective, physically plausible volumetric clouds, realistic sunlight and reflections, refined warm neutral color grade, subtle film grain, sophisticated editorial composition, smooth professional drone movement.
>
> **Motion constraints:** constant controlled speed, gentle descent only, subtle downward camera tilt, no orbiting, no spinning, no sudden acceleration, no cuts, no camera shake, no aggressive zoom. Clouds must create depth and a brief reveal—not obscure the building for the whole shot. The final tower silhouette and facade must remain faithful to the supplied reference.
>
> No text, no typography, no logos, no watermark.

**Generation note:** cloud flight is a more demanding motion than a simple push-in. Test the shot at a lower-cost setting first. If the model distorts the tower while emerging from clouds, generate a clean cloud-flight plate and a separate tower reveal, then create the transition in editing / the website. Do not spend the whole budget trying to force one perfect generation.

### Screen 02 — THE ARCHITECTURE
**Purpose:** move from the city-scale reveal to tactile architectural detail.

- Camera tracks laterally along the facade.
- Reveal curved balconies, glazing, bronze details and warm reflections.
- Preserve the tower's facade language from the supplied close-up reference.
- Copy: **Designed to stand apart.** / *Architecture shaped around light, space and harmony.*
- Scroll: pinned video or large media panel; restrained text reveal and parallax.

### Screen 03 — THE GARDEN
**Purpose:** reveal the private world hidden inside the building.

- Start outside the monumental arch.
- Move forward through the arch into the enclosed inner courtyard.
- Reveal the reflecting water garden, planted areas and surrounding curved balconies.
- The space must read as an internal courtyard / atrium, not an open public plaza or exterior forecourt.
- Copy: **A little closer to nature.** / *A private sanctuary above the rhythm of the city.*
- Scroll: use a masked reveal or pinned video to make the courtyard opening feel like a discovery.

### Screen 04 — THE INTERIOR
**Purpose:** create an emotional sense of home.

- Use the supplied penthouse image as the interior reference.
- Slow forward dolly from the living area toward the panoramic windows.
- Show warm stone, walnut, soft furnishings, bronze details and city view.
- Copy: **Space to feel at home.** / *Thoughtfully designed spaces for a life well lived.*
- Scroll: text appears with the camera movement; keep text legible over the image.

### Screen 05 — THE EXPERIENCE
**Purpose:** communicate amenities and lifestyle.

- Use the supplied rooftop terrace image.
- Begin near the infinity pool surface.
- Glide forward and gently crane up to reveal the pool, lounge area and skyline.
- Preserve the warm materials and architectural canopy shown in the reference.
- Copy: **More than a residence.** / *An elevated way of experiencing every day.*
- Scroll: panoramic reveal, restrained parallax.

### Screen 06 — THE DETAILS
**Purpose:** build a sense of craftsmanship and material quality.

Produce four short macro clips:
1. Ivory / travertine-like stone.
2. Champagne bronze metal.
3. Walnut wood.
4. Water and warm reflections.

Use the facade and interior references to keep the materials consistent. Use short, controlled macro slider movements, shallow depth of field and warm directional light.

Copy: **The beauty is in the details.** / *Nothing excessive. Nothing overlooked.*

### Screen 07 — THE CITY ABOVE
**Purpose:** return to the full tower and show its relationship with the city.

- Begin with a recognisable view of AURELIA.
- Camera slowly pulls backward and slightly upward.
- Reveal the whole tower and surrounding city.
- Transition from warm sunset toward early blue hour, with warm interior lights visible.
- Do not change the tower's shape or facade.
- Copy: **A different perspective on life.** / *Your own place in a world of possibilities.*

### Screen 08 — THE FINALE
**Purpose:** conclude the film and convert interest into action.

- Use the primary tower reference or portrait tower composition.
- Nearly static, balanced hero composition; only a subtle push-in.
- Warm architectural lighting and welcoming interior glow.
- Copy: **Your story starts here.** / *Discover a place that feels like yours.*
- CTA: `EXPLORE RESIDENCES`
- Keep the logo and CTA as live website elements, not generated video content.

---

## 5. Higgsfield production workflow

1. Review the available plan, credit allowance, model access, resolution options and per-generation cost in the Higgsfield interface before purchasing / generating. The $47 monthly budget is a spending ceiling, not a verified credit-to-generation conversion.
2. Use Image-to-Video where possible, with the supplied reference image selected for the scene.
3. Generate low-cost tests first, especially for Screen 01's cloud flight.
4. Evaluate each result for:
   - architecture consistency;
   - camera path and speed;
   - realistic cloud / water / vegetation motion;
   - flicker, morphing and geometry artifacts;
   - lighting and color consistency;
   - composition and usable beginning / ending frames.
5. Only upscale or regenerate the selected takes.
6. Download the best available original quality and keep the original files unchanged.
7. Keep a simple generation log: scene, model, prompt version, reference file, settings, credits spent, result filename and notes.

### General visual constraints
- Preserve the supplied architecture; do not invent a new tower in each scene.
- No text, logos or typography inside generated footage.
- Avoid people unless a scene explicitly requires them; human anatomy can introduce distracting artifacts.
- Prefer controlled camera movement over multiple simultaneous camera actions.
- If a shot cannot preserve the building while moving through clouds, split it into two shots and transition in post / on the site.

---

## 6. Asset and project folder structure

Keep source assets separate from web-optimised deliverables.

```text
AURELIA-RESIDENCES/
├── references/
│   ├── architecture/
│   ├── environments/
│   └── interiors/
├── originals/
│   ├── images/
│   └── videos/
├── public/
│   ├── videos/
│   ├── images/
│   ├── posters/
│   └── fonts/
├── src/
│   ├── components/
│   ├── sections/
│   ├── animations/
│   └── styles/
├── CLAUDE.md
├── AURELIA_PROJECT_BRIEF.md
└── package.json
```

Suggested final video names:
- `01-arrival-clouds.mp4`
- `02-architecture.mp4`
- `03-inner-courtyard.mp4`
- `04-penthouse-interior.mp4`
- `05-rooftop-experience.mp4`
- `06a-stone.mp4`
- `06b-bronze.mp4`
- `06c-walnut.mp4`
- `06d-water.mp4`
- `07-city-above.mp4`
- `08-finale.mp4`

---

## 7. Website technical direction for Claude Code

### Proposed stack
- React + Vite.
- GSAP + ScrollTrigger for scroll choreography.
- Lenis only if smooth-scroll behavior is needed and does not interfere with native accessibility / browser behavior.
- HTML5 video for cinematic footage.
- CSS for layout, overlays, typography and responsive behavior.

### Development sequence
1. Inspect all supplied reference assets and create an asset manifest.
2. Build the design tokens and typography system.
3. Implement global navigation and the Hero section.
4. Complete and test one full section, including video loading and scroll behavior.
5. Build the remaining sections in storyboard order.
6. Implement transitions and scroll choreography.
7. Add mobile-specific layouts and media behavior.
8. Run accessibility, performance and cross-browser checks.

### Video implementation requirements
- Use `muted`, `playsInline` and appropriate autoplay handling.
- Provide poster images.
- Use `preload="metadata"` or another deliberate loading strategy; do not eagerly download every large video at page load.
- Lazy-load / defer off-screen videos where practical.
- Provide a static fallback for autoplay failures and reduced-motion preferences.
- Avoid excessive simultaneous video decoding.
- Use web-optimised encodes; retain originals outside `public`.
- Keep headings, body copy, navigation and CTAs as semantic HTML.
- Ensure keyboard access, visible focus, adequate contrast and accessible labels.
- Test on mobile Safari and Chrome, not only desktop.

### Scroll behavior
Do not make every section behave identically. Choose the interaction based on the story:
- Arrival: pinned full-screen video with text entrance.
- Architecture: lateral visual movement with editorial text.
- Garden: reveal through the arch.
- Interior: slow media movement with restrained copy.
- Experience: panoramic rooftop reveal.
- Details: four short cuts / sequence.
- City Above: wide pullback.
- Finale: stable final composition and clear CTA.

Use scroll-controlled video scrubbing only where the clip, encoding, browser performance and desired interaction justify it. A reliable timed video with scroll-triggered text and transitions is preferable to fragile frame-perfect scrubbing.

---

## 8. Quality gates

Do not proceed to the next production stage until the current gate passes.

### Gate A — References
- All seven archive images are accounted for.
- Primary tower reference is selected.
- Frontal / alternate views are treated as supporting references, not independent redesigns.
- Atrium, rooftop and penthouse roles are clear.
- No unsupported exact floor count is inserted into prompts.

### Gate B — Hero test
- Cloud flight feels dimensional and natural.
- Tower is recognisable after emerging from clouds.
- Camera movement is smooth and controlled.
- No major architecture morphing or flicker.
- Final composition leaves the full tower visible.

### Gate C — Video package
- All eight story chapters have approved footage.
- Screen 06 has four macro clips.
- Visual tone and architecture are consistent.
- Original files and final web versions are stored separately.

### Gate D — Website
- All sections work on desktop and mobile.
- Videos do not block initial page usability.
- Scroll transitions are smooth and understandable.
- Reduced-motion and autoplay fallbacks work.
- Typography and CTA remain readable.

### Gate E — Launch
- Performance and responsive QA complete.
- No broken assets or console errors.
- Final landing page published.
- Portfolio case study prepared.

---

## 9. Budget and schedule

### Budget
Higgsfield budget target: **up to $47 for one month**. Confirm the actual current plan terms and credit costs in the product before committing. Reserve credits for failed tests and targeted fixes; do not spend the full allowance on early experiments.

### Indicative 30-day schedule
| Period | Work |
|---|---|
| Days 1–2 | Reference audit and final asset selection |
| Days 3–4 | Higgsfield plan check, model tests and Hero cloud-flight test |
| Days 5–12 | Generate remaining video scenes |
| Days 13–14 | Select, upscale / export and optimise assets |
| Days 15–22 | Build the landing page in Claude Code |
| Days 23–27 | Scroll choreography, mobile and performance work |
| Days 28–30 | QA, launch and portfolio documentation |

This is a planning target, not a guarantee; generation retries and technical complexity may change the schedule.

---

## 10. Immediate next actions

1. Treat the supplied ZIP as the canonical reference pack and copy its seven original PNGs into the project `references/` folder.
2. Do not create more speculative architecture images unless a real gap is discovered.
3. Check Higgsfield's current monthly plan, available models and credit costs.
4. Run a low-cost Image-to-Video test for **Screen 01 — The Arrival**, specifically testing the flight through clouds and the emergence reveal.
5. Review the result before committing credits to the other scenes.
6. Once the Hero direction is approved, produce the remaining scenes in storyboard order.

**Production principle:** approve the building first, approve the Hero second, then scale the visual language across the remaining scenes. Higgsfield produces the visual assets; Claude Code builds the website around the approved assets and this brief.
