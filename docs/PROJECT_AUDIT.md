# Existing Project Audit

Audit date: 2026-08-31

## Architecture

- Entry point: `src/main.jsx` → `src/App.jsx` → `src/game/GameCanvas.jsx` at `/`.
- Stack: React 19, Vite 8, React Three Fiber 9, Drei and Three.js. Rapier is installed but the game currently uses custom frame-based physics.
- Rendering: a single full-screen WebGL canvas with React DOM HUD controls over it.
- Build: `vite`, with Node's built-in test runner and ESLint.
- Repository instructions: no project-level `AGENTS.md` is present.

## Existing game

- Character: one 6×4 transparent atlas at `public/player/v3/character-atlas.png`; idle, walk, run, jump, landing, boarding and arrival frames use stable UV anchors. It is suitable to preserve and extend.
- Movement: damped horizontal acceleration, walk/run speeds, gravity, coyote time, jump buffering and variable jump height in `Player.jsx`.
- Physics: one flat ground plane. Collision helpers exist, but no scene platform colliders are configured.
- Camera: smooth horizontal tracking with a fixed vertical composition and world bounds. It does not recompose adequately for portrait screens.
- Train: a single raster train plane translated at a constant speed after boarding. The character is anchored to a configured door offset. Wheels, suspension, braking and smoke are not independently simulated.
- Current scenes: Welcome, About and one Experience station/train segment. There is no disembark, balloon, qualification, parachute or contact gameplay.
- Assets: approved character atlas plus welcome/about/experience and environment PNGs. Several old UI images contain English text and cannot be localized.
- Responsive behavior: touch controls appear below 900px, but portrait framing crops important content and controls. Baselines are in `docs/qa/baseline/`.
- Résumé model: no structured résumé data exists; current content is embedded in image assets.
- Localization: none.
- Accessibility: keyboard and basic touch input exist. There is no semantic résumé alternative, skip navigation, automatic exploration, RTL support, gamepad support or persisted motion/audio preference.
- Loading/performance: all current scene textures are mounted at once; there is no scene-level lazy loading.

## Problems to resolve

1. Career facts are absent from a reusable data source and cannot be localized.
2. The old image-led UI is visually playful but not credible enough for a senior technical leader.
3. The train lacks wheel mechanics, chimney-local smoke, speed phases and a playable exit platform.
4. The existing journey ends at the first train destination.
5. Portrait layouts crop the player, title and controls rather than adapting composition.
6. Long-form content has no semantic or non-game route.
7. There are no automated journey, localization, accessibility or replay tests.

## Preservation decision

Keep React/Vite and the approved Abdeljalil atlas. The new experience remains a React game, reusing the character art and physics principles while moving scene composition to accessible DOM/SVG layers. This provides responsive layout, localized HTML text and semantic controls without discarding the existing project stack.
