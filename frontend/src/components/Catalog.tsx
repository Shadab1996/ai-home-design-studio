import { useMemo, useState } from "react";
import { useAppStore } from "../store/useAppStore";

interface Props {
  onAdd: (catalogId: string) => void;
}

export default function Catalog({ onAdd }: Props) {
  const catalog = useAppStore((s) => s.catalog);
  const [filter, setFilter] = useState<string>("all");

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(catalog.map((c) => c.category)))],
    [catalog]
  );
  const items =
    filter === "all"
      ? catalog
      : catalog.filter((c) => c.category === filter);

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-white">
      <div className="border-b p-3">
        <h2 className="font-semibold">Catalog</h2>
        <select
          className="mt-2 w-full rounded border px-2 py-1 text-sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-1 gap-2">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => onAdd(item.id)}
              className="flex items-center justify-between rounded border px-3 py-2 text-left text-sm transition hover:border-neutral-900"
            >
              <span>
                <span className="block font-medium">{item.name}</span>
                <span className="text-xs text-neutral-500">
                  {item.default_width}×{item.default_depth} cm
                </span>
              </span>
              <span className="text-lg text-neutral-400">+</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
