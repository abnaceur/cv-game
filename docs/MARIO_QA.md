# Mario-inspired CV rebuild — QA

Verified on 9 September 2026 with headless Chromium.

- Production build and ESLint pass.
- All 22 unit tests pass, including acceleration/braking, boundaries, pipe collisions, buffered jumps, coyote time, keyboard/touch normalization, and automatic routes at 30/60/120 FPS.
- Browser walkthrough verified keyboard movement and jumping, coin collection, pause, restart, all five world completions, and cumulative progress.
- Sound enable/mute state verified in Chromium. Audio uses an original synthesized melody and effects.
- Full résumé includes all 12 roles and 5 education entries. Arabic reader direction is RTL; closing the native dialog with Escape works.
- Print output was extracted and inspected: it includes the profile, complete career timeline, skills, education, certifications, and contact information even when printing from the bottom of the reader.
- Desktop (1440 px), tablet (768 px), and mobile (390 px) screenshots are in `docs/qa/mario/`. No horizontal document overflow was detected.
- Mobile movement controls and résumé entry/exit were exercised. Browser walkthrough reported no JavaScript errors.

Scope: automated Chromium checks and screenshot inspection; physical-device audio listening and cross-browser testing were not performed. Prior runtime files remain as inactive code and retain their existing tests.

## Fullscreen and live-CV follow-up

- Replaced the framed page with a viewport-filling game, compact HUD, and chapter dock. Native browser fullscreen is available where supported.
- Restored the existing custom Abdeljalil character with idle, walking, and jumping sprites. Physics accounts for the taller character.
- Added location-driven CV entries, inline previous/next controls, and pause-to-read. All original roles, technical and leadership skills, languages, qualifications, certifications, and contact destinations are represented.
- Guided tour pauses at each entry for reading. Simulation tests verify every entry is visited and the route completes at both 30 and 60 FPS.
- Chromium checks cover keyboard travel and changing CV content, inline review, reader access, desktop/mobile/tablet/landscape viewport bounds, and absence of JavaScript errors.
- Updated screenshots: `docs/qa/fullscreen/`.

## Distinct scenes, blocks, and enemies

- Five different scene layouts and backgrounds: hills, caverns, sky, desert ruins, and castle.
- Head collisions animate question blocks, award only one coin, and shatter brick blocks into debris. Destroyed blocks no longer collide; side contact and landing do not destroy them.
- Patrolling enemies reverse at their boundaries. Any contact, including from above, causes death; jumping clear avoids contact.
- Death animates for 1.15 seconds, then retries at the same horizontal position with 2.4 seconds of protection. Scene block state and collected coins survive. Pausing freezes the simulation, including retry timers.
- Automated tests cover repeated deaths, protection expiry, patrol boundaries, actual head collision rewards, removed brick colliders, and complete guided routes through every scene at 30 and 60 FPS.
- Chromium verified the question-box score increment and prevention of duplicate rewards, brick removal through rendered pixel comparison, enemy contact/death/respawn, preserved coin score and live CV, five distinct scenes, and mobile viewport fit. No JavaScript errors were reported.
- Screenshots: `docs/qa/scenes/`.

## Connected adventure and combat

- One continuous Profile → Experience → Skills → Education → Contact route. Named portals automatically advance to the next chapter; the sole finish flag is in the castle and requires all five chapter exits. Selecting Contact early routes back to an unexplored chapter instead of awarding completion.
- Each chapter has a skippable introduction, factual CV preview, chapter-specific enemy tip, and the existing live CV reader.
- Added stomp kills with bounce, X/touch code pulses, armored enemies with two-hit health, defeat particles, and cumulative defeat counts. Enemies have four distinct silhouettes and behaviors: ground bugs, jumping hoppers, flying drones, and armored sentries.
- Defeated enemies do not damage the player or respawn on retries/chapter revisits; restarting clears combat progress. Side contact still triggers local retry with temporary protection.
- Unit coverage includes stomp-versus-side contact, armored health, shot cooldown/direction/expiry, wall collision, different movement patterns, final-gate eligibility, and the complete combat journey at 30 and 60 FPS.
- Chromium verified pulse and stomp kills, scene introductions, mobile combat controls, all five automatic portal transitions, five completed chapter markers, and the final-only celebration. The complete walkthrough finished with nine enemies defeated and no browser JavaScript errors.
- Screenshots: `docs/qa/adventure/`.

## Crouching and CV in the sky

- Down Arrow and the mobile ↓ button crouch with an animated pose, a shorter collision body, slower movement, and fixed feet. Releasing crouch waits for overhead clearance before standing. Jumping and firing remain available while crouched.
- The background and gameplay now use separate canvas layers. The CV sits between them as sky text, so the character, enemies, and blocks always appear in front. CV content uses vertical scrolling and retains pause, entry navigation, and the full reader. Compact landscape fits the route below the reading area.
- Added collision tests for ducking under ceilings and flying enemies, blocked standing, crouched jumps, and stomping all four enemy families at 30/60/120 FPS. All 48 tests pass.
- Chromium checked actual keyboard crouch/release, a successful stomp without death, touch crouching, desktop/mobile/landscape layouts, layer order, and vertical CV overflow. Screenshots are in `docs/qa/crouch-sky/`.

## Cloud stories, language garden, and castle arrival

The CV now uses a cloud for entry identity and leaf cards for factual details. Leaves enter with a falling animation, settle for reading, and rotate on a ten-second interval. Pause and reduced motion stop automatic advancement; manual leaf navigation remains available. A+ increases the CV type scale. Foreground gameplay stays above the story layer.

The design draws on [Game Accessibility Guidelines: readable text](https://gameaccessibilityguidelines.com/use-an-easily-readable-default-font-size/) and [Nielsen Norman Group: progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/): larger default type, an optional increase, and manageable pieces of information with clear access to the complete CV. These are design references, not a claim of formal accessibility certification.

A marked Profile pipe now descends into a safe language garden. The language data is mapped directly from `resume.spokenLanguages`. Returning animates the character emerging from the same Profile pipe. Scene objects, collected coins, destroyed blocks, and defeated enemies are retained during the visit. Castle completion waits for the character to walk into the doorway and fade inside.

Automated coverage includes pipe alignment, sink/rise timing at 30/60/120 FPS, preserved scene state, castle completion timing, and CV/language data coverage. Browser evidence is in `docs/qa/sky-garden/`.

Final verification: all 56 unit tests, ESLint, and the production build pass. Chromium completed all five chapters, observed the character walking into the castle before celebration, and reported no JavaScript errors. Desktop and real touch input both entered and returned through the language pipe. The garden retains all four source languages, including Chinese at elementary level. Landscape touch controls, scrollable compact story views, A+ sizing, and reduced-motion behavior were checked. The final layout keeps the celebration beside the castle so the destination remains visible.

## Supplied French CV import

Updated the authoritative data from Abdeljalil’s supplied French text: the full three-paragraph résumé, all twelve roles and thirty-six responsibility bullets, source date ranges/duration labels and supplied addresses, the three headline skills, precise IRSM/Bac+1 education wording, qualifications, four languages and contact links. “Migration et développement” is retained with the Angular certification title pending clarification. Page numbers from the pasted PDF are omitted.

French is the default CV language; the HUD selector and full reader share the same language state. English career details mirror the complete French source. All five gameplay chapters and the language garden now derive their localized entries from this data. The game’s existing physics, enemies, pipe travel and castle finish remain in place.

Browser verification checked every French source responsibility and summary paragraph in the reader, qualifications and certificates, English switching, top skills in the scene, and layouts at 1440×900, 390×844 and 320×640. Evidence: `docs/qa/cv-import/`.


## Scene startup, reverse chronology, and underground travel

Current verification: all 62 unit tests, ESLint, and the production build pass.

Experience now starts with the current 42 Abu Dhabi role, followed by Dev Weaver, and proceeds backwards to FOSIR. Education starts with 42, followed by CNAM, and proceeds backwards to secondary school; certifications follow. Tests verify this order across all four locales without mutating the source data.

Movement keys and touch controls dismiss chapter introductions immediately. Automatic portals proceed directly into gameplay without another six-second introduction. Shared decoded character textures, a preloaded idle pose, cached static scenery, visible ground tiles, a 1.5 canvas pixel-ratio cap, and removal of the portal blur reduce startup allocations and rendering work. Chromium verified immediate keyboard/touch starts, direct portal continuation, and shared 216-pixel character textures. Frame sampling on the shared host still observed occasional 33–50 ms intervals; this is not a guarantee of sustained 60 FPS on every device.

The former language garden is now a stone underground chamber. The character drops out of the left ceiling pipe, falls onto the floor, traverses the room, and jumps into a different ceiling pipe on the right. Entry and exit use distinct colliders and animation phases. Jumping into the exit returns the character through the original surface pipe with coins, defeated enemies, and scene objects preserved. Down Arrow cannot re-enter the underground entrance. The exit prompt triggers the same physical jump as the jump button. Ceiling pipes render behind CV cards so the information remains legible.

Unit tests cover the full ceiling descent, gravity landing, jump collision, upward disappearance, and surface emergence at 30/60/120 FPS. Chromium verified the complete route, preserved scores, newest-first chapter content, and absence of browser JavaScript errors. A 390×844 mobile walkthrough used real touch input to enter the room, move and jump across the step, and jump through the separate exit; it reported no horizontal overflow or JavaScript errors. Quick jump taps now remain queued until the simulation consumes them. Screenshots: `docs/qa/underground/`. The earlier garden walkthrough above describes the superseded route.

## Persistent language preference

English is now the default when there is no valid saved preference or explicit `?lang=` parameter. The HUD and reader share the `cv-language` preference; updates are saved locally and reflected in the URL without adding browser-history entries. Existing open tabs synchronize changes. Invalid locale values fall back to a valid saved preference or English, and blocked browser storage does not prevent switching languages or restoring the URL selection.

Chromium verified the clean English default, two-way HUD/reader synchronization, Arabic reader direction, retention across all five chapters and reloads, new-tab restoration, live synchronization between tabs, explicit URL precedence, invalid values, preservation of unrelated query parameters and hashes, and storage-blocked behavior. No JavaScript errors were reported. ESLint and the production build pass.


## Welcome to my universe

Added a responsive starter page with the existing custom character cropped to a half-body portrait, a “Welcome to my universe” headline, a raised Start adventure button, animated coins, question blocks, clouds, hills, and a five-chapter preview. Welcome copy supports English, French, Arabic, and Chinese; its selector shares the persisted CV language. Reduced-motion preferences disable decorative motion. Character textures warm while the welcome page is open; the game canvas starts only after entering the adventure.

Chromium verified mouse, Enter-key, and actual mobile touch starts, immediate gameplay without another chapter introduction, game focus after entry, language retention into the game and CV reader, and direct chapter links bypassing the welcome screen. Inspected desktop (1440×900), mobile (390×844), small mobile (320×640), tablet (768×1024), landscape (844×390), and Arabic layouts. No horizontal overflow or JavaScript errors were detected. Small screens scroll vertically to keep the artwork and controls readable. Evidence: `docs/qa/welcome/`.


## Complete localization and responsive audit

All active interface copy now has explicit English, French, Arabic, and Simplified Chinese translations in `src/mario/i18n.js` and `sceneLocales.js`, including accessibility labels, introductions, status messages, combat instructions, cloud/leaf navigation, castle arrival, and canvas pipe/portal signs. Added complete Arabic/Chinese career responsibilities and dates, localized leadership skills, education details, institutional labels, skill contexts, and French headline skills. Source date ranges, durations, and postal addresses remain available in the authoritative data. Company/product names, acronyms, email addresses, and postal street names remain proper names. The prior English fallback for Arabic/Chinese career details is superseded.

The saved locale also updates the page language, direction, title, and description. The canvas background cache includes the locale, so switching languages updates signs without resetting physics, coins, or the underground visit. The reader and print copy retain the selected language.

Responsive fixes include physical left/right touch-control ordering in Arabic, locale-independent button styling, wrapped chapter labels, narrow-screen HUD spacing, readable CV typography, bounded scrolling for long sky cards, responsive reader columns and toolbar controls, logical spacing for RTL text, and a compact landscape layout down to 500 pixels wide. Proper names use bidirectional isolation. Chinese card text wraps within narrow landscape panels.

Automated Chromium checks exercised all four locales at 280×653, 320×568, 390×844, 430×932, 768×1024, 1024×768, 1440×900, 2560×1440, 844×390, and 568×320. The 40 game/reader combinations reported no horizontal overflow, off-screen main controls, obscured control centers, or JavaScript errors. Additional checks covered the welcome screen, long education entries, viewport changes, a 720×450 compact reader with text enlarged to 200%, translated print copies, all 36 role responsibilities in every locale, and Arabic mobile touch travel through both underground pipes. Browser checks confirmed immediate in-game locale changes preserve room state and coins. Screenshots and result files: `docs/qa/localization/`.

Verification is based on Chromium viewport/touch emulation and screenshot inspection, not a guarantee for every physical device or browser engine.

Final checks: all 67 unit tests, ESLint, and the production build pass.

## Leadership profile, AI engineering, and qualification descriptions

Reframed the profile around technology leadership, team development, architecture, and responsible AI adoption. Added a dedicated AI engineering entry to the Skills chapter and full reader, practical descriptions for all 20 technical skills, and expanded descriptions and study focus for all five qualifications. The 42 qualification uses the requested Master’s Degree / Expert in Systems Architecture / RNCP Level 7 wording. All additions have English, French, Arabic, and Simplified Chinese versions, including the welcome caption and scene introductions.

The responsible AI framing draws on [NIST’s AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework), particularly evaluation, trustworthy design, and human oversight. These are described as professional priorities; no unconfirmed AI tools, projects, employment results, or certification claims were added. Existing roles, dates, and achievement metrics remain the supplied CV data.

Skills now has ten entries, with the AI focus following the headline skills. Longer descriptions split across leaf cards; employer context remains visible as supporting text. Existing guide and content-coverage tests verify the additional stop and split facts.

Chromium checks verified the AI entry, all 20 skill descriptions, all five qualification descriptions and details, profile copy, and print content across all four languages. Reader layouts were checked at 320×640, 768×1024, and 568×320; education story layouts at 280×653, 390×844, and 568×320. No horizontal overflow or JavaScript errors were observed. Desktop and Arabic mobile screenshots were visually inspected. Evidence: `docs/qa/enrichment/`.

Final checks: all 67 unit tests, ESLint, and the production build pass.
