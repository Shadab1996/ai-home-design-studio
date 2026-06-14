import { useRef } from "react";
import { useAppStore } from "../store/useAppStore";

export default function UploadVideo() {
  const { startFromVideo, startFromFloorPlan, loading } = useAppStore();
  const videoRef = useRef<HTMLInputElement>(null);
  const planRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col items-center justify-center gap-8 px-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold">Start your home design</h2>
        <p className="mt-2 text-neutral-500">
          Upload a walkthrough video of your home. We'll generate an editable
          floor plan you can review — or skip ahead with an existing plan.
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
        {/* Video upload */}
        <button
          disabled={loading}
          onClick={() => videoRef.current?.click()}
          className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 bg-white p-8 text-center transition hover:border-neutral-900 disabled:opacity-50"
        >
          <span className="text-3xl">🎥</span>
          <span className="font-medium">Upload walkthrough video</span>
          <span className="text-sm text-neutral-500">
            MP4 / MOV — we analyze it into a floor plan
          </span>
          <input
            ref={videoRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) =>
              e.target.files?.[0] && startFromVideo(e.target.files[0])
            }
          />
        </button>

        {/* Floor plan upload */}
        <button
          disabled={loading}
          onClick={() => planRef.current?.click()}
          className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 bg-white p-8 text-center transition hover:border-neutral-900 disabled:opacity-50"
        >
          <span className="text-3xl">📐</span>
          <span className="font-medium">Upload a floor plan</span>
          <span className="text-sm text-neutral-500">
            JSON plan, or an image to draw over
          </span>
          <input
            ref={planRef}
            type="file"
            accept=".json,image/*"
            className="hidden"
            onChange={(e) =>
              e.target.files?.[0] && startFromFloorPlan(e.target.files[0])
            }
          />
        </button>
      </div>

      {loading && (
        <p className="animate-pulse text-sm text-neutral-500">
          Analyzing… generating your floor plan
        </p>
      )}
    </div>
  );
}
