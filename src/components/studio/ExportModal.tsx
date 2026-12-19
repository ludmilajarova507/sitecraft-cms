"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Archive,
  Check,
  Download,
  FileCode2,
  FileImage,
  FileText,
  Loader2,
  X,
} from "lucide-react";
import { getExportFileManifest } from "@/lib/export-manifest";
import { computeLocalizationStats } from "@/lib/localization-audit";
import { useProjectStore } from "@/store/useProjectStore";

interface ExportModalProps {
  onClose: () => void;
}

export function ExportModal({ onClose }: ExportModalProps) {
  const project = useProjectStore((s) => s.project);
  const uiLocale = useProjectStore((s) => s.uiLocale);

  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneFile, setDoneFile] = useState<string | null>(null);

  const audit = useMemo(() => computeLocalizationStats(project), [project]);
  const manifest = useMemo(() => getExportFileManifest(project), [project]);

  const handleDownloadZip = async () => {
    setExporting(true);
    setError(null);
    setDoneFile(null);
    try {
      const res = await fetch("/api/export/zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(
          data.error ||
            (uiLocale === "ru"
              ? "Ошибка сборки ZIP-архива."
              : "ZIP arxiv yaratishda xatolik.")
        );
        return;
      }

      const blob = await res.blob();
      const disp = res.headers.get("Content-Disposition") ?? "";
      const match = /filename="([^"]+)"/.exec(disp);
      const filename = match?.[1] ?? "sitecraft-site.zip";

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDoneFile(filename);
    } catch {
      setError(
        uiLocale === "ru"
          ? "Сетевая ошибка при экспорте."
          : "Eksportda tarmoq xatosi."
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
      data-testid="export-zip-modal"
    >
      <div
        className="w-full max-w-[600px] bg-[#111215] border border-[#23252A] shadow-2xl flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="h-[46px] shrink-0 px-4 bg-[#0C0D10] border-b border-[#23252A] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Archive className="w-4 h-4 text-[#2563EB]" strokeWidth={1.5} />
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#F1F3F5]">
              {uiLocale === "ru"
                ? "Экспорт автономного ZIP-архива"
                : "Mustaqil ZIP arxiv eksporti"}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-[28px] h-[28px] border border-[#23252A] hover:border-[#2563EB] flex items-center justify-center text-[#98A0AC] hover:text-[#F1F3F5] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto studio-scroll flex flex-col">
          {/* Localization audit */}
          <div className="p-3 border-b border-[#23252A] flex flex-col gap-2">
            <div className="font-mono-tech text-[9px] uppercase tracking-[0.08em] text-[#98A0AC]">
              {uiLocale === "ru"
                ? "Проверка готовности локализации RU / UZ"
                : "RU / UZ lokalizatsiya tayyorgarligi"}
            </div>
            <div className="grid grid-cols-2 border border-[#23252A]">
              {(["ru", "uz"] as const).map((loc) => {
                const pct = loc === "ru" ? audit.ruPercent : audit.uzPercent;
                const missing = audit.missingByLocale[loc];
                const ok = missing === 0;
                return (
                  <div
                    key={loc}
                    className="p-3 border-r last:border-r-0 border-[#23252A] bg-[#0E1014] flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      {ok ? (
                        <Check className="w-4 h-4 text-[#22C55E]" strokeWidth={2} />
                      ) : (
                        <AlertCircle
                          className="w-4 h-4 text-[#F59E0B]"
                          strokeWidth={2}
                        />
                      )}
                      <div>
                        <div className="font-mono-tech text-[11px] font-semibold text-[#F1F3F5] uppercase">
                          {loc} — {pct}%
                        </div>
                        <div className="text-[10px] text-[#98A0AC]">
                          {ok
                            ? uiLocale === "ru"
                              ? "Все поля заполнены"
                              : "Barcha maydonlar to'liq"
                            : uiLocale === "ru"
                              ? `Пропущено полей: ${missing}`
                              : `Bo'sh maydonlar: ${missing}`}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Export capabilities summary */}
          <div className="px-3 py-2 border-b border-[#23252A] bg-[#0D0E12] text-[10px] text-[#98A0AC] font-mono-tech flex flex-wrap gap-x-4 gap-y-1">
            <span>HTML + MULTI-PAGE</span>
            <span>@MEDIA 1024 / 768</span>
            <span>CHROME TAILWIND CSS</span>
            <span>RU/UZ APP.JS</span>
            <span>ASSETS/*.WEBP</span>
          </div>

          {/* File manifest */}
          <div className="p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[9px] uppercase tracking-[0.08em] text-[#98A0AC]">
                {uiLocale === "ru" ? "Состав архива" : "Arxiv tarkibi"} (
                {manifest.length})
              </span>
              <span className="font-mono-tech text-[9px] text-[#656D79]">
                DEFLATE ZIP
              </span>
            </div>
            <div className="border border-[#23252A] bg-[#0C0D10] max-h-[240px] overflow-y-auto studio-scroll">
              {manifest.map((entry) => {
                const Icon =
                  entry.kind === "asset"
                    ? FileImage
                    : entry.kind === "css" || entry.kind === "js"
                      ? FileCode2
                      : FileText;
                return (
                  <div
                    key={entry.path}
                    className="h-[28px] px-3 border-b last:border-b-0 border-[#1E2128] flex items-center justify-between gap-2 font-mono-tech text-[10px]"
                  >
                    <span className="flex items-center gap-2 text-[#D1D5DB] truncate">
                      <Icon
                        className="w-3 h-3 text-[#656D79] shrink-0"
                        strokeWidth={1.5}
                      />
                      <span className="truncate">{entry.path}</span>
                    </span>
                    <span className="text-[9px] text-[#656D79] uppercase shrink-0">
                      {entry.kind}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {error ? (
            <div className="mx-3 mb-3 px-2.5 py-2 border border-[#EF4444]/40 bg-[#EF4444]/10 text-[11px] text-[#FCA5A5]">
              {error}
            </div>
          ) : null}

          {doneFile ? (
            <div className="mx-3 mb-3 px-2.5 py-2 border border-[#22C55E]/40 bg-[#22C55E]/10 text-[11px] text-[#86EFAC] flex items-center gap-2">
              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span>
                {uiLocale === "ru"
                  ? `Архив сформирован и скачан: ${doneFile}`
                  : `Arxiv tayyorlandi va yuklab olindi: ${doneFile}`}
              </span>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#0C0D10] border-t border-[#23252A] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-[32px] px-3 border border-[#23252A] text-[11px] text-[#98A0AC] hover:text-[#F1F3F5] cursor-pointer"
          >
            {uiLocale === "ru" ? "Закрыть" : "Yopish"}
          </button>
          <button
            type="button"
            data-testid="export-zip-download-btn"
            disabled={exporting}
            onClick={() => void handleDownloadZip()}
            className="h-[32px] px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {exporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
            ) : (
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
            )}
            <span>
              {exporting
                ? uiLocale === "ru"
                  ? "Сборка ZIP..."
                  : "ZIP yig'ilmoqda..."
                : uiLocale === "ru"
                  ? "Скачать ZIP-архив"
                  : "ZIP arxivni yuklash"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
