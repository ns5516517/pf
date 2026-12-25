"use client";

import { useEffect, useRef, useState } from "react";
import { Application } from "@splinetool/runtime";
import { Loader2 } from "lucide-react";
import { SPLINE_SCENE_URL } from "@/data/stations";

export function SplineLiveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    const app = new Application(canvas);

    app
      .load(SPLINE_SCENE_URL)
      .then(() => {
        if (!disposed) setStatus("ready");
      })
      .catch(() => {
        if (!disposed) setStatus("error");
      });

    return () => {
      disposed = true;
      app.dispose();
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <canvas ref={canvasRef} className="h-full w-full outline-none" />
      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#241734]/40 backdrop-blur-sm">
          <div className="glass-pill flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[13px] font-medium text-[#f3e6c8]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading live Spline 3D scene…
          </div>
        </div>
      )}
      {status === "error" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="glass-panel rounded-2xl px-5 py-4 text-center text-[13px] text-[#f3e6c8]">
            Could not reach the Spline CDN. Switch back to the Local Interactive Canvas.
          </div>
        </div>
      )}
    </div>
  );
}
