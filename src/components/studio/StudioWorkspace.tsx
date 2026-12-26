"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useProjectStore } from "@/store/useProjectStore";
import type { BlockType, CustomChromeBlock } from "@/types/project";
import {
  BlockPreviewModal,
  type BlockPreviewTarget,
} from "./BlockPreviewModal";
import { CanvasViewport } from "./CanvasViewport";
import { ChromePromptDrawer } from "./ChromePromptDrawer";
import { CmsWorkspace } from "./CmsWorkspace";
import { ExportModal } from "./ExportModal";
import { LeftRail } from "./LeftRail";
import { LeftSidebar } from "./LeftSidebar";
import { RightInspector } from "./RightInspector";
import { TopBar } from "./TopBar";

const subscribeNoop = () => () => {};

export function StudioWorkspace() {
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);
  const activeTab = useProjectStore((s) => s.activeTab);
  const uiLocale = useProjectStore((s) => s.uiLocale);
  const addBlock = useProjectStore((s) => s.addBlock);
  const addChromeBlock = useProjectStore((s) => s.addChromeBlock);

  const [draggingPreset, setDraggingPreset] = useState<BlockType | null>(null);
  const [draggingChromeBlock, setDraggingChromeBlock] =
    useState<CustomChromeBlock | null>(null);
  const [customBlocks, setCustomBlocks] = useState<CustomChromeBlock[]>([]);
  const [loadingCustomBlocks, setLoadingCustomBlocks] = useState(false);
  const [promptBlock, setPromptBlock] = useState<CustomChromeBlock | null>(null);
  const [previewTarget, setPreviewTarget] = useState<BlockPreviewTarget | null>(
    null
  );
  const [selectedCmsCategoryId, setSelectedCmsCategoryId] = useState<string>("all");
  const [exportOpen, setExportOpen] = useState(false);

  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const fetchCustomBlocks = useCallback(async () => {
    setLoadingCustomBlocks(true);
    try {
      const res = await fetch("/api/blocks/custom", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { blocks?: CustomChromeBlock[] };
      if (Array.isArray(data.blocks)) {
        setCustomBlocks(data.blocks);
      }
    } catch {
      // Silent network error during local dev restart
    } finally {
      setLoadingCustomBlocks(false);
    }
  }, []);

  const handleDeleteCustomBlock = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/blocks/custom/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCustomBlocks((prev) => prev.filter((b) => b.id !== id));
      }
    } catch {
      // Ignore transient delete errors
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;
    fetch("/api/blocks/custom", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { blocks?: CustomChromeBlock[] } | null) => {
        if (!cancelled && data && Array.isArray(data.blocks)) {
          setCustomBlocks(data.blocks);
        }
      })
      .catch(() => {
        // Ignore transient local dev network errors
      });
    return () => {
      cancelled = true;
    };
  }, [mounted, activeTab]);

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
      <TopBar onOpenExport={() => setExportOpen(true)} />
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <LeftRail />
        <LeftSidebar
          customBlocks={customBlocks}
          loadingCustomBlocks={loadingCustomBlocks}
          onRefreshCustomBlocks={() => void fetchCustomBlocks()}
          onDeleteCustomBlock={(id) => void handleDeleteCustomBlock(id)}
          onOpenPromptDrawer={(block) => setPromptBlock(block)}
          onOpenPreview={(target) => setPreviewTarget(target)}
          onPaletteDragStart={(type) => setDraggingPreset(type)}
          onPaletteDragEnd={() => setDraggingPreset(null)}
          onChromeDragStart={(block) => setDraggingChromeBlock(block)}
          onChromeDragEnd={() => setDraggingChromeBlock(null)}
          selectedCmsCategoryId={selectedCmsCategoryId}
          onSelectCmsCategory={setSelectedCmsCategoryId}
        />
        {activeTab === "cms" ? (
          <CmsWorkspace
            selectedCategoryId={selectedCmsCategoryId}
            onSelectCategory={setSelectedCmsCategoryId}
          />
        ) : (
          <>
            <CanvasViewport
              draggingPreset={draggingPreset}
              draggingChromeBlock={draggingChromeBlock}
              customBlocks={customBlocks}
            />
            <RightInspector onOpenPromptDrawer={(block) => setPromptBlock(block)} />
          </>
        )}
      </div>

      <ChromePromptDrawer
        block={promptBlock}
        uiLocale={uiLocale}
        onClose={() => setPromptBlock(null)}
        onInsert={(blk) => addChromeBlock(blk)}
      />

      {exportOpen ? (
        <ExportModal onClose={() => setExportOpen(false)} />
      ) : null}

      {previewTarget ? (
        <BlockPreviewModal
          target={previewTarget}
          onClose={() => setPreviewTarget(null)}
          onInsertStandard={(type) => addBlock(type)}
          onInsertCatalog={(blk, adapt) => addChromeBlock(blk, undefined, adapt)}
          onOpenPromptDrawer={(blk) => setPromptBlock(blk)}
        />
      ) : null}
    </div>
  );
}
