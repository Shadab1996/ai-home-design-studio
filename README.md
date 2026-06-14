# AI Home Design Studio

An AI-powered interior design application. Inspired by
[ai-interior-design-studio](https://github.com/chabelbossa/ai-interior-design-studio),
but with a major twist: the input is a **video walkthrough of a full house**.

## Vision

1. **Video input** — User uploads a video walking through their entire home.
2. **Floor plan generation** — The app reconstructs a 2D/3D floor plan from the
   video (room geometry, dimensions, doors, windows, layout).
3. **AI interior design options** — For the generated floor plan, the app
   proposes multiple interior design styles/options per room.
4. **Customization** — User can choose:
   - Sizes and types of furniture / interior items
   - Colors, materials, and finishes
   - Per-room style variations
5. **Output** — A finished, customizable interior design rendered on top of the
   generated floor plan.

## Key technical challenges to plan around

- Video → spatial reconstruction (structure-from-motion / monocular depth /
  SLAM) to derive room geometry and a floor plan.
- Scale/dimension estimation from monocular video.
- Floor plan representation (editable vector format).
- Generative interior design (image generation + parametric furniture catalog).
- Interactive UI for picking items, sizes, colors, and materials.

## Status

Greenfield project — planning phase.
