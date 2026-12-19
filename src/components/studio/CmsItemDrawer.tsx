"use client";

import { useState } from "react";
import { AlertCircle, Check, Languages, Loader2, Save, Trash2, X } from "lucide-react";
import { requestAiTranslation } from "@/lib/ai-translate-client";
import { slugifyText } from "@/lib/slugify";
import { useProjectStore } from "@/store/useProjectStore";
import type { CmsItem, Locale } from "@/types/project";
import { ImageUploader } from "./ImageUploader";

function formatUzs(val: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(val)} UZS`;
}

interface CmsItemDrawerProps {
  item: CmsItem | null;
  defaultCategoryId?: string;
  onClose: () => void;
}

export function CmsItemDrawer({
  item,
  defaultCategoryId,
  onClose,
}: CmsItemDrawerProps) {
  const project = useProjectStore((s) => s.project);
  const uiLocale = useProjectStore((s) => s.uiLocale);
  const contentLocale = useProjectStore((s) => s.contentLocale);
  const addCmsItem = useProjectStore((s) => s.addCmsItem);
  const updateCmsItem = useProjectStore((s) => s.updateCmsItem);
  const deleteCmsItem = useProjectStore((s) => s.deleteCmsItem);

  const isProducts = project.cmsMode === "products";
  const initialCat =
    item?.categoryId ||
    (defaultCategoryId && defaultCategoryId !== "all" ? defaultCategoryId : "") ||
    project.categories[0]?.id ||
    "";

  const [editLocale, setEditLocale] = useState<Locale>(contentLocale);
  const [categoryId, setCategoryId] = useState(initialCat);
  const [status, setStatus] = useState<"published" | "draft">(
    item?.status ?? "published"
  );
  const [slug, setSlug] = useState(item?.slug ?? "");
  const [publishedAt, setPublishedAt] = useState(
    item?.publishedAt ?? new Date().toISOString().slice(0, 10)
  );
  const [priceUzs, setPriceUzs] = useState<string>(
    item?.priceUzs !== undefined ? String(item.priceUzs) : ""
  );
  const [imageUrl, setImageUrl] = useState(item?.imageUrl ?? "");
  const [content, setContent] = useState<CmsItem["content"]>({
    ru: {
      title: item?.content.ru?.title ?? "",
      excerpt: item?.content.ru?.excerpt ?? "",
      body: item?.content.ru?.body ?? "",
      badge: item?.content.ru?.badge ?? "",
      author: item?.content.ru?.author ?? "",
    },
    uz: {
      title: item?.content.uz?.title ?? "",
      excerpt: item?.content.uz?.excerpt ?? "",
      body: item?.content.uz?.body ?? "",
      badge: item?.content.uz?.badge ?? "",
      author: item?.content.uz?.author ?? "",
    },
  });
  const [error, setError] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateNote, setTranslateNote] = useState<string | null>(null);

  const otherLocale: Locale = editLocale === "ru" ? "uz" : "ru";

  const handleAiTranslateItem = async () => {
    const src = content[editLocale];
    const fields: Record<string, string> = {};
    if (src.title.trim()) fields.title = src.title;
    if (src.excerpt.trim()) fields.excerpt = src.excerpt;
    if (src.body.trim()) fields.body = src.body;
    if (src.badge?.trim()) fields.badge = src.badge;
    if (src.author?.trim()) fields.author = src.author;
    if (Object.keys(fields).length === 0) return;

    setTranslating(true);
    setTranslateNote(null);
    try {
      const res = await requestAiTranslation(fields, editLocale, otherLocale);
      setContent((prev) => ({
        ...prev,
        [otherLocale]: {
          ...prev[otherLocale],
          ...res.translated,
        },
      }));
      const tag = res.provider === "fallback" ? "LOCAL" : res.provider.toUpperCase();
      setTranslateNote(`${otherLocale.toUpperCase()} (${tag})`);
      setEditLocale(otherLocale);
    } catch {
      setError(
        uiLocale === "ru"
          ? "Ошибка ИИ-перевода. Проверьте ключи в .env."
          : "AI tarjima xatosi. .env kalitlarini tekshiring."
      );
    } finally {
      setTranslating(false);
    }
  };

  const updateLocalized = (
    field: "title" | "excerpt" | "body" | "badge" | "author",
    value: string
  ) => {
    setContent((prev) => ({
      ...prev,
      [editLocale]: {
        ...prev[editLocale],
        [field]: value,
      },
    }));
  };

  const isLocaleComplete = (loc: Locale) =>
    Boolean(content[loc].title.trim() && content[loc].excerpt.trim());

  const handleSave = () => {
    const hasTitle = Boolean(
      content.ru.title.trim() || content.uz.title.trim()
    );
    if (!hasTitle) {
      setError(
        uiLocale === "ru"
          ? "Укажите название хотя бы на одном языке (RU или UZ)."
          : "Kamida bitta tilda (RU yoki UZ) nomini kiriting."
      );
      return;
    }

    const parsedPrice =
      isProducts && priceUzs.trim() !== ""
        ? Math.max(0, Math.round(Number(priceUzs.replace(/\s+/g, ""))))
        : undefined;

    if (isProducts && priceUzs.trim() !== "" && Number.isNaN(parsedPrice)) {
      setError(
        uiLocale === "ru"
          ? "Некорректная цена в UZS."
          : "UZS narxi noto'g'ri kiritilgan."
      );
      return;
    }

    const safeSlug = slugifyText(
      slug.trim() || content.uz.title || content.ru.title,
      isProducts ? "product" : "article"
    );

    const payload: Omit<CmsItem, "id"> = {
      slug: safeSlug,
      categoryId,
      priceUzs: parsedPrice,
      imageUrl: imageUrl.trim(),
      publishedAt: publishedAt || new Date().toISOString().slice(0, 10),
      status,
      content,
    };

    if (item) {
      updateCmsItem(item.id, payload);
    } else {
      addCmsItem(payload);
    }
    onClose();
  };

  const handleDelete = () => {
    if (!item) return;
    deleteCmsItem(item.id);
    onClose();
  };

  const activeContent = content[editLocale];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      onClick={onClose}
      data-testid="cms-item-drawer"
    >
      <div
        className="w-full max-w-[560px] h-full bg-[#111215] border-l border-[#23252A] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="h-[46px] shrink-0 px-4 border-b border-[#23252A] bg-[#0C0D10] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F1F3F5] truncate">
              {item
                ? uiLocale === "ru"
                  ? `Редактирование // ${isProducts ? "Товар" : "Статья"}`
                  : `Tahrirlash // ${isProducts ? "Mahsulot" : "Maqola"}`
                : uiLocale === "ru"
                  ? `Новая запись // ${isProducts ? "Товар UZS" : "Статья"}`
                  : `Yangi yozuv // ${isProducts ? "Mahsulot UZS" : "Maqola"}`}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-[28px] h-[28px] border border-[#23252A] hover:border-[#2563EB] flex items-center justify-center text-[#98A0AC] hover:text-[#F1F3F5] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 min-h-0 overflow-y-auto studio-scroll flex flex-col">
          {error ? (
            <div className="mx-3 mt-3 px-2.5 py-2 border border-[#EF4444]/40 bg-[#EF4444]/10 text-[11px] text-[#FCA5A5]">
              {error}
            </div>
          ) : null}

          {/* Meta grid */}
          <div className="grid grid-cols-2 border-b border-[#23252A]">
            <div className="p-3 border-r border-b border-[#23252A] flex flex-col gap-1">
              <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                {uiLocale === "ru" ? "Категория" : "Toifa"}
              </label>
              <select
                data-testid="cms-item-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-[26px] px-2 bg-[#0E1014] border border-[#23252A] text-[11px] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
              >
                {project.categories.length === 0 ? (
                  <option value="">
                    {uiLocale === "ru" ? "Без категории" : "Toifasiz"}
                  </option>
                ) : (
                  project.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name[uiLocale]}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="p-3 border-b border-[#23252A] flex flex-col gap-1">
              <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                {uiLocale === "ru" ? "Статус" : "Holat"}
              </label>
              <select
                data-testid="cms-item-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "published" | "draft")
                }
                className="h-[26px] px-2 bg-[#0E1014] border border-[#23252A] text-[11px] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
              >
                <option value="published">
                  {uiLocale === "ru" ? "Опубликовано" : "Nashr qilingan"}
                </option>
                <option value="draft">
                  {uiLocale === "ru" ? "Черновик" : "Qoralama"}
                </option>
              </select>
            </div>

            <div className="p-3 border-r border-[#23252A] flex flex-col gap-1">
              <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                Slug (items/slug.html)
              </label>
              <input
                type="text"
                data-testid="cms-item-slug"
                value={slug}
                placeholder="auto-from-title"
                onChange={(e) => setSlug(e.target.value)}
                className="h-[26px] px-2 font-mono-tech text-[10px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="p-3 flex flex-col gap-1">
              <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                {uiLocale === "ru" ? "Дата публикации" : "Nashr sanasi"}
              </label>
              <input
                type="date"
                data-testid="cms-item-date"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className="h-[26px] px-2 font-mono-tech text-[10px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          {/* Product price in UZS */}
          {isProducts ? (
            <div className="p-3 border-b border-[#23252A] bg-[#0E1117] flex items-center justify-between gap-3">
              <div className="flex-1 flex flex-col gap-1">
                <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                  {uiLocale === "ru" ? "Цена (UZS)" : "Narx (UZS)"}
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  data-testid="cms-item-price-uzs"
                  value={priceUzs}
                  placeholder="1850000"
                  onChange={(e) => setPriceUzs(e.target.value)}
                  className="h-[28px] px-2 font-mono-tech text-[12px] bg-[#111215] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div className="text-right pt-3">
                <div className="font-mono-tech text-[9px] uppercase text-[#656D79]">
                  Preview
                </div>
                <div className="font-mono-tech text-[14px] font-semibold text-[#F1F3F5]">
                  {priceUzs.trim() && !Number.isNaN(Number(priceUzs))
                    ? formatUzs(Number(priceUzs))
                    : "0 UZS"}
                </div>
              </div>
            </div>
          ) : null}

          {/* Image uploader */}
          <div className="p-3 border-b border-[#23252A]">
            <ImageUploader
              value={imageUrl}
              onChange={setImageUrl}
              label={
                uiLocale === "ru"
                  ? isProducts
                    ? "Фото товара"
                    : "Обложка статьи"
                  : isProducts
                    ? "Mahsulot rasmi"
                    : "Maqola muqovasi"
              }
              locale={uiLocale}
              testIdPrefix="cms-item-image"
              compact
            />
          </div>

          {/* Locale tabs RU | UZ + AI Translate */}
          <div className="border-b border-[#23252A] bg-[#0C0D10] flex flex-col">
            <div className="grid grid-cols-2 border-b border-[#23252A]">
              {(["ru", "uz"] as const).map((loc) => {
                const complete = isLocaleComplete(loc);
                const active = editLocale === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    data-testid={`cms-item-lang-${loc}`}
                    onClick={() => setEditLocale(loc)}
                    className={`h-[34px] font-mono-tech text-[10px] uppercase tracking-[0.08em] flex items-center justify-center gap-1.5 border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                      active
                        ? "bg-[#2563EB]/15 text-[#F1F3F5] shadow-[inset_0_-2px_0_#2563EB]"
                        : "text-[#98A0AC] hover:bg-[#16181D]"
                    }`}
                  >
                    <span>{loc === "ru" ? "RU // Русский" : "UZ // O'zbekcha"}</span>
                    {complete ? (
                      <Check className="w-3 h-3 text-[#22C55E]" strokeWidth={2} />
                    ) : (
                      <AlertCircle className="w-3 h-3 text-[#F59E0B]" strokeWidth={2} />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="px-3 py-1.5 flex items-center justify-between gap-2 bg-[#101218]">
              <span className="font-mono-tech text-[9px] text-[#98A0AC]">
                {translateNote
                  ? `OK: ${translateNote}`
                  : uiLocale === "ru"
                    ? "Автоперевод текущей карточки"
                    : "Joriy kartochkani avto-tarjima"}
              </span>
              <button
                type="button"
                data-testid="cms-ai-translate-btn"
                disabled={translating}
                onClick={() => void handleAiTranslateItem()}
                className="h-[24px] px-2.5 border border-[#2563EB]/60 bg-[#2563EB]/15 hover:bg-[#2563EB] text-[#F1F3F5] font-mono-tech text-[9px] uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {translating ? (
                  <Loader2 className="w-3 h-3 animate-spin" strokeWidth={2} />
                ) : (
                  <Languages className="w-3 h-3" strokeWidth={1.75} />
                )}
                <span>
                  {uiLocale === "ru"
                    ? `Перевести (${editLocale.toUpperCase()} -> ${otherLocale.toUpperCase()})`
                    : `Tarjima (${editLocale.toUpperCase()} -> ${otherLocale.toUpperCase()})`}
                </span>
              </button>
            </div>
          </div>

          {/* Localized content fields */}
          <div className="flex flex-col">
            <div className="p-3 border-b border-[#23252A] flex flex-col gap-1">
              <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                {editLocale === "ru" ? "Заголовок (RU)" : "Sarlavha (UZ)"}
              </label>
              <input
                type="text"
                data-testid={`cms-item-title-${editLocale}`}
                value={activeContent.title}
                onChange={(e) => {
                  updateLocalized("title", e.target.value);
                  if (error) setError(null);
                }}
                className="h-[28px] px-2 text-[12px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="grid grid-cols-2 border-b border-[#23252A]">
              <div className="p-3 border-r border-[#23252A] flex flex-col gap-1">
                <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                  {editLocale === "ru" ? "Бейдж" : "Nishon (Badge)"}
                </label>
                <input
                  type="text"
                  data-testid={`cms-item-badge-${editLocale}`}
                  value={activeContent.badge ?? ""}
                  placeholder={editLocale === "ru" ? "ХИТ / НОВОЕ" : "XIT / YANGI"}
                  onChange={(e) => updateLocalized("badge", e.target.value)}
                  className="h-[26px] px-2 font-mono-tech text-[10px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div className="p-3 flex flex-col gap-1">
                <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                  {editLocale === "ru" ? "Автор" : "Muallif"}
                </label>
                <input
                  type="text"
                  value={activeContent.author ?? ""}
                  placeholder={isProducts ? "—" : "Азиз Рахимов"}
                  onChange={(e) => updateLocalized("author", e.target.value)}
                  className="h-[26px] px-2 text-[11px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="p-3 border-b border-[#23252A] flex flex-col gap-1">
              <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                {editLocale === "ru" ? "Краткое описание" : "Qisqa tavsif"}
              </label>
              <textarea
                rows={2}
                data-testid={`cms-item-excerpt-${editLocale}`}
                value={activeContent.excerpt}
                onChange={(e) => updateLocalized("excerpt", e.target.value)}
                className="p-2 text-[11px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB] resize-y"
              />
            </div>

            <div className="p-3 flex flex-col gap-1">
              <label className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                {editLocale === "ru" ? "Полный текст" : "To'liq matn"}
              </label>
              <textarea
                rows={6}
                data-testid={`cms-item-body-${editLocale}`}
                value={activeContent.body}
                onChange={(e) => updateLocalized("body", e.target.value)}
                className="p-2 text-[11px] bg-[#0E1014] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB] resize-y"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#23252A] bg-[#0C0D10] flex items-center justify-between gap-2">
          {item ? (
            <button
              type="button"
              onClick={handleDelete}
              className="h-[30px] px-3 border border-[#EF4444]/40 text-[#FCA5A5] hover:bg-[#EF4444]/15 text-[11px] flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              {uiLocale === "ru" ? "Удалить" : "O'chirish"}
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-[30px] px-3 border border-[#23252A] text-[11px] text-[#98A0AC] hover:text-[#F1F3F5] cursor-pointer"
            >
              {uiLocale === "ru" ? "Отмена" : "Bekor qilish"}
            </button>
            <button
              type="button"
              data-testid="cms-item-save-btn"
              onClick={handleSave}
              className="h-[30px] px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
              {uiLocale === "ru" ? "Сохранить" : "Saqlash"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
