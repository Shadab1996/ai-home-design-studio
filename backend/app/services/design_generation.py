"""Interior design visualization / render.

Pluggable AI render step. With no provider configured it returns a placeholder
so the UI flow works end-to-end. A real provider would take the room geometry +
placed items and return a photorealistic image.
"""

from ..config import settings
from ..schemas import Design, RenderResponse


class DesignGenerationService:
    def render(self, design: Design, room_id: str | None,
               style: str | None) -> RenderResponse:
        provider = settings.design_render_provider.strip()

        if not provider:
            n_items = len(
                [i for i in design.items
                 if room_id is None or i.room_id == room_id]
            )
            return RenderResponse(
                image_url="https://placehold.co/1024x640?text=AI+Render+Stub",
                provider="stub",
                note=(
                    f"Stub render for style='{style or design.style}', "
                    f"{n_items} item(s). Configure DESIGN_RENDER_PROVIDER to "
                    f"enable real image generation."
                ),
            )

        # ---- Real provider integration goes here. ----
        # e.g. build a prompt from rooms+items, call the image-gen API,
        # persist the result under settings.generated_dir, return its URL.
        raise NotImplementedError(f"Provider '{provider}' not implemented yet")


def get_design_generation_service() -> DesignGenerationService:
    return DesignGenerationService()
