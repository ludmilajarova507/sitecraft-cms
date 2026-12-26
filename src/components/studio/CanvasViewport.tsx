"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Ruler,
  Trash2,
} from "lucide-react";
import { STUDIO_I18N } from "@/lib/i18n-studio";
import { COMPONENTS_21ST_BLUEPRINTS } from "@/lib/components-21st";
import { COMPONENTS_NAMETHATUI_BLUEPRINTS } from "@/lib/components-namethatui";
import { OPEN_UI_CUSTOM_BLUEPRINTS } from "@/lib/open-ui-catalog";
import { generateProjectCss } from "@/lib/style-generator";
import { useProjectStore } from "@/store/useProjectStore";
import type { BlockType, CustomChromeBlock, SiteBlock } from "@/types/project";
import { BlockRenderer } from "./BlockRenderer";
import { BlockSpacingOverlay } from "./BlockSpacingOverlay";

interface SortableBlockProps {
  block: SiteBlock;
  index: number;
  total: number;
  selected: boolean;
  onSelect: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onToggleHide: () => void;
  onDelete: () => void;
}

function SortableBlockWrapper({
  block,
  index,
  total,
  selected,
  onSelect,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onToggleHide,
  onDelete,
}: SortableBlockProps) {
  const project = useProjectStore((s) => s.project);
  const contentLocale = useProjectStore((s) => s.contentLocale);
  const uiLocale = useProjectStore((s) => s.uiLocale);
  const breakpoint = useProjectStore((s) => s.breakpoint);
  const activeInspectStyleKey = useProjectStore((s) => s.activeInspectStyleKey);
  const pinBoxModelOverlay = useProjectStore((s) => s.pinBoxModelOverlay);
  const updateBlockContent = useProjectStore((s) => s.updateBlockContent);
  const updateBlockCardItem = useProjectStore((s) => s.updateBlockCardItem);

  const t = STUDIO_I18N[uiLocale];

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const wrapperStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.55 : block.hidden ? 0.45 : 1,
    zIndex: isDragging ? 20 : selected ? 10 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={wrapperStyle}
      data-testid={`canvas-block-${block.id}`}
      data-selected={selected ? "true" : "false"}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className="sc-block-wrapper group"
    >
      {/* Hover/selected technical badge & floating action toolbar */}
      <div
        className={`absolute top-1.5 right-1.5 z-30 flex items-center bg-[#111215] border border-[#23252A] shadow-lg transition-opacity ${
          selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="h-[24px] px-1.5 border-r border-[#23252A] text-[#98A0AC] hover:text-[#F1F3F5] cursor-grab active:cursor-grabbing flex items-center"
          title="Drag"
        >
          <GripVertical className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
        <span className="font-mono-tech text-[9px] uppercase px-2 text-[#98A0AC] border-r border-[#23252A]">
          {t.inspector.blockNames[block.type]}
          {block.hidden ? ` [${t.canvas.hiddenBadge}]` : ""}
        </span>
        <button
          type="button"
          onClick={onMoveUp}
          disabled={index === 0}
          className="h-[24px] w-[24px] border-r border-[#23252A] flex items-center justify-center text-[#98A0AC] hover:text-[#F1F3F5] hover:bg-[#16181D] disabled:opacity-30 cursor-pointer"
          title={t.canvas.moveUp}
        >
          <ArrowUp className="w-3 h-3" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={index === total - 1}
          className="h-[24px] w-[24px] border-r border-[#23252A] flex items-center justify-center text-[#98A0AC] hover:text-[#F1F3F5] hover:bg-[#16181D] disabled:opacity-30 cursor-pointer"
          title={t.canvas.moveDown}
        >
          <ArrowDown className="w-3 h-3" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          className="h-[24px] w-[24px] border-r border-[#23252A] flex items-center justify-center text-[#98A0AC] hover:text-[#F1F3F5] hover:bg-[#16181D] cursor-pointer"
          title={t.canvas.duplicate}
        >
          <Copy className="w-3 h-3" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={onToggleHide}
          className="h-[24px] w-[24px] border-r border-[#23252A] flex items-center justify-center text-[#98A0AC] hover:text-[#F1F3F5] hover:bg-[#16181D] cursor-pointer"
          title={block.hidden ? t.canvas.show : t.canvas.hide}
        >
          {block.hidden ? (
            <Eye className="w-3 h-3" strokeWidth={1.5} />
          ) : (
            <EyeOff className="w-3 h-3" strokeWidth={1.5} />
          )}
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="h-[24px] w-[24px] flex items-center justify-center text-[#98A0AC] hover:text-[#EF4444] hover:bg-[#16181D] cursor-pointer"
          title={t.canvas.remove}
        >
          <Trash2 className="w-3 h-3" strokeWidth={1.5} />
        </button>
      </div>

      <BlockRenderer
        block={block}
        locale={contentLocale}
        categories={project.categories}
        cmsItems={project.items}
        cmsMode={project.cmsMode}
        onUpdateText={(key, value) =>
          updateBlockContent(block.id, contentLocale, key, value)
        }
        onUpdateCard={(itemId, field, value) =>
          updateBlockCardItem(block.id, itemId, contentLocale, field, value)
        }
      />

      {selected ? (
        <BlockSpacingOverlay
          block={block}
          breakpoint={breakpoint}
          activeKey={activeInspectStyleKey}
          pinned={pinBoxModelOverlay}
        />
      ) : null}
    </div>
  );
}

interface CanvasViewportProps {
  draggingPreset: BlockType | null;
  draggingChromeBlock: CustomChromeBlock | null;
  customBlocks: CustomChromeBlock[];
}

export function CanvasViewport({
  draggingPreset,
  draggingChromeBlock,
  customBlocks,
}: CanvasViewportProps) {
  const project = useProjectStore((s) => s.project);
  const selectedBlockId = useProjectStore((s) => s.selectedBlockId);
  const breakpoint = useProjectStore((s) => s.breakpoint);
  const uiLocale = useProjectStore((s) => s.uiLocale);
  const showHiddenBlocks = useProjectStore((s) => s.showHiddenBlocks);
  const pinBoxModelOverlay = useProjectStore((s) => s.pinBoxModelOverlay);
  const setPinBoxModelOverlay = useProjectStore((s) => s.setPinBoxModelOverlay);

  const selectBlock = useProjectStore((s) => s.selectBlock);
  const addBlock = useProjectStore((s) => s.addBlock);
  const addChromeBlock = useProjectStore((s) => s.addChromeBlock);
  const moveBlock = useProjectStore((s) => s.moveBlock);
  const duplicateBlock = useProjectStore((s) => s.duplicateBlock);
  const toggleHideBlock = useProjectStore((s) => s.toggleHideBlock);
  const deleteBlock = useProjectStore((s) => s.deleteBlock);
  const setShowHiddenBlocks = useProjectStore((s) => s.setShowHiddenBlocks);

  const [dropIndex, setDropIndex] = useState<number | null>(null);

  const t = STUDIO_I18N[uiLocale].canvas;
  const activePage = project.pages.find((p) => p.id === project.activePageId);
  const allBlocks = useMemo(() => activePage?.blocks ?? [], [activePage]);
  const visibleBlocks = useMemo(
    () => (showHiddenBlocks ? allBlocks : allBlocks.filter((b) => !b.hidden)),
    [allBlocks, showHiddenBlocks]
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const generatedCss = useMemo(
    () => generateProjectCss(allBlocks, project.theme, "canvas"),
    [allBlocks, project.theme]
  );

  const canvasWidthPx =
    breakpoint === "desktop" ? 1280 : breakpoint === "tablet" ? 768 : 390;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = allBlocks.findIndex((b) => b.id === active.id);
    const toIndex = allBlocks.findIndex((b) => b.id === over.id);
    if (fromIndex !== -1 && toIndex !== -1) {
      moveBlock(fromIndex, toIndex);
    }
  };

  const handlePaletteDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    idx: number
  ) => {
    const isPreset =
      e.dataTransfer.types.includes("text/sitecraft-preset") || Boolean(draggingPreset);
    const isChrome =
      e.dataTransfer.types.includes("text/sitecraft-chrome-id") ||
      Boolean(draggingChromeBlock);
    if (!isPreset && !isChrome) {
      return;
    }
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    const rect = e.currentTarget.getBoundingClientRect();
    const after = e.clientY > rect.top + rect.height / 2;
    setDropIndex(after ? idx + 1 : idx);
  };

  const handlePaletteDrop = (e: React.DragEvent<HTMLDivElement>) => {
    const chromeId =
      e.dataTransfer.getData("text/sitecraft-chrome-id") ||
      draggingChromeBlock?.id;
    if (chromeId) {
      const found =
        customBlocks.find((b) => b.id === chromeId) ??
        COMPONENTS_21ST_BLUEPRINTS.find((b) => b.id === chromeId) ??
        COMPONENTS_NAMETHATUI_BLUEPRINTS.find((b) => b.id === chromeId) ??
        OPEN_UI_CUSTOM_BLUEPRINTS.find((b) => b.id === chromeId) ??
        draggingChromeBlock;
      if (found) {
        e.preventDefault();
        addChromeBlock(found, dropIndex ?? allBlocks.length);
        setDropIndex(null);
        return;
      }
    }

    const preset = (e.dataTransfer.getData("text/sitecraft-preset") ||
      draggingPreset) as BlockType | null;
    if (!preset) return;
    e.preventDefault();
    addBlock(preset, dropIndex ?? allBlocks.length);
    setDropIndex(null);
  };

  const renderInsertionLine = (atIndex: number) => {
    if (dropIndex !== atIndex) return null;
    return (
      <div
        data-testid="drop-insertion-line"
        className="relative h-[3px] bg-[#2563EB] z-40 my-0.5 flex items-center justify-center"
      >
        <span className="font-mono-tech text-[9px] uppercase tracking-wider px-2 py-0.5 bg-[#2563EB] text-white">
          {t.dropHere}
        </span>
      </div>
    );
  };

  return (
    <main
      className="flex-1 min-w-0 h-full flex flex-col bg-[#18191D] overflow-hidden"
      onClick={() => selectBlock(null)}
    >
      {/* Technical pixel ruler bar */}
      <div className="h-[28px] shrink-0 bg-[#131418] border-b border-[#23252A] px-4 flex items-center justify-between select-none">
        <div className="flex items-center gap-3 font-mono-tech text-[10px] text-[#98A0AC]">
          <span>
            {t.rulerLabel}: <strong className="text-[#F1F3F5]">{canvasWidthPx}PX</strong>
          </span>
          <span className="text-[#4B525E]">|</span>
          <span className="hidden md:inline text-[#656D79]">{t.inlineHint}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            data-testid="toggle-boxmodel-overlay"
            onClick={(e) => {
              e.stopPropagation();
              setPinBoxModelOverlay(!pinBoxModelOverlay);
            }}
            className={`h-[20px] px-2 border font-mono-tech text-[9px] uppercase flex items-center gap-1 cursor-pointer transition-colors ${
              pinBoxModelOverlay
                ? "border-[#2563EB] bg-[#2563EB]/20 text-[#F1F3F5]"
                : "border-[#23252A] text-[#98A0AC] hover:text-[#F1F3F5]"
            }`}
            title={
              uiLocale === "ru"
                ? "Постоянно показывать сетку отступов (Box-Model)"
                : "Oraliqlar to'rini doimiy ko'rsatish (Box-Model)"
            }
          >
            <Ruler className="w-3 h-3" strokeWidth={1.5} />
            <span>Box-Model</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowHiddenBlocks(!showHiddenBlocks);
            }}
            className="font-mono-tech text-[10px] text-[#98A0AC] hover:text-[#F1F3F5] flex items-center gap-1.5 cursor-pointer"
          >
            {showHiddenBlocks ? (
              <Eye className="w-3 h-3" strokeWidth={1.5} />
            ) : (
              <EyeOff className="w-3 h-3" strokeWidth={1.5} />
            )}
            <span>{showHiddenBlocks ? t.hideHidden : t.showHidden}</span>
          </button>
        </div>
      </div>

      {/* Scrollable canvas stage (independent mouse wheel scrolling) */}
      <div
        data-testid="canvas-scroll-container"
        className="flex-1 min-h-0 h-full overflow-y-auto overscroll-contain studio-scroll px-5 py-6"
        onDragOver={(e) => {
          if (
            e.dataTransfer.types.includes("text/sitecraft-preset") ||
            e.dataTransfer.types.includes("text/sitecraft-chrome-id") ||
            draggingPreset ||
            draggingChromeBlock
          ) {
            e.preventDefault();
            if (dropIndex === null) setDropIndex(allBlocks.length);
          }
        }}
        onDragLeave={(e) => {
          if (e.currentTarget === e.target) {
            setDropIndex(null);
          }
        }}
        onDrop={handlePaletteDrop}
      >
        <style>{generatedCss}</style>

        {/* Responsive centered preview frame */}
        <div
          data-testid="canvas-frame"
          data-canvas-bp={breakpoint}
          style={{ maxWidth: `${canvasWidthPx}px` }}
          className="sc-site-root mx-auto w-full shadow-[0_18px_50px_rgba(0,0,0,0.42)] border border-[#2A2D34] transition-[max-width] duration-200 min-h-[540px]"
        >
          {visibleBlocks.length === 0 ? (
            <div className="min-h-[420px] flex flex-col items-center justify-center gap-3 p-10 text-[#6B7280] bg-[#FAF9F5]">
              <p className="text-[14px] m-0">{t.emptyPage}</p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addBlock("hero", 0);
                }}
                className="px-4 py-2 bg-[#2563EB] text-white text-[12px] font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                {t.addFirstBlock}
              </button>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={visibleBlocks.map((b) => b.id)}
                strategy={verticalListSortingStrategy}
              >
                {visibleBlocks.map((block, visibleIdx) => {
                  const realIndex = allBlocks.findIndex((b) => b.id === block.id);
                  return (
                    <div
                      key={block.id}
                      onDragOver={(e) => handlePaletteDragOver(e, realIndex)}
                    >
                      {renderInsertionLine(realIndex)}
                      <SortableBlockWrapper
                        block={block}
                        index={visibleIdx}
                        total={visibleBlocks.length}
                        selected={block.id === selectedBlockId}
                        onSelect={() => selectBlock(block.id)}
                        onMoveUp={() => moveBlock(realIndex, Math.max(0, realIndex - 1))}
                        onMoveDown={() =>
                          moveBlock(
                            realIndex,
                            Math.min(allBlocks.length - 1, realIndex + 1)
                          )
                        }
                        onDuplicate={() => duplicateBlock(block.id)}
                        onToggleHide={() => toggleHideBlock(block.id)}
                        onDelete={() => deleteBlock(block.id)}
                      />
                    </div>
                  );
                })}
                {renderInsertionLine(allBlocks.length)}
              </SortableContext>
            </DndContext>
          )}
        </div>

        {/* Bottom spacer so last block toolbar and footer scroll cleanly */}
        <div className="h-16" />
      </div>
    </main>
  );
}
