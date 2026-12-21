# Premium Journey Asset Manifest

All résumé text is rendered as HTML from localization data. Artwork contains no résumé copy. New artwork is original and uses an editable SVG/CSS source unless noted.

| Group | Asset / source | Size / format | Placement | Production notes |
|---|---|---:|---|---|
| Character states | `public/player/v3/character-atlas.webp` | 2172×1600 WebP, 420 KB | All scenes | Optimized runtime 6×4 transparent atlas; fixed foot anchor. The 6.1 MB PNG remains as the editable source. |
| Character source | `public/player/v3/source-sheets/` | PNG | Editable archive | Existing generated source sheets and prompt record retained. |
| Retired train sources | `public/journey/train.svg`, `public/journey/rail-platform.svg` | responsive SVG | Not loaded or rendered | Preserved as editable history, but removed from the V3 interface and Phaser preload. |
| Career signs | HTML + CSS vector surfaces | responsive | Career scene | Drop-in capsules; text remains localized HTML. |
| Career background | `public/journey/v3/career-systems-city.webp` | 1536×1024 WebP | Opening/career seam | Deep technical blue/pastel systems city; no embedded copy. |
| Balloon | `public/journey/balloon.svg` | responsive SVG | Skills scene | Basket has an explicit passenger socket and burner. |
| Technical modules | CSS/SVG symbols | 44–92 px | Skills scene | Architecture, cloud, API and security motifs; labels are HTML. |
| Cloud layers/islands | CSS vector layers | responsive | Skills/education | Bounded parallax and reduced-motion fallback. |
| Education station | `public/journey/education-station.svg` | responsive SVG | Education scene | Original cloud-supported station. |
| Qualification blocks | `public/journey/knowledge-block.svg` | 96×96 SVG | Education scene | Original architectural-node motif; hit bounce is CSS. |
| Qualification symbols | CSS line symbols | 32–44 px | Education cards | Text-free school/degree/certificate abstractions. |
| Parachute | `public/journey/parachute.svg` | responsive SVG | Descent scene | Canopy and harness share a defined character attachment line. |
| Mountains | CSS/SVG layered polygons | responsive | Descent scene | Foreground/background layers with calm wind indicators. |
| Soft-skill markers | HTML + CSS flag/badge surfaces | responsive | Descent scene | No ratings or percentages. |
| Landing environment | `public/journey/landing.svg` | responsive SVG | Contact scene | Original Abu Dhabi-inspired skyline with technical grid motifs. |
| Finish/contact | HTML + CSS + SVG decoration | responsive | Contact scene | Safe external links, replay and section navigation. |
| UI/progress/controls | HTML + CSS inline SVG | responsive | Global | ≥44 px touch targets, focus rings, RTL-safe layout, safe areas. |
| Original soundtrack | Web Audio synthesis | 6 procedural patterns | Global / per scene | Muted by default; original square/triangle/sine arrangements with collection and transition cues. No third-party game music or samples. |
| Open-source platform terrain | `public/vendor/kenney-pixel-platformer/tiles.png` and `backgrounds.png` | 18px / 24px tile sheets, PNG | Walking and qualification scenes | Kenney Pixel Platformer 1.2, CC0. License and source are stored beside the assets. Selected terrain is recolor-compatible and contains no third-party franchise material. |

## Art direction prompt record

New vector assets are authored in-repository from this shared brief: “Premium interactive career journey for a CTO; refined vector/pixel hybrid, pastel skies and deep technical blues, restrained texture and shadow, crisp silhouettes, original platform-game language, consistent three-quarter lighting, no embedded text, no copyrighted game motifs.”

Raster generation is not required for the new scene objects because editable vectors and CSS are more appropriate. The existing approved character raster is retained rather than regenerated blindly.

## Journey visual system V2 — generated 2026-09-01

| Asset | Planned path | Format | Placement | Generation brief |
|---|---|---|---|---|
| Six-scene environment atlas | `public/journey/v2/world-atlas.png` plus six `scene-*.webp` derivatives | 1536×1024 PNG master; 36–44 KB WebP panels | Opening, career, skills, education, descent, contact | Original 16-bit console-platform environments: coastal station, technical rail valley, sky islands, cloud academy, mountain descent and Gulf technology city. Cohesive palette and lighting; no text, characters, logos or franchise elements. Generated with the built-in image tool. |

The V2 atlas was generated with the built-in image-generation tool using an original classic-console brief. It does not reproduce Nintendo/Sega characters, identifiable scenery, blocks, pipes, enemies, UI, music branding or level layouts.

## Connected journey V3 — generated 2026-09-01

| Asset | Path | Format | Placement | Generation brief |
|---|---|---|---|---|
| Career systems city | `public/journey/v3/career-systems-city.png` and optimized `career-systems-city.webp` | 1536×1024 PNG master + 184 KB WebP runtime | Playable experience scene replacing the train | Original walkable technology city with twelve architecture nodes, parallel elevated paths for overlapping roles and a visible gateway into the sky-skills biome. No vehicles, text, logos or franchise elements. Generated with the built-in image-generation tool. |
