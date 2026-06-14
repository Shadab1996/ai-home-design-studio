# Architecture

## Goal & focus

A web app where a user uploads a **video walkthrough** of their home, the app
derives an **editable floor plan**, and the user then spends most of their time
in an **Interior Design Studio** — placing/sizing furniture, choosing types,
colors, and materials, and visualizing the result.

> The video-analysis step is intentionally **thin and stubbed** behind a service
> interface. The product value (and most of this codebase) lives in the
> **floor-plan editing + interior design + visualization** experience.

## High-level flow

```
┌──────────┐   1. upload    ┌──────────────┐  2. analyze (stub)  ┌──────────────┐
│ Frontend │ ─────────────► │   Backend    │ ──────────────────► │ VideoAnalysis│
│ (React)  │                │  (FastAPI)   │                     │   Service    │
└────┬─────┘                └──────┬───────┘                     └──────┬───────┘
     │                             │  returns draft FloorPlan           │
     │ 3a. APPROVE ─────────────►  │ ◄──────────────────────────────────┘
     │ 3b. EDIT dims/area ──────►  │
     │ 3c. UPLOAD own floor plan ► │
     │                             │
     │ 4. Open Design Studio       │
     │    - pick room              │
     │    - add catalog items      │
     │    - set size/type/color/   │
     │      material               │
     │ 5. (optional) AI render ──► │ ──► DesignGeneration Service (stub/pluggable)
     ▼                             ▼
  Visualization (2D canvas now; 3D optional later)
```

## Decision points the user controls

1. **Approve** the auto-generated floor plan as-is.
2. **Edit** it — correct total area, room dimensions, room names/types.
3. **Bypass** — upload an existing floor plan (image or JSON) and continue.

All three converge on the same canonical `FloorPlan` model, so the Design Studio
doesn't care how the plan was produced.

## Tech stack

| Layer            | Choice                                  | Why |
|------------------|-----------------------------------------|-----|
| Frontend         | React + Vite + TypeScript               | Fast DX, typed UI |
| Styling          | Tailwind CSS                            | Quick, consistent UI |
| State            | Zustand                                | Minimal global store for project/plan/design |
| Canvas / viz     | react-konva (2D)                       | Drag/resize/rotate furniture, room polygons |
| Backend          | FastAPI (Python)                        | Async API + lives near CV/ML ecosystem |
| ORM / DB         | SQLAlchemy + SQLite (dev)               | Zero-config; swap to Postgres later |
| Video analysis   | `VideoAnalysisService` (stubbed)        | Pluggable: SfM/SLAM/depth later |
| Design render    | `DesignGenerationService` (stubbed)     | Pluggable: image-gen provider later |

## Canonical data model

```
Project
  id, name, status, source ("video" | "uploaded"), createdAt
  └── FloorPlan
        id, units, scale (px per unit), totalArea
        └── Room[]   id, name, type, polygon[Point], area
  └── Design
        id, style
        └── PlacedItem[]  id, catalogId, roomId, x, y, width, depth,
                          rotation, color, material
```

`CatalogItem` (static, server-provided): id, name, category, defaultWidth,
defaultDepth, allowedMaterials, swatches.

## Backend modules

```
backend/app/
  main.py            FastAPI app + router registration + CORS
  config.py          settings (storage paths, CORS origins)
  database.py        engine, session, Base
  models.py          SQLAlchemy ORM models
  schemas.py         Pydantic request/response schemas
  catalog.py         in-memory furniture catalog (seed data)
  routers/
    projects.py      CRUD for projects
    video.py         POST /video  -> upload + trigger analysis (stub)
    floorplan.py     GET/PUT floor plan; POST upload existing plan
    design.py        GET catalog; CRUD placed items; POST render (stub)
  services/
    video_analysis.py      VideoAnalysisService (returns mock FloorPlan)
    design_generation.py   DesignGenerationService (returns mock render)
```

## Frontend structure

```
frontend/src/
  main.tsx, App.tsx
  api/client.ts            typed fetch wrapper
  store/useAppStore.ts     Zustand: project, floorplan, design, step
  types.ts                 shared TS types (mirror backend schemas)
  components/
    UploadVideo.tsx        step 1: drag-drop video, show analysis progress
    ReviewFloorPlan.tsx    step 2/3: approve / edit dims & area / upload plan
    FloorPlanCanvas.tsx    react-konva render of rooms (editable)
    DesignStudio.tsx       step 4: main interior design workspace
    Catalog.tsx            browse + add furniture items
    ItemInspector.tsx      size / type / color / material controls
    Visualization.tsx      2D composited view (+ hook for AI render)
  pages/StudioPage.tsx     wires the stepper together
```

## API surface (initial)

```
POST   /api/projects                      create project
GET    /api/projects/{id}                 fetch project (+plan +design)

POST   /api/projects/{id}/video           upload video -> draft floor plan
PUT    /api/projects/{id}/floorplan       save edited floor plan
POST   /api/projects/{id}/floorplan/upload  upload existing plan (img/json)

GET    /api/catalog                        list catalog items
POST   /api/projects/{id}/design/items     add placed item
PUT    /api/projects/{id}/design/items/{itemId}   update placed item
DELETE /api/projects/{id}/design/items/{itemId}   remove placed item
POST   /api/projects/{id}/design/render    (stub) AI visualization
```

## Roadmap (post-scaffold)

- **MVP (now):** stubbed analysis → editable 2D plan → catalog drag/drop with
  size/color/material → 2D composite visualization.
- **Phase 2:** real video → floor plan (monocular depth + SfM/SLAM, metric
  scale recovery), floor-plan vectorization from uploaded images.
- **Phase 3:** photorealistic room renders via a pluggable image-gen provider;
  optional 3D view (react-three-fiber).
