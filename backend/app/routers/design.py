import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from ..catalog import CATALOG, CATALOG_BY_ID
from ..database import get_db
from ..schemas import (
    CatalogItem,
    Design,
    PlacedItem,
    PlacedItemCreate,
    PlacedItemUpdate,
    ProjectOut,
    RenderRequest,
    RenderResponse,
)
from ..services.design_generation import get_design_generation_service
from .projects import get_project_or_404

router = APIRouter(prefix="/api", tags=["design"])


@router.get("/catalog", response_model=list[CatalogItem])
def list_catalog():
    return CATALOG


def _load_design(project) -> Design:
    return Design.model_validate(project.design) if project.design else Design()


def _save_design(project, design: Design, db: Session):
    project.design = design.model_dump()
    flag_modified(project, "design")
    if project.status not in ("designing", "done"):
        project.status = "designing"
    db.commit()
    db.refresh(project)


@router.post("/projects/{project_id}/design/items", response_model=ProjectOut)
def add_item(
    project_id: str,
    payload: PlacedItemCreate,
    db: Session = Depends(get_db),
):
    project = get_project_or_404(project_id, db)
    catalog_item = CATALOG_BY_ID.get(payload.catalog_id)
    if catalog_item is None:
        raise HTTPException(status_code=400, detail="Unknown catalog item")

    design = _load_design(project)
    item = PlacedItem(
        id=str(uuid.uuid4()),
        catalog_id=catalog_item.id,
        room_id=payload.room_id,
        name=catalog_item.name,
        category=catalog_item.category,
        x=payload.x,
        y=payload.y,
        width=payload.width or catalog_item.default_width,
        depth=payload.depth or catalog_item.default_depth,
        rotation=payload.rotation,
        color=payload.color or (catalog_item.swatches[0]
                                if catalog_item.swatches else "#cccccc"),
        material=payload.material or (catalog_item.allowed_materials[0]
                                      if catalog_item.allowed_materials
                                      else "fabric"),
    )
    design.items.append(item)
    _save_design(project, design, db)
    return project


@router.put(
    "/projects/{project_id}/design/items/{item_id}",
    response_model=ProjectOut,
)
def update_item(
    project_id: str,
    item_id: str,
    payload: PlacedItemUpdate,
    db: Session = Depends(get_db),
):
    project = get_project_or_404(project_id, db)
    design = _load_design(project)
    for item in design.items:
        if item.id == item_id:
            data = payload.model_dump(exclude_unset=True)
            for key, value in data.items():
                setattr(item, key, value)
            _save_design(project, design, db)
            return project
    raise HTTPException(status_code=404, detail="Item not found")


@router.delete(
    "/projects/{project_id}/design/items/{item_id}",
    response_model=ProjectOut,
)
def delete_item(
    project_id: str,
    item_id: str,
    db: Session = Depends(get_db),
):
    project = get_project_or_404(project_id, db)
    design = _load_design(project)
    before = len(design.items)
    design.items = [i for i in design.items if i.id != item_id]
    if len(design.items) == before:
        raise HTTPException(status_code=404, detail="Item not found")
    _save_design(project, design, db)
    return project


@router.post(
    "/projects/{project_id}/design/render", response_model=RenderResponse
)
def render_design(
    project_id: str,
    payload: RenderRequest,
    db: Session = Depends(get_db),
):
    project = get_project_or_404(project_id, db)
    design = _load_design(project)
    service = get_design_generation_service()
    return service.render(design, payload.room_id, payload.style)
