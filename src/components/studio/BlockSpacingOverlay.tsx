"use client";

import { useEffect, useState } from "react";
import {
  BORDER_KEYS,
  SPACING_KEYS,
  resolveEffectiveStyle,
} from "@/lib/default-styles";
import { formatGradientHudSummary } from "@/lib/gradient-utils";
import type {
  BaseBlockStyleConfig,
  BlockStyleKey,
  Breakpoint,
  SiteBlock,
} from "@/types/project";

interface BlockSpacingOverlayProps {
  block: SiteBlock;
  breakpoint: Breakpoint;
  activeKey: BlockStyleKey | null;
  pinned: boolean;
}

interface RelRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface MeasuredGaps {
  elements: RelRect[];
  columnGaps: RelRect[];
  rowGaps: RelRect[];
}

const CSS_LABEL_MAP: Record<BlockStyleKey, (eff: BaseBlockStyleConfig) => [string, string]> = {
  widthPercent: (e) => ["width", `${e.widthPercent}%`],
  containerMaxWidth: (e) => ["max-width", `${e.containerMaxWidth}px`],
  minHeight: (e) => ["min-height", e.minHeight > 0 ? `${e.minHeight}px` : "auto"],
  alignX: (e) => ["text-align", e.alignX],
  alignY: (e) => ["justify-content", e.alignY],
  mediaPosition: (e) => ["layout", e.mediaPosition],
  columns: (e) => ["grid-cols", `${e.columns}`],
  gap: (e) => ["gap", `${e.gap}px`],
  paddingTop: (e) => ["padding-top", `${e.paddingTop}px`],
  paddingBottom: (e) => ["padding-bottom", `${e.paddingBottom}px`],
  paddingX: (e) => ["padding-inline", `${e.paddingX}px`],
  marginTop: (e) => ["margin-top", `${e.marginTop}px`],
  marginBottom: (e) => ["margin-bottom", `${e.marginBottom}px`],
  blockRadius: (e) => ["border-radius", `${e.blockRadius}px`],
  cardRadius: (e) => ["card-radius", `${e.cardRadius}px`],
  buttonRadius: (e) => ["button-radius", e.buttonRadius >= 99 ? "9999px (pill)" : `${e.buttonRadius}px`],
  borderWidth: (e) => ["border-width", `${e.borderWidth}px`],
  borderColor: (e) => ["border-color", e.borderColor || "theme"],
  shadow: (e) => ["box-shadow", e.shadow],
  opacity: (e) => ["opacity", `${e.opacity}%`],
  sectionTheme: (e) => ["theme", e.sectionTheme],
  bgColor: (e) => ["background-color", e.bgColor || "theme"],
  bgGradient: (e) => ["background-image", formatGradientHudSummary(e.bgGradient)],
  bgImage: (e) => ["bg-image", e.bgImage ? "custom" : "none"],
  bgOverlay: (e) => ["bg-overlay", `${e.bgOverlay}%`],
  textColor: (e) => ["color", e.textColor || "theme"],
  accentColor: (e) => ["--blk-accent", e.accentColor || "theme"],
  headingFont: (e) => ["font-family", e.headingFont],
  headingSize: (e) => ["heading-size", `${e.headingSize}px`],
  bodySize: (e) => ["font-size", `${e.bodySize}px`],
  fontWeight: (e) => ["font-weight", `${e.fontWeight}`],
  lineHeight: (e) => ["line-height", `${e.lineHeight}`],
  letterSpacing: (e) => ["letter-spacing", `${e.letterSpacing}em`],
};

function DimensionPill({
  text,
  tone,
}: {
  text: string;
  tone: "margin" | "padding" | "layout" | "border";
}) {
  const palette =
    tone === "margin"
      ? "bg-[#78350F] border-[#F59E0B] text-[#FEF3C7]"
      : tone === "padding"
        ? "bg-[#14532D] border-[#22C55E] text-[#DCFCE7]"
        : tone === "border"
          ? "bg-[#4C1D95] border-[#A78BFA] text-[#EDE9FE]"
          : "bg-[#1E3A8A] border-[#3B82F6] text-[#DBEAFE]";
  return (
    <span
      className={`font-mono-tech text-[9px] font-semibold leading-none px-1.5 py-0.5 border whitespace-nowrap shadow-md ${palette}`}
    >
      {text}
    </span>
  );
}

function measureBlockElementGaps(blockId: string): MeasuredGaps | null {
  const section = document.getElementById(`block-${blockId}`);
  if (!section) return null;
  const wrapper = section.closest(".sc-block-wrapper") as HTMLElement | null;
  if (!wrapper) return null;

  const container =
    (section.querySelector(".sc-grid") as HTMLElement | null) ??
    (section.querySelector(".sc-hero-split") as HTMLElement | null) ??
    (section.querySelector(".sc-hero-actions") as HTMLElement | null);

  if (!container) return null;

  const wrapperRect = wrapper.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();

  const rawChildren = Array.from(container.children)
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 1 && r.height > 1);

  if (rawChildren.length < 2) {
    return {
      elements: rawChildren.map((r) => ({
        left: r.left - wrapperRect.left,
        top: r.top - wrapperRect.top,
        width: r.width,
        height: r.height,
      })),
      columnGaps: [],
      rowGaps: [],
    };
  }

  // Group children into horizontal rows by overlapping vertical centers
  const rows: DOMRect[][] = [];
  const sortedByTop = [...rawChildren].sort((a, b) => a.top - b.top);
  for (const rect of sortedByTop) {
    const centerY = rect.top + rect.height / 2;
    const match = rows.find((row) => {
      const first = row[0];
      return centerY >= first.top - 8 && centerY <= first.bottom + 8;
    });
    if (match) match.push(rect);
    else rows.push([rect]);
  }

  const columnGaps: RelRect[] = [];
  const rowBounds: Array<{ top: number; bottom: number }> = [];

  for (const row of rows) {
    const sorted = [...row].sort((a, b) => a.left - b.left);
    const minTop = Math.min(...sorted.map((r) => r.top));
    const maxBottom = Math.max(...sorted.map((r) => r.bottom));
    rowBounds.push({ top: minTop, bottom: maxBottom });

    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i];
      const b = sorted[i + 1];
      const width = Math.max(0, b.left - a.right);
      columnGaps.push({
        left: a.right - wrapperRect.left,
        top: minTop - wrapperRect.top,
        width: Math.round(width),
        height: maxBottom - minTop,
      });
    }
  }

  const rowGaps: RelRect[] = [];
  rowBounds.sort((a, b) => a.top - b.top);
  for (let i = 0; i < rowBounds.length - 1; i++) {
    const a = rowBounds[i];
    const b = rowBounds[i + 1];
    const height = Math.max(0, b.top - a.bottom);
    rowGaps.push({
      left: containerRect.left - wrapperRect.left,
      top: a.bottom - wrapperRect.top,
      width: containerRect.width,
      height: Math.round(height),
    });
  }

  return {
    elements: rawChildren.map((r) => ({
      left: r.left - wrapperRect.left,
      top: r.top - wrapperRect.top,
      width: r.width,
      height: r.height,
    })),
    columnGaps,
    rowGaps,
  };
}

export function BlockSpacingOverlay({
  block,
  breakpoint,
  activeKey,
  pinned,
}: BlockSpacingOverlayProps) {
  const eff = resolveEffectiveStyle(block.styles, breakpoint);
  const showGridGap = activeKey === "columns" || activeKey === "gap";

  const [measured, setMeasured] = useState<MeasuredGaps | null>(null);

  useEffect(() => {
    if (!showGridGap) return;

    let rafId = 0;
    const scheduleMeasure = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setMeasured(measureBlockElementGaps(block.id));
      });
    };

    scheduleMeasure();

    const section = document.getElementById(`block-${block.id}`);
    const ro =
      typeof ResizeObserver !== "undefined" && section
        ? new ResizeObserver(scheduleMeasure)
        : null;
    if (ro && section) {
      ro.observe(section);
    }
    window.addEventListener("resize", scheduleMeasure);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, [
    showGridGap,
    block.id,
    breakpoint,
    eff.gap,
    eff.columns,
    eff.mediaPosition,
    eff.paddingTop,
    eff.paddingBottom,
    eff.paddingX,
    eff.widthPercent,
    eff.containerMaxWidth,
    eff.marginTop,
    eff.marginBottom,
  ]);

  if (!activeKey && !pinned) return null;

  const showMargins =
    pinned || (activeKey !== null && SPACING_KEYS.includes(activeKey));
  const showPadding =
    pinned || (activeKey !== null && SPACING_KEYS.includes(activeKey));
  const showContainerGuides =
    pinned ||
    activeKey === "widthPercent" ||
    activeKey === "containerMaxWidth" ||
    activeKey === "minHeight" ||
    activeKey === "alignX" ||
    activeKey === "alignY" ||
    activeKey === "mediaPosition" ||
    activeKey === "paddingX";
  const showRadiusGuides =
    activeKey !== null && BORDER_KEYS.includes(activeKey);

  const bpShort =
    breakpoint === "desktop"
      ? "DESKTOP"
      : breakpoint === "tablet"
        ? "TABLET"
        : "MOBILE";

  const hudEntry = activeKey ? CSS_LABEL_MAP[activeKey](eff) : null;

  return (
    <div
      data-testid="block-spacing-overlay"
      className="pointer-events-none select-none absolute inset-0 z-25 overflow-visible"
    >
      {/* 1. MARGIN TOP */}
      {showMargins && (eff.marginTop > 0 || activeKey === "marginTop") ? (
        <div
          className={`absolute left-0 right-0 top-0 flex items-center justify-center ${
            eff.marginTop > 0
              ? "sc-hatch-margin border-b border-dashed border-[#F59E0B]"
              : "border-t-2 border-[#F59E0B]"
          }`}
          style={{
            height: eff.marginTop > 0 ? `${eff.marginTop}px` : "2px",
            opacity: activeKey === "marginTop" || pinned ? 1 : 0.72,
          }}
        >
          <div className={eff.marginTop > 16 ? "" : "translate-y-[10px]"}>
            <DimensionPill text={`MT ${eff.marginTop}px`} tone="margin" />
          </div>
        </div>
      ) : null}

      {/* 2. MARGIN BOTTOM */}
      {showMargins && (eff.marginBottom > 0 || activeKey === "marginBottom") ? (
        <div
          className={`absolute left-0 right-0 bottom-0 flex items-center justify-center ${
            eff.marginBottom > 0
              ? "sc-hatch-margin border-t border-dashed border-[#F59E0B]"
              : "border-b-2 border-[#F59E0B]"
          }`}
          style={{
            height: eff.marginBottom > 0 ? `${eff.marginBottom}px` : "2px",
            opacity: activeKey === "marginBottom" || pinned ? 1 : 0.72,
          }}
        >
          <div className={eff.marginBottom > 16 ? "" : "-translate-y-[10px]"}>
            <DimensionPill text={`MB ${eff.marginBottom}px`} tone="margin" />
          </div>
        </div>
      ) : null}

      {/* REAL DOM ELEMENT-TO-ELEMENT GAP OVERLAY */}
      {showGridGap && measured ? (
        <div className="absolute inset-0">
          {/* Dashed outlines around actual elements */}
          {measured.elements.map((el, i) => (
            <div
              key={`el-${i}`}
              data-testid="gap-element-outline"
              className="absolute border border-dashed border-[#3B82F6]/65"
              style={{
                left: `${el.left}px`,
                top: `${el.top}px`,
                width: `${el.width}px`,
                height: `${el.height}px`,
              }}
            />
          ))}

          {/* Exact horizontal (column) gap strips directly between elements */}
          {measured.columnGaps.map((g, i) => (
            <div
              key={`cg-${i}`}
              data-testid="gap-col-strip"
              className={`absolute flex items-center justify-center ${
                g.width > 0
                  ? "sc-hatch-gap border-l border-r border-dashed border-[#3B82F6]"
                  : "border-l-2 border-[#3B82F6]"
              }`}
              style={{
                left: `${g.left}px`,
                top: `${g.top}px`,
                width: g.width > 0 ? `${g.width}px` : "2px",
                height: `${g.height}px`,
              }}
            >
              {g.width >= 10 ? (
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#3B82F6]" />
              ) : null}
              <div className="relative z-10">
                <DimensionPill text={`${g.width}px`} tone="layout" />
              </div>
            </div>
          ))}

          {/* Exact vertical (row) gap strips directly between rows */}
          {measured.rowGaps.map((g, i) => (
            <div
              key={`rg-${i}`}
              data-testid="gap-row-strip"
              className={`absolute flex items-center justify-center ${
                g.height > 0
                  ? "sc-hatch-gap border-t border-b border-dashed border-[#3B82F6]"
                  : "border-t-2 border-[#3B82F6]"
              }`}
              style={{
                left: `${g.left}px`,
                top: `${g.top}px`,
                width: `${g.width}px`,
                height: g.height > 0 ? `${g.height}px` : "2px",
              }}
            >
              {g.height >= 12 ? (
                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-[#3B82F6]" />
              ) : null}
              <div className="relative z-10">
                <DimensionPill text={`${g.height}px`} tone="layout" />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Section inner frame bounded by marginTop/marginBottom & widthPercent */}
      <div
        className="absolute left-0 right-0 mx-auto"
        style={{
          top: `${eff.marginTop}px`,
          bottom: `${eff.marginBottom}px`,
          width: `${eff.widthPercent}%`,
          borderRadius: `${eff.blockRadius}px`,
          border: showRadiusGuides ? "1.5px dashed #A78BFA" : undefined,
        }}
      >
        {/* 3. PADDING TOP */}
        {showPadding && (eff.paddingTop > 0 || activeKey === "paddingTop") ? (
          <div
            className={`absolute left-0 right-0 top-0 flex items-center justify-center ${
              eff.paddingTop > 0
                ? "sc-hatch-padding border-b border-dashed border-[#22C55E]"
                : "border-t-2 border-[#22C55E]"
            }`}
            style={{
              height: eff.paddingTop > 0 ? `${eff.paddingTop}px` : "2px",
              opacity: activeKey === "paddingTop" || pinned ? 1 : 0.72,
            }}
          >
            {eff.paddingTop >= 24 ? (
              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-[#22C55E]" />
            ) : null}
            <div
              className={
                eff.paddingTop > 16 ? "relative z-10" : "translate-y-[10px] relative z-10"
              }
            >
              <DimensionPill text={`PT ${eff.paddingTop}px`} tone="padding" />
            </div>
          </div>
        ) : null}

        {/* 4. PADDING BOTTOM */}
        {showPadding && (eff.paddingBottom > 0 || activeKey === "paddingBottom") ? (
          <div
            className={`absolute left-0 right-0 bottom-0 flex items-center justify-center ${
              eff.paddingBottom > 0
                ? "sc-hatch-padding border-t border-dashed border-[#22C55E]"
                : "border-b-2 border-[#22C55E]"
            }`}
            style={{
              height: eff.paddingBottom > 0 ? `${eff.paddingBottom}px` : "2px",
              opacity: activeKey === "paddingBottom" || pinned ? 1 : 0.72,
            }}
          >
            {eff.paddingBottom >= 24 ? (
              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-[#22C55E]" />
            ) : null}
            <div
              className={
                eff.paddingBottom > 16
                  ? "relative z-10"
                  : "-translate-y-[10px] relative z-10"
              }
            >
              <DimensionPill text={`PB ${eff.paddingBottom}px`} tone="padding" />
            </div>
          </div>
        ) : null}

        {/* Container max-width frame */}
        <div
          className="relative w-full h-full mx-auto"
          style={{
            maxWidth: `${eff.containerMaxWidth}px`,
            borderLeft: showContainerGuides
              ? "1px dashed rgba(59, 130, 246, 0.85)"
              : undefined,
            borderRight: showContainerGuides
              ? "1px dashed rgba(59, 130, 246, 0.85)"
              : undefined,
          }}
        >
          {/* 5. PADDING X (Left & Right inside container) */}
          {showPadding && (eff.paddingX > 0 || activeKey === "paddingX") ? (
            <>
              <div
                className={`absolute top-0 bottom-0 left-0 flex items-center justify-center ${
                  eff.paddingX > 0
                    ? "sc-hatch-padding border-r border-dashed border-[#22C55E]"
                    : "border-l-2 border-[#22C55E]"
                }`}
                style={{
                  width: eff.paddingX > 0 ? `${eff.paddingX}px` : "2px",
                  opacity: activeKey === "paddingX" || pinned ? 1 : 0.62,
                }}
              >
                {activeKey === "paddingX" || pinned ? (
                  <DimensionPill text={`${eff.paddingX}`} tone="padding" />
                ) : null}
              </div>
              <div
                className={`absolute top-0 bottom-0 right-0 flex items-center justify-center ${
                  eff.paddingX > 0
                    ? "sc-hatch-padding border-l border-dashed border-[#22C55E]"
                    : "border-r-2 border-[#22C55E]"
                }`}
                style={{
                  width: eff.paddingX > 0 ? `${eff.paddingX}px` : "2px",
                  opacity: activeKey === "paddingX" || pinned ? 1 : 0.62,
                }}
              >
                {activeKey === "paddingX" || pinned ? (
                  <DimensionPill text={`${eff.paddingX}`} tone="padding" />
                ) : null}
              </div>
            </>
          ) : null}

          {/* 6. CONTAINER WIDTH DIMENSION BAR */}
          {showContainerGuides &&
          (activeKey === "widthPercent" ||
            activeKey === "containerMaxWidth" ||
            pinned) ? (
            <div className="absolute bottom-2 left-2 right-2 flex items-center gap-2">
              <div className="h-[1px] flex-1 bg-[#3B82F6]/70" />
              <DimensionPill
                text={`W ${eff.widthPercent}% · MAX ${eff.containerMaxWidth}px`}
                tone="layout"
              />
              <div className="h-[1px] flex-1 bg-[#3B82F6]/70" />
            </div>
          ) : null}

          {/* 7. MIN-HEIGHT CALIPER */}
          {activeKey === "minHeight" ? (
            <div className="absolute top-1 bottom-1 right-2 flex flex-col items-center justify-center gap-1">
              <div className="w-[1px] flex-1 bg-[#3B82F6]" />
              <DimensionPill
                text={`MIN-H ${eff.minHeight > 0 ? `${eff.minHeight}px` : "AUTO"}`}
                tone="layout"
              />
              <div className="w-[1px] flex-1 bg-[#3B82F6]" />
            </div>
          ) : null}
        </div>
      </div>

      {/* 8. UNIVERSAL LIVE PROPERTY HUD (for ANY adjusted CSS property) */}
      {hudEntry ? (
        <div
          data-testid="live-style-hud"
          className="absolute left-2 z-40 flex items-center gap-2 px-2 py-1 bg-[#0C0D10]/95 border border-[#2563EB] shadow-xl font-mono-tech text-[10px]"
          style={{ top: `${Math.max(6, eff.marginTop + 6)}px` }}
        >
          <span className="text-[9px] text-[#60A5FA] uppercase">{bpShort}</span>
          <span className="text-[#4B525E]">|</span>
          <span className="text-[#98A0AC]">{hudEntry[0]}:</span>
          <span className="text-[#F1F3F5] font-semibold">{hudEntry[1]}</span>
        </div>
      ) : null}
    </div>
  );
}
