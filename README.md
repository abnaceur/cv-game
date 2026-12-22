# CV Game

Explore Abdeljalil Naceur’s résumé as a side-scrolling platform game. Each of the five worlds tells one part of the story, from the first profile screen to the contact castle.

<p align="center">
  <img src="docs/portfolio/cv-game.webp" width="552" alt="A cream handheld console showing a tiny platformer, with three gold coins in the air.">
</p>

[Watch the 23-second playthrough](docs/portfolio/cv-game.mp4) · [English captions](docs/portfolio/cv-game.vtt) · [Controls](#play) · [Run locally](#run)

## Two ways to explore

Run and jump through the five connected landscapes, or choose a world directly. The game and the text résumé share a language setting, so you can switch between playing and reading in English, French, Arabic or Chinese.

| World | What you find |
| --- | --- |
| Green hills | A personal introduction |
| Code caverns | Work history and experience |
| Sky platforms | Skills and tools |
| Desert ruins | Education |
| Castle | Contact details |

## Run

Use a current Node.js LTS release with npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose a language and start the adventure. Keyboard and on-screen controls are available.

## How it works

React manages navigation and the reading view. [GameCanvas](src/game/GameCanvas.jsx) renders the platformer using Canvas 2D. [World configuration](src/game/worldConfig.js) defines the scenes, and [the résumé data](src/data/resume.js) supplies their content. The [Kenney Pixel Platformer license](public/vendor/kenney-pixel-platformer/LICENSE.md) covers the bundled tile set.

## Play

- The welcome page presents Abdeljalil’s custom half-body character, floating coins, question blocks, and a five-world preview. Choose a language, then select “Start adventure” or press Enter to begin immediately. The welcome page shares the saved language with the game and CV reader.
- Move with Left/Right or A/D; jump with Space, W, or Up; hold Shift to run. Hold Down Arrow to crouch and move slowly under obstacles; release it to stand when there is room. Press or hold X to fire a code pulse.
- Touch controls support movement, crouching (↓), jumping, and the gold code-pulse attack button on mobile.
- Follow one connected adventure: Profile → Experience → Skills → Education → Contact. Each scene introduces its CV chapter; movement or touch starts it immediately, and its portal takes you straight into the next chapter. Only the final castle has a finish flag; it unlocks after you have crossed all five chapters. The character then walks into the open castle doorway and disappears inside before the final celebration shows collected coins and defeated enemies.
- Jump into boxes from below: question boxes bounce and award one coin, then become used boxes; bricks shatter into debris and no longer block movement.
- Defeat byte bugs, loop hoppers, flying cloud drones, and armored sentries. Landing on an enemy from above defeats it and bounces the character. Code pulses defeat ordinary enemies in one hit; sentries need two pulses or one stomp. Jump to aim at flying drones. Defeated enemies stay defeated across retries and chapter visits.
- Side contact triggers a short death animation and an automatic retry at the same horizontal position, on the ground or a supporting platform. You get 2.4 seconds of protection to move to safety. Coins, used boxes, and destroyed bricks survive a death in the current scene.
- Select any chapter from the bottom dock. CV entries arrive as clouds and falling leaf cards in the sky, behind gameplay. Leaves settle while you read and show one piece of CV information at a time. Browse leaves with their arrow buttons; pause to keep one in view. Use A+ for larger text. Experience and education run from the most recent entry backwards. Every role, skill, qualification, and contact link remains available.
- The wide green pipe in Profile leads to an underground language vault. Land on its opening and press Down Arrow (or tap the entry prompt). You descend from a ceiling pipe into a stone chamber. Read Arabic, French, and English (native or bilingual), plus Chinese (elementary), using the exact CV proficiency levels. Cross the chamber, then jump into the separate overhead pipe on the right to emerge in Profile with your progress preserved. The on-screen exit prompt also triggers a jump.
- Use Pause to read or the previous/next entry buttons to review information inside the game. Resume exploring returns to the entry at your current position.
- Guided tour moves automatically and stops for seven seconds at each CV entry. You can pause for longer at any time.
- The game fills the viewport on desktop, tablet, and mobile. The fullscreen button also hides browser chrome where the browser supports it.
- The sound button controls the original procedural chiptune and jump/coin effects. The first “Enter [chapter]” / “Start exploring” click or arrow-key input enables audio unless you already chose a sound preference.
- Pause, restart, and reduced ambient motion controls are available. Retries are unlimited, and there is no time limit. Enemy patrols pause while you pause/read; the guided tour also pauses them during reading stops.

Choose “Full CV” or the character identity in the top bar to open the complete, accessible CV without playing. The reader includes all 12 roles, 20 technical skills, 5 education entries, certifications, leadership skills, languages, and contact links. English is the default. The welcome screen, game controls, scene introductions, sky cards, pipe and portal signs, full reader, and print output support English, French, Arabic, and Simplified Chinese. Change the CV language in the top bar or reader; the shared selection persists across chapters, the underground room, reloads, and browser tabs. A valid `?lang=` link overrides the saved preference and is updated when the selection changes. All four languages include complete career responsibilities, date ranges, qualifications, skills, and language proficiencies. Arabic uses right-to-left reading order while movement controls keep their physical left/right positions. Proper names, technology names, and postal street names are preserved. The three source top skills are highlighted separately. The supplied date ranges and duration labels are preserved. “Print / PDF” uses your browser’s print dialog.

The profile emphasizes technology leadership, team development, and responsible AI adoption. Skills include a dedicated AI engineering entry and practical descriptions for all 20 technical skills. Each of the five qualifications includes an expanded description and study focus; the 42 qualification is presented as “Master’s Degree, Expert in Systems Architecture — RNCP Level 7.” This content appears in the game, full reader, and print output in all four languages.

## Validate

```sh
npm run lint
npm test
npm run build
```

The active implementation lives in `src/mario/`; `story.js` maps authoritative résumé data to the live gameplay entries. Physics runs outside React rendering, and progress updates are throttled. Character poses are decoded and downsampled once for reuse across chapters, static scenery is cached, and ground drawing is limited to the visible area. The idle pose is preloaded; other poses load in the background. Browser audio is generated locally, with no audio asset downloads. Earlier implementations and their assets remain in the repository but are not loaded by the application.

A direct link such as `?stage=1` selects Experience (stages 0–4). Progress is maintained during the current visit; Restart adventure clears it.
