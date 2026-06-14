import { useEffect } from "react";
import DesignStudio from "./components/DesignStudio";
import ReviewFloorPlan from "./components/ReviewFloorPlan";
import UploadVideo from "./components/UploadVideo";
import { useAppStore } from "./store/useAppStore";

const STEPS: { key: string; label: string }[] = [
  { key: "upload", label: "1 · Upload" },
  { key: "review", label: "2 · Review plan" },
  { key: "design", label: "3 · Design" },
];

export default function App() {
  const { step, error, init, project } = useAppStore();

  useEffect(() => {
    if (!project) init();
  }, [project, init]);

  return (
    <div className="flex h-full flex-col bg-neutral-50 text-neutral-900">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <h1 className="text-lg font-semibold">AI Home Design Studio</h1>
        <nav className="flex gap-2 text-sm">
          {STEPS.map((s) => (
            <span
              key={s.key}
              className={`rounded px-3 py-1 ${
                step === s.key
                  ? "bg-neutral-900 text-white"
                  : "bg-neutral-100 text-neutral-500"
              }`}
            >
              {s.label}
            </span>
          ))}
        </nav>
      </header>

      {error && (
        <div className="bg-red-50 px-6 py-2 text-sm text-red-700">{error}</div>
      )}

      <main className="flex-1 overflow-hidden">
        {step === "upload" && <UploadVideo />}
        {step === "review" && <ReviewFloorPlan />}
        {step === "design" && <DesignStudio />}
      </main>
    </div>
  );
}
