from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, engine
from .routers import design, floorplan, projects, video

# Create tables on startup (use Alembic for real migrations later).
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Home Design Studio API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects.router)
app.include_router(video.router)
app.include_router(floorplan.router)
app.include_router(design.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
