"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Database,
  Eye,
  EyeOff,
  FileCode2,
  GripVertical,
  Image as ImageIcon,
  Languages,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Puzzle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { requestAiTranslation } from "@/lib/ai-translate-client";
import { BLOCK_PRESET_LIST } from "@/lib/block-presets";
import { COMPONENTS_21ST_BLUEPRINTS } from "@/lib/components-21st";
import { COMPONENTS_NAMETHATUI_BLUEPRINTS } from "@/lib/components-namethatui";
import { applyDataFieldsToHtml } from "@/lib/html-sanitizer";
import { STUDIO_I18N } from "@/lib/i18n-studio";
import { OPEN_UI_CUSTOM_BLUEPRINTS } from "@/lib/open-ui-catalog";
import { compileTailwindFromHtml } from "@/lib/tailwind-runtime";
import { TEMPLATE_META } from "@/lib/templates";
import { useProjectStore } from "@/store/useProjectStore";
import type { BlockType, CustomChromeBlock, ProjectTheme } from "@/types/project";
import type { BlockPreviewTarget } from "./BlockPreviewModal";
import { ImageUploader } from "./ImageUploader";

interface LeftSidebarProps {
  customBlocks: CustomChromeBlock[];
  loadingCustomBlocks: boolean;
  onRefreshCustomBlocks: () => void;
  onDeleteCustomBlock: (id: string) => void;
  onOpenPromptDrawer: (block: CustomChromeBlock) => void;
  onOpenPreview: (target: BlockPreviewTarget) => void;
  onPaletteDragStart: (type: BlockType) => void;
  onPaletteDragEnd: () => void;
  onChromeDragStart: (block: CustomChromeBlock) => void;
  onChromeDragEnd: () => void;
  selectedCmsCategoryId: string;
  onSelectCmsCategory: (categoryId: string) => void;
}

function StandardBlockMiniPreview({
  type,
  theme,
}: {
  type: Exclude<BlockType, "chrome-custom">;
  theme: ProjectTheme;
}) {
  const accent = theme.accent;
  const dark = theme.darkSurface;
  const light = theme.surface;
  const muted = theme.surfaceMuted;
  const border = theme.border;

  switch (type) {
    case "navbar":
      return (
        <div
          className="h-[68px] w-full p-3 flex items-center justify-center border-b border-[#23252A]"
          style={{ background: light }}
        >
          <div
            className="w-full h-7 px-2.5 flex items-center justify-between"
            style={{ background: muted, border: `1px solid ${border}`, borderRadius: 4 }}
          >
            <span className="w-2 h-2 rounded-full" style={{ background: accent }} />
            <div className="flex gap-1.5">
              <span className="w-5 h-1.5 opacity-40" style={{ background: theme.ink }} />
              <span className="w-5 h-1.5 opacity-40" style={{ background: theme.ink }} />
              <span className="w-5 h-1.5 opacity-40" style={{ background: theme.ink }} />
            </div>
            <span className="w-7 h-3" style={{ background: accent, borderRadius: 2 }} />
          </div>
        </div>
      );
    case "hero":
      return (
        <div
          className="h-[68px] w-full p-2.5 grid grid-cols-2 gap-2 items-center border-b border-[#23252A]"
          style={{ background: dark }}
        >
          <div className="flex flex-col gap-1.5 pl-1">
            <span className="w-10 h-1.5" style={{ background: accent }} />
            <span className="w-full h-2.5 bg-white/85" />
            <span className="w-3/4 h-2 bg-white/40" />
            <span className="w-10 h-3 mt-0.5" style={{ background: accent }} />
          </div>
          <div className="h-full border border-white/15 bg-white/10 flex flex-col">
            <div className="h-2.5 border-b border-white/15 flex items-center gap-0.5 px-1">
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <span className="w-1 h-1 rounded-full bg-white/30" />
            </div>
            <div className="flex-1 bg-white/5" />
          </div>
        </div>
      );
    case "stats":
      return (
        <div
          className="h-[68px] w-full p-2.5 grid grid-cols-4 gap-1.5 items-center border-b border-[#23252A]"
          style={{ background: muted }}
        >
          {[75, 92, 60, 88].map((pct, i) => (
            <div
              key={i}
              className="h-11 p-1.5 flex flex-col justify-between"
              style={{ background: light, border: `1px solid ${border}` }}
            >
              <span className="w-3 h-1 opacity-40" style={{ background: theme.ink }} />
              <span className="w-full h-2 opacity-85" style={{ background: theme.ink }} />
              <div className="w-full h-1 bg-black/10">
                <div className="h-full" style={{ width: `${pct}%`, background: accent }} />
              </div>
            </div>
          ))}
        </div>
      );
    case "features":
      return (
        <div
          className="h-[68px] w-full p-2.5 grid grid-cols-3 gap-1.5 items-center border-b border-[#23252A]"
          style={{ background: light }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-12 p-1.5 flex flex-col gap-1"
              style={{ background: muted, border: `1px solid ${border}` }}
            >
              <div className="h-1.5 border-b border-dashed" style={{ borderColor: accent }} />
              <span className="w-3/4 h-1.5 opacity-80" style={{ background: theme.ink }} />
              <span className="w-full h-1 opacity-40" style={{ background: theme.ink }} />
            </div>
          ))}
        </div>
      );
    case "cms-feed":
      return (
        <div
          className="h-[68px] w-full p-2.5 grid grid-cols-2 gap-2 items-center border-b border-[#23252A]"
          style={{ background: light }}
        >
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-12 flex flex-col overflow-hidden"
              style={{ border: `1px solid ${border}` }}
            >
              <div className="h-6 opacity-80" style={{ background: i === 0 ? dark : muted }} />
              <div className="flex-1 p-1 flex flex-col justify-between">
                <span className="w-4/5 h-1.5 opacity-80" style={{ background: theme.ink }} />
                <span className="w-1/2 h-1" style={{ background: accent }} />
              </div>
            </div>
          ))}
        </div>
      );
    case "pricing":
      return (
        <div
          className="h-[68px] w-full p-2.5 grid grid-cols-3 gap-1.5 items-center border-b border-[#23252A]"
          style={{ background: muted }}
        >
          {[false, true, false].map((hl, i) => (
            <div
              key={i}
              className="h-12 p-1.5 flex flex-col justify-between"
              style={{
                background: light,
                border: `${hl ? 2 : 1}px solid ${hl ? accent : border}`,
              }}
            >
              <span className="w-1/2 h-1 opacity-45" style={{ background: theme.ink }} />
              <span className="w-full h-2 opacity-85" style={{ background: theme.ink }} />
              <span className="w-full h-2" style={{ background: accent }} />
            </div>
          ))}
        </div>
      );
    case "testimonials":
      return (
        <div
          className="h-[68px] w-full p-2.5 grid grid-cols-3 gap-1.5 items-center border-b border-[#23252A]"
          style={{ background: light }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-12 p-1.5 flex flex-col justify-between"
              style={{ background: muted, border: `1px solid ${border}` }}
            >
              <span className="w-3 h-3" style={{ background: accent }} />
              <span className="w-full h-1 opacity-45" style={{ background: theme.ink }} />
              <span className="w-2/3 h-1 opacity-75" style={{ background: theme.ink }} />
            </div>
          ))}
        </div>
      );
    case "faq":
      return (
        <div
          className="h-[68px] w-full p-2.5 flex flex-col justify-center gap-1 border-b border-[#23252A]"
          style={{ background: light }}
        >
          {[true, false, false].map((open, i) => (
            <div
              key={i}
              className="px-1.5 py-1 flex items-center justify-between"
              style={{
                background: muted,
                border: `1px solid ${border}`,
                borderLeft: open ? `2px solid ${accent}` : `1px solid ${border}`,
              }}
            >
              <span className="w-2/3 h-1.5 opacity-75" style={{ background: theme.ink }} />
              <span className="w-1.5 h-1.5 opacity-45" style={{ background: theme.ink }} />
            </div>
          ))}
        </div>
      );
    case "cta":
      return (
        <div
          className="h-[68px] w-full p-2.5 grid grid-cols-[1.3fr_0.7fr] gap-2 items-center border-b border-[#23252A]"
          style={{ background: dark }}
        >
          <div className="flex flex-col gap-1.5">
            <span className="w-full h-2.5 bg-white/85" />
            <span className="w-2/3 h-1.5 bg-white/40" />
            <span className="w-10 h-3" style={{ background: accent }} />
          </div>
          <div className="h-10 border border-white/20 bg-white/10 p-1 flex flex-col justify-between">
            <span className="w-full h-1 bg-white/30" />
            <span className="w-4/5 h-1 bg-white/25" />
            <span className="w-3/5 h-1 bg-white/25" />
          </div>
        </div>
      );
    case "footer":
    default:
      return (
        <div
          className="h-[68px] w-full flex flex-col justify-between border-b border-[#23252A]"
          style={{ background: dark }}
        >
          <div className="p-2.5 flex items-center justify-between flex-1">
            <div className="flex flex-col gap-1">
              <span className="w-10 h-2 bg-white/80" />
              <span className="w-14 h-1 bg-white/35" />
            </div>
            <div className="flex flex-col gap-1 items-end">
              <span className="w-12 h-1 bg-white/35" />
              <span className="w-9 h-1 bg-white/35" />
            </div>
          </div>
          <div
            className="h-1.5 w-full"
            style={{
              background: `linear-gradient(90deg, ${accent} 0%, #10b981 50%, #f59e0b 100%)`,
            }}
          />
        </div>
      );
  }
}

function ChromeMiniPreview({ block }: { block: CustomChromeBlock }) {
  const scopeClass = `mini-chr-${block.id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const previewCss = useMemo(
    () =>
      compileTailwindFromHtml(block.html, {
        scopeSelector: `.${scopeClass}`,
        mode: "export",
      }),
    [block.html, scopeClass]
  );
  const previewHtml = useMemo(
    () => applyDataFieldsToHtml(block.html, block.fields?.ru ?? {}),
    [block.html, block.fields]
  );

  if (block.previewImage) {
    return (
      <div className="relative h-[96px] w-full overflow-hidden border-b border-[#23252A] bg-[#0C0D10]">
        <img
          src={block.previewImage}
          alt={block.name}
          className="w-full h-full object-cover block"
        />
      </div>
    );
  }

  return (
    <div className="relative h-[96px] w-full overflow-hidden border-b border-[#23252A] bg-[#FAF9F5] pointer-events-none select-none">
      <style>{previewCss}</style>
      <div
        className={`${scopeClass} w-[960px] origin-top-left`}
        style={{ transform: "scale(0.252)", transformOrigin: "top left" }}
        dangerouslySetInnerHTML={{ __html: previewHtml }}
      />
    </div>
  );
}

export function LeftSidebar({
  customBlocks,
  loadingCustomBlocks,
  onRefreshCustomBlocks,
  onDeleteCustomBlock,
  onOpenPromptDrawer,
  onOpenPreview,
  onPaletteDragStart,
  onPaletteDragEnd,
  onChromeDragStart,
  onChromeDragEnd,
  selectedCmsCategoryId,
  onSelectCmsCategory,
}: LeftSidebarProps) {
  const activeTab = useProjectStore((s) => s.activeTab);
  const project = useProjectStore((s) => s.project);
  const selectedBlockId = useProjectStore((s) => s.selectedBlockId);
  const uiLocale = useProjectStore((s) => s.uiLocale);
  const contentLocale = useProjectStore((s) => s.contentLocale);

  const addBlock = useProjectStore((s) => s.addBlock);
  const addChromeBlock = useProjectStore((s) => s.addChromeBlock);
  const selectBlock = useProjectStore((s) => s.selectBlock);
  const toggleHideBlock = useProjectStore((s) => s.toggleHideBlock);
  const deleteBlock = useProjectStore((s) => s.deleteBlock);
  const selectTemplate = useProjectStore((s) => s.selectTemplate);
  const setActivePage = useProjectStore((s) => s.setActivePage);
  const addPage = useProjectStore((s) => s.addPage);
  const deletePage = useProjectStore((s) => s.deletePage);
  const updateProjectTheme = useProjectStore((s) => s.updateProjectTheme);
  const updateBlockMedia = useProjectStore((s) => s.updateBlockMedia);
  const updateBlockStyle = useProjectStore((s) => s.updateBlockStyle);
  const breakpoint = useProjectStore((s) => s.breakpoint);
  const setActiveTab = useProjectStore((s) => s.setActiveTab);
  const setCmsMode = useProjectStore((s) => s.setCmsMode);
  const addCmsCategory = useProjectStore((s) => s.addCmsCategory);
  const updateCmsCategory = useProjectStore((s) => s.updateCmsCategory);
  const deleteCmsCategory = useProjectStore((s) => s.deleteCmsCategory);
  const applyCategoriesTranslation = useProjectStore(
    (s) => s.applyCategoriesTranslation
  );

  const [translatingCats, setTranslatingCats] = useState(false);

  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageSlug, setNewPageSlug] = useState("");
  const [pickedMediaUrl, setPickedMediaUrl] = useState("");
  const [catNameRu, setCatNameRu] = useState("");
  const [catNameUz, setCatNameUz] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatRu, setEditCatRu] = useState("");
  const [editCatUz, setEditCatUz] = useState("");
  const [blocksView, setBlocksView] = useState<"preview" | "compact">("preview");
  const [catalogSource, setCatalogSource] = useState<
    "all" | "chrome" | "21st" | "namethatui" | "openui"
  >("all");

  const t = STUDIO_I18N[uiLocale];
  const activePage = project.pages.find((p) => p.id === project.activePageId);

  const handleCreatePage = () => {
    if (!newPageTitle.trim()) return;
    const autoSlug =
      newPageSlug.trim() ||
      newPageTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      `page-${project.pages.length + 1}`;
    addPage(newPageTitle, newPageTitle, autoSlug);
    setNewPageTitle("");
    setNewPageSlug("");
  };

  return (
    <aside
      data-testid="left-panel-scroll"
      className="w-[268px] shrink-0 h-full overflow-y-auto overscroll-contain studio-scroll bg-[#111215] border-r border-[#23252A] flex flex-col"
    >
      {activeTab === "blocks" ? (
        <div className="flex flex-col">
          {/* Block Library Header + View Toggle */}
          <div className="px-3 py-2 border-b border-[#23252A] flex items-center justify-between gap-2">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F1F3F5] truncate">
              {t.left.libraryTitle}
            </span>
            <div className="grid grid-cols-2 border border-[#23252A] shrink-0">
              <button
                type="button"
                data-testid="blocks-view-preview"
                onClick={() => setBlocksView("preview")}
                className={`h-[19px] px-1.5 font-mono-tech text-[8px] uppercase border-r border-[#23252A] cursor-pointer ${
                  blocksView === "preview"
                    ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                    : "bg-[#0E1014] text-[#656D79] hover:text-[#E5E7EB]"
                }`}
              >
                {uiLocale === "ru" ? "Превью" : "Ko'rish"}
              </button>
              <button
                type="button"
                data-testid="blocks-view-compact"
                onClick={() => setBlocksView("compact")}
                className={`h-[19px] px-1.5 font-mono-tech text-[8px] uppercase cursor-pointer ${
                  blocksView === "compact"
                    ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                    : "bg-[#0E1014] text-[#656D79] hover:text-[#E5E7EB]"
                }`}
              >
                {uiLocale === "ru" ? "Сетка" : "Ixcham"}
              </button>
            </div>
          </div>

          <div className="px-3 py-1.5 border-b border-[#23252A] bg-[#0F1013] text-[10px] text-[#98A0AC]">
            {t.left.addHint}
          </div>

          {/* Grouped 21ar/open-ui blocks across all parts of a website */}
          {(
            [
              {
                id: "header-hero",
                label: uiLocale === "ru" ? "Шапка и первый экран" : "Bosh qism va Hero",
              },
              {
                id: "content-grids",
                label: uiLocale === "ru" ? "Контент и сетки" : "Kontent va to'rlar",
              },
              {
                id: "conversion-footer",
                label: uiLocale === "ru" ? "Конверсия и подвал" : "Konversiya va quyi qism",
              },
            ] as const
          ).map((grp) => {
            const grpItems = BLOCK_PRESET_LIST.filter((p) => p.category === grp.id);
            return (
              <div key={grp.id} className="flex flex-col">
                <div className="px-3 py-1.5 border-b border-[#23252A] bg-[#0D0E12] font-mono-tech text-[9px] uppercase tracking-[0.08em] text-[#60A5FA]">
                  {grp.label}
                </div>
                {blocksView === "preview" ? (
                  <div className="flex flex-col">
                    {grpItems.map((preset) => (
                      <div
                        key={preset.type}
                        draggable
                        data-testid={`preset-block-${preset.type}`}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/sitecraft-preset", preset.type);
                          e.dataTransfer.effectAllowed = "copy";
                          onPaletteDragStart(preset.type);
                        }}
                        onDragEnd={onPaletteDragEnd}
                        className="group border-b border-[#23252A] bg-[#111215] hover:bg-[#14161B] flex flex-col cursor-grab active:cursor-grabbing"
                      >
                        <div
                          className="cursor-pointer"
                          onClick={() => addBlock(preset.type)}
                        >
                          <StandardBlockMiniPreview
                            type={preset.type}
                            theme={project.theme}
                          />
                        </div>
                        <div className="px-2.5 py-2 flex items-center justify-between gap-2">
                          <div
                            className="min-w-0 flex flex-col cursor-pointer"
                            onClick={() => addBlock(preset.type)}
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono-tech text-[8px] px-1 py-0.5 bg-[#1B1E25] border border-[#2A2E37] text-[#98A0AC]">
                                {preset.code}
                              </span>
                              <span className="text-[11px] font-medium text-[#E5E7EB] truncate">
                                {t.inspector.blockNames[preset.type]}
                              </span>
                            </div>
                            <span className="font-mono-tech text-[8px] text-[#656D79] mt-0.5">
                              {preset.openUiApp} #{preset.openUiCode.slice(-4)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              data-testid={`preview-block-${preset.type}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenPreview({ kind: "standard", type: preset.type });
                              }}
                              title={uiLocale === "ru" ? "Предпросмотр" : "Oldindan ko'rish"}
                              className="w-[22px] h-[22px] border border-[#23252A] hover:border-[#2563EB] bg-[#0E1014] text-[#98A0AC] hover:text-[#F1F3F5] flex items-center justify-center cursor-pointer"
                            >
                              <Eye className="w-3 h-3" strokeWidth={1.5} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                addBlock(preset.type);
                              }}
                              title={uiLocale === "ru" ? "Добавить" : "Qo'shish"}
                              className="w-[22px] h-[22px] border border-[#2563EB]/60 bg-[#2563EB]/15 hover:bg-[#2563EB] text-[#F1F3F5] flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" strokeWidth={2} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2">
                    {grpItems.map((preset) => (
                      <div
                        key={preset.type}
                        draggable
                        data-testid={`preset-block-${preset.type}`}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/sitecraft-preset", preset.type);
                          e.dataTransfer.effectAllowed = "copy";
                          onPaletteDragStart(preset.type);
                        }}
                        onDragEnd={onPaletteDragEnd}
                        onClick={() => addBlock(preset.type)}
                        className="group text-left p-2.5 border-b border-r border-[#23252A] even:border-r-0 hover:bg-[#16181D] transition-colors cursor-grab active:cursor-grabbing flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono-tech text-[9px] px-1 py-0.5 bg-[#1B1E25] border border-[#2A2E37] text-[#98A0AC] group-hover:border-[#2563EB] group-hover:text-[#F1F3F5]">
                            {preset.code}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              data-testid={`preview-block-${preset.type}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenPreview({ kind: "standard", type: preset.type });
                              }}
                              title={uiLocale === "ru" ? "Предпросмотр" : "Oldindan ko'rish"}
                              className="p-0.5 text-[#656D79] hover:text-[#F1F3F5] cursor-pointer"
                            >
                              <Eye className="w-3 h-3" strokeWidth={1.5} />
                            </button>
                            <GripVertical
                              className="w-3 h-3 text-[#4B525E] group-hover:text-[#98A0AC]"
                              strokeWidth={1.5}
                            />
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-[#E5E7EB] leading-tight">
                          {t.inspector.blockNames[preset.type]}
                        </span>
                        <span className="font-mono-tech text-[8px] text-[#656D79] truncate">
                          {preset.openUiApp} #{preset.openUiCode.slice(-4)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Layers Tree */}
          <div className="px-3 py-2 border-b border-[#23252A] bg-[#0F1013] flex items-center justify-between">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F1F3F5] flex items-center gap-1.5">
              <Layers className="w-3 h-3 text-[#98A0AC]" strokeWidth={1.5} />
              {t.left.layersTitle}
            </span>
            <span className="font-mono-tech text-[10px] text-[#656D79]">
              {activePage?.blocks.length ?? 0}
            </span>
          </div>

          <div className="flex flex-col">
            {activePage?.blocks.map((block, index) => {
              const selected = block.id === selectedBlockId;
              const layerLabel =
                block.type === "chrome-custom" && block.chrome?.name
                  ? block.chrome.name
                  : t.inspector.blockNames[block.type];
              return (
                <div
                  key={block.id}
                  onClick={() => selectBlock(block.id)}
                  className={`h-[30px] px-2.5 border-b border-[#23252A] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    selected
                      ? "bg-[#2563EB]/15 text-[#F1F3F5] shadow-[inset_2px_0_0_#2563EB]"
                      : "hover:bg-[#16181D] text-[#C9CFD8]"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono-tech text-[9px] text-[#656D79] w-4 shrink-0">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`text-[11px] truncate ${
                        block.hidden ? "line-through text-[#656D79]" : ""
                      }`}
                    >
                      {layerLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleHideBlock(block.id);
                      }}
                      className="p-0.5 text-[#656D79] hover:text-[#F1F3F5] cursor-pointer"
                      title={block.hidden ? t.canvas.show : t.canvas.hide}
                    >
                      {block.hidden ? (
                        <EyeOff className="w-3 h-3" strokeWidth={1.5} />
                      ) : (
                        <Eye className="w-3 h-3" strokeWidth={1.5} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteBlock(block.id);
                      }}
                      className="p-0.5 text-[#656D79] hover:text-[#EF4444] cursor-pointer"
                      title={t.canvas.remove}
                    >
                      <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {activeTab === "pages" ? (
        <div className="flex flex-col">
          {/* Starter Templates */}
          <div className="px-3 py-2 border-b border-[#23252A] font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F1F3F5]">
            {t.left.templatesTitle}
          </div>
          <div className="flex flex-col">
            {TEMPLATE_META.map((tpl) => {
              const active = project.templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  data-testid={`tpl-card-${tpl.id}`}
                  onClick={() => selectTemplate(tpl.id)}
                  className={`p-3 text-left border-b border-[#23252A] flex flex-col gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? "bg-[#2563EB]/12 shadow-[inset_2px_0_0_#2563EB]"
                      : "hover:bg-[#16181D]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] px-1.5 py-0.5 bg-[#1B1E25] border border-[#2A2E37] text-[#E5E7EB]">
                      {tpl.code}
                    </span>
                    <div className="flex items-center gap-1">
                      {tpl.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-3 h-3 border border-[#3B404A]"
                          style={{ background: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-[12px] font-medium text-[#F1F3F5]">
                    {tpl.name[uiLocale]}
                  </div>
                  <div className="text-[10px] text-[#98A0AC]">
                    {tpl.niche[uiLocale]}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Pages Manager */}
          <div className="px-3 py-2 border-b border-[#23252A] bg-[#0F1013] font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F1F3F5]">
            {t.left.pagesTitle}
          </div>
          <div className="flex flex-col">
            {project.pages.map((p) => {
              const active = p.id === project.activePageId;
              return (
                <div
                  key={p.id}
                  onClick={() => setActivePage(p.id)}
                  className={`h-[34px] px-3 border-b border-[#23252A] flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? "bg-[#2563EB]/15 text-[#F1F3F5] shadow-[inset_2px_0_0_#2563EB]"
                      : "hover:bg-[#16181D] text-[#C9CFD8]"
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="text-[11px] font-medium truncate">
                      {p.title[contentLocale]}
                    </span>
                    <span className="font-mono-tech text-[9px] text-[#656D79]">
                      /{p.slug}
                    </span>
                  </div>
                  {project.pages.length > 1 ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePage(p.id);
                      }}
                      className="p-0.5 text-[#656D79] hover:text-[#EF4444] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className="p-2.5 border-b border-[#23252A] flex flex-col gap-1.5">
            <input
              type="text"
              value={newPageTitle}
              onChange={(e) => setNewPageTitle(e.target.value)}
              placeholder={t.left.newPagePlaceholder}
              className="h-[26px] px-2 bg-[#16181D] border border-[#23252A] text-[11px] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newPageSlug}
                onChange={(e) => setNewPageSlug(e.target.value)}
                placeholder="slug"
                className="flex-1 min-w-0 h-[26px] px-2 font-mono-tech bg-[#16181D] border border-[#23252A] text-[11px] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="button"
                onClick={handleCreatePage}
                className="h-[26px] px-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-medium flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" strokeWidth={2} />
                {t.left.addPageBtn}
              </button>
            </div>
          </div>

          {/* Global Theme Tokens */}
          <div className="px-3 py-2 border-b border-[#23252A] bg-[#0F1013] font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F1F3F5]">
            {t.left.themeTitle}
          </div>
          <div className="grid grid-cols-2">
            {(
              [
                { key: "surface", label: "Surface" },
                { key: "darkSurface", label: "Dark" },
                { key: "accent", label: "Accent" },
                { key: "ink", label: "Ink" },
              ] as const
            ).map((tok) => (
              <label
                key={tok.key}
                className="p-2 border-b border-r border-[#23252A] even:border-r-0 flex items-center justify-between gap-2 text-[10px] text-[#98A0AC] cursor-pointer"
              >
                <span className="font-mono-tech uppercase">{tok.label}</span>
                <input
                  type="color"
                  value={project.theme[tok.key]}
                  onChange={(e) =>
                    updateProjectTheme({ [tok.key]: e.target.value })
                  }
                  className="w-5 h-5 bg-transparent border border-[#3B404A] cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === "chrome" ? (
        <div className="flex flex-col">
          <div className="px-3 py-2 border-b border-[#23252A] flex items-center justify-between gap-2">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F1F3F5] flex items-center gap-1.5 truncate">
              <Puzzle className="w-3.5 h-3.5 text-[#2563EB] shrink-0" strokeWidth={1.5} />
              Chrome / 21st / NameUI / OpenUI
            </span>
            <button
              type="button"
              onClick={onRefreshCustomBlocks}
              disabled={loadingCustomBlocks}
              title="Refresh"
              className="w-[22px] h-[22px] border border-[#23252A] hover:border-[#2563EB] flex items-center justify-center text-[#98A0AC] hover:text-[#F1F3F5] cursor-pointer shrink-0"
            >
              <RefreshCw
                className={`w-3 h-3 ${loadingCustomBlocks ? "animate-spin" : ""}`}
                strokeWidth={1.5}
              />
            </button>
          </div>

          {/* Source filter tabs */}
          <div className="grid grid-cols-5 border-b border-[#23252A] bg-[#0D0E12]">
            {(
              [
                { id: "all", label: uiLocale === "ru" ? "Все" : "Barch" },
                { id: "chrome", label: "Chrome" },
                { id: "21st", label: "21st" },
                { id: "namethatui", label: "NameUI" },
                { id: "openui", label: "OpenUI" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                data-testid={`catalog-filter-${f.id}`}
                onClick={() => setCatalogSource(f.id)}
                className={`h-[26px] font-mono-tech text-[8px] uppercase border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                  catalogSource === f.id
                    ? "bg-[#2563EB]/20 text-[#F1F3F5] shadow-[inset_0_-2px_0_#2563EB]"
                    : "text-[#656D79] hover:text-[#E5E7EB]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* User Chrome Imported Blocks (always shown first when sourceFilter is all or chrome) */}
          {catalogSource === "all" || catalogSource === "chrome" ? (
            <>
              <div className="px-3 py-1.5 border-b border-[#23252A] bg-[#0F1013] flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[9px] text-[#98A0AC]">
                  POST /api/blocks/import
                </span>
                <span className="font-mono-tech text-[9px] text-[#656D79]">
                  {customBlocks.length} PCS
                </span>
              </div>

              {customBlocks.length === 0 ? (
                <div className="p-3 border-b border-[#23252A] text-[10px] text-[#98A0AC] leading-relaxed">
                  {uiLocale === "ru"
                    ? "Импортированных блоков из Chrome пока нет. Ниже доступны готовые компоненты 21st.dev, NameThatUI и Open UI."
                    : "Hali Chrome bloklari yo'q. Quyida 21st.dev, NameThatUI va Open UI tayyor komponentlari mavjud."}
                </div>
              ) : (
                <div className="flex flex-col">
                  {customBlocks.map((block) => (
                    <div
                      key={block.id}
                      draggable
                      data-testid={`chrome-block-card-${block.id}`}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/sitecraft-chrome-id", block.id);
                        e.dataTransfer.effectAllowed = "copy";
                        onChromeDragStart(block);
                      }}
                      onDragEnd={onChromeDragEnd}
                      className="border-b border-[#23252A] bg-[#111215] hover:bg-[#14161B] transition-colors flex flex-col cursor-grab active:cursor-grabbing"
                    >
                      <ChromeMiniPreview block={block} />

                      <div className="p-2.5 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-[9px] px-1.5 py-0.5 bg-[#1B1E25] border border-[#2A2E37] text-[#E5E7EB] uppercase">
                            {block.category}
                          </span>
                          <span className="font-mono-tech text-[9px] text-[#656D79] truncate">
                            {block.domain}
                          </span>
                        </div>

                        <div className="text-[11px] font-medium text-[#F1F3F5] truncate">
                          {block.name}
                        </div>

                        <div className="grid grid-cols-[1fr_auto_auto_auto] border border-[#23252A] mt-0.5">
                          <button
                            type="button"
                            data-testid={`chrome-insert-btn-${block.id}`}
                            onClick={() => addChromeBlock(block)}
                            className="h-[24px] px-2 bg-[#2563EB]/15 hover:bg-[#2563EB] text-[#F1F3F5] text-[10px] font-medium flex items-center justify-center gap-1 border-r border-[#23252A] cursor-pointer transition-colors"
                          >
                            <Plus className="w-3 h-3" strokeWidth={2} />
                            {uiLocale === "ru" ? "На холст" : "Qo'shish"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onOpenPreview({
                                kind: "catalog",
                                block,
                                sourceTag: "CHROME",
                              })
                            }
                            title={uiLocale === "ru" ? "Предпросмотр" : "Oldindan ko'rish"}
                            className="h-[24px] px-2 bg-[#0E1014] hover:bg-[#1B1E25] text-[#98A0AC] hover:text-[#F1F3F5] border-r border-[#23252A] flex items-center justify-center cursor-pointer"
                          >
                            <Eye className="w-3 h-3" strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            data-testid={`chrome-prompt-btn-${block.id}`}
                            onClick={() => onOpenPromptDrawer(block)}
                            title="Design Prompt"
                            className="h-[24px] px-2 bg-[#0E1014] hover:bg-[#1B1E25] text-[#98A0AC] hover:text-[#F1F3F5] border-r border-[#23252A] flex items-center justify-center cursor-pointer"
                          >
                            <FileCode2 className="w-3 h-3" strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            data-testid={`chrome-delete-btn-${block.id}`}
                            onClick={() => onDeleteCustomBlock(block.id)}
                            title={t.canvas.remove}
                            className="h-[24px] px-2 bg-[#0E1014] hover:bg-[#EF4444]/20 text-[#98A0AC] hover:text-[#EF4444] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : null}

          {/* 21st.dev Components Catalog */}
          {catalogSource === "all" || catalogSource === "21st" ? (
            <>
              <div className="px-3 py-2 border-b border-[#23252A] bg-[#0D0E12] flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[9px] uppercase tracking-[0.08em] text-[#60A5FA]">
                  21st.dev Components
                </span>
                <span className="font-mono-tech text-[9px] text-[#656D79]">
                  {COMPONENTS_21ST_BLUEPRINTS.length}
                </span>
              </div>
              <div className="flex flex-col">
                {COMPONENTS_21ST_BLUEPRINTS.map((block) => (
                  <div
                    key={block.id}
                    draggable
                    data-testid={`block-21st-${block.id}`}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/sitecraft-chrome-id", block.id);
                      e.dataTransfer.effectAllowed = "copy";
                      onChromeDragStart(block);
                    }}
                    onDragEnd={onChromeDragEnd}
                    className="border-b border-[#23252A] bg-[#111215] hover:bg-[#14161B] transition-colors flex flex-col cursor-grab active:cursor-grabbing"
                  >
                    <ChromeMiniPreview block={block} />
                    <div className="p-2.5 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[9px] px-1.5 py-0.5 bg-[#2563EB]/15 border border-[#2563EB]/40 text-[#93C5FD] uppercase">
                          21ST.DEV
                        </span>
                        <span className="font-mono-tech text-[9px] text-[#656D79] uppercase truncate">
                          {block.category}
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-[#F1F3F5] truncate">
                        {block.name}
                      </div>
                      <div className="grid grid-cols-[1fr_auto_auto] border border-[#23252A] mt-0.5">
                        <button
                          type="button"
                          onClick={() => addChromeBlock(block)}
                          className="h-[24px] px-2 bg-[#2563EB]/15 hover:bg-[#2563EB] text-[#F1F3F5] text-[10px] font-medium flex items-center justify-center gap-1 border-r border-[#23252A] cursor-pointer transition-colors"
                        >
                          <Plus className="w-3 h-3" strokeWidth={2} />
                          {uiLocale === "ru" ? "На холст" : "Qo'shish"}
                        </button>
                        <button
                          type="button"
                          data-testid={`preview-21st-${block.id}`}
                          onClick={() =>
                            onOpenPreview({
                              kind: "catalog",
                              block,
                              sourceTag: "21ST.DEV",
                            })
                          }
                          title={uiLocale === "ru" ? "Предпросмотр" : "Oldindan ko'rish"}
                          className="h-[24px] px-2 bg-[#0E1014] hover:bg-[#1B1E25] text-[#98A0AC] hover:text-[#F1F3F5] border-r border-[#23252A] flex items-center justify-center cursor-pointer"
                        >
                          <Eye className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPromptDrawer(block)}
                          title="Design Prompt"
                          className="h-[24px] px-2 bg-[#0E1014] hover:bg-[#1B1E25] text-[#98A0AC] hover:text-[#F1F3F5] flex items-center justify-center cursor-pointer"
                        >
                          <FileCode2 className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : null}

          {/* NameThatUI Patterns & Name That Vibe Catalog */}
          {catalogSource === "all" || catalogSource === "namethatui" ? (
            <>
              <div className="px-3 py-2 border-b border-[#23252A] bg-[#0D0E12] flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[9px] uppercase tracking-[0.08em] text-[#6EE7B7]">
                  NameThatUI Patterns
                </span>
                <span className="font-mono-tech text-[9px] text-[#656D79]">
                  {COMPONENTS_NAMETHATUI_BLUEPRINTS.length}
                </span>
              </div>
              <div className="flex flex-col">
                {COMPONENTS_NAMETHATUI_BLUEPRINTS.map((block) => (
                  <div
                    key={block.id}
                    draggable
                    data-testid={`block-namethatui-${block.id}`}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/sitecraft-chrome-id", block.id);
                      e.dataTransfer.effectAllowed = "copy";
                      onChromeDragStart(block);
                    }}
                    onDragEnd={onChromeDragEnd}
                    className="border-b border-[#23252A] bg-[#111215] hover:bg-[#14161B] transition-colors flex flex-col cursor-grab active:cursor-grabbing"
                  >
                    <ChromeMiniPreview block={block} />
                    <div className="p-2.5 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[9px] px-1.5 py-0.5 bg-[#10B981]/15 border border-[#10B981]/40 text-[#6EE7B7] uppercase">
                          NAMETHATUI
                        </span>
                        <span className="font-mono-tech text-[9px] text-[#656D79] uppercase truncate">
                          {block.category}
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-[#F1F3F5] truncate">
                        {block.name}
                      </div>
                      <div className="grid grid-cols-[1fr_auto_auto] border border-[#23252A] mt-0.5">
                        <button
                          type="button"
                          onClick={() => addChromeBlock(block)}
                          className="h-[24px] px-2 bg-[#2563EB]/15 hover:bg-[#2563EB] text-[#F1F3F5] text-[10px] font-medium flex items-center justify-center gap-1 border-r border-[#23252A] cursor-pointer transition-colors"
                        >
                          <Plus className="w-3 h-3" strokeWidth={2} />
                          {uiLocale === "ru" ? "На холст" : "Qo'shish"}
                        </button>
                        <button
                          type="button"
                          data-testid={`preview-namethatui-${block.id}`}
                          onClick={() =>
                            onOpenPreview({
                              kind: "catalog",
                              block,
                              sourceTag: "NAMETHATUI",
                            })
                          }
                          title={uiLocale === "ru" ? "Предпросмотр" : "Oldindan ko'rish"}
                          className="h-[24px] px-2 bg-[#0E1014] hover:bg-[#1B1E25] text-[#98A0AC] hover:text-[#F1F3F5] border-r border-[#23252A] flex items-center justify-center cursor-pointer"
                        >
                          <Eye className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPromptDrawer(block)}
                          title="Design Prompt"
                          className="h-[24px] px-2 bg-[#0E1014] hover:bg-[#1B1E25] text-[#98A0AC] hover:text-[#F1F3F5] flex items-center justify-center cursor-pointer"
                        >
                          <FileCode2 className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : null}

          {/* Built-in 21ar/open-ui ready-to-insert sections catalog */}
          {catalogSource === "all" || catalogSource === "openui" ? (
            <>
              <div className="px-3 py-2 border-b border-[#23252A] bg-[#0D0E12] flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[9px] uppercase tracking-[0.08em] text-[#60A5FA]">
                  21ar/open-ui Catalog
                </span>
                <span className="font-mono-tech text-[9px] text-[#656D79]">
                  {OPEN_UI_CUSTOM_BLUEPRINTS.length}
                </span>
              </div>
              <div className="flex flex-col">
                {OPEN_UI_CUSTOM_BLUEPRINTS.map((block) => (
                  <div
                    key={block.id}
                    draggable
                    data-testid={`openui-blueprint-${block.id}`}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/sitecraft-chrome-id", block.id);
                      e.dataTransfer.effectAllowed = "copy";
                      onChromeDragStart(block);
                    }}
                    onDragEnd={onChromeDragEnd}
                    className="border-b border-[#23252A] bg-[#111215] hover:bg-[#14161B] transition-colors flex flex-col cursor-grab active:cursor-grabbing"
                  >
                    <ChromeMiniPreview block={block} />
                    <div className="p-2.5 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[9px] px-1.5 py-0.5 bg-[#1B1E25] border border-[#2A2E37] text-[#E5E7EB] uppercase">
                          {block.category}
                        </span>
                        <span className="font-mono-tech text-[9px] text-[#656D79] truncate">
                          {block.domain}
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-[#F1F3F5] truncate">
                        {block.name}
                      </div>
                      <div className="grid grid-cols-[1fr_auto_auto] border border-[#23252A] mt-0.5">
                        <button
                          type="button"
                          onClick={() => addChromeBlock(block)}
                          className="h-[24px] px-2 bg-[#2563EB]/15 hover:bg-[#2563EB] text-[#F1F3F5] text-[10px] font-medium flex items-center justify-center gap-1 border-r border-[#23252A] cursor-pointer transition-colors"
                        >
                          <Plus className="w-3 h-3" strokeWidth={2} />
                          {uiLocale === "ru" ? "На холст" : "Qo'shish"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenPreview({
                              kind: "catalog",
                              block,
                              sourceTag: "OPEN-UI",
                            })
                          }
                          title={uiLocale === "ru" ? "Предпросмотр" : "Oldindan ko'rish"}
                          className="h-[24px] px-2 bg-[#0E1014] hover:bg-[#1B1E25] text-[#98A0AC] hover:text-[#F1F3F5] border-r border-[#23252A] flex items-center justify-center cursor-pointer"
                        >
                          <Eye className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPromptDrawer(block)}
                          title="Open UI Design Prompt"
                          className="h-[24px] px-2 bg-[#0E1014] hover:bg-[#1B1E25] text-[#98A0AC] hover:text-[#F1F3F5] flex items-center justify-center cursor-pointer"
                        >
                          <FileCode2 className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      {activeTab === "cms" ? (
        <div className="flex flex-col">
          <div className="px-3 py-2 border-b border-[#23252A] flex items-center justify-between gap-2">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F1F3F5] flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#2563EB]" strokeWidth={1.5} />
              {t.left.cmsTitle}
            </span>
            <button
              type="button"
              onClick={() => setActiveTab("blocks")}
              title="Back to builder"
              className="h-[22px] px-1.5 border border-[#23252A] hover:border-[#2563EB] font-mono-tech text-[9px] text-[#98A0AC] hover:text-[#F1F3F5] flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-2.5 h-2.5" strokeWidth={1.5} />
              UI
            </button>
          </div>

          {/* CMS Mode Switch: Articles vs Products (UZS) */}
          <div className="grid grid-cols-2 border-b border-[#23252A]">
            <button
              type="button"
              data-testid="cms-mode-articles"
              onClick={() => setCmsMode("articles")}
              className={`h-[28px] font-mono-tech text-[9px] uppercase border-r border-[#23252A] cursor-pointer ${
                project.cmsMode === "articles"
                  ? "bg-[#2563EB]/20 text-[#F1F3F5]"
                  : "bg-[#0E1014] text-[#656D79] hover:text-[#E5E7EB]"
              }`}
            >
              {uiLocale === "ru" ? "Статьи" : "Maqolalar"}
            </button>
            <button
              type="button"
              data-testid="cms-mode-products"
              onClick={() => setCmsMode("products")}
              className={`h-[28px] font-mono-tech text-[9px] uppercase cursor-pointer ${
                project.cmsMode === "products"
                  ? "bg-[#2563EB]/20 text-[#F1F3F5]"
                  : "bg-[#0E1014] text-[#656D79] hover:text-[#E5E7EB]"
              }`}
            >
              {uiLocale === "ru" ? "Товары UZS" : "Tovarlar UZS"}
            </button>
          </div>

          {/* Categories header */}
          <div className="px-3 py-2 border-b border-[#23252A] bg-[#0F1013] flex items-center justify-between gap-2">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#E5E7EB]">
              {uiLocale === "ru" ? "Категории" : "Toifalar"} ({project.categories.length})
            </span>
            {project.categories.length > 0 ? (
              <button
                type="button"
                data-testid="cms-cat-ai-translate-btn"
                disabled={translatingCats}
                onClick={async () => {
                  const from = contentLocale;
                  const to = contentLocale === "ru" ? "uz" : "ru";
                  const fields: Record<string, string> = {};
                  for (const cat of project.categories) {
                    if (cat.name[from]?.trim()) {
                      fields[`cat.${cat.id}`] = cat.name[from];
                    }
                  }
                  if (Object.keys(fields).length === 0) return;
                  setTranslatingCats(true);
                  try {
                    const res = await requestAiTranslation(fields, from, to);
                    applyCategoriesTranslation(to, res.translated);
                  } finally {
                    setTranslatingCats(false);
                  }
                }}
                className="h-[20px] px-1.5 border border-[#2563EB]/50 bg-[#2563EB]/15 hover:bg-[#2563EB] text-[#F1F3F5] font-mono-tech text-[8px] uppercase flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {translatingCats ? (
                  <Loader2 className="w-2.5 h-2.5 animate-spin" strokeWidth={2} />
                ) : (
                  <Languages className="w-2.5 h-2.5" strokeWidth={1.75} />
                )}
                <span>
                  {contentLocale.toUpperCase()} -&gt;{" "}
                  {(contentLocale === "ru" ? "uz" : "ru").toUpperCase()}
                </span>
              </button>
            ) : null}
          </div>

          {/* All items row */}
          <button
            type="button"
            onClick={() => onSelectCmsCategory("all")}
            className={`h-[32px] px-3 border-b border-[#23252A] flex items-center justify-between text-left cursor-pointer ${
              selectedCmsCategoryId === "all"
                ? "bg-[#2563EB]/15 text-[#F1F3F5] shadow-[inset_2px_0_0_#2563EB]"
                : "text-[#C9CFD8] hover:bg-[#16181D]"
            }`}
          >
            <span className="text-[11px] font-medium">
              {uiLocale === "ru" ? "Все записи" : "Barcha yozuvlar"}
            </span>
            <span className="font-mono-tech text-[9px] text-[#656D79]">
              {project.items.length}
            </span>
          </button>

          {/* Categories list */}
          <div className="flex flex-col">
            {project.categories.map((cat) => {
              const active = selectedCmsCategoryId === cat.id;
              const isEditing = editingCatId === cat.id;
              const count = project.items.filter(
                (it) => it.categoryId === cat.id
              ).length;

              if (isEditing) {
                return (
                  <div
                    key={cat.id}
                    className="p-2 border-b border-[#23252A] bg-[#0E1014] flex flex-col gap-1.5"
                  >
                    <input
                      type="text"
                      value={editCatRu}
                      onChange={(e) => setEditCatRu(e.target.value)}
                      placeholder="RU"
                      className="h-[24px] px-2 text-[11px] bg-[#16181D] border border-[#23252A] text-[#F1F3F5]"
                    />
                    <input
                      type="text"
                      value={editCatUz}
                      onChange={(e) => setEditCatUz(e.target.value)}
                      placeholder="UZ"
                      className="h-[24px] px-2 text-[11px] bg-[#16181D] border border-[#23252A] text-[#F1F3F5]"
                    />
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingCatId(null)}
                        className="h-[22px] px-2 border border-[#23252A] text-[10px] text-[#98A0AC] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateCmsCategory(cat.id, {
                            nameRu: editCatRu,
                            nameUz: editCatUz,
                          });
                          setEditingCatId(null);
                        }}
                        className="h-[22px] px-2 bg-[#2563EB] text-white text-[10px] flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" strokeWidth={2} />
                        OK
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={cat.id}
                  onClick={() => onSelectCmsCategory(cat.id)}
                  className={`px-3 py-2 border-b border-[#23252A] flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? "bg-[#2563EB]/15 text-[#F1F3F5] shadow-[inset_2px_0_0_#2563EB]"
                      : "text-[#C9CFD8] hover:bg-[#16181D]"
                  }`}
                >
                  <div className="min-w-0 flex flex-col">
                    <span className="text-[11px] font-medium truncate">
                      {cat.name[uiLocale]}
                    </span>
                    <span className="font-mono-tech text-[9px] text-[#656D79] truncate">
                      /{cat.slug} ({count})
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCatId(cat.id);
                        setEditCatRu(cat.name.ru);
                        setEditCatUz(cat.name.uz);
                      }}
                      className="p-0.5 text-[#656D79] hover:text-[#F1F3F5] cursor-pointer"
                      title="Rename"
                    >
                      <Pencil className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCmsCategory(cat.id);
                        if (selectedCmsCategoryId === cat.id) {
                          onSelectCmsCategory("all");
                        }
                      }}
                      className="p-0.5 text-[#656D79] hover:text-[#EF4444] cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add category form */}
          <div className="p-2.5 border-b border-[#23252A] flex flex-col gap-1.5">
            <span className="font-mono-tech text-[9px] uppercase text-[#656D79]">
              {uiLocale === "ru" ? "Новая категория" : "Yangi toifa"}
            </span>
            <input
              type="text"
              data-testid="cms-cat-name-ru"
              value={catNameRu}
              onChange={(e) => setCatNameRu(e.target.value)}
              placeholder={uiLocale === "ru" ? "Название (RU)" : "Nomi (RU)"}
              className="h-[26px] px-2 bg-[#16181D] border border-[#23252A] text-[11px] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
            />
            <input
              type="text"
              data-testid="cms-cat-name-uz"
              value={catNameUz}
              onChange={(e) => setCatNameUz(e.target.value)}
              placeholder="Nomi (UZ)"
              className="h-[26px] px-2 bg-[#16181D] border border-[#23252A] text-[11px] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                data-testid="cms-cat-slug"
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                placeholder="slug"
                className="flex-1 min-w-0 h-[26px] px-2 font-mono-tech bg-[#16181D] border border-[#23252A] text-[10px] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="button"
                data-testid="cms-cat-add-btn"
                onClick={() => {
                  if (!catNameRu.trim() && !catNameUz.trim()) return;
                  addCmsCategory(catNameRu, catNameUz, catSlug);
                  setCatNameRu("");
                  setCatNameUz("");
                  setCatSlug("");
                }}
                className="h-[26px] px-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-medium flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3 h-3" strokeWidth={2} />
                {t.left.addPageBtn}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === "media" ? (
        <div className="flex flex-col">
          <div className="px-3 py-2 border-b border-[#23252A] font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F1F3F5] flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" strokeWidth={1.5} />
              {t.left.mediaTitle}
            </span>
            <span className="font-mono-tech text-[9px] text-[#656D79]">WEBP</span>
          </div>

          <div className="px-3 py-1.5 border-b border-[#23252A] bg-[#0F1013] font-mono-tech text-[9px] text-[#98A0AC]">
            MAX 10MB {"//"} AUTO-RESIZE 1600PX
          </div>

          <div className="p-3 border-b border-[#23252A]">
            <ImageUploader
              value={pickedMediaUrl}
              onChange={(url) => setPickedMediaUrl(url)}
              locale={uiLocale}
              testIdPrefix="sidebar-media"
            />
          </div>

          {pickedMediaUrl && selectedBlockId ? (
            <div className="p-3 border-b border-[#23252A] flex flex-col gap-1.5">
              <span className="font-mono-tech text-[9px] uppercase text-[#656D79]">
                {uiLocale === "ru"
                  ? "Применить к выбранному блоку"
                  : "Tanlangan blokka qo'llash"}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    updateBlockMedia(selectedBlockId, {
                      imageUrl: pickedMediaUrl,
                    })
                  }
                  className="h-[26px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10px] font-medium cursor-pointer"
                >
                  {uiLocale === "ru" ? "В фото Hero" : "Hero rasmiga"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateBlockStyle(selectedBlockId, breakpoint, {
                      bgImage: pickedMediaUrl,
                    })
                  }
                  className="h-[26px] border border-[#2F333A] bg-[#16181D] hover:border-[#2563EB] text-[#F1F3F5] text-[10px] font-medium cursor-pointer"
                >
                  {uiLocale === "ru" ? "На фон секции" : "Seksiya foniga"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </aside>
  );
}
