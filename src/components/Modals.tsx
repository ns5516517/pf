"use client";

import Image from "next/image";
import { useState } from "react";
import {
  X,
  FileText,
  Flame,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Layers,
  Wand2,
  Code2,
  Rocket,
} from "lucide-react";
import { PROFILE, STATIONS, type StationId } from "@/data/stations";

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
          {PROFILE.name} — Quick Overview
        </h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#ebe4f5]/82">
          {PROFILE.shortTagline} Experienced with Vercel deployment, Git/GitHub, VS Code, Postman, and browser DevTools.
        </p>

        <div className="mt-3 flex flex-wrap gap-3 text-[12px] font-semibold text-[#f3e6c8]">
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3 py-1 transition hover:bg-white/16"
          >
            <Mail className="h-3.5 w-3.5" />
            {PROFILE.email}
          </a>
          <a
            href={PROFILE.phoneHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3 py-1 transition hover:bg-white/16"
          >
            <Phone className="h-3.5 w-3.5" />
            {PROFILE.phone}
          </a>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[260px] overflow-y-auto panel-scroll pr-1">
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

  const HighlightIcon =
    idx === 2 ? Layers : idx === 3 ? Wand2 : idx === 4 ? Code2 : Rocket;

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
          {current?.tag} · {idx + 1} / {items.length}
        </div>
        <h2 className="mt-1 text-[24px] font-bold">{current?.title}</h2>

        {current?.imageSrc ? (
          <div className="relative mt-4 h-[320px] sm:h-[400px] w-full overflow-hidden rounded-2xl border border-white/18 bg-[#181026]/80">
            <Image
              src={current.imageSrc}
              alt={current.imageAlt || current.title}
              fill
              sizes="(max-width: 660px) 100vw, 620px"
              className={`object-contain ${current.imagePosition || "object-center"}`}
            />
          </div>
        ) : (
          <div
            style={{ backgroundColor: current?.tint }}
            className="mt-4 flex h-[300px] sm:h-[360px] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-white/18"
          >
            <HighlightIcon className="h-14 w-14 text-[#f3e6c8]/85" />
            <span className="font-mono text-[14px] font-semibold tracking-[0.16em] text-[#f3e6c8]">
              {current?.tag}
            </span>
          </div>
        )}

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
      <div className="glass-panel relative w-full max-w-[580px] rounded-[28px] p-6 sm:p-8 text-[#f3e6c8]">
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
          DEVELOPER RÉSUMÉ SUMMARY
        </div>

        <div className="mt-3 flex items-center gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/25">
            <Image
              src={PROFILE.portraitSrc}
              alt={PROFILE.name}
              fill
              sizes="56px"
              className="object-cover object-top"
            />
          </div>
          <div>
            <h2 className="text-[24px] font-bold leading-tight">{PROFILE.name}</h2>
            <p className="text-[12.5px] text-[#ebe4f5]/75">{PROFILE.role}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-[12px] text-[#f3e6c8]">
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-1.5 border-b border-[#f3e6c8]/40 pb-0.5 hover:border-[#f3e6c8]"
          >
            <Mail className="h-3.5 w-3.5" />
            {PROFILE.email}
          </a>
          <a
            href={PROFILE.phoneHref}
            className="inline-flex items-center gap-1.5 border-b border-[#f3e6c8]/40 pb-0.5 hover:border-[#f3e6c8]"
          >
            <Phone className="h-3.5 w-3.5" />
            {PROFILE.phone}
          </a>
        </div>

        <div className="mt-4 space-y-3.5 rounded-2xl border border-white/14 bg-black/20 p-5 text-[13px] leading-relaxed text-[#ebe4f5]/82">
          <div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#f3e6c8]/58">
              SUMMARY
            </div>
            <p className="mt-1">
              Full-stack developer specializing in frontend development and Next.js, with solid backend knowledge. Focused on building responsive, well-animated web interfaces and reliable API-integrated applications.
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#f3e6c8]/58">
              FRONTEND &amp; NEXT.JS
            </div>
            <p className="mt-1">
              TypeScript, React, Next.js, React Server Components (RSC), Server-Side Rendering (SSR), Partial Prerendering (PPR), smooth UI animations, responsive design.
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#f3e6c8]/58">
              BACKEND, API &amp; TOOLING
            </div>
            <p className="mt-1">
              API binding &amp; integration, backend fundamentals, Vercel deployment, Git &amp; GitHub, VS Code, Postman, browser DevTools.
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#f3e6c8]/58">
              EDUCATION
            </div>
            <p className="mt-1">
              BCA (CGPA: 83) · 12th Science (71%) · 10th (90%)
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
          Leave a quick note or wish and release a glowing sky lantern into the twilight sky.
        </p>

        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Write a note for Navdeep..."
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
              onRelease(note.trim() || "Hello Navdeep!");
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
