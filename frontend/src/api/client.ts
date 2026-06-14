import type {
  CatalogItem,
  FloorPlan,
  PlacedItem,
  Project,
} from "../types";

const BASE = "/api";

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`${res.status}: ${detail}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  createProject(name = "My Home"): Promise<Project> {
    return fetch(`${BASE}/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    }).then(json<Project>);
  },

  getProject(id: string): Promise<Project> {
    return fetch(`${BASE}/projects/${id}`).then(json<Project>);
  },

  uploadVideo(projectId: string, file: File): Promise<Project> {
    const form = new FormData();
    form.append("file", file);
    return fetch(`${BASE}/projects/${projectId}/video`, {
      method: "POST",
      body: form,
    }).then(json<Project>);
  },

  uploadFloorPlan(projectId: string, file: File): Promise<Project> {
    const form = new FormData();
    form.append("file", file);
    return fetch(`${BASE}/projects/${projectId}/floorplan/upload`, {
      method: "POST",
      body: form,
    }).then(json<Project>);
  },

  saveFloorPlan(projectId: string, floorplan: FloorPlan): Promise<Project> {
    return fetch(`${BASE}/projects/${projectId}/floorplan`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(floorplan),
    }).then(json<Project>);
  },

  getCatalog(): Promise<CatalogItem[]> {
    return fetch(`${BASE}/catalog`).then(json<CatalogItem[]>);
  },

  addItem(
    projectId: string,
    payload: Partial<PlacedItem> & { catalog_id: string }
  ): Promise<Project> {
    return fetch(`${BASE}/projects/${projectId}/design/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(json<Project>);
  },

  updateItem(
    projectId: string,
    itemId: string,
    payload: Partial<PlacedItem>
  ): Promise<Project> {
    return fetch(`${BASE}/projects/${projectId}/design/items/${itemId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(json<Project>);
  },

  deleteItem(projectId: string, itemId: string): Promise<Project> {
    return fetch(`${BASE}/projects/${projectId}/design/items/${itemId}`, {
      method: "DELETE",
    }).then(json<Project>);
  },

  render(
    projectId: string,
    body: { room_id?: string | null; style?: string }
  ): Promise<{ image_url: string; provider: string; note: string }> {
    return fetch(`${BASE}/projects/${projectId}/design/render`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(json<{ image_url: string; provider: string; note: string }>);
  },
};
