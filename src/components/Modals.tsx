"use client";

import { useState } from "react";
import { X, ImageOff, FileText, Flame, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { STATIONS, type StationId } from "@/data/stations";

interface ExpressModalProps {
  onClose: () => void;
  onJump: (id: StationId) => void;
}

export function ExpressModal({ onClose, onJump }: ExpressModalProps) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#140d21]/70 p-4 backdrop-blur-md">
      <div className="glass-panel relative w-full max-w-[600px] overflow-hidden rounded-[28px] p-6 sm:p-8 text-[#f3e6c8]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/8 text-[#f3e6c8] hover:bg-white/16"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#f3e6c8]/65">
          <Sparkles className="h-3.5 w-3.5" />
          EXPRESS MODE · 30 SECONDS
        </div>
        <h2 className="mt-2 text-[28px] font-bold tracking-[-0.02em]">
          Lorem Ipsum Summary
        </h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#ebe4f5]/82">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Jump directly to any platform below.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto panel-scroll pr-1">
          {STATIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                onJump(s.id);
                onClose();
              }}
              className="flex flex-col items-start rounded-2xl border border-white/14 bg-white/[0.05] p-3 text-left transition hover:border-[#f3e6c8]/45 hover:bg-white/12"
            >
              <span className="font-mono text-[9.5px] tracking-[0.12em] text-[#f3e6c8]/60">
                {s.platformLabel}
              </span>
              <span className="mt-0.5 text-[14px] font-bold text-[#f3e6c8]">
                {s.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface GalleryModalProps {
  initialIndex: number;
  onClose: () => void;
}

export function GalleryModal({ initialIndex, onClose }: GalleryModalProps) {
  const items = STATIONS.find((s) => s.id === "gallery")?.galleryItems || [];
  const [idx, setIdx] = useState(initialIndex);
  const current = items[idx] || items[0];

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#120b1f]/80 p-4 backdrop-blur-lg">
      <div className="glass-panel relative w-full max-w-[660px] rounded-[28px] p-6 text-[#f3e6c8]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/8 hover:bg-white/16"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="font-mono text-[10px] tracking-[0.14em] text-[#f3e6c8]/60">
          GALLERY PLACEHOLDER · {idx + 1} / {items.length}
        </div>
        <h2 className="mt-1 text-[24px] font-bold">Lorem Gallery</h2>

        <div
          style={{ backgroundColor: current?.tint }}
          className="placeholder-box mt-4 flex h-[300px] sm:h-[360px] w-full flex-col items-center justify-center gap-3 rounded-2xl"
        >
          <ImageOff className="h-12 w-12 text-[#f3e6c8]/50" />
          <span className="font-mono text-[12px] tracking-[0.18em] text-[#f3e6c8]/70">
            NO IMAGE
          </span>
        </div>

        <p className="mt-3 text-[13px] text-[#ebe4f5]/80">{current?.caption}</p>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIdx((i) => (i - 1 + items.length) % items.length)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-2 text-[12.5px] font-semibold hover:bg-white/16"
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>
          <button
            type="button"
            onClick={() => setIdx((i) => (i + 1) % items.length)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#f3e6c8] px-4 py-2 text-[12.5px] font-bold text-[#241834] hover:bg-[#fbf1d8]"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function ResumeModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#140d21]/72 p-4 backdrop-blur-md">
      <div className="glass-panel relative w-full max-w-[560px] rounded-[28px] p-6 sm:p-8 text-[#f3e6c8]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close résumé"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/8 hover:bg-white/16"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#f3e6c8]/60">
          <FileText className="h-3.5 w-3.5" />
          STATIC PLACEHOLDER DOCUMENT
        </div>
        <h2 className="mt-2 text-[28px] font-bold">Lorem Ipsum — Résumé</h2>
        <div className="mt-4 space-y-4 rounded-2xl border border-white/14 bg-black/20 p-5 text-[13px] leading-relaxed text-[#ebe4f5]/82">
          <div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#f3e6c8]/58">
              SUMMARY
            </div>
            <p className="mt-1">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#f3e6c8]/58">
              EXPERIENCE
            </div>
            <p className="mt-1">
              Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#f3e6c8]/58">
              EDUCATION
            </div>
            <p className="mt-1">
              Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface LanternModalProps {
  onClose: () => void;
  onRelease: (note: string) => void;
}

export function LanternModal({ onClose, onRelease }: LanternModalProps) {
  const [note, setNote] = useState("");
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#140d21]/72 p-4 backdrop-blur-md">
      <div className="glass-panel relative w-full max-w-[440px] rounded-[28px] p-6 text-[#f3e6c8]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lantern dialog"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/8 hover:bg-white/16"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#ffcf5c]">
          <Flame className="h-3.5 w-3.5" />
          LANTERN HILL
        </div>
        <h2 className="mt-1.5 text-[24px] font-bold">Leave a lantern</h2>
        <p className="mt-1.5 text-[13px] text-[#ebe4f5]/78">
          Lorem ipsum dolor sit amet. Release a glowing sky lantern into the miniature twilight sky.
        </p>

        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Write a lorem wish..."
          className="postcard-input mt-4 w-full resize-none rounded-xl px-3.5 py-2.5 text-[13px]"
        />

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/20 bg-white/8 px-4 py-2 text-[12.5px] font-semibold hover:bg-white/16"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onRelease(note.trim() || "Lorem ipsum");
              onClose();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#ffcf5c] px-5 py-2 text-[12.5px] font-bold text-[#241834] transition hover:bg-[#ffe18c]"
          >
            <Flame className="h-3.5 w-3.5" />
            Release lantern
          </button>
        </div>
      </div>
    </div>
  );
}
