import { useState } from "react";
import { api } from "../api/client";
import { useAppStore } from "../store/useAppStore";

const STYLES = ["modern", "scandinavian", "industrial", "minimal", "boho"];

export default function Visualization() {
  const { project, selectedRoomId } = useAppStore();
  const [style, setStyle] = useState("modern");
  const [image, setImage] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function render() {
    if (!project) return;
    setLoading(true);
    try {
      const res = await api.render(project.id, {
        room_id: selectedRoomId,
        style,
      });
      setImage(res.image_url);
      setNote(res.note);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 border-t p-4">
      <div className="flex items-center gap-2">
        <select
          className="flex-1 rounded border px-2 py-1 text-sm"
          value={style}
          onChange={(e) => setStyle(e.target.value)}
        >
          {STYLES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          onClick={render}
          disabled={loading}
          className="rounded bg-neutral-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
        >
          {loading ? "Rendering…" : "Visualize"}
        </button>
      </div>
      {image && (
        <div>
          <img src={image} alt="render" className="w-full rounded border" />
          {note && <p className="mt-1 text-xs text-neutral-500">{note}</p>}
        </div>
      )}
    </div>
  );
}
