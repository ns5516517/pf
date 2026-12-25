"use client";

import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ImageOff,
  Sparkles,
  Send,
  Flame,
} from "lucide-react";
import type { StationData, StationId } from "@/data/stations";

interface PlatformPanelProps {
  station: StationData;
  activeSkillColor: "cyan" | "pink" | null;
  activeSkillId: string | null;
  onPickSkill: (skillId: string, color: "cyan" | "pink") => void;
  onNext: () => void;
  onClose: () => void;
  onNavigateStation: (id: StationId) => void;
  onOpenExpress: () => void;
  onOpenGallery: (startIdx?: number) => void;
  onOpenResume: () => void;
  onOpenLantern: () => void;
  onSendPostcard: (name: string) => void;
}

export function PlatformPanel({
  station,
  activeSkillId,
  onPickSkill,
  onNext,
  onClose,
  onNavigateStation,
  onOpenExpress,
  onOpenGallery,
  onOpenResume,
  onOpenLantern,
  onSendPostcard,
}: PlatformPanelProps) {
  const [expandedCaseIds, setExpandedCaseIds] = useState<Set<string>>(new Set());
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sentToast, setSentToast] = useState(false);

  function toggleCase(id: string) {
    setExpandedCaseIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSendPostcard(name.trim() || "Lorem Traveler");
    setSentToast(true);
    setName("");
    setEmail("");
    setMessage("");
    window.setTimeout(() => setSentToast(false), 3200);
  }

  return (
    <aside
      aria-label={`${station.title} panel`}
      className="glass-panel mobile-panel-max pointer-events-auto flex w-full max-w-[355px] flex-col overflow-hidden rounded-[28px] text-[#f3e6c8] md:h-full md:max-h-[720px]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-3">
        <h2 className="text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-[#f3e6c8]">
          {station.title}
        </h2>
        <span className="mt-1.5 shrink-0 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#ebe4f5]/60">
          {station.platformLabel}
        </span>
      </div>

      {/* Scrollable Body */}
      <div className="panel-scroll flex-1 overflow-y-auto px-6 pb-5 text-[13.5px] leading-[1.58] text-[#ebe4f5]/86">
        {/* HOME STATION */}
        {station.id === "home" && (
          <div className="flex flex-col gap-4">
            <div className="text-[19px] font-semibold text-[#f3e6c8]">
              {station.subtitle}
            </div>
            <p className="text-[#ebe4f5]/84">{station.description}</p>
            <p className="text-[12.5px] text-[#ebe4f5]/62">
              Use the board, the stops along the bottom, the arrow keys, or click a building on the planet to travel.
            </p>
            <button
              type="button"
              onClick={onOpenExpress}
              className="mt-1 inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/8 px-5 py-2.5 text-[13px] font-semibold text-[#f3e6c8] transition hover:bg-white/16"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Express: 30-second version
            </button>
            <div className="mt-2 flex flex-wrap gap-3 text-[12.5px] font-medium text-[#f3e6c8]">
              {["Email", "Lorem", "Ipsum", "Dolor"].map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => onNavigateStation("contact")}
                  className="border-b border-[#f3e6c8]/45 pb-0.5 transition hover:border-[#f3e6c8]"
                >
                  {lbl}
                </button>
              ))}
              <button
                type="button"
                onClick={onOpenResume}
                className="border-b border-[#f3e6c8]/45 pb-0.5 transition hover:border-[#f3e6c8]"
              >
                Résumé
              </button>
            </div>
          </div>
        )}

        {/* ABOUT */}
        {station.id === "about" && (
          <div className="flex flex-col gap-4">
            <div className="placeholder-box flex h-[158px] w-[142px] flex-col items-center justify-center gap-2 rounded-2xl">
              <ImageOff className="h-7 w-7 text-[#f3e6c8]/45" />
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#f3e6c8]/55">
                NO IMAGE
              </span>
            </div>
            <p className="text-[#ebe4f5]/86">{station.description}</p>
            {station.interests && (
              <div className="pt-1">
                <div className="mb-2 text-[14px] font-bold text-[#f3e6c8]">
                  Interests
                </div>
                <div className="flex flex-wrap gap-2">
                  {station.interests.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/18 bg-white/8 px-3 py-1 text-[11.5px] font-medium text-[#ebe4f5]/86"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* EDUCATION */}
        {station.id === "education" && station.educationItems && (
          <div className="flex flex-col gap-5">
            {station.educationItems.map((edu, i) => (
              <div
                key={edu.school}
                className={`${i > 0 ? "border-t border-white/12 pt-5" : ""}`}
              >
                <div className="text-[16px] font-bold text-[#f3e6c8]">
                  {edu.school}
                </div>
                <div className="mt-0.5 text-[13px] font-semibold text-[#ebe4f5]/88">
                  {edu.degree}
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#ebe4f5]/60">
                  {edu.meta}
                </div>
                {edu.note && (
                  <div className="mt-2 text-[12px] text-[#ebe4f5]/72">
                    {edu.note}
                  </div>
                )}
                <div className="mt-3 flex gap-6">
                  {edu.stats.map((st) => (
                    <div key={st.label}>
                      <div className="font-mono text-[9.5px] tracking-[0.12em] text-[#ebe4f5]/52">
                        {st.label}
                      </div>
                      <div className="text-[16px] font-bold text-[#f3e6c8]">
                        {st.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* EXPERIENCE & PROJECTS */}
        {(station.id === "experience" || station.id === "projects") && (
          <div className="flex flex-col gap-5">
            {(station.experienceItems || station.projectItems || []).map(
              (item, i) => {
                const open = expandedCaseIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className={`${i > 0 ? "border-t border-white/12 pt-5" : ""}`}
                  >
                    <div className="text-[16px] font-bold text-[#f3e6c8]">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[12.5px] font-semibold text-[#ebe4f5]/86">
                      {item.role}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#ebe4f5]/56">
                      {item.period}
                    </div>
                    <p className="mt-2.5 text-[13px] text-[#ebe4f5]/82">
                      {item.summary}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleCase(item.id)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-[11.5px] font-semibold text-[#f3e6c8] transition hover:bg-white/16"
                    >
                      {open ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                      {open ? "Hide case study" : "Read the case study"}
                    </button>
                    {open && (
                      <div className="mt-2.5 rounded-2xl border border-white/12 bg-black/20 p-3 text-[12.5px] text-[#ebe4f5]/80">
                        {item.caseStudy}
                      </div>
                    )}
                    {item.seeAlso && (
                      <div className="mt-2.5 text-[11.5px] text-[#ebe4f5]/60">
                        See also:{" "}
                        <button
                          type="button"
                          onClick={() => onNavigateStation(item.seeAlso!.stationId)}
                          className="border-b border-[#f3e6c8]/40 text-[#f3e6c8] hover:border-[#f3e6c8]"
                        >
                          {item.seeAlso.label}
                        </button>
                      </div>
                    )}
                  </div>
                );
              }
            )}
          </div>
        )}

        {/* SKILLS */}
        {station.id === "skills" && station.skillGroups && (
          <div className="flex flex-col gap-5">
            <p className="text-[12.5px] text-[#ebe4f5]/70">{station.description}</p>
            {station.skillGroups.map((group) => (
              <div key={group.heading}>
                <div className="mb-2.5 text-[13.5px] font-bold text-[#f3e6c8]">
                  {group.heading}
                </div>
                <div className="flex flex-col gap-2">
                  {group.items.map((sk) => {
                    const active = activeSkillId === sk.id;
                    return (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => onPickSkill(sk.id, sk.color)}
                        className={`flex flex-wrap items-center gap-2 rounded-full px-3 py-1.5 text-left text-[12px] transition ${
                          active
                            ? sk.color === "cyan"
                              ? "border border-[#4df2e6]/70 bg-[#4df2e6]/20 text-[#d8fffa] shadow-[0_0_14px_rgba(77,242,230,0.3)]"
                              : "border border-[#f582c8]/70 bg-[#f582c8]/20 text-[#ffe0f3] shadow-[0_0_14px_rgba(245,130,200,0.3)]"
                            : "border border-white/14 bg-white/6 text-[#f3e6c8]/90 hover:bg-white/12"
                        }`}
                      >
                        <span
                          className={`inline-block h-1.5 w-1.5 rotate-45 ${
                            sk.color === "cyan" ? "bg-[#4df2e6]" : "bg-[#f582c8]"
                          }`}
                        />
                        <span className="font-semibold">{sk.label}</span>
                        <span className="text-[11px] text-[#ebe4f5]/58">
                          {sk.usedIn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ACHIEVEMENTS */}
        {station.id === "achievements" && station.achievementItems && (
          <div className="flex flex-col gap-4">
            {station.achievementItems.map((sec, i) => (
              <div
                key={sec.heading}
                className={`${i > 0 ? "border-t border-white/12 pt-4" : ""}`}
              >
                <div className="text-[15px] font-bold text-[#f3e6c8]">
                  {sec.heading}
                </div>
                <ul className="mt-1.5 space-y-1.5 pl-4 text-[12.5px] text-[#ebe4f5]/82 list-disc marker:text-[#f3e6c8]/55">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* GALLERY */}
        {station.id === "gallery" && station.galleryItems && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-2.5">
              {station.galleryItems.map((tile, idx) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => onOpenGallery(idx)}
                  style={{ backgroundColor: tile.tint }}
                  className="group relative flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#f3e6c8]/28 transition hover:scale-[1.04] hover:border-[#f3e6c8]/65"
                >
                  <ImageOff className="h-5 w-5 text-[#f3e6c8]/55 transition group-hover:text-[#f3e6c8]" />
                  <span className="font-mono text-[8px] tracking-[0.1em] text-[#f3e6c8]/60">
                    {tile.label}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenGallery(0)}
              className="mt-1 inline-flex w-fit items-center gap-2 rounded-full border border-white/22 bg-white/10 px-4 py-2 text-[12.5px] font-semibold text-[#f3e6c8] transition hover:bg-white/18"
            >
              Open the gallery
            </button>
          </div>
        )}

        {/* CONTACT */}
        {station.id === "contact" && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-mono text-[9.5px] tracking-[0.14em] text-[#ebe4f5]/52">
                  EMAIL
                </div>
                <div className="mt-0.5 text-[12.5px] font-semibold text-[#f3e6c8] border-b border-[#f3e6c8]/35 w-fit pb-0.5">
                  lorem.ipsum@example.com
                </div>
              </div>
              <div>
                <div className="font-mono text-[9.5px] tracking-[0.14em] text-[#ebe4f5]/52">
                  RÉSUMÉ
                </div>
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="mt-0.5 text-[12px] font-medium text-[#f3e6c8] border-b border-[#f3e6c8]/40 pb-0.5 hover:border-[#f3e6c8]"
                >
                  lorem-ipsum.pdf
                </button>
              </div>
            </div>

            <div>
              <div className="font-mono text-[9.5px] tracking-[0.14em] text-[#ebe4f5]/52">
                ELSEWHERE
              </div>
              <div className="mt-0.5 flex gap-3 text-[12px] font-medium text-[#f3e6c8]">
                {["Lorem", "Ipsum", "Dolor"].map((lbl) => (
                  <span
                    key={lbl}
                    className="border-b border-[#f3e6c8]/40 pb-0.5 cursor-pointer hover:border-[#f3e6c8]"
                  >
                    {lbl}
                  </span>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-white/14 bg-white/[0.04] p-3"
            >
              <div className="font-mono text-[9.5px] font-semibold tracking-[0.14em] text-[#ebe4f5]/60">
                SEND A POSTCARD
              </div>
              <p className="mt-0.5 text-[11px] text-[#ebe4f5]/62">
                Launch the miniature mail plane around the planet (static demo).
              </p>

              <label
                htmlFor="postcard-name"
                className="mt-2 block font-mono text-[9px] tracking-[0.12em] text-[#ebe4f5]/52"
              >
                YOUR NAME
              </label>
              <input
                id="postcard-name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Lorem Ipsum"
                className="postcard-input mt-0.5 w-full rounded-xl px-3 py-1.5 text-[12px]"
              />

              <label
                htmlFor="postcard-email"
                className="mt-2 block font-mono text-[9px] tracking-[0.12em] text-[#ebe4f5]/52"
              >
                YOUR EMAIL
              </label>
              <input
                id="postcard-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lorem@example.com"
                className="postcard-input mt-0.5 w-full rounded-xl px-3 py-1.5 text-[12px]"
              />

              <label
                htmlFor="postcard-message"
                className="mt-2 block font-mono text-[9px] tracking-[0.12em] text-[#ebe4f5]/52"
              >
                MESSAGE
              </label>
              <textarea
                id="postcard-message"
                name="message"
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Lorem ipsum dolor sit amet..."
                className="postcard-input mt-0.5 w-full resize-none rounded-xl px-3 py-1.5 text-[12px]"
              />

              <button
                type="submit"
                className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-[#f3e6c8] px-4 py-1.5 text-[12px] font-bold text-[#241834] transition hover:bg-[#fbf1d8] active:scale-95"
              >
                <Send className="h-3.5 w-3.5" />
                Send postcard
              </button>

              {sentToast && (
                <div className="mt-1.5 text-[11px] font-medium text-[#7ef7c9]">
                  Mail plane launched! (Static preview — no backend.)
                </div>
              )}
            </form>

            <div className="flex items-center justify-between border-t border-white/12 pt-2.5">
              <div className="font-mono text-[9.5px] tracking-[0.14em] text-[#ebe4f5]/55">
                LANTERN HILL
              </div>
              <button
                type="button"
                onClick={onOpenLantern}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#ffcf5c]/45 bg-[#ffcf5c]/14 px-3.5 py-1.5 text-[11.5px] font-semibold text-[#ffe8a3] transition hover:bg-[#ffcf5c]/24"
              >
                <Flame className="h-3.5 w-3.5" />
                Leave a lantern
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Footer */}
      <div className="flex items-center gap-2 border-t border-white/10 bg-[#221633]/55 px-4 py-3.5 backdrop-blur-md">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#f3e6c8] px-4 py-2.5 text-[12.5px] font-bold text-[#241834] shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition hover:bg-[#fbf1d8] active:scale-[0.98]"
        >
          <span className="truncate">{station.nextLabel}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-white/22 bg-white/8 px-4 py-2.5 text-[12.5px] font-semibold text-[#f3e6c8] transition hover:bg-white/16"
        >
          Close
        </button>
      </div>
    </aside>
  );
}
