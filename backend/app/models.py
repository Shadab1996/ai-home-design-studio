import uuid
from datetime import datetime, timezone

from sqlalchemy import JSON, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.now(timezone.utc)


class Project(Base):
    """A single home design project.

    For the MVP the floor plan and design are stored as JSON blobs on the
    project. The shapes mirror the Pydantic schemas. Promote to relational
    tables (Room, PlacedItem) when querying/filtering across them is needed.
    """

    __tablename__ = "projects"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=_uuid)
    name: Mapped[str] = mapped_column(String, default="Untitled Home")
    # workflow status: created | analyzing | review | designing | done
    status: Mapped[str] = mapped_column(String, default="created")
    # how the floor plan was obtained: video | uploaded
    source: Mapped[str] = mapped_column(String, default="video")

    floorplan: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    design: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)
