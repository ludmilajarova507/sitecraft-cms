"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ExternalLink,
  FileCode2,
  Monitor,
  Plus,
  Smartphone,
  Tablet,
  X,
} from "lucide-react";
import { createBlockFromPreset } from "@/lib/block-presets";
import { applyDataFieldsToHtml } from "@/lib/html-sanitizer";
import { STUDIO_I18N } from "@/lib/i18n-studio";
import { generateProjectCss } from "@/lib/style-generator";
import {
  compileTailwindFromHtml,
  generateChromeThemeAdaptationCss,
} from "@/lib/tailwind-runtime";
import { useProjectStore } from "@/store/useProjectStore";
import type {
  BlockType,
  Breakpoint,
  CustomChromeBlock,
  Locale,
} from "@/types/project";
import { BlockRenderer } from "./BlockRenderer";

export type BlockPreviewTarget =
  | { kind: "standard"; type: Exclude<BlockType, "chrome-custom"> }
  | {
      kind: "catalog";
      block: CustomChromeBlock;
      sourceTag: "21ST.DEV" | "OPEN-UI" | "NAMETHATUI" | "CHROME";
    };

interface BlockPreviewModalProps {
  target: BlockPreviewTarget;
  onClose: () => void;
  onInsertStandard: (type: Exclude<BlockType, "chrome-custom">) => void;
  onInsertCatalog: (block: CustomChromeBlock, adaptToTheme: boolean) => void;
  onOpenPromptDrawer?: (block: CustomChromeBlock) => void;
}

export function BlockPreviewModal({
  target,
  onClose,
  onInsertStandard,
  onInsertCatalog,
  onOpenPromptDrawer,
}: BlockPreviewModalProps) {
  const project = useProjectStore((s) => s.project);
  const uiLocale = useProjectStore((s) => s.uiLocale);
  const defaultContentLocale = useProjectStore((s) => s.contentLocale);

  const [previewBp, setPreviewBp] = useState<Breakpoint>("desktop");
  const [previewLocale, setPreviewLocale] = useState<Locale>(defaultContentLocale);
  const [adaptToTheme, setAdaptToTheme] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const standardBlock = useMemo(() => {
    if (target.kind !== "standard") return null;
    return createBlockFromPreset(target.type, "preview");
  }, [target]);

  const previewCss = useMemo(() => {
    if (target.kind === "standard" && standardBlock) {
      return generateProjectCss([standardBlock], project.theme, "canvas");
    }
    if (target.kind === "catalog") {
      const dummy = createBlockFromPreset("hero", "preview");
      const baseThemeCss = generateProjectCss([dummy], project.theme, "canvas");
      const compiledTw = compileTailwindFromHtml(target.block.html, {
        scopeSelector: "#block-preview-catalog .chrome-block-surface",
        mode: "canvas",
      });
      const adaptCss = generateChromeThemeAdaptationCss("block-preview-catalog");
      return `${baseThemeCss}\n#block-preview-catalog { --blk-bg: ${project.theme.surface}; --blk-fg: ${project.theme.ink}; --blk-muted: ${project.theme.inkMuted}; --blk-border: ${project.theme.border}; --blk-accent: ${project.theme.accent}; --blk-accent-fg: ${project.theme.accentInk}; --blk-heading-font: ${project.theme.fontSans}; --blk-card-radius: 6px; --blk-btn-radius: 6px; }\n${compiledTw}\n${adaptCss}`;
    }
    return "";
  }, [target, standardBlock, project.theme]);

  const catalogHtml = useMemo(() => {
    if (target.kind !== "catalog") return "";
    const ru = target.block.fields?.ru ?? {};
    const loc = target.block.fields?.[previewLocale] ?? {};
    const merged: Record<string, string> = {
      ...ru,
      ...Object.fromEntries(
        Object.entries(loc).filter(([, v]) => v && v.trim())
      ),
    };
    return applyDataFieldsToHtml(target.block.html, merged);
  }, [target, previewLocale]);

  const widthPx =
    previewBp === "desktop" ? 1280 : previewBp === "tablet" ? 768 : 390;

  const t = STUDIO_I18N[uiLocale];
  const title =
    target.kind === "standard"
      ? t.inspector.blockNames[target.type]
      : target.block.name;
  const sourceBadge =
    target.kind === "standard" ? "OPEN-UI" : target.sourceTag;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
      data-testid="block-preview-modal"
    >
      <div
        className="w-full max-w-[1340px] h-[90vh] bg-[#111215] border border-[#23252A] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Topbar */}
        <div className="h-[46px] shrink-0 px-3 bg-[#0C0D10] border-b border-[#23252A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono-tech text-[9px] px-1.5 py-0.5 bg-[#2563EB]/20 border border-[#2563EB]/60 text-[#93C5FD] uppercase shrink-0">
              {sourceBadge}
            </span>
            <span className="text-[12px] font-semibold text-[#F1F3F5] truncate">
              {title}
            </span>
            {target.kind === "catalog" && target.block.sourceUrl ? (
              <a
                href={target.block.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#98A0AC] hover:text-[#60A5FA] shrink-0"
                title={target.block.sourceUrl}
              >
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
              </a>
            ) : null}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Viewport switcher */}
            <div className="flex items-center border border-[#23252A]">
              {(
                [
                  { id: "desktop", label: "1280", icon: Monitor },
                  { id: "tablet", label: "768", icon: Tablet },
                  { id: "mobile", label: "390", icon: Smartphone },
                ] as Array<{ id: Breakpoint; label: string; icon: typeof Monitor }>
              ).map((bp) => {
                const Icon = bp.icon;
                const active = previewBp === bp.id;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    data-testid={`preview-bp-${bp.id}`}
                    onClick={() => setPreviewBp(bp.id)}
                    className={`h-[28px] px-2.5 flex items-center gap-1 font-mono-tech text-[10px] border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                      active
                        ? "bg-[#2563EB]/20 text-[#F1F3F5]"
                        : "bg-[#111215] text-[#98A0AC] hover:text-[#F1F3F5]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{bp.label}</span>
                  </button>
                );
              })}
            </div>

            {/* RU / UZ toggle */}
            <div className="flex items-center border border-[#23252A]">
              {(["ru", "uz"] as const).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  data-testid={`preview-locale-${loc}`}
                  onClick={() => setPreviewLocale(loc)}
                  className={`h-[28px] px-2.5 font-mono-tech text-[10px] uppercase border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                    previewLocale === loc
                      ? "bg-[#2563EB]/20 text-[#F1F3F5]"
                      : "bg-[#111215] text-[#98A0AC] hover:text-[#F1F3F5]"
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>

            {/* Original vs Site Theme toggle (for catalog/21st.dev/chrome blocks) */}
            {target.kind === "catalog" ? (
              <button
                type="button"
                data-testid="preview-adapt-toggle"
                onClick={() => setAdaptToTheme((v) => !v)}
                className={`h-[28px] px-2.5 border font-mono-tech text-[10px] uppercase cursor-pointer transition-colors ${
                  adaptToTheme
                    ? "border-[#2563EB] bg-[#2563EB]/20 text-[#F1F3F5]"
                    : "border-[#23252A] bg-[#111215] text-[#98A0AC] hover:text-[#F1F3F5]"
                }`}
              >
                {adaptToTheme
                  ? uiLocale === "ru"
                    ? "Палитра сайта"
                    : "Sayt palitrasi"
                  : uiLocale === "ru"
                    ? "Оригинал"
                    : "Original"}
              </button>
            ) : null}

            <button
              type="button"
              onClick={onClose}
              className="w-[28px] h-[28px] border border-[#23252A] hover:border-[#2563EB] flex items-center justify-center text-[#98A0AC] hover:text-[#F1F3F5] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Scrollable live preview stage */}
        <div className="flex-1 min-h-0 overflow-y-auto studio-scroll bg-[#18191D] p-6">
          <style>{previewCss}</style>
          <div
            data-canvas-bp={previewBp}
            style={{ maxWidth: `${widthPx}px` }}
            className="sc-site-root mx-auto w-full border border-[#2F333A] shadow-[0_20px_60px_rgba(0,0,0,0.48)] transition-[max-width] duration-200 overflow-hidden"
          >
            {target.kind === "standard" && standardBlock ? (
              <BlockRenderer
                block={standardBlock}
                locale={previewLocale}
                categories={project.categories}
                cmsItems={project.items}
                cmsMode={project.cmsMode}
                onUpdateText={() => {}}
                onUpdateCard={() => {}}
              />
            ) : target.kind === "catalog" ? (
              <div id="block-preview-catalog">
                <div
                  className="chrome-block-surface w-full"
                  data-adapt-theme={adaptToTheme ? "true" : "false"}
                  dangerouslySetInnerHTML={{ __html: catalogHtml }}
                />
              </div>
            ) : null}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[#0C0D10] border-t border-[#23252A] flex items-center justify-between gap-2">
          <div className="font-mono-tech text-[10px] text-[#656D79] uppercase">
            {previewBp} {widthPx}PX {"//"} {previewLocale.toUpperCase()}
          </div>

          <div className="flex items-center gap-2">
            {target.kind === "catalog" && onOpenPromptDrawer ? (
              <button
                type="button"
                onClick={() => {
                  onOpenPromptDrawer(target.block);
                  onClose();
                }}
                className="h-[30px] px-3 border border-[#23252A] hover:border-[#2563EB] text-[11px] text-[#E5E7EB] flex items-center gap-1.5 cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                Design Prompt
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="h-[30px] px-3 border border-[#23252A] text-[11px] text-[#98A0AC] hover:text-[#F1F3F5] cursor-pointer"
            >
              {uiLocale === "ru" ? "Закрыть" : "Yopish"}
            </button>
            <button
              type="button"
              data-testid="preview-modal-insert-btn"
              onClick={() => {
                if (target.kind === "standard") {
                  onInsertStandard(target.type);
                } else {
                  onInsertCatalog(target.block, adaptToTheme);
                }
                onClose();
              }}
              className="h-[30px] px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              {uiLocale === "ru" ? "Добавить на холст" : "Xolstga qo'shish"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
