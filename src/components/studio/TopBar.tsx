"use client";

import { useState } from "react";
import {
  AlertCircle,
  Archive,
  Check,
  Languages,
  Loader2,
  Monitor,
  Redo2,
  Smartphone,
  Tablet,
  Undo2,
} from "lucide-react";
import {
  collectPageFields,
  requestAiTranslation,
} from "@/lib/ai-translate-client";
import { STUDIO_I18N } from "@/lib/i18n-studio";
import { computeLocalizationStats } from "@/lib/localization-audit";
import { TEMPLATE_META } from "@/lib/templates";
import { useProjectStore } from "@/store/useProjectStore";
import type { Breakpoint, TemplateId } from "@/types/project";

export function TopBar({ onOpenExport }: { onOpenExport: () => void }) {
  const project = useProjectStore((s) => s.project);
  const breakpoint = useProjectStore((s) => s.breakpoint);
  const contentLocale = useProjectStore((s) => s.contentLocale);
  const uiLocale = useProjectStore((s) => s.uiLocale);
  const pastCount = useProjectStore((s) => s.past.length);
  const futureCount = useProjectStore((s) => s.future.length);

  const selectTemplate = useProjectStore((s) => s.selectTemplate);
  const setActivePage = useProjectStore((s) => s.setActivePage);
  const setBreakpoint = useProjectStore((s) => s.setBreakpoint);
  const setContentLocale = useProjectStore((s) => s.setContentLocale);
  const setUiLocale = useProjectStore((s) => s.setUiLocale);
  const applyPageTranslation = useProjectStore((s) => s.applyPageTranslation);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);

  const [translatingPage, setTranslatingPage] = useState(false);
  const [translateBadge, setTranslateBadge] = useState<string | null>(null);

  const t = STUDIO_I18N[uiLocale].topbar;
  const audit = computeLocalizationStats(project);

  const handleTranslatePage = async () => {
    const activePage = project.pages.find((p) => p.id === project.activePageId);
    if (!activePage) return;
    const from = contentLocale;
    const to = contentLocale === "ru" ? "uz" : "ru";
    const fields = collectPageFields(activePage, from);
    if (Object.keys(fields).length === 0) return;

    setTranslatingPage(true);
    setTranslateBadge(null);
    try {
      const res = await requestAiTranslation(fields, from, to);
      applyPageTranslation(activePage.id, to, res.translated);
      setTranslateBadge(
        `${to.toUpperCase()} (${res.provider === "fallback" ? "LOCAL" : res.provider.toUpperCase()})`
      );
      setTimeout(() => setTranslateBadge(null), 3200);
    } catch {
      setTranslateBadge("ERR");
      setTimeout(() => setTranslateBadge(null), 2600);
    } finally {
      setTranslatingPage(false);
    }
  };

  const breakpoints: Array<{ id: Breakpoint; label: string; icon: typeof Monitor }> = [
    { id: "desktop", label: "1280", icon: Monitor },
    { id: "tablet", label: "768", icon: Tablet },
    { id: "mobile", label: "390", icon: Smartphone },
  ];

  return (
    <header className="h-[40px] shrink-0 bg-[#111215] border-b border-[#23252A] flex items-center justify-between px-0 select-none z-30">
      {/* Left: Brand + Template + Page selectors with 1px cell dividers */}
      <div className="flex items-center h-full min-w-0">
        <div className="w-[48px] h-full shrink-0 border-r border-[#23252A] bg-[#0C0D10] flex items-center justify-center">
          <div className="w-[20px] h-[20px] border border-[#2563EB] flex items-center justify-center bg-[#2563EB]/15">
            <span className="font-mono-tech text-[10px] font-semibold text-[#F1F3F5]">
              SC
            </span>
          </div>
        </div>

        <div className="h-full px-3 border-r border-[#23252A] flex items-center gap-2">
          <span className="font-mono-tech text-[10px] tracking-[0.1em] text-[#98A0AC] uppercase">
            {t.template}
          </span>
          <select
            aria-label={t.template}
            data-testid="template-select"
            value={project.templateId}
            onChange={(e) => selectTemplate(e.target.value as TemplateId)}
            className="h-[26px] bg-[#16181D] border border-[#23252A] text-[#F1F3F5] text-[11px] font-medium px-2 rounded-[2px] focus:outline-none focus:border-[#2563EB] cursor-pointer"
          >
            {TEMPLATE_META.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                [{tpl.code}] {tpl.name[uiLocale]}
              </option>
            ))}
          </select>
        </div>

        <div className="h-full px-3 border-r border-[#23252A] flex items-center gap-2 hidden lg:flex">
          <span className="font-mono-tech text-[10px] tracking-[0.1em] text-[#98A0AC] uppercase">
            {t.page}
          </span>
          <select
            aria-label={t.page}
            data-testid="page-select"
            value={project.activePageId}
            onChange={(e) => setActivePage(e.target.value)}
            className="h-[26px] bg-[#16181D] border border-[#23252A] text-[#F1F3F5] text-[11px] px-2 rounded-[2px] focus:outline-none focus:border-[#2563EB] cursor-pointer"
          >
            {project.pages.map((p) => (
              <option key={p.id} value={p.id}>
                /{p.slug === "index" ? "" : p.slug} — {p.title[contentLocale]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Center: Breakpoint switcher */}
      <div className="flex items-center h-full">
        <div
          className="flex items-center h-full border-l border-r border-[#23252A]"
          role="group"
          aria-label="Breakpoints"
        >
          {breakpoints.map((bp) => {
            const Icon = bp.icon;
            const active = breakpoint === bp.id;
            return (
              <button
                key={bp.id}
                type="button"
                data-testid={`bp-${bp.id}`}
                onClick={() => setBreakpoint(bp.id)}
                className={`h-full px-3 flex items-center gap-1.5 font-mono-tech text-[11px] border-r last:border-r-0 border-[#23252A] transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2563EB]/15 text-[#F1F3F5] shadow-[inset_0_-2px_0_#2563EB]"
                    : "text-[#98A0AC] hover:bg-[#16181D] hover:text-[#F1F3F5]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{bp.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Undo/Redo, Content RU/UZ with completeness, UI locale, Export */}
      <div className="flex items-center h-full">
        <div className="flex items-center h-full border-l border-[#23252A]">
          <button
            type="button"
            data-testid="undo-btn"
            title={t.undo}
            disabled={pastCount === 0}
            onClick={undo}
            className="h-full px-2.5 flex items-center gap-1 border-r border-[#23252A] text-[#98A0AC] hover:text-[#F1F3F5] hover:bg-[#16181D] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="font-mono-tech text-[10px]">{pastCount}</span>
          </button>
          <button
            type="button"
            data-testid="redo-btn"
            title={t.redo}
            disabled={futureCount === 0}
            onClick={redo}
            className="h-full px-2.5 flex items-center gap-1 border-r border-[#23252A] text-[#98A0AC] hover:text-[#F1F3F5] hover:bg-[#16181D] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="font-mono-tech text-[10px]">{futureCount}</span>
          </button>
        </div>

        {/* Content RU / UZ toggle with completeness indicator */}
        <div
          className="flex items-center h-full border-r border-[#23252A]"
          role="group"
          aria-label="Content language"
        >
          {(["ru", "uz"] as const).map((loc) => {
            const pct = loc === "ru" ? audit.ruPercent : audit.uzPercent;
            const complete = pct >= 100;
            const active = contentLocale === loc;
            return (
              <button
                key={loc}
                type="button"
                data-testid={`locale-${loc}`}
                onClick={() => setContentLocale(loc)}
                className={`h-full px-2.5 flex items-center gap-1.5 font-mono-tech text-[11px] border-r last:border-r-0 border-[#23252A] transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2563EB]/15 text-[#F1F3F5] shadow-[inset_0_-2px_0_#2563EB]"
                    : "text-[#98A0AC] hover:bg-[#16181D]"
                }`}
              >
                <span className="uppercase">{loc}</span>
                {complete ? (
                  <Check className="w-3 h-3 text-[#22C55E]" strokeWidth={2} />
                ) : (
                  <AlertCircle className="w-3 h-3 text-[#F59E0B]" strokeWidth={2} />
                )}
                <span className="text-[10px] text-[#98A0AC]">{pct}%</span>
              </button>
            );
          })}
        </div>

        {/* AI Translate whole active page */}
        <button
          type="button"
          data-testid="ai-translate-page-btn"
          disabled={translatingPage}
          onClick={() => void handleTranslatePage()}
          title={
            uiLocale === "ru"
              ? `Перевести всю страницу через ИИ (${contentLocale.toUpperCase()} -> ${(contentLocale === "ru" ? "uz" : "ru").toUpperCase()})`
              : `Butun sahifani AI orqali tarjima qilish (${contentLocale.toUpperCase()} -> ${(contentLocale === "ru" ? "uz" : "ru").toUpperCase()})`
          }
          className="h-full px-2.5 border-r border-[#23252A] flex items-center gap-1.5 font-mono-tech text-[10px] text-[#93C5FD] hover:text-[#F1F3F5] hover:bg-[#2563EB]/20 disabled:opacity-50 cursor-pointer transition-colors"
        >
          {translatingPage ? (
            <Loader2 className="w-3 h-3 animate-spin" strokeWidth={1.75} />
          ) : (
            <Languages className="w-3 h-3" strokeWidth={1.75} />
          )}
          <span className="hidden xl:inline">
            {translateBadge
              ? translateBadge
              : `${contentLocale.toUpperCase()}->${(contentLocale === "ru" ? "uz" : "ru").toUpperCase()}`}
          </span>
        </button>

        {/* Studio UI language toggle */}
        <button
          type="button"
          data-testid="ui-locale-toggle"
          onClick={() => setUiLocale(uiLocale === "ru" ? "uz" : "ru")}
          className="h-full px-2.5 border-r border-[#23252A] font-mono-tech text-[10px] text-[#98A0AC] hover:text-[#F1F3F5] hover:bg-[#16181D] uppercase cursor-pointer"
        >
          {t.uiLang}:{uiLocale}
        </button>

        {/* Export ZIP modal button */}
        <button
          type="button"
          data-testid="export-zip-open-btn"
          onClick={onOpenExport}
          className="h-full px-3.5 flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-medium cursor-pointer transition-colors"
        >
          <Archive className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">{t.exportBtn}</span>
        </button>
      </div>
    </header>
  );
}
