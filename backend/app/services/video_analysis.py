"""Video -> floor plan analysis.

This is the deliberately-thin part of the system. The real implementation would
run structure-from-motion / monocular depth / SLAM to reconstruct geometry and
recover metric scale. For the MVP we return a plausible mock floor plan so the
rest of the product (editing + interior design) can be built and used.

Swap `MockVideoAnalysisService` for a real implementation later; the router only
depends on the `analyze` signature.
"""

from pathlib import Path

from ..schemas import FloorPlan, Point, Room


class VideoAnalysisService:
    def analyze(self, video_path: Path) -> FloorPlan:  # pragma: no cover
        raise NotImplementedError


class MockVideoAnalysisService(VideoAnalysisService):
    """Returns a fixed 3-room layout regardless of input.

    Coordinates are in centimetres. A real service would output the same
    `FloorPlan` shape, which is why the UI can treat mock and real identically.
    """

    def analyze(self, video_path: Path) -> FloorPlan:
        living = Room(
            id="room-living",
            name="Living Room",
            type="living",
            polygon=[Point(x=0, y=0), Point(x=500, y=0),
                     Point(x=500, y=400), Point(x=0, y=400)],
            area=20.0,  # m^2
        )
        kitchen = Room(
            id="room-kitchen",
            name="Kitchen",
            type="kitchen",
            polygon=[Point(x=500, y=0), Point(x=800, y=0),
                     Point(x=800, y=400), Point(x=500, y=400)],
            area=12.0,
        )
        bedroom = Room(
            id="room-bedroom",
            name="Bedroom",
            type="bedroom",
            polygon=[Point(x=0, y=400), Point(x=800, y=400),
                     Point(x=800, y=750), Point(x=0, y=750)],
            area=28.0,
        )
        rooms = [living, kitchen, bedroom]
        return FloorPlan(
            units="cm",
            scale=0.5,  # 0.5 px per cm => 800cm wide plan renders at 400px
            total_area=sum(r.area for r in rooms),
            rooms=rooms,
        )


def get_video_analysis_service() -> VideoAnalysisService:
    # Always mock for now. Wire env-based selection here when real impls exist.
    return MockVideoAnalysisService()
