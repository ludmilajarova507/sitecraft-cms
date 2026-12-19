"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronDown,
  FileCode2,
  Languages,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import {
  collectBlockFields,
  requestAiTranslation,
} from "@/lib/ai-translate-client";
import {
  BORDER_KEYS,
  COLOR_KEYS,
  GRADIENT_PRESETS,
  LAYOUT_KEYS,
  SPACING_KEYS,
  TYPO_KEYS,
  isPropertyOverridden,
  isSectionModified,
  resolveEffectiveStyle,
} from "@/lib/default-styles";
import { STUDIO_I18N } from "@/lib/i18n-studio";
import { useProjectStore } from "@/store/useProjectStore";
import { ImageUploader } from "./ImageUploader";
import type {
  AlignX,
  AlignY,
  BlockStyleKey,
  CustomChromeBlock,
  HeadingFontChoice,
  MediaPosition,
  SectionTheme,
  ShadowPreset,
} from "@/types/project";

interface AccordionProps {
  title: string;
  modified: boolean;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function Accordion({
  title,
  modified,
  defaultOpen = true,
  children,
}: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#23252A]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full h-[32px] px-3 bg-[#14161B] hover:bg-[#191C22] flex items-center justify-between text-left cursor-pointer border-b border-[#23252A]"
      >
        <div className="flex items-center gap-2">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              modified ? "bg-[#2563EB]" : "bg-[#2F333A]"
            }`}
          />
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.07em] text-[#E5E7EB]">
            {title}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#98A0AC] transition-transform ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.5}
        />
      </button>
      {open ? <div className="flex flex-col">{children}</div> : null}
    </div>
  );
}

interface SliderCellProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  presets?: number[];
  presetLabels?: string[];
  overridden?: boolean;
  onReset?: () => void;
  onChange: (next: number) => void;
  onInspectStart?: () => void;
  onInspectEnd?: () => void;
  testId?: string;
}

function SliderCell({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  presets,
  presetLabels,
  overridden,
  onReset,
  onChange,
  onInspectStart,
  onInspectEnd,
  testId,
}: SliderCellProps) {
  return (
    <div
      className="px-3 py-2 border-b border-[#23252A] last:border-b-0 flex flex-col gap-1.5"
      onMouseEnter={onInspectStart}
      onMouseLeave={onInspectEnd}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {overridden ? (
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0"
              title="Overridden"
            />
          ) : null}
          <span className="text-[11px] text-[#B6BDC8] truncate">{label}</span>
          {overridden && onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="text-[#656D79] hover:text-[#F1F3F5] cursor-pointer"
              title="Reset to Desktop"
            >
              <X className="w-2.5 h-2.5" strokeWidth={2} />
            </button>
          ) : null}
        </div>
        <div className="flex items-center border border-[#23252A] bg-[#0E1014]">
          <input
            type="number"
            data-testid={testId}
            value={value}
            min={min}
            max={max}
            step={step}
            onFocus={onInspectStart}
            onChange={(e) => {
              onInspectStart?.();
              const parsed = Number(e.target.value);
              if (!Number.isNaN(parsed)) {
                onChange(Math.max(min, Math.min(max, parsed)));
              }
            }}
            className="w-[46px] h-[22px] px-1 text-right font-mono-tech text-[10px] text-[#F1F3F5] bg-transparent focus:outline-none"
          />
          <span className="font-mono-tech text-[9px] text-[#656D79] px-1 border-l border-[#23252A]">
            {unit}
          </span>
        </div>
      </div>

      <input
        type="range"
        className="studio-slider w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={onInspectStart}
        onPointerUp={onInspectEnd}
        onChange={(e) => {
          onInspectStart?.();
          onChange(Number(e.target.value));
        }}
      />

      {presets && presets.length > 0 ? (
        <div className="grid grid-flow-col auto-cols-fr border border-[#23252A]">
          {presets.map((p, idx) => {
            const active = value === p;
            const pLabel = presetLabels?.[idx] ?? String(p);
            return (
              <button
                key={p}
                type="button"
                onClick={() => {
                  onInspectStart?.();
                  onChange(p);
                  onInspectEnd?.();
                }}
                className={`h-[19px] font-mono-tech text-[9px] border-r last:border-r-0 border-[#23252A] cursor-pointer transition-colors ${
                  active
                    ? "bg-[#2563EB]/20 text-[#F1F3F5]"
                    : "bg-[#0E1014] text-[#656D79] hover:text-[#E5E7EB]"
                }`}
              >
                {pLabel}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

interface ColorCellProps {
  label: string;
  value: string;
  placeholder?: string;
  overridden?: boolean;
  onReset?: () => void;
  onChange: (next: string) => void;
  onInspectStart?: () => void;
  onInspectEnd?: () => void;
}

function ColorCell({
  label,
  value,
  placeholder = "auto",
  overridden,
  onReset,
  onChange,
  onInspectStart,
  onInspectEnd,
}: ColorCellProps) {
  return (
    <div
      className="px-3 py-2 border-b border-[#23252A] flex items-center justify-between gap-2"
      onMouseEnter={onInspectStart}
      onMouseLeave={onInspectEnd}
    >
      <div className="flex items-center gap-1.5 min-w-0">
        {overridden ? (
          <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0" />
        ) : null}
        <span className="text-[11px] text-[#B6BDC8] truncate">{label}</span>
        {overridden && onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="text-[#656D79] hover:text-[#F1F3F5] cursor-pointer"
          >
            <X className="w-2.5 h-2.5" strokeWidth={2} />
          </button>
        ) : null}
      </div>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          value={value && value.startsWith("#") ? value : "#2563eb"}
          onChange={(e) => {
            onInspectStart?.();
            onChange(e.target.value);
          }}
          className="w-[22px] h-[22px] bg-transparent border border-[#2F333A] cursor-pointer"
        />
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          onFocus={onInspectStart}
          onChange={(e) => {
            onInspectStart?.();
            onChange(e.target.value);
          }}
          className="w-[74px] h-[22px] px-1.5 font-mono-tech text-[10px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
        />
      </div>
    </div>
  );
}

export function RightInspector({
  onOpenPromptDrawer,
}: {
  onOpenPromptDrawer?: (block: CustomChromeBlock) => void;
}) {
  const project = useProjectStore((s) => s.project);
  const selectedBlockId = useProjectStore((s) => s.selectedBlockId);
  const breakpoint = useProjectStore((s) => s.breakpoint);
  const contentLocale = useProjectStore((s) => s.contentLocale);
  const uiLocale = useProjectStore((s) => s.uiLocale);
  const inspectorTab = useProjectStore((s) => s.inspectorTab);

  const setInspectorTab = useProjectStore((s) => s.setInspectorTab);
  const updateBlockStyle = useProjectStore((s) => s.updateBlockStyle);
  const resetBlockStyleProperty = useProjectStore(
    (s) => s.resetBlockStyleProperty
  );
  const resetAllBlockStyles = useProjectStore((s) => s.resetAllBlockStyles);
  const updateBlockContent = useProjectStore((s) => s.updateBlockContent);
  const updateBlockCardItem = useProjectStore((s) => s.updateBlockCardItem);
  const addBlockCardItem = useProjectStore((s) => s.addBlockCardItem);
  const removeBlockCardItem = useProjectStore((s) => s.removeBlockCardItem);
  const updateBlockMedia = useProjectStore((s) => s.updateBlockMedia);
  const updateBlockCmsConfig = useProjectStore((s) => s.updateBlockCmsConfig);
  const updateChromeBlockField = useProjectStore((s) => s.updateChromeBlockField);
  const toggleChromeAdaptTheme = useProjectStore((s) => s.toggleChromeAdaptTheme);
  const applyBlockTranslation = useProjectStore((s) => s.applyBlockTranslation);
  const setActiveInspectStyleKey = useProjectStore(
    (s) => s.setActiveInspectStyleKey
  );

  const inspectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (inspectTimerRef.current) clearTimeout(inspectTimerRef.current);
      setActiveInspectStyleKey(null);
    };
  }, [setActiveInspectStyleKey]);

  const startInspect = (key: BlockStyleKey) => {
    if (inspectTimerRef.current) {
      clearTimeout(inspectTimerRef.current);
      inspectTimerRef.current = null;
    }
    setActiveInspectStyleKey(key);
  };

  const endInspect = () => {
    if (inspectTimerRef.current) clearTimeout(inspectTimerRef.current);
    inspectTimerRef.current = setTimeout(() => {
      setActiveInspectStyleKey(null);
    }, 1100);
  };

  const [translatingBlock, setTranslatingBlock] = useState(false);
  const [blockTranslateStatus, setBlockTranslateStatus] = useState<string | null>(
    null
  );

  const t = STUDIO_I18N[uiLocale].inspector;
  const activePage = project.pages.find((p) => p.id === project.activePageId);
  const block = activePage?.blocks.find((b) => b.id === selectedBlockId) ?? null;

  if (!block) {
    return (
      <aside
        data-testid="inspector-scroll-container"
        className="w-[336px] shrink-0 h-full overflow-y-auto overscroll-contain studio-scroll bg-[#111215] border-l border-[#23252A] flex items-center justify-center p-6 text-center text-[12px] text-[#656D79]"
      >
        {t.noSelection}
      </aside>
    );
  }

  const eff = resolveEffectiveStyle(block.styles, breakpoint);
  const ov = (key: BlockStyleKey) =>
    isPropertyOverridden(block.styles, breakpoint, key);
  const resetKey = (key: BlockStyleKey) =>
    resetBlockStyleProperty(block.id, breakpoint, key);
  const setStyle = (patch: Partial<typeof eff>) =>
    updateBlockStyle(block.id, breakpoint, patch);

  const bpLabel =
    breakpoint === "desktop"
      ? "DESKTOP 1280px"
      : breakpoint === "tablet"
        ? "TABLET <= 1024px"
        : "MOBILE <= 768px";

  const content = block.content[contentLocale] ?? block.content.ru;
  const targetLocale = contentLocale === "ru" ? "uz" : "ru";

  const handleTranslateBlock = async () => {
    const fields = collectBlockFields(block, contentLocale);
    if (Object.keys(fields).length === 0) return;
    setTranslatingBlock(true);
    setBlockTranslateStatus(null);
    try {
      const res = await requestAiTranslation(fields, contentLocale, targetLocale);
      applyBlockTranslation(block.id, targetLocale, res.translated);
      const tag = res.provider === "fallback" ? "LOCAL" : res.provider.toUpperCase();
      setBlockTranslateStatus(`${targetLocale.toUpperCase()} (${tag})`);
      setTimeout(() => setBlockTranslateStatus(null), 3200);
    } catch {
      setBlockTranslateStatus("ERROR");
      setTimeout(() => setBlockTranslateStatus(null), 2600);
    } finally {
      setTranslatingBlock(false);
    }
  };

  return (
    <aside
      data-testid="inspector-scroll-container"
      className="w-[336px] shrink-0 h-full overflow-y-auto overscroll-contain studio-scroll bg-[#111215] border-l border-[#23252A] flex flex-col select-none"
    >
      {/* Top tab strip: Design | Content */}
      <div className="h-[34px] shrink-0 grid grid-cols-2 border-b border-[#23252A]">
        {(["design", "content"] as const).map((tab) => {
          const active = inspectorTab === tab;
          return (
            <button
              key={tab}
              type="button"
              data-testid={`inspector-tab-${tab}`}
              onClick={() => setInspectorTab(tab)}
              className={`font-mono-tech text-[10px] uppercase tracking-[0.08em] border-r last:border-r-0 border-[#23252A] cursor-pointer transition-colors ${
                active
                  ? "bg-[#2563EB]/15 text-[#F1F3F5] shadow-[inset_0_-2px_0_#2563EB]"
                  : "text-[#98A0AC] hover:bg-[#16181D]"
              }`}
            >
              {tab === "design" ? t.designTab : t.contentTab}
            </button>
          );
        })}
      </div>

      {/* Selected block meta + breakpoint indicator */}
      <div className="px-3 py-2 border-b border-[#23252A] bg-[#0D0E12] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-[#F1F3F5] truncate">
            {t.blockNames[block.type]}
          </div>
          <div
            data-testid="inspector-bp-badge"
            className="font-mono-tech text-[9px] text-[#2563EB] flex items-center gap-1.5 mt-0.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
            <span>
              {t.bpEditing}: {bpLabel}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => resetAllBlockStyles(block.id)}
          className="h-[24px] px-2 border border-[#23252A] hover:border-[#2563EB] text-[10px] text-[#98A0AC] hover:text-[#F1F3F5] flex items-center gap-1 cursor-pointer shrink-0"
          title={t.resetAll}
        >
          <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
          <span>{uiLocale === "ru" ? "Сброс" : "Tiklash"}</span>
        </button>
      </div>

      {/* Chrome-specific brand adaptation bar */}
      {block.type === "chrome-custom" && block.chrome ? (
        <div className="px-3 py-2 border-b border-[#23252A] bg-[#131722] flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tech text-[9px] uppercase text-[#98A0AC] truncate">
              {block.chrome.domain} {"//"} {block.chrome.category}
            </span>
            {onOpenPromptDrawer ? (
              <button
                type="button"
                onClick={() =>
                  block.chrome &&
                  onOpenPromptDrawer({
                    id: block.chrome.customBlockId,
                    name: block.chrome.name,
                    category: block.chrome.category as CustomChromeBlock["category"],
                    sourceUrl: block.chrome.sourceUrl,
                    domain: block.chrome.domain,
                    html: block.chrome.html,
                    compiledCss: block.chrome.compiledCss,
                    designPrompt: block.chrome.designPrompt,
                    fields: block.chrome.fields,
                    createdAt: "",
                  })
                }
                className="h-[20px] px-1.5 border border-[#2A3347] hover:border-[#2563EB] font-mono-tech text-[9px] text-[#E5E7EB] flex items-center gap-1 cursor-pointer shrink-0"
              >
                <FileCode2 className="w-2.5 h-2.5" strokeWidth={1.5} />
                Prompt
              </button>
            ) : null}
          </div>
          <label className="flex items-center justify-between gap-2 cursor-pointer">
            <span className="text-[11px] font-medium text-[#E5E7EB]">
              {uiLocale === "ru"
                ? "Адаптировать под палитру сайта"
                : "Sayt palitrasiga moslashtirish"}
            </span>
            <input
              type="checkbox"
              data-testid="chrome-adapt-theme-toggle"
              checked={block.chrome.adaptToTheme}
              onChange={(e) =>
                toggleChromeAdaptTheme(block.id, e.target.checked)
              }
              className="accent-[#2563EB] w-3.5 h-3.5 cursor-pointer"
            />
          </label>
        </div>
      ) : null}

      {inspectorTab === "design" ? (
        <div className="flex flex-col">
          {/* 1. Layout & dimensions */}
          <Accordion
            title={t.sections.layout}
            modified={isSectionModified(block.styles, block.type, breakpoint, LAYOUT_KEYS)}
            defaultOpen
          >
            <SliderCell
              label={t.fields.widthPercent}
              value={eff.widthPercent}
              min={40}
              max={100}
              unit="%"
              presets={[60, 75, 85, 100]}
              overridden={ov("widthPercent")}
              onReset={() => resetKey("widthPercent")}
              onInspectStart={() => startInspect("widthPercent")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ widthPercent: v })}
              testId="style-width-input"
            />
            <SliderCell
              label={t.fields.containerMaxWidth}
              value={eff.containerMaxWidth}
              min={640}
              max={1440}
              step={20}
              unit="px"
              presets={[760, 960, 1200, 1400]}
              overridden={ov("containerMaxWidth")}
              onReset={() => resetKey("containerMaxWidth")}
              onInspectStart={() => startInspect("containerMaxWidth")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ containerMaxWidth: v })}
            />
            <SliderCell
              label={t.fields.minHeight}
              value={eff.minHeight}
              min={0}
              max={900}
              step={20}
              unit="px"
              presets={[0, 280, 460, 620]}
              presetLabels={["AUTO", "280", "460", "620"]}
              overridden={ov("minHeight")}
              onReset={() => resetKey("minHeight")}
              onInspectStart={() => startInspect("minHeight")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ minHeight: v })}
              testId="style-minheight-input"
            />

            {/* Align X */}
            <div
              className="px-3 py-2 border-b border-[#23252A] flex items-center justify-between gap-2"
              onMouseEnter={() => startInspect("alignX")}
              onMouseLeave={endInspect}
            >
              <div className="flex items-center gap-1.5">
                {ov("alignX") ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                ) : null}
                <span className="text-[11px] text-[#B6BDC8]">{t.fields.alignX}</span>
              </div>
              <div className="grid grid-cols-3 border border-[#23252A]">
                {(
                  [
                    { id: "left", icon: AlignLeft },
                    { id: "center", icon: AlignCenter },
                    { id: "right", icon: AlignRight },
                  ] as Array<{ id: AlignX; icon: typeof AlignLeft }>
                ).map((a) => {
                  const Icon = a.icon;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      data-testid={`align-x-${a.id}`}
                      onClick={() => {
                        startInspect("alignX");
                        setStyle({ alignX: a.id });
                        endInspect();
                      }}
                      className={`w-[30px] h-[24px] flex items-center justify-center border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                        eff.alignX === a.id
                          ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                          : "bg-[#0E1014] text-[#656D79] hover:text-[#F1F3F5]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Align Y */}
            <div
              className="px-3 py-2 border-b border-[#23252A] flex items-center justify-between gap-2"
              onMouseEnter={() => startInspect("alignY")}
              onMouseLeave={endInspect}
            >
              <span className="text-[11px] text-[#B6BDC8]">{t.fields.alignY}</span>
              <div className="grid grid-cols-3 border border-[#23252A]">
                {(["top", "center", "bottom"] as AlignY[]).map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => {
                      startInspect("alignY");
                      setStyle({ alignY: y });
                      endInspect();
                    }}
                    className={`px-2 h-[24px] font-mono-tech text-[9px] uppercase border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                      eff.alignY === y
                        ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                        : "bg-[#0E1014] text-[#656D79] hover:text-[#F1F3F5]"
                    }`}
                  >
                    {y}
                  </button>
                ))}
              </div>
            </div>

            {/* Media position */}
            <div
              className="px-3 py-2 border-b border-[#23252A] flex flex-col gap-1.5"
              onMouseEnter={() => startInspect("mediaPosition")}
              onMouseLeave={endInspect}
            >
              <span className="text-[11px] text-[#B6BDC8]">{t.fields.mediaPosition}</span>
              <div className="grid grid-cols-3 border border-[#23252A]">
                {(
                  [
                    { id: "text-left", label: uiLocale === "ru" ? "Текст слева" : "Matn chap" },
                    { id: "media-left", label: uiLocale === "ru" ? "Медиа слева" : "Media chap" },
                    { id: "column", label: uiLocale === "ru" ? "Столбцом" : "Ustunda" },
                  ] as Array<{ id: MediaPosition; label: string }>
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      startInspect("mediaPosition");
                      setStyle({ mediaPosition: m.id });
                      endInspect();
                    }}
                    className={`h-[24px] text-[10px] border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                      eff.mediaPosition === m.id
                        ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                        : "bg-[#0E1014] text-[#98A0AC] hover:text-[#F1F3F5]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Columns 1–4 & Gap */}
            <div
              className="px-3 py-2 border-b border-[#23252A] flex items-center justify-between gap-2"
              onMouseEnter={() => startInspect("columns")}
              onMouseLeave={endInspect}
            >
              <span className="text-[11px] text-[#B6BDC8]">{t.fields.columns}</span>
              <div className="grid grid-cols-4 border border-[#23252A]">
                {[1, 2, 3, 4].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => {
                      startInspect("columns");
                      setStyle({ columns: col });
                      endInspect();
                    }}
                    className={`w-[28px] h-[24px] font-mono-tech text-[10px] border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                      eff.columns === col
                        ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                        : "bg-[#0E1014] text-[#656D79] hover:text-[#F1F3F5]"
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>

            <SliderCell
              label={t.fields.gap}
              value={eff.gap}
              min={0}
              max={64}
              step={2}
              unit="px"
              presets={[0, 12, 20, 32, 48]}
              overridden={ov("gap")}
              onReset={() => resetKey("gap")}
              onInspectStart={() => startInspect("gap")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ gap: v })}
            />
          </Accordion>

          {/* 2. Spacing */}
          <Accordion
            title={t.sections.spacing}
            modified={isSectionModified(block.styles, block.type, breakpoint, SPACING_KEYS)}
            defaultOpen={false}
          >
            <SliderCell
              label={t.fields.paddingTop}
              value={eff.paddingTop}
              min={0}
              max={160}
              step={4}
              unit="px"
              presets={[0, 24, 48, 80, 120]}
              presetLabels={["0", "S", "M", "L", "XL"]}
              overridden={ov("paddingTop")}
              onReset={() => resetKey("paddingTop")}
              onInspectStart={() => startInspect("paddingTop")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ paddingTop: v })}
            />
            <SliderCell
              label={t.fields.paddingBottom}
              value={eff.paddingBottom}
              min={0}
              max={160}
              step={4}
              unit="px"
              presets={[0, 24, 48, 80, 120]}
              presetLabels={["0", "S", "M", "L", "XL"]}
              overridden={ov("paddingBottom")}
              onReset={() => resetKey("paddingBottom")}
              onInspectStart={() => startInspect("paddingBottom")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ paddingBottom: v })}
            />
            <SliderCell
              label={t.fields.paddingX}
              value={eff.paddingX}
              min={0}
              max={120}
              step={4}
              unit="px"
              presets={[0, 16, 28, 48, 72]}
              presetLabels={["0", "S", "M", "L", "XL"]}
              overridden={ov("paddingX")}
              onReset={() => resetKey("paddingX")}
              onInspectStart={() => startInspect("paddingX")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ paddingX: v })}
            />
            <SliderCell
              label={t.fields.marginTop}
              value={eff.marginTop}
              min={0}
              max={120}
              step={4}
              unit="px"
              presets={[0, 16, 32, 48, 72]}
              presetLabels={["0", "S", "M", "L", "XL"]}
              overridden={ov("marginTop")}
              onReset={() => resetKey("marginTop")}
              onInspectStart={() => startInspect("marginTop")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ marginTop: v })}
            />
            <SliderCell
              label={t.fields.marginBottom}
              value={eff.marginBottom}
              min={0}
              max={120}
              step={4}
              unit="px"
              presets={[0, 16, 32, 48, 72]}
              presetLabels={["0", "S", "M", "L", "XL"]}
              overridden={ov("marginBottom")}
              onReset={() => resetKey("marginBottom")}
              onInspectStart={() => startInspect("marginBottom")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ marginBottom: v })}
            />
          </Accordion>

          {/* 3. Radius, border, shadow, opacity */}
          <Accordion
            title={t.sections.borders}
            modified={isSectionModified(block.styles, block.type, breakpoint, BORDER_KEYS)}
            defaultOpen={false}
          >
            <SliderCell
              label={t.fields.blockRadius}
              value={eff.blockRadius}
              min={0}
              max={48}
              unit="px"
              presets={[0, 4, 12, 24, 36]}
              overridden={ov("blockRadius")}
              onReset={() => resetKey("blockRadius")}
              onInspectStart={() => startInspect("blockRadius")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ blockRadius: v })}
              testId="style-blockradius-input"
            />
            <SliderCell
              label={t.fields.cardRadius}
              value={eff.cardRadius}
              min={0}
              max={32}
              unit="px"
              presets={[0, 4, 8, 16, 24]}
              overridden={ov("cardRadius")}
              onReset={() => resetKey("cardRadius")}
              onInspectStart={() => startInspect("cardRadius")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ cardRadius: v })}
            />
            <SliderCell
              label={t.fields.buttonRadius}
              value={eff.buttonRadius}
              min={0}
              max={99}
              unit="px"
              presets={[0, 4, 8, 16, 99]}
              presetLabels={["0", "4", "8", "16", "PILL"]}
              overridden={ov("buttonRadius")}
              onReset={() => resetKey("buttonRadius")}
              onInspectStart={() => startInspect("buttonRadius")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ buttonRadius: v })}
            />
            <SliderCell
              label={t.fields.borderWidth}
              value={eff.borderWidth}
              min={0}
              max={6}
              unit="px"
              presets={[0, 1, 2, 3, 4]}
              overridden={ov("borderWidth")}
              onReset={() => resetKey("borderWidth")}
              onInspectStart={() => startInspect("borderWidth")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ borderWidth: v })}
            />
            <ColorCell
              label={t.fields.borderColor}
              value={eff.borderColor}
              overridden={ov("borderColor")}
              onReset={() => resetKey("borderColor")}
              onInspectStart={() => startInspect("borderColor")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ borderColor: v })}
            />
            <div
              className="px-3 py-2 border-b border-[#23252A] flex flex-col gap-1.5"
              onMouseEnter={() => startInspect("shadow")}
              onMouseLeave={endInspect}
            >
              <span className="text-[11px] text-[#B6BDC8]">{t.fields.shadow}</span>
              <div className="grid grid-cols-5 border border-[#23252A]">
                {(["none", "s", "m", "l", "xl"] as ShadowPreset[]).map((sh) => (
                  <button
                    key={sh}
                    type="button"
                    onClick={() => {
                      startInspect("shadow");
                      setStyle({ shadow: sh });
                      endInspect();
                    }}
                    className={`h-[22px] font-mono-tech text-[9px] uppercase border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                      eff.shadow === sh
                        ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                        : "bg-[#0E1014] text-[#656D79] hover:text-[#F1F3F5]"
                    }`}
                  >
                    {sh === "none" ? "0" : sh}
                  </button>
                ))}
              </div>
            </div>
            <SliderCell
              label={t.fields.opacity}
              value={eff.opacity}
              min={10}
              max={100}
              unit="%"
              presets={[25, 50, 75, 100]}
              overridden={ov("opacity")}
              onReset={() => resetKey("opacity")}
              onInspectStart={() => startInspect("opacity")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ opacity: v })}
            />
          </Accordion>

          {/* 4. Background & colors */}
          <Accordion
            title={t.sections.colors}
            modified={isSectionModified(block.styles, block.type, breakpoint, COLOR_KEYS)}
            defaultOpen={false}
          >
            <div
              className="px-3 py-2 border-b border-[#23252A] flex flex-col gap-1.5"
              onMouseEnter={() => startInspect("sectionTheme")}
              onMouseLeave={endInspect}
            >
              <span className="text-[11px] text-[#B6BDC8]">
                {t.fields.sectionTheme}
              </span>
              <div className="grid grid-cols-5 border border-[#23252A]">
                {(["auto", "light", "muted", "dark", "accent"] as SectionTheme[]).map(
                  (th) => (
                    <button
                      key={th}
                      type="button"
                      onClick={() => {
                        startInspect("sectionTheme");
                        setStyle({ sectionTheme: th });
                        endInspect();
                      }}
                      className={`h-[22px] font-mono-tech text-[8px] uppercase border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                        eff.sectionTheme === th
                          ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                          : "bg-[#0E1014] text-[#656D79] hover:text-[#F1F3F5]"
                      }`}
                    >
                      {th}
                    </button>
                  )
                )}
              </div>
            </div>
            <ColorCell
              label={t.fields.bgColor}
              value={eff.bgColor}
              overridden={ov("bgColor")}
              onReset={() => resetKey("bgColor")}
              onInspectStart={() => startInspect("bgColor")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ bgColor: v })}
            />
            <div
              className="px-3 py-2 border-b border-[#23252A] flex flex-col gap-1.5"
              onMouseEnter={() => startInspect("bgGradient")}
              onMouseLeave={endInspect}
            >
              <span className="text-[11px] text-[#B6BDC8]">
                {t.fields.bgGradient}
              </span>
              <div className="grid grid-cols-5 border border-[#23252A]">
                {GRADIENT_PRESETS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      startInspect("bgGradient");
                      setStyle({ bgGradient: g.value });
                      endInspect();
                    }}
                    className={`h-[22px] text-[9px] border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                      eff.bgGradient === g.value
                        ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                        : "bg-[#0E1014] text-[#98A0AC] hover:text-[#F1F3F5]"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="px-3 py-2 border-b border-[#23252A]">
              <ImageUploader
                value={eff.bgImage}
                onChange={(url) => setStyle({ bgImage: url })}
                label={t.fields.bgImage}
                locale={uiLocale}
                testIdPrefix="bg-image"
                compact
              />
            </div>
            <SliderCell
              label={t.fields.bgOverlay}
              value={eff.bgOverlay}
              min={0}
              max={90}
              unit="%"
              presets={[0, 25, 45, 65, 85]}
              overridden={ov("bgOverlay")}
              onReset={() => resetKey("bgOverlay")}
              onInspectStart={() => startInspect("bgOverlay")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ bgOverlay: v })}
            />
            <ColorCell
              label={t.fields.textColor}
              value={eff.textColor}
              overridden={ov("textColor")}
              onReset={() => resetKey("textColor")}
              onInspectStart={() => startInspect("textColor")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ textColor: v })}
            />
            <ColorCell
              label={t.fields.accentColor}
              value={eff.accentColor}
              overridden={ov("accentColor")}
              onReset={() => resetKey("accentColor")}
              onInspectStart={() => startInspect("accentColor")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ accentColor: v })}
            />
          </Accordion>

          {/* 5. Typography */}
          <Accordion
            title={t.sections.typography}
            modified={isSectionModified(block.styles, block.type, breakpoint, TYPO_KEYS)}
            defaultOpen={false}
          >
            <div
              className="px-3 py-2 border-b border-[#23252A] flex flex-col gap-1.5"
              onMouseEnter={() => startInspect("headingFont")}
              onMouseLeave={endInspect}
            >
              <span className="text-[11px] text-[#B6BDC8]">
                {t.fields.headingFont}
              </span>
              <div className="grid grid-cols-4 border border-[#23252A]">
                {(["auto", "sans", "serif", "mono"] as HeadingFontChoice[]).map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => {
                        startInspect("headingFont");
                        setStyle({ headingFont: f });
                        endInspect();
                      }}
                      className={`h-[22px] font-mono-tech text-[9px] uppercase border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                        eff.headingFont === f
                          ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                          : "bg-[#0E1014] text-[#656D79] hover:text-[#F1F3F5]"
                      }`}
                    >
                      {f}
                    </button>
                  )
                )}
              </div>
            </div>
            <SliderCell
              label={t.fields.headingSize}
              value={eff.headingSize}
              min={16}
              max={84}
              unit="px"
              presets={[24, 32, 44, 56, 68]}
              overridden={ov("headingSize")}
              onReset={() => resetKey("headingSize")}
              onInspectStart={() => startInspect("headingSize")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ headingSize: v })}
            />
            <SliderCell
              label={t.fields.bodySize}
              value={eff.bodySize}
              min={12}
              max={24}
              unit="px"
              presets={[13, 15, 17, 19, 21]}
              overridden={ov("bodySize")}
              onReset={() => resetKey("bodySize")}
              onInspectStart={() => startInspect("bodySize")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ bodySize: v })}
            />
            <SliderCell
              label={t.fields.fontWeight}
              value={eff.fontWeight}
              min={400}
              max={800}
              step={100}
              unit="w"
              presets={[400, 500, 600, 700, 800]}
              overridden={ov("fontWeight")}
              onReset={() => resetKey("fontWeight")}
              onInspectStart={() => startInspect("fontWeight")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ fontWeight: v })}
            />
            <SliderCell
              label={t.fields.lineHeight}
              value={eff.lineHeight}
              min={1.0}
              max={2.0}
              step={0.05}
              unit="lh"
              presets={[1.2, 1.4, 1.5, 1.65, 1.8]}
              overridden={ov("lineHeight")}
              onReset={() => resetKey("lineHeight")}
              onInspectStart={() => startInspect("lineHeight")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ lineHeight: v })}
            />
            <SliderCell
              label={t.fields.letterSpacing}
              value={eff.letterSpacing}
              min={-0.06}
              max={0.14}
              step={0.01}
              unit="em"
              presets={[-0.04, -0.02, 0, 0.04, 0.08]}
              overridden={ov("letterSpacing")}
              onReset={() => resetKey("letterSpacing")}
              onInspectStart={() => startInspect("letterSpacing")}
              onInspectEnd={endInspect}
              onChange={(v) => setStyle({ letterSpacing: v })}
            />
          </Accordion>
        </div>
      ) : (
        /* Content Tab */
        <div className="flex flex-col">
          <div className="px-3 py-2 border-b border-[#23252A] bg-[#14161B] flex items-center justify-between gap-2">
            <span className="font-mono-tech text-[10px] text-[#98A0AC] uppercase">
              LOCALE: <span className="text-[#F1F3F5]">{contentLocale.toUpperCase()}</span>
            </span>
            <button
              type="button"
              data-testid="ai-translate-block-btn"
              disabled={translatingBlock}
              onClick={() => void handleTranslateBlock()}
              className="h-[22px] px-2 border border-[#2563EB]/60 bg-[#2563EB]/15 hover:bg-[#2563EB] text-[#F1F3F5] font-mono-tech text-[9px] uppercase flex items-center gap-1 cursor-pointer disabled:opacity-50 transition-colors"
            >
              {translatingBlock ? (
                <Loader2 className="w-2.5 h-2.5 animate-spin" strokeWidth={2} />
              ) : (
                <Languages className="w-2.5 h-2.5" strokeWidth={1.75} />
              )}
              <span>
                {blockTranslateStatus
                  ? blockTranslateStatus
                  : uiLocale === "ru"
                    ? `ИИ ${contentLocale.toUpperCase()}->${targetLocale.toUpperCase()}`
                    : `AI ${contentLocale.toUpperCase()}->${targetLocale.toUpperCase()}`}
              </span>
            </button>
          </div>

          {block.type === "chrome-custom" && block.chrome ? (
            <div className="flex flex-col">
              {Array.from(
                new Set([
                  ...Object.keys(block.chrome.fields.ru ?? {}),
                  ...Object.keys(block.chrome.fields.uz ?? {}),
                ])
              ).map((fieldKey) => {
                const value = block.chrome?.fields[contentLocale]?.[fieldKey] ?? "";
                const missing = !value.trim();
                const isLong = value.length > 70;
                return (
                  <div
                    key={fieldKey}
                    className="px-3 py-2 border-b border-[#23252A] flex flex-col gap-1"
                  >
                    <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC] flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          missing ? "bg-[#F59E0B]" : "bg-[#22C55E]"
                        }`}
                      />
                      <span>{fieldKey}</span>
                    </label>
                    {isLong ? (
                      <textarea
                        rows={3}
                        data-testid={`chrome-field-${fieldKey}`}
                        value={value}
                        onChange={(e) =>
                          updateChromeBlockField(
                            block.id,
                            contentLocale,
                            fieldKey,
                            e.target.value
                          )
                        }
                        className="p-2 text-[11px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB] resize-y"
                      />
                    ) : (
                      <input
                        type="text"
                        data-testid={`chrome-field-${fieldKey}`}
                        value={value}
                        onChange={(e) =>
                          updateChromeBlockField(
                            block.id,
                            contentLocale,
                            fieldKey,
                            e.target.value
                          )
                        }
                        className="h-[26px] px-2 text-[11px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              {(
                [
                  { key: "brand", label: uiLocale === "ru" ? "Бренд" : "Brend" },
                  { key: "badge", label: uiLocale === "ru" ? "Бейдж" : "Nishon" },
                  { key: "title", label: uiLocale === "ru" ? "Заголовок" : "Sarlavha" },
                  {
                    key: "subtitle",
                    label: uiLocale === "ru" ? "Подзаголовок" : "Taglavha",
                    multiline: true,
                  },
                  {
                    key: "primaryCta",
                    label: uiLocale === "ru" ? "Кнопка 1" : "Tugma 1",
                  },
                  {
                    key: "secondaryCta",
                    label: uiLocale === "ru" ? "Кнопка 2" : "Tugma 2",
                  },
                  {
                    key: "note",
                    label: uiLocale === "ru" ? "Контакты / Заметка" : "Aloqa / Eslatma",
                  },
                  {
                    key: "copyright",
                    label: uiLocale === "ru" ? "Копирайт" : "Mualliflik huquqi",
                  },
                ] as const
              ).map((field) => {
                const val = content[field.key];
                if (val === undefined && field.key !== "title" && field.key !== "subtitle") {
                  return null;
                }
                const missing = !(val && val.trim());
                return (
                  <div
                    key={field.key}
                    className="px-3 py-2 border-b border-[#23252A] flex flex-col gap-1"
                  >
                    <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC] flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          missing ? "bg-[#F59E0B]" : "bg-[#22C55E]"
                        }`}
                      />
                      <span>{field.label}</span>
                    </label>
                {"multiline" in field && field.multiline ? (
                  <textarea
                    rows={3}
                    value={val ?? ""}
                    onChange={(e) =>
                      updateBlockContent(
                        block.id,
                        contentLocale,
                        field.key,
                        e.target.value
                      )
                    }
                    className="p-2 text-[11px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB] resize-y"
                  />
                ) : (
                  <input
                    type="text"
                    value={val ?? ""}
                    onChange={(e) =>
                      updateBlockContent(
                        block.id,
                        contentLocale,
                        field.key,
                        e.target.value
                      )
                    }
                    className="h-[26px] px-2 text-[11px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
                  />
                )}
              </div>
            );
          })}

          {block.type === "hero" ? (
            <div className="px-3 py-2 border-b border-[#23252A]">
              <ImageUploader
                value={block.media?.imageUrl ?? ""}
                onChange={(url) => updateBlockMedia(block.id, { imageUrl: url })}
                label={uiLocale === "ru" ? "Изображение Hero" : "Hero rasmi"}
                locale={uiLocale}
                testIdPrefix="hero-image"
                compact
              />
            </div>
          ) : null}

          {block.type === "cms-feed" ? (
            <div className="px-3 py-2 border-b border-[#23252A] flex flex-col gap-2">
              <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                CMS Category Filter
              </label>
              <select
                value={block.cmsConfig?.categoryId ?? "all"}
                onChange={(e) =>
                  updateBlockCmsConfig(block.id, { categoryId: e.target.value })
                }
                className="h-[26px] px-2 text-[11px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5]"
              >
                <option value="all">
                  {contentLocale === "ru" ? "Все категории" : "Barcha toifalar"}
                </option>
                {project.categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name[contentLocale]}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-[11px] text-[#B6BDC8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={block.cmsConfig?.showFilter !== false}
                  onChange={(e) =>
                    updateBlockCmsConfig(block.id, {
                      showFilter: e.target.checked,
                    })
                  }
                />
                {contentLocale === "ru"
                  ? "Показывать фильтр категорий"
                  : "Toifalar filtrini ko'rsatish"}
              </label>
            </div>
          ) : null}

          {block.items ? (
            <div className="flex flex-col">
              <div className="px-3 py-2 border-b border-[#23252A] bg-[#14161B] flex items-center justify-between">
                <span className="font-mono-tech text-[10px] uppercase text-[#E5E7EB]">
                  Items ({block.items.length})
                </span>
                <button
                  type="button"
                  onClick={() => addBlockCardItem(block.id)}
                  className="h-[22px] px-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" strokeWidth={2} />
                  Add
                </button>
              </div>
              {block.items.map((item, idx) => {
                const ic = item.content[contentLocale] ?? item.content.ru;
                return (
                  <div
                    key={item.id}
                    className="p-3 border-b border-[#23252A] flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[9px] text-[#656D79]">
                        #{String(idx + 1).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeBlockCardItem(block.id, item.id)}
                        className="text-[#656D79] hover:text-[#EF4444] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={ic.title}
                      onChange={(e) =>
                        updateBlockCardItem(
                          block.id,
                          item.id,
                          contentLocale,
                          "title",
                          e.target.value
                        )
                      }
                      className="h-[24px] px-2 text-[11px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5]"
                    />
                    {item.price !== undefined ? (
                      <input
                        type="text"
                        value={item.price}
                        onChange={(e) =>
                          updateBlockCardItem(
                            block.id,
                            item.id,
                            contentLocale,
                            "price",
                            e.target.value
                          )
                        }
                        className="h-[24px] px-2 font-mono-tech text-[10px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5]"
                      />
                    ) : null}
                    <textarea
                      rows={2}
                      value={ic.description}
                      onChange={(e) =>
                        updateBlockCardItem(
                          block.id,
                          item.id,
                          contentLocale,
                          "description",
                          e.target.value
                        )
                      }
                      className="p-1.5 text-[11px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] resize-y"
                    />
                  </div>
                );
              })}
            </div>
          ) : null}
            </>
          )}
        </div>
      )}
    </aside>
  );
}
