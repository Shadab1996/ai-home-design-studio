import json
import shutil

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..schemas import FloorPlan, ProjectOut
from .projects import get_project_or_404

router = APIRouter(prefix="/api/projects", tags=["floorplan"])


@router.put("/{project_id}/floorplan", response_model=ProjectOut)
def save_floorplan(
    project_id: str,
    floorplan: FloorPlan,
    db: Session = Depends(get_db),
):
    """Save an edited / approved floor plan (dimensions, areas, room types)."""
    project = get_project_or_404(project_id, db)
    project.floorplan = floorplan.model_dump()
    project.status = "designing"
    db.commit()
    db.refresh(project)
    return project


@router.post("/{project_id}/floorplan/upload", response_model=ProjectOut)
def upload_floorplan(
    project_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Bypass video analysis: upload an existing floor plan.

    Accepts a JSON file matching the FloorPlan schema (e.g. exported from
    another tool). Image-based plans are stored as-is for reference; deriving a
    structured plan from an image is a Phase-2 concern, so for now an image
    upload yields an empty editable plan the user can draw on.
    """
    project = get_project_or_404(project_id, db)
    dest = settings.uploads_dir / f"{project_id}_plan_{file.filename}"
    with dest.open("wb") as out:
        shutil.copyfileobj(file.file, out)

    if (file.filename or "").lower().endswith(".json"):
        try:
            with dest.open("r", encoding="utf-8") as fh:
                floorplan = FloorPlan.model_validate(json.load(fh))
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(
                status_code=400, detail=f"Invalid floor plan JSON: {exc}"
            ) from exc
    else:
        # Image plan: start from an empty plan to edit over.
        floorplan = FloorPlan()

    project.source = "uploaded"
    project.status = "review"
    project.floorplan = floorplan.model_dump()
    db.commit()
    db.refresh(project)
    return project
