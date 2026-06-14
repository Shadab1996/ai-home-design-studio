import { api } from "../api/client";
import { useAppStore } from "../store/useAppStore";
import type { PlacedItem } from "../types";
import Catalog from "./Catalog";
import FloorPlanCanvas from "./FloorPlanCanvas";
import ItemInspector from "./ItemInspector";
import Visualization from "./Visualization";

export default function DesignStudio() {
  const {
    project,
    setProject,
    selectedRoomId,
    selectRoom,
    selectedItemId,
    selectItem,
  } = useAppStore();

  if (!project || !project.floorplan) {
    return <div className="p-8 text-neutral-500">No floor plan loaded.</div>;
  }

  const items = project.design?.items ?? [];
  const selectedItem = items.find((i) => i.id === selectedItemId) ?? null;

  async function addItem(catalogId: string) {
    // Drop near the center of the selected room, else plan origin.
    let x = 100;
    let y = 100;
    const room = project!.floorplan!.rooms.find(
      (r) => r.id === selectedRoomId
    );
    if (room) {
      x = room.polygon.reduce((a, p) => a + p.x, 0) / room.polygon.length;
      y = room.polygon.reduce((a, p) => a + p.y, 0) / room.polygon.length;
    }
    const updated = await api.addItem(project!.id, {
      catalog_id: catalogId,
      room_id: selectedRoomId,
      x,
      y,
    });
    setProject(updated);
  }

  async function patchItem(id: string, patch: Partial<PlacedItem>) {
    const updated = await api.updateItem(project!.id, id, patch);
    setProject(updated);
  }

  async function removeItem(id: string) {
    const updated = await api.deleteItem(project!.id, id);
    setProject(updated);
    selectItem(null);
  }

  return (
    <div className="flex h-full">
      <Catalog onAdd={addItem} />

      {/* Center: room selector + canvas */}
      <div className="flex flex-1 flex-col">
        <div className="flex items-center gap-2 border-b bg-white px-4 py-2 text-sm">
          <span className="text-neutral-500">Room:</span>
          <button
            onClick={() => selectRoom(null)}
            className={`rounded px-2 py-1 ${
              selectedRoomId === null
                ? "bg-neutral-900 text-white"
                : "bg-neutral-100"
            }`}
          >
            Whole home
          </button>
          {project.floorplan.rooms.map((r) => (
            <button
              key={r.id}
              onClick={() => selectRoom(r.id)}
              className={`rounded px-2 py-1 ${
                selectedRoomId === r.id
                  ? "bg-neutral-900 text-white"
                  : "bg-neutral-100"
              }`}
            >
              {r.name}
            </button>
          ))}
        </div>

        <div className="flex flex-1 items-center justify-center bg-neutral-100 p-4">
          <FloorPlanCanvas
            floorplan={project.floorplan}
            items={items}
            selectedItemId={selectedItemId}
            onSelectItem={selectItem}
            onMoveItem={(id, x, y) => patchItem(id, { x, y })}
          />
        </div>
      </div>

      {/* Right: inspector + visualization */}
      <aside className="flex w-72 flex-col border-l bg-white">
        <div className="flex-1 overflow-y-auto">
          {selectedItem ? (
            <ItemInspector
              item={selectedItem}
              onChange={(patch) => patchItem(selectedItem.id, patch)}
              onDelete={() => removeItem(selectedItem.id)}
            />
          ) : (
            <div className="p-4 text-sm text-neutral-500">
              Add items from the catalog, then select one on the canvas to set
              its size, color, and material.
            </div>
          )}
        </div>
        <Visualization />
      </aside>
    </div>
  );
}
