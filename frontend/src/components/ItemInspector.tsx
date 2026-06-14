import { useAppStore } from "../store/useAppStore";
import type { PlacedItem } from "../types";

interface Props {
  item: PlacedItem;
  onChange: (patch: Partial<PlacedItem>) => void;
  onDelete: () => void;
}

export default function ItemInspector({ item, onChange, onDelete }: Props) {
  const catalog = useAppStore((s) => s.catalog);
  const meta = catalog.find((c) => c.id === item.catalog_id);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div>
        <h3 className="font-semibold">{item.name}</h3>
        <p className="text-xs text-neutral-500">{item.category}</p>
      </div>

      {/* Size */}
      <div>
        <label className="text-xs font-medium text-neutral-500">
          Size (cm)
        </label>
        <div className="mt-1 flex gap-2">
          <input
            type="number"
            className="w-full rounded border px-2 py-1 text-sm"
            value={item.width}
            onChange={(e) =>
              onChange({ width: parseFloat(e.target.value) || 0 })
            }
          />
          <span className="self-center text-neutral-400">×</span>
          <input
            type="number"
            className="w-full rounded border px-2 py-1 text-sm"
            value={item.depth}
            onChange={(e) =>
              onChange({ depth: parseFloat(e.target.value) || 0 })
            }
          />
        </div>
      </div>

      {/* Rotation */}
      <div>
        <label className="text-xs font-medium text-neutral-500">
          Rotation: {Math.round(item.rotation)}°
        </label>
        <input
          type="range"
          min={0}
          max={360}
          value={item.rotation}
          onChange={(e) => onChange({ rotation: parseFloat(e.target.value) })}
          className="w-full"
        />
      </div>

      {/* Material */}
      {meta && (
        <div>
          <label className="text-xs font-medium text-neutral-500">
            Material
          </label>
          <select
            className="mt-1 w-full rounded border px-2 py-1 text-sm"
            value={item.material}
            onChange={(e) => onChange({ material: e.target.value })}
          >
            {meta.allowed_materials.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Color swatches */}
      {meta && (
        <div>
          <label className="text-xs font-medium text-neutral-500">Color</label>
          <div className="mt-1 flex flex-wrap gap-2">
            {meta.swatches.map((c) => (
              <button
                key={c}
                onClick={() => onChange({ color: c })}
                style={{ backgroundColor: c }}
                className={`h-7 w-7 rounded-full border ${
                  item.color === c
                    ? "ring-2 ring-blue-500 ring-offset-1"
                    : "border-neutral-300"
                }`}
              />
            ))}
            <input
              type="color"
              value={item.color}
              onChange={(e) => onChange({ color: e.target.value })}
              className="h-7 w-7 cursor-pointer rounded-full border border-neutral-300"
            />
          </div>
        </div>
      )}

      <button
        onClick={onDelete}
        className="mt-2 rounded border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
      >
        Remove item
      </button>
    </div>
  );
}
