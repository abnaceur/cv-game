The `character-sheet-v2.png` and `v2-*.png` sprites were generated from the
original nine-pose character sheet using the built-in image generation tool.

Pose order in the source sheet is row-major:

1. idle front
2. idle left
3. idle right
4. walk left 1
5. walk left 2
6. walk right 1
7. walk right 2
8. jump left
9. jump right

The right-facing runtime sprites are exact mirrors of their left-facing
counterparts so directional changes keep identical proportions and timing.
All runtime sprites use a shared 1024x1448 canvas, common scale, and baseline.
