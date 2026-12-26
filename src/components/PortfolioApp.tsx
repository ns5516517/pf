"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Mail,
  ArrowRight,
  Box,
  Sparkles,
  Gauge,
} from "lucide-react";
import { PROFILE, STATIONS, type StationId } from "@/data/stations";
import {
  QUALITY_PRESETS,
  type QualityPreference,
  type QualityTier,
} from "@/utils/quality";
import { MiniWorldCanvas } from "@/components/MiniWorldCanvas";
import { SplineLiveCanvas } from "@/components/SplineLiveCanvas";
import { SplitFlapBoard } from "@/components/SplitFlapBoard";
import { StationDock } from "@/components/StationDock";
import { PlatformPanel } from "@/components/PlatformPanel";
import {
  ExpressModal,
  GalleryModal,
  LanternModal,
  ResumeModal,
} from "@/components/Modals";

type ViewMode = "hero" | "station" | "overview";
type EngineMode = "world" | "spline";

export function PortfolioApp() {
  const [mode, setMode] = useState<ViewMode>("hero");
  const [engine, setEngine] = useState<EngineMode>("world");
  const [qualityPref, setQualityPref] = useState<QualityPreference>("auto");
  const [activeTier, setActiveTier] = useState<QualityTier>("standard");
  const [liveFps, setLiveFps] = useState<number>(60);
  const [activeId, setActiveId] = useState<StationId>("home");
  const [visitedIds, setVisitedIds] = useState<Set<StationId>>(
    () => new Set<StationId>(["home"])
  );
  const [isMoving, setIsMoving] = useState(false);
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);
  const [activeSkillColor, setActiveSkillColor] = useState<
    "cyan" | "pink" | null
  >(null);
  const [lanternBurstCount, setLanternBurstCount] = useState(0);
  const [planeLaunchCount, setPlaneLaunchCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const [expressOpen, setExpressOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [lanternOpen, setLanternOpen] = useState(false);

  const activeIndex = STATIONS.findIndex((s) => s.id === activeId);
  const activeStation = STATIONS[activeIndex] || STATIONS[0];
  const nextStation = STATIONS[(activeIndex + 1) % STATIONS.length];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const handleQualityTierChange = useCallback((tier: QualityTier, fps: number) => {
    setActiveTier(tier);
    setLiveFps(fps);
  }, []);

  const cycleQualityPref = useCallback(() => {
    const order: QualityPreference[] = ["auto", "standard", "ultra", "eco"];
    setQualityPref((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, []);

  const handleSelectStation = useCallback((id: StationId) => {
    setEngine("world");
    setActiveId(id);
    setMode("station");
    setVisitedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const handlePrev = useCallback(() => {
    const prevIdx = (activeIndex - 1 + STATIONS.length) % STATIONS.length;
    handleSelectStation(STATIONS[prevIdx].id);
  }, [activeIndex, handleSelectStation]);

  const handleNext = useCallback(() => {
    const nextIdx = (activeIndex + 1) % STATIONS.length;
    handleSelectStation(STATIONS[nextIdx].id);
  }, [activeIndex, handleSelectStation]);

  const handleToggleOverview = useCallback(() => {
    setEngine("world");
    setMode((prev) => (prev === "overview" ? "station" : "overview"));
  }, []);

  const handleResetTour = useCallback(() => {
    setMode("hero");
    setActiveId("home");
    setActiveSkillId(null);
    setActiveSkillColor(null);
  }, []);

  const handlePickSkill = useCallback(
    (skillId: string, color: "cyan" | "pink") => {
      setActiveSkillId((prev) => (prev === skillId ? null : skillId));
      setActiveSkillColor((prev) => (prev === color && activeSkillId === skillId ? null : color));
    },
    [activeSkillId]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") {
        if (mode === "hero") handleSelectStation("home");
        else handleNext();
      } else if (e.key === "ArrowLeft") {
        if (mode === "hero") handleSelectStation("contact");
        else handlePrev();
      } else if (e.key === "Escape") {
        if (expressOpen) setExpressOpen(false);
        else if (resumeOpen) setResumeOpen(false);
        else if (galleryIndex !== null) setGalleryIndex(null);
        else if (lanternOpen) setLanternOpen(false);
        else if (mode === "station") setMode("overview");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    mode,
    expressOpen,
    resumeOpen,
    galleryIndex,
    lanternOpen,
    handleNext,
    handlePrev,
    handleSelectStation,
  ]);

  return (
    <main className="twilight-bg fixed inset-0 h-dvh w-screen overflow-hidden">
      {/* FULL-SCREEN INTERACTIVE 3D CANVAS */}
      <div className="absolute inset-0 z-0">
        {engine === "world" ? (
          <MiniWorldCanvas
            mode={mode}
            activeId={activeId}
            activeSkillColor={activeSkillColor}
            lanternBurstCount={lanternBurstCount}
            planeLaunchCount={planeLaunchCount}
            qualityPref={qualityPref}
            onSelectStation={handleSelectStation}
            onMovingChange={setIsMoving}
            onQualityTierChange={handleQualityTierChange}
          />
        ) : (
          <SplineLiveCanvas />
        )}
      </div>

      {/* UI OVERLAY LAYER (pointer-events-none so 3D dragging passes through!) */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3.5 sm:p-5">
        {/* TOP BAR */}
        <header className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => setResumeOpen(true)}
            className="glass-pill pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold text-[#f3e6c8] transition hover:bg-white/14 active:scale-95"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Résumé</span>
          </button>

          {mode !== "hero" && engine === "world" && (
            <div className="hidden sm:block">
              <SplitFlapBoard
                nowLabel={activeStation.boardLabel}
                nextLabel={nextStation.boardLabel}
                isMoving={isMoving}
                onPrev={handlePrev}
                onNext={handleNext}
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => handleSelectStation("contact")}
            className="glass-pill pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold text-[#f3e6c8] transition hover:bg-white/14 active:scale-95"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Contact</span>
          </button>
        </header>

        {/* Mobile split-flap board */}
        {mode !== "hero" && engine === "world" && (
          <div className="mt-2 flex justify-center sm:hidden">
            <SplitFlapBoard
              nowLabel={activeStation.boardLabel}
              nextLabel={nextStation.boardLabel}
              isMoving={isMoving}
              onPrev={handlePrev}
              onNext={handleNext}
            />
          </div>
        )}

        {/* MIDDLE CONTENT: HERO CARD OR RIGHT PLATFORM PANEL */}
        <div className="flex min-h-0 flex-1 items-center justify-center py-2.5 md:justify-end">
          {mode === "hero" && engine === "world" && (
            <section
              aria-label="Hero intro card"
              className="glass-hero pointer-events-auto mx-auto flex w-full max-w-[740px] flex-col items-center gap-6 rounded-[30px] p-6 sm:flex-row sm:gap-8 sm:p-8"
            >
              {/* PORTRAIT PHOTO */}
              <div className="relative h-[230px] w-full max-w-[260px] shrink-0 overflow-hidden rounded-[22px] border border-white/25 shadow-[0_14px_40px_rgba(12,6,22,0.45)] sm:h-[310px] sm:w-[252px]">
                <Image
                  src={PROFILE.portraitSrc}
                  alt={PROFILE.name}
                  fill
                  priority
                  sizes="(max-width: 640px) 260px, 252px"
                  className="object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1e142c]/65 to-transparent" />
              </div>

              {/* HERO REAL CONTENT */}
              <div className="flex flex-1 flex-col items-start text-left">
                <h1 className="text-[46px] font-bold leading-[1.02] tracking-[-0.03em] text-[#f3e6c8] sm:text-[58px]">
                  {PROFILE.firstName}
                  <br />
                  {PROFILE.lastName}
                </h1>
                <p className="mt-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3e6c8]/72">
                  {PROFILE.role}
                </p>
                <p className="mt-2.5 text-[14.5px] leading-[1.52] text-[#ebe4f5]/85 sm:text-[15.5px]">
                  {PROFILE.shortTagline}
                </p>

                <div className="mt-4 flex flex-wrap gap-3.5 text-[12.5px] font-medium text-[#f3e6c8]">
                  <button
                    type="button"
                    onClick={() => setResumeOpen(true)}
                    className="border-b border-[#f3e6c8]/45 pb-0.5 hover:border-[#f3e6c8]"
                  >
                    Résumé
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectStation("projects")}
                    className="border-b border-[#f3e6c8]/45 pb-0.5 hover:border-[#f3e6c8]"
                  >
                    Projects
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectStation("skills")}
                    className="border-b border-[#f3e6c8]/45 pb-0.5 hover:border-[#f3e6c8]"
                  >
                    Skills
                  </button>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="border-b border-[#f3e6c8]/45 pb-0.5 hover:border-[#f3e6c8]"
                  >
                    Email
                  </a>
                </div>

                <div className="mt-6 flex w-full max-w-[290px] flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectStation("home")}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#e3c67f]/85 bg-[#f3e6c8] px-6 py-3 text-[14.5px] font-bold text-[#241834] shadow-[0_10px_28px_rgba(243,230,200,0.22)] transition hover:bg-[#fbf1d8] active:scale-[0.98]"
                  >
                    <span>Ride the train</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setExpressOpen(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/30 bg-white/[0.06] px-6 py-2.5 text-[13.5px] font-semibold text-[#f3e6c8] transition hover:bg-white/14 active:scale-[0.98]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Express: 30-second version</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {mode !== "hero" && engine === "world" && (
            <div className="mt-auto w-full md:mt-0 md:flex md:h-full md:items-center md:justify-end">
              <PlatformPanel
                station={activeStation}
                activeSkillColor={activeSkillColor}
                activeSkillId={activeSkillId}
                onPickSkill={handlePickSkill}
                onNext={handleNext}
                onClose={() => setMode("overview")}
                onNavigateStation={handleSelectStation}
                onOpenExpress={() => setExpressOpen(true)}
                onOpenGallery={(idx = 0) => setGalleryIndex(idx)}
                onOpenResume={() => setResumeOpen(true)}
                onOpenLantern={() => setLanternOpen(true)}
                onSendPostcard={(sender) => {
                  setPlaneLaunchCount((c) => c + 1);
                  showToast(`Postcard from ${sender} launched on the mail plane!`);
                }}
              />
            </div>
          )}
        </div>

        {/* BOTTOM BAR */}
        <footer className="relative flex items-center justify-center">
          {/* Engine switcher & quality pill (dev mode only) */}
          {process.env.NODE_ENV === "development" && (
            <div className="glass-pill pointer-events-auto hidden md:flex items-center gap-1 rounded-full p-1 text-[11.5px] font-medium md:absolute md:bottom-[62px] md:left-0 min-[1480px]:bottom-auto min-[1480px]:left-14">
              <button
                type="button"
                onClick={() => setEngine("world")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition ${
                  engine === "world"
                    ? "bg-[#f3e6c8] text-[#241834] font-bold"
                    : "text-[#f3e6c8]/75 hover:text-[#f3e6c8]"
                }`}
              >
                <Box className="h-3 w-3" />
                Journey Canvas
              </button>
              <button
                type="button"
                onClick={() => setEngine("spline")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition ${
                  engine === "spline"
                    ? "bg-[#f3e6c8] text-[#241834] font-bold"
                    : "text-[#f3e6c8]/75 hover:text-[#f3e6c8]"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                Spline Export
              </button>
              {engine === "world" && (
                <>
                  <div className="mx-0.5 h-4 w-px bg-white/15" />
                  <button
                    type="button"
                    onClick={cycleQualityPref}
                    title="Graphics quality (Auto scales up on strong GPUs & guards FPS)"
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-[10px] text-[#f3e6c8]/82 transition hover:bg-white/12 hover:text-[#f3e6c8]"
                  >
                    <Gauge className="h-3 w-3" />
                    <span>
                      {qualityPref === "auto"
                        ? `Auto · ${QUALITY_PRESETS[activeTier].label}`
                        : QUALITY_PRESETS[qualityPref].label}
                    </span>
                    <span className="text-[#f3e6c8]/45">{liveFps}</span>
                  </button>
                </>
              )}
            </div>
          )}

          {mode !== "hero" && engine === "world" && (
            <StationDock
              mode={mode}
              activeId={activeId}
              visitedIds={visitedIds}
              onSelectStation={handleSelectStation}
              onToggleOverview={handleToggleOverview}
              onResetTour={handleResetTour}
            />
          )}

          {process.env.NODE_ENV === "development" &&
            mode === "hero" &&
            engine === "world" && (
              <div className="glass-pill pointer-events-none rounded-full px-4 py-1.5 font-mono text-[10.5px] tracking-[0.12em] text-[#f3e6c8]/75">
                DRAG TO ORBIT · SCROLL TO ZOOM · CLICK A STATION
              </div>
            )}
        </footer>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-40 -translate-x-1/2">
          <div className="glass-pill rounded-full border-[#f3e6c8]/35 px-5 py-2 text-[12.5px] font-semibold text-[#f3e6c8]">
            {toast}
          </div>
        </div>
      )}

      {/* MODALS */}
      {expressOpen && (
        <ExpressModal
          onClose={() => setExpressOpen(false)}
          onJump={handleSelectStation}
        />
      )}
      {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} />}
      {galleryIndex !== null && (
        <GalleryModal
          initialIndex={galleryIndex}
          onClose={() => setGalleryIndex(null)}
        />
      )}
      {lanternOpen && (
        <LanternModal
          onClose={() => setLanternOpen(false)}
          onRelease={(note) => {
            setLanternBurstCount((c) => c + 1);
            showToast(`Sky lantern released: "${note.slice(0, 28)}"`);
          }}
        />
      )}
    </main>
  );
}
