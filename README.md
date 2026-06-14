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

## Getting started

### Backend (FastAPI)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows (PowerShell: .venv\Scripts\Activate.ps1)
pip install -r requirements.txt
copy .env.example .env         # optional; defaults work out of the box
uvicorn app.main:app --reload  # http://localhost:8000  (docs at /docs)
```

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev                    # http://localhost:5173 (proxies /api -> :8000)
```

Open http://localhost:5173, upload any video (analysis is stubbed and returns a
sample 3-room plan), review/edit it, then design.

## Project layout

```
backend/    FastAPI API, SQLite, furniture catalog, stubbed AI services
frontend/   React UI: upload → review → design studio (react-konva canvas)
docs/       ARCHITECTURE.md
```

## What's real vs. stubbed

- **Real:** project/floor-plan/design persistence, editable floor plan, the
  full interior-design studio (catalog, drag/resize/rotate, color + material),
  2D canvas visualization.
- **Stubbed (pluggable):** video → floor plan analysis
  (`backend/app/services/video_analysis.py`) and AI photorealistic render
  (`backend/app/services/design_generation.py`). Both return mock data and are
  swappable without touching the UI.

## Status

Scaffold complete — runnable end-to-end with stubbed AI. See
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
