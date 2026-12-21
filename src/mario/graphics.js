import { drawBackground } from "./renderWorld.js";

const characterPaths = {
  idle: "/player/v2-idle-front.png",
  walk1: "/player/v2-walk-right-1.png",
  walk2: "/player/v2-walk-right-2.png",
  jump: "/player/v2-jump-right.png",
};
let characterPromise;
// Decode and downsample once, then share these small textures across all scenes.
export function prepareCharacter() {
  if (!characterPromise) {
    const assets = {};
    const loads = Object.entries(characterPaths).map(async ([pose, path]) => {
      const image = new Image();
      image.fetchPriority = pose === "idle" ? "high" : "low";
      image.src = path;
      await image.decode();
      const surface = document.createElement("canvas");
      surface.width = 216;
      surface.height = Math.round(
        (216 * image.naturalHeight) / image.naturalWidth,
      );
      surface
        .getContext("2d")
        .drawImage(image, 0, 0, surface.width, surface.height);
      assets[pose] = {
        image: surface,
        width: surface.width,
        height: surface.height,
      };
    });
    // Start as soon as the idle pose is ready; other poses warm in the background.
    Promise.allSettled(loads);
    characterPromise = loads[0]
      .then(() => assets)
      .catch((error) => {
        characterPromise = undefined;
        throw error;
      });
  }
  return characterPromise;
}

const backgrounds = new Map();
export function sceneBackground(scene, language = "en") {
  const key = `${scene.id}-${language}`;
  if (!backgrounds.has(key)) {
    const surface = document.createElement("canvas");
    surface.width = 1200;
    surface.height = 520;
    drawBackground(surface.getContext("2d"), scene, 0, language);
    backgrounds.set(key, surface);
  }
  return backgrounds.get(key);
}
