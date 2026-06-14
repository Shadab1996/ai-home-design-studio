import { useState } from "react";
import { api } from "../api/client";
import { useAppStore } from "../store/useAppStore";
import type { FloorPlan } from "../types";
import FloorPlanCanvas from "./FloorPlanCanvas";

export default function ReviewFloorPlan() {
  const { project, setProject } = useAppStore();
  const [plan, setPlan] = useState<FloorPlan | null>(
    project?.floorplan ?? null
  );
  const [saving, setSaving] = useState(false);

  if (!project || !plan) {
    return (
      <div className="p-8 text-neutral-500">No floor plan to review yet.</div>
    );
  }

  const totalArea = plan.rooms.reduce((a, r) => a + r.area, 0);

  function updateRoom(id: string, patch: Partial<FloorPlan["rooms"][0]>) {
    setPlan((prev) =>
      prev
        ? {
            ...prev,
            rooms: prev.rooms.map((r) =>
              r.id === id ? { ...r, ...patch } : r
            ),
          }
        : prev
    );
  }

  async function approve() {
    if (!plan) return;
    setSaving(true);
    try {
      const updated = await api.saveFloorPlan(project!.id, {
        ...plan,
        total_area: totalArea,
      });
      setProject(updated);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid h-full grid-cols-1 gap-4 p-4 lg:grid-cols-[1fr_360px]">
      <div className="flex items-center justify-center rounded-lg border bg-white">
        <FloorPlanCanvas floorplan={plan} />
      </div>

      <aside className="flex flex-col gap-4 overflow-y-auto rounded-lg border bg-white p-4">
        <div>
          <h2 className="text-lg font-semibold">Review your floor plan</h2>
          <p className="text-sm text-neutral-500">
            Adjust room names, types, and areas. Total area updates
            automatically.
          </p>
        </div>

        <div className="rounded bg-neutral-100 p-3 text-sm">
          Total area: <b>{totalArea.toFixed(1)} m²</b> · {plan.rooms.length}{" "}
          rooms · source: {project.source}
        </div>

        <div className="flex flex-col gap-3">
          {plan.rooms.map((room) => (
            <div key={room.id} className="rounded border p-3">
              <input
                className="mb-2 w-full rounded border px-2 py-1 text-sm"
                value={room.name}
                onChange={(e) => updateRoom(room.id, { name: e.target.value })}
              />
              <div className="flex gap-2">
                <select
                  className="flex-1 rounded border px-2 py-1 text-sm"
                  value={room.type}
                  onChange={(e) =>
                    updateRoom(room.id, { type: e.target.value })
                  }
                >
                  {["living", "kitchen", "bedroom", "bathroom", "office", "room"].map(
                    (t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    )
                  )}
                </select>
                <div className="flex items-center gap-1 text-sm">
                  <input
                    type="number"
                    className="w-20 rounded border px-2 py-1"
                    value={room.area}
                    onChange={(e) =>
                      updateRoom(room.id, {
                        area: parseFloat(e.target.value) || 0,
                      })
                    }
                  />
                  <span className="text-neutral-500">m²</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={approve}
          disabled={saving}
          className="mt-auto rounded-lg bg-neutral-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : "Approve & start designing →"}
        </button>
      </aside>
    </div>
  );
}
