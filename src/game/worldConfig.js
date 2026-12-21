export const GROUND_Y = -4.82;

export const WORLD_LIMITS = {
  minX: -19,
  maxX: 104,
};

export const PLAYER_START = {
  x: -8,
  y: GROUND_Y,
};

export const TRAIN_CONFIG = {
  startX: 54,
  doorOffsetX: -4.2,
  passengerY: GROUND_Y + 0.08,
  speed: 7,
  travelDistance: 42,
};

export const CV_SECTIONS = [
  { id: "welcome", label: "Welcome", x: -8 },
  { id: "about", label: "About", x: 12 },
  { id: "experience", label: "Experience", x: 34 },
  { id: "journey", label: "Next stop", x: 54 },
];

export function getActiveSection(x) {
  return CV_SECTIONS.reduce((closest, section) =>
    Math.abs(section.x - x) < Math.abs(closest.x - x) ? section : closest
  );
}
