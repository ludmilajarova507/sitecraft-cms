"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Image as ImageIcon, Link2, Trash2, Upload, X } from "lucide-react";
import { BUILTIN_VISUAL_LIST } from "@/lib/media-art";
import type { Locale, MediaAsset } from "@/types/project";

export const MEDIA_UPDATED_EVENT = "sitecraft:media-updated";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  locale?: Locale;
  testIdPrefix?: string;
  compact?: boolean;
  onMediaChanged?: () => void;
}

type UploaderTab = "uploaded" | "builtin" | "url";

export function ImageUploader({
  value,
  onChange,
  label,
  locale = "ru",
  testIdPrefix = "image-uploader",
  compact = false,
  onMediaChanged,
}: ImageUploaderProps) {
  const [tab, setTab] = useState<UploaderTab>("uploaded");
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadMedia = useCallback(async () => {
    try {
      const res = await fetch("/api/media", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { items?: MediaAsset[] };
      if (Array.isArray(data.items)) {
        setItems(data.items);
      }
    } catch {
      // Ignore transient dev server errors
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/media", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: MediaAsset[] } | null) => {
        if (!cancelled && data && Array.isArray(data.items)) {
          setItems(data.items);
        }
      })
      .catch(() => {
        // Ignore transient network errors
      });

    const handleSync = () => {
      void loadMedia();
    };
    window.addEventListener(MEDIA_UPDATED_EVENT, handleSync);
    return () => {
      cancelled = true;
      window.removeEventListener(MEDIA_UPDATED_EVENT, handleSync);
    };
  }, [loadMedia]);

  const handleUploadFile = async (file: File) => {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError(
        locale === "ru"
          ? "Поддерживаются только изображения (PNG, JPG, WebP, GIF, AVIF)."
          : "Faqat rasm fayllari ruxsat etilgan (PNG, JPG, WebP, GIF, AVIF)."
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError(
        locale === "ru"
          ? "Максимальный размер файла — 10 МБ."
          : "Faylning maksimal hajmi — 10 MB."
      );
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { asset?: MediaAsset; error?: string };
      if (!res.ok || !data.asset) {
        setError(
          data.error ||
            (locale === "ru"
              ? "Не удалось загрузить изображение."
              : "Rasmni yuklab bo'lmadi.")
        );
        return;
      }

      onChange(data.asset.url);
      setTab("uploaded");
      await loadMedia();
      window.dispatchEvent(new CustomEvent(MEDIA_UPDATED_EVENT));
      onMediaChanged?.();
    } catch {
      setError(
        locale === "ru" ? "Сетевая ошибка при загрузке." : "Yuklashda tarmoq xatosi."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAsset = async (filename: string, assetUrl: string) => {
    try {
      const res = await fetch(`/api/media/${encodeURIComponent(filename)}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      if (value === assetUrl) {
        onChange("");
      }
      await loadMedia();
      window.dispatchEvent(new CustomEvent(MEDIA_UPDATED_EVENT));
      onMediaChanged?.();
    } catch {
      // Ignore transient delete errors
    }
  };

  const labels = {
    uploaded: locale === "ru" ? "Загруженные" : "Yuklangan",
    builtin: locale === "ru" ? "Встроенные" : "Ichki",
    url: "URL",
    dropHint:
      locale === "ru"
        ? "Перетащите фото или выберите файл"
        : "Rasmni tashlang yoki fayl tanlang",
    converting: locale === "ru" ? "Сжатие в WebP..." : "WebP ga siqilmoqda...",
    emptyUploaded:
      locale === "ru"
        ? "Пока нет загруженных .webp файлов."
        : "Hali yuklangan .webp fayllar yo'q.",
    clear: locale === "ru" ? "Очистить" : "Tozalash",
  };

  return (
    <div
      className="flex flex-col gap-1.5"
      data-testid={`${testIdPrefix}-root`}
    >
      {label ? (
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tech text-[9px] uppercase tracking-[0.06em] text-[#98A0AC]">
            {label}
          </span>
          {value ? (
            <button
              type="button"
              onClick={() => onChange("")}
              className="font-mono-tech text-[9px] text-[#656D79] hover:text-[#EF4444] flex items-center gap-0.5 cursor-pointer"
              title={labels.clear}
            >
              <X className="w-2.5 h-2.5" strokeWidth={2} />
              {labels.clear}
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Current preview strip */}
      {value ? (
        <div className="flex items-center gap-2 p-1.5 bg-[#0C0D10] border border-[#23252A]">
          <img
            src={value}
            alt=""
            className="w-9 h-7 object-cover border border-[#2F333A] shrink-0 bg-[#18191D]"
          />
          <span className="font-mono-tech text-[9px] text-[#C9CFD8] truncate flex-1 min-w-0">
            {value.startsWith("data:") ? "builtin://svg-visual" : value}
          </span>
        </div>
      ) : null}

      {/* Drag & Drop upload zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) void handleUploadFile(dropped);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border border-dashed px-2.5 py-2 flex items-center justify-center gap-2 text-center cursor-pointer transition-colors ${
          dragOver
            ? "border-[#2563EB] bg-[#2563EB]/15 text-[#F1F3F5]"
            : "border-[#2F333A] bg-[#0E1014] hover:border-[#2563EB]/70 text-[#98A0AC]"
        }`}
      >
        <Upload className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" strokeWidth={1.5} />
        <span className="text-[10px]">
          {uploading ? labels.converting : labels.dropHint}
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
          data-testid={`${testIdPrefix}-file-input`}
          className="hidden"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            if (picked) void handleUploadFile(picked);
            e.target.value = "";
          }}
        />
      </div>

      {error ? (
        <div className="px-2 py-1 border border-[#EF4444]/40 bg-[#EF4444]/10 text-[10px] text-[#FCA5A5]">
          {error}
        </div>
      ) : null}

      {/* Tabs: Uploaded | Builtin | URL */}
      <div className="grid grid-cols-3 border border-[#23252A]">
        {(
          [
            { id: "uploaded", label: labels.uploaded, icon: Upload },
            { id: "builtin", label: labels.builtin, icon: ImageIcon },
            { id: "url", label: labels.url, icon: Link2 },
          ] as Array<{ id: UploaderTab; label: string; icon: typeof Upload }>
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`${testIdPrefix}-tab-${item.id}`}
              onClick={() => {
                setTab(item.id);
                if (item.id === "uploaded") void loadMedia();
              }}
              className={`h-[24px] px-1 flex items-center justify-center gap-1 text-[9px] font-mono-tech uppercase border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                active
                  ? "bg-[#2563EB]/20 text-[#F1F3F5]"
                  : "bg-[#0E1014] text-[#656D79] hover:text-[#E5E7EB]"
              }`}
            >
              <Icon className="w-2.5 h-2.5" strokeWidth={1.5} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      {tab === "uploaded" ? (
        items.length === 0 ? (
          <div className="p-2.5 border border-[#23252A] bg-[#0C0D10] text-[10px] text-[#656D79] text-center">
            {labels.emptyUploaded}
          </div>
        ) : (
          <div
            className={`grid grid-cols-2 gap-1.5 ${
              compact ? "max-h-[172px]" : "max-h-[280px]"
            } overflow-y-auto studio-scroll pr-0.5`}
          >
            {items.map((asset) => {
              const selected = value === asset.url;
              return (
                <div
                  key={asset.filename}
                  data-testid={`${testIdPrefix}-asset-${asset.filename}`}
                  onClick={() => onChange(asset.url)}
                  className={`group relative border bg-[#0C0D10] cursor-pointer overflow-hidden ${
                    selected
                      ? "border-[#2563EB]"
                      : "border-[#23252A] hover:border-[#3B404A]"
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#18191D]">
                    <img
                      src={asset.url}
                      alt={asset.filename}
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <button
                    type="button"
                    data-testid={`${testIdPrefix}-delete-${asset.filename}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDeleteAsset(asset.filename, asset.url);
                    }}
                    title="Delete"
                    className="absolute top-1 right-1 w-[18px] h-[18px] bg-[#0C0D10]/85 border border-[#2F333A] text-[#98A0AC] hover:text-[#EF4444] hover:border-[#EF4444] flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
                  >
                    <Trash2 className="w-2.5 h-2.5" strokeWidth={1.5} />
                  </button>
                  <div className="px-1.5 py-1 flex items-center justify-between gap-1 font-mono-tech text-[8px] text-[#98A0AC] border-t border-[#23252A]">
                    <span className="truncate">WEBP</span>
                    <span className="shrink-0">{formatBytes(asset.sizeBytes)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : null}

      {tab === "builtin" ? (
        <div
          className={`grid grid-cols-2 gap-1.5 ${
            compact ? "max-h-[172px]" : "max-h-[280px]"
          } overflow-y-auto studio-scroll pr-0.5`}
        >
          {BUILTIN_VISUAL_LIST.map((vis) => {
            const selected = value === vis.url;
            return (
              <button
                key={vis.id}
                type="button"
                onClick={() => onChange(vis.url)}
                className={`text-left border bg-[#0C0D10] overflow-hidden cursor-pointer ${
                  selected
                    ? "border-[#2563EB]"
                    : "border-[#23252A] hover:border-[#3B404A]"
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#18191D]">
                  <img
                    src={vis.url}
                    alt={vis.label}
                    className="w-full h-full object-cover block"
                  />
                </div>
                <div className="px-1.5 py-1 font-mono-tech text-[8px] text-[#98A0AC] truncate border-t border-[#23252A]">
                  {vis.label}
                </div>
              </button>
            );
          })}
        </div>
      ) : null}

      {tab === "url" ? (
        <input
          type="text"
          data-testid={`${testIdPrefix}-url-input`}
          value={value}
          placeholder="https://... or /api/media/file/..."
          onChange={(e) => onChange(e.target.value)}
          className="h-[26px] px-2 font-mono-tech text-[10px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
        />
      ) : null}
    </div>
  );
}
