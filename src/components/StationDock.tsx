"use client";

import {
  TrainFront,
  Home,
  UserRound,
  Landmark,
  Briefcase,
  Settings,
  Telescope,
  Trophy,
  Image as ImageIcon,
  Mail,
  RotateCcw,
} from "lucide-react";
import { STATIONS, type StationId } from "@/data/stations";

interface StationDockProps {
  mode: "hero" | "station" | "overview";
  activeId: StationId;
  visitedIds: Set<StationId>;
  onSelectStation: (id: StationId) => void;
  onToggleOverview: () => void;
  onResetTour: () => void;
}

const ICONS: Record<StationId, React.ComponentType<{ className?: string }>> = {
  home: Home,
  about: UserRound,
  education: Landmark,
  experience: Briefcase,
  projects: Settings,
  skills: Telescope,
  achievements: Trophy,
  gallery: ImageIcon,
  contact: Mail,
};

export function StationDock({
  mode,
  activeId,
  visitedIds,
  onSelectStation,
  onToggleOverview,
  onResetTour,
}: StationDockProps) {
  return (
    <nav
      aria-label="Station Navigation"
      className="glass-dock pointer-events-auto flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 py-2 sm:px-3"
    >
      <button
        type="button"
        onClick={onToggleOverview}
        title={mode === "overview" ? "Focus active station" : "Full planet overview"}
        aria-label="Toggle planet overview"
        className={`relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full transition ${
          mode === "overview"
            ? "bg-[#f3e6c8] text-[#241834] shadow-[0_0_18px_rgba(243,230,200,0.4)]"
            : "text-[#f3e6c8]/80 hover:bg-white/15 hover:text-[#f3e6c8]"
        }`}
      >
        <TrainFront className="h-[17px] w-[17px]" />
      </button>

      <div className="mx-0.5 h-5 w-px bg-white/15" />

      {STATIONS.map((station) => {
        const Icon = ICONS[station.icon];
        const isActive = mode === "station" && activeId === station.id;
        const isVisited = visitedIds.has(station.id);
        return (
          <button
            key={station.id}
            type="button"
            onClick={() => onSelectStation(station.id)}
            title={station.title}
            aria-label={station.title}
            className={`group relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full transition ${
              isActive
                ? "bg-[#f3e6c8] text-[#241834] shadow-[0_0_18px_rgba(243,230,200,0.45)]"
                : "text-[#f3e6c8]/82 hover:bg-white/14 hover:text-[#f3e6c8]"
            }`}
          >
            <Icon className="h-[16px] w-[16px] sm:h-[17px] sm:w-[17px]" />
            {isVisited && !isActive && (
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#f59d56] shadow-[0_0_6px_rgba(245,157,86,0.9)]" />
            )}
          </button>
        );
      })}

      <div className="mx-0.5 h-5 w-px bg-white/15" />

      <button
        type="button"
        onClick={onResetTour}
        title="Return to landing card"
        aria-label="Return to landing card"
        className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[#f3e6c8]/72 transition hover:bg-white/14 hover:text-[#f3e6c8]"
      >
        <RotateCcw className="h-[15px] w-[15px]" />
      </button>
    </nav>
  );
}
