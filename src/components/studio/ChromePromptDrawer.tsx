"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, FileCode2, Plus, X } from "lucide-react";
import type { CustomChromeBlock, Locale } from "@/types/project";

interface ChromePromptDrawerProps {
  block: CustomChromeBlock | null;
  uiLocale?: Locale;
  onClose: () => void;
  onInsert?: (block: CustomChromeBlock) => void;
}

export function ChromePromptDrawer({
  block,
  uiLocale = "ru",
  onClose,
  onInsert,
}: ChromePromptDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!block) return null;

  const fieldKeys = Array.from(
    new Set([
      ...Object.keys(block.fields?.ru ?? {}),
      ...Object.keys(block.fields?.uz ?? {}),
    ])
  );

  const handleCopy = async () => {
    const text = block.designPrompt || block.html;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      onClick={onClose}
      data-testid="chrome-prompt-drawer"
    >
      <div
        className="w-full max-w-[520px] h-full bg-[#111215] border-l border-[#23252A] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="h-[46px] shrink-0 px-4 border-b border-[#23252A] flex items-center justify-between bg-[#0C0D10]">
          <div className="flex items-center gap-2 min-w-0">
            <FileCode2 className="w-4 h-4 text-[#2563EB] shrink-0" strokeWidth={1.5} />
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#F1F3F5] truncate">
              Design Prompt // {block.name}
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
          {/* Meta table */}
          <div className="grid grid-cols-2 border-b border-[#23252A]">
            <div className="p-3 border-r border-[#23252A]">
              <div className="font-mono-tech text-[9px] uppercase text-[#656D79] mb-1">
                {uiLocale === "ru" ? "Категория" : "Toifa"}
              </div>
              <span className="font-mono-tech text-[11px] px-1.5 py-0.5 bg-[#1B1E25] border border-[#2A2E37] text-[#E5E7EB] uppercase">
                {block.category}
              </span>
            </div>
            <div className="p-3">
              <div className="font-mono-tech text-[9px] uppercase text-[#656D79] mb-1">
                {uiLocale === "ru" ? "Домен источника" : "Manba domeni"}
              </div>
              <div className="flex items-center gap-1.5 font-mono-tech text-[11px] text-[#E5E7EB] truncate">
                <span className="truncate">{block.domain}</span>
                {block.sourceUrl ? (
                  <a
                    href={block.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#2563EB] hover:text-[#60A5FA] shrink-0"
                  >
                    <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          {/* Detected data-fields */}
          <div className="p-3 border-b border-[#23252A]">
            <div className="font-mono-tech text-[9px] uppercase text-[#656D79] mb-2">
              Detected data-field keys ({fieldKeys.length})
            </div>
            {fieldKeys.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {fieldKeys.map((k) => {
                  const hasUz = Boolean(block.fields.uz?.[k]?.trim());
                  return (
                    <span
                      key={k}
                      className={`font-mono-tech text-[10px] px-2 py-0.5 border ${
                        hasUz
                          ? "bg-[#16181D] border-[#2A2E37] text-[#E5E7EB]"
                          : "bg-[#F59E0B]/10 border-[#F59E0B]/40 text-[#FCD34D]"
                      }`}
                    >
                      {k} {hasUz ? "RU/UZ" : "RU"}
                    </span>
                  );
                })}
              </div>
            ) : (
              <span className="text-[11px] text-[#656D79]">
                No data-field attributes detected.
              </span>
            )}
          </div>

          {/* Design Prompt content */}
          <div className="p-3 border-b border-[#23252A] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[9px] uppercase text-[#656D79]">
                Design Prompt
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="h-[24px] px-2 border border-[#23252A] hover:border-[#2563EB] font-mono-tech text-[10px] text-[#E5E7EB] flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-[#22C55E]" strokeWidth={2} />
                    {uiLocale === "ru" ? "Скопировано" : "Nusxalandi"}
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" strokeWidth={1.5} />
                    {uiLocale === "ru" ? "Копировать" : "Nusxalash"}
                  </>
                )}
              </button>
            </div>
            <pre
              data-testid="chrome-prompt-text"
              className="m-0 p-3 bg-[#0C0D10] border border-[#23252A] font-mono-tech text-[11px] text-[#D1D5DB] whitespace-pre-wrap leading-relaxed"
            >
              {block.designPrompt || "Design Prompt не был передан при импорте."}
            </pre>
          </div>

          {/* Sanitized HTML preview */}
          <div className="p-3 flex flex-col gap-2">
            <span className="font-mono-tech text-[9px] uppercase text-[#656D79]">
              Sanitized HTML ({block.html.length} chars)
            </span>
            <pre className="m-0 p-3 bg-[#0C0D10] border border-[#23252A] font-mono-tech text-[10px] text-[#98A0AC] whitespace-pre-wrap max-h-[220px] overflow-y-auto studio-scroll">
              {block.html}
            </pre>
          </div>
        </div>

        {/* Footer */}
        {onInsert ? (
          <div className="p-3 border-t border-[#23252A] bg-[#0C0D10] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-[30px] px-3 border border-[#23252A] text-[11px] text-[#98A0AC] hover:text-[#F1F3F5] cursor-pointer"
            >
              {uiLocale === "ru" ? "Закрыть" : "Yopish"}
            </button>
            <button
              type="button"
              onClick={() => {
                onInsert(block);
                onClose();
              }}
              className="h-[30px] px-3.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              {uiLocale === "ru" ? "Добавить на холст" : "Xolstga qo'shish"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
