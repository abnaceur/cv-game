# Character V3 animation system

The runtime loads `character-atlas.png`, a 6-column by 4-row atlas containing
24 unique authored frames. Right-facing movement is rendered by mirroring the
left-facing atlas frames, providing 44 effective poses without duplicated
texture memory.

## Movement list

- Idle front: 2 frames
- Idle side: 2 frames per direction
- Walk: 6 frames per direction
- Run: 4 frames per direction
- Jump: takeoff, apex, and fall per direction
- Landing: impact and recovery per direction
- Train boarding: 3 frames per direction
- Arrival wave: 2 front-facing frames

All frames use a shared 362x400 cell, common scale, and grounded baseline.
The original generated sheets are retained as source assets.

Generated with the built-in image tool using identity-preservation prompts.
