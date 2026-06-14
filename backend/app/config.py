from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./storage/app.db"
    cors_origins: str = "http://localhost:5173"
    storage_dir: str = "./storage"

    # Pluggable AI render provider. Empty -> stubbed responses.
    design_render_provider: str = ""
    design_render_api_key: str = ""

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def uploads_dir(self) -> Path:
        return Path(self.storage_dir) / "uploads"

    @property
    def generated_dir(self) -> Path:
        return Path(self.storage_dir) / "generated"


settings = Settings()

# Ensure storage dirs exist on import.
settings.uploads_dir.mkdir(parents=True, exist_ok=True)
settings.generated_dir.mkdir(parents=True, exist_ok=True)
