"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface SplitFlapBoardProps {
  nowLabel: string;
  nextLabel: string;
  isMoving: boolean;
  onPrev: () => void;
  onNext: () => void;
}

const SLOTS = 12;

function padLabel(text: string): string {
  return text.toUpperCase().slice(0, SLOTS).padEnd(SLOTS, " ");
}

function FlapRow({ label, target }: { label: string; target: string }) {
  const padded = padLabel(target);
  const [chars, setChars] = useState<string[]>(padded.split(""));
  const [flipping, setFlipping] = useState<boolean[]>(Array(SLOTS).fill(false));
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    const nextChars = padLabel(target).split("");
    nextChars.forEach((ch, idx) => {
      const delay = idx * 32;
      const t1 = window.setTimeout(() => {
        setFlipping((prev) => {
          const copy = [...prev];
          copy[idx] = true;
          return copy;
        });
        setChars((prev) => {
          const copy = [...prev];
          copy[idx] = ch;
          return copy;
        });
      }, delay);
      const t2 = window.setTimeout(() => {
        setFlipping((prev) => {
          const copy = [...prev];
          copy[idx] = false;
          return copy;
        });
      }, delay + 340);
      timersRef.current.push(t1, t2);
    });
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [target]);

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <span className="w-8 sm:w-10 text-right font-mono text-[9px] sm:text-[10px] font-semibold tracking-[0.14em] text-[#ebe4f5]/55">
        {label}
      </span>
      <div className="flex items-center gap-[3px] sm:gap-[4px]">
        {chars.map((ch, idx) => (
          <span
            key={idx}
            className={`flap-tile inline-flex h-[22px] w-[16px] sm:h-[26px] sm:w-[20px] items-center justify-center rounded-[4px] font-mono text-[11px] sm:text-[13px] font-bold leading-none text-[#f3e6c8] ${
              flipping[idx] ? "flap-flipping" : ""
            }`}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SplitFlapBoard({
  nowLabel,
  nextLabel,
  isMoving,
  onPrev,
  onNext,
}: SplitFlapBoardProps) {
  return (
    <div className="glass-board pointer-events-auto flex items-center gap-2 sm:gap-4 rounded-[22px] px-2.5 py-2 sm:px-4 sm:py-2.5 transition-all">
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous station"
        className="flex h-8 w-8 items-center justify-center rounded-full text-[#f3e6c8]/75 transition hover:bg-white/10 hover:text-[#f3e6c8] active:scale-95"
      >
        <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>

      <div className="flex flex-col gap-1.5">
        <FlapRow label="NOW" target={isMoving ? "DEPARTING" : nowLabel} />
        <FlapRow label="NEXT" target={nextLabel} />
      </div>

      <button
        type="button"
        onClick={onNext}
        aria-label="Next station"
        className="flex h-8 w-8 items-center justify-center rounded-full text-[#f3e6c8]/75 transition hover:bg-white/10 hover:text-[#f3e6c8] active:scale-95"
      >
        <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
      </button>
    </div>
  );
}
