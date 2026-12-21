export const CHARACTER_ATLAS = "/player/v3/character-atlas.png?v=20260831-v3";
export const ATLAS_COLUMNS = 6;
export const ATLAS_ROWS = 4;

export const CHARACTER_FRAMES = Object.freeze({
  idleFront1: 0,
  idleFront2: 1,
  idleSide1: 2,
  idleSide2: 3,
  walk: [4, 5, 6, 7, 8, 9],
  run: [10, 11, 12, 13],
  jumpTakeoff: 14,
  jumpApex: 15,
  jumpFall: 16,
  landImpact: 17,
  landRecover: 18,
  board: [19, 20, 21],
  arrive: [22, 23],
});

export const CHARACTER_SHEET = Object.freeze({
  frameWidth: 362,
  frameHeight: 400,
  columns: ATLAS_COLUMNS,
  rows: ATLAS_ROWS,
  frameCount: 24,
});
