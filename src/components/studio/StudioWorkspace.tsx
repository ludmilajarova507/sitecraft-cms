"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useProjectStore } from "@/store/useProjectStore";
import type { BlockType } from "@/types/project";
import { CanvasViewport } from "./CanvasViewport";
import { LeftRail } from "./LeftRail";
import { LeftSidebar } from "./LeftSidebar";
import { RightInspector } from "./RightInspector";
import { TopBar } from "./TopBar";

const subscribeNoop = () => () => {};

export function StudioWorkspace() {
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);
  const [draggingPreset, setDraggingPreset] = useState<BlockType | null>(null);
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (isEditable) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  if (!mounted) {
    return (
      <div className="h-screen w-screen bg-[#111215] flex items-center justify-center font-mono-tech text-[11px] text-[#656D79] uppercase tracking-[0.14em]">
        SITECRAFT // LOADING STUDIO...
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#111215] text-[#F1F3F5]">
      <TopBar />
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <LeftRail />
        <LeftSidebar
          onPaletteDragStart={(type) => setDraggingPreset(type)}
          onPaletteDragEnd={() => setDraggingPreset(null)}
        />
        <CanvasViewport draggingPreset={draggingPreset} />
        <RightInspector />
      </div>
    </div>
  );
}
