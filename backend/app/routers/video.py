import shutil

from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..schemas import ProjectOut
from ..services.video_analysis import get_video_analysis_service
from .projects import get_project_or_404

router = APIRouter(prefix="/api/projects", tags=["video"])


@router.post("/{project_id}/video", response_model=ProjectOut)
def upload_video(
    project_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Upload a walkthrough video and run (stubbed) analysis into a floor plan."""
    project = get_project_or_404(project_id, db)

    dest = settings.uploads_dir / f"{project_id}_{file.filename}"
    with dest.open("wb") as out:
        shutil.copyfileobj(file.file, out)

    service = get_video_analysis_service()
    floorplan = service.analyze(dest)

    project.source = "video"
    project.status = "review"
    project.floorplan = floorplan.model_dump()
    db.commit()
    db.refresh(project)
    return project
