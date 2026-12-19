"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  Database,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import type { CmsItem } from "@/types/project";
import { CmsItemDrawer } from "./CmsItemDrawer";

function formatUzs(val: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(val)} UZS`;
}

interface CmsWorkspaceProps {
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
}

export function CmsWorkspace({
  selectedCategoryId,
  onSelectCategory,
}: CmsWorkspaceProps) {
  const project = useProjectStore((s) => s.project);
  const uiLocale = useProjectStore((s) => s.uiLocale);
  const contentLocale = useProjectStore((s) => s.contentLocale);
  const deleteCmsItem = useProjectStore((s) => s.deleteCmsItem);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CmsItem | null>(null);

  const isProducts = project.cmsMode === "products";

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return project.items.filter((item) => {
      if (
        selectedCategoryId !== "all" &&
        item.categoryId !== selectedCategoryId
      ) {
        return false;
      }
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = [
          item.slug,
          item.content.ru?.title,
          item.content.uz?.title,
          item.content.ru?.badge,
          item.content.uz?.badge,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [project.items, selectedCategoryId, statusFilter, search]);

  const openNew = () => {
    setEditingItem(null);
    setDrawerOpen(true);
  };

  const openEdit = (item: CmsItem) => {
    setEditingItem(item);
    setDrawerOpen(true);
  };

  return (
    <main className="flex-1 min-w-0 h-full flex flex-col bg-[#131418] overflow-hidden">
      {/* Toolbar */}
      <div className="h-[46px] shrink-0 px-4 bg-[#111215] border-b border-[#23252A] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Database className="w-4 h-4 text-[#2563EB] shrink-0" strokeWidth={1.5} />
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#F1F3F5] truncate">
            {isProducts
              ? uiLocale === "ru"
                ? "Мини-CMS // Товары (UZS)"
                : "Mini-CMS // Mahsulotlar (UZS)"
              : uiLocale === "ru"
                ? "Мини-CMS // Статьи"
                : "Mini-CMS // Maqolalar"}
          </span>
          <span className="font-mono-tech text-[10px] px-1.5 py-0.5 bg-[#1B1E25] border border-[#2A2E37] text-[#98A0AC]">
            {filteredItems.length} / {project.items.length}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-[#656D79] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              type="text"
              data-testid="cms-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={uiLocale === "ru" ? "Поиск..." : "Qidirish..."}
              className="h-[28px] w-[170px] pl-7 pr-2 bg-[#0E1014] border border-[#23252A] text-[11px] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "published" | "draft")
            }
            className="h-[28px] px-2 bg-[#0E1014] border border-[#23252A] font-mono-tech text-[10px] uppercase text-[#E5E7EB] focus:outline-none focus:border-[#2563EB]"
          >
            <option value="all">ALL</option>
            <option value="published">PUB</option>
            <option value="draft">DRAFT</option>
          </select>

          <button
            type="button"
            data-testid="cms-new-item-btn"
            onClick={openNew}
            className="h-[28px] px-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>
              {isProducts
                ? uiLocale === "ru"
                  ? "Новый товар"
                  : "Yangi mahsulot"
                : uiLocale === "ru"
                  ? "Новая статья"
                  : "Yangi maqola"}
            </span>
          </button>
        </div>
      </div>

      {/* Category quick filter bar */}
      <div className="shrink-0 px-4 py-2 bg-[#0E0F13] border-b border-[#23252A] flex items-center gap-1.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => onSelectCategory("all")}
          className={`h-[24px] px-2.5 border font-mono-tech text-[10px] uppercase cursor-pointer shrink-0 ${
            selectedCategoryId === "all"
              ? "bg-[#2563EB]/20 border-[#2563EB] text-[#F1F3F5]"
              : "bg-[#111215] border-[#23252A] text-[#98A0AC] hover:text-[#F1F3F5]"
          }`}
        >
          {uiLocale === "ru" ? "Все" : "Barchasi"} ({project.items.length})
        </button>
        {project.categories.map((cat) => {
          const count = project.items.filter((i) => i.categoryId === cat.id).length;
          const active = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`h-[24px] px-2.5 border text-[11px] cursor-pointer shrink-0 flex items-center gap-1.5 ${
                active
                  ? "bg-[#2563EB]/20 border-[#2563EB] text-[#F1F3F5]"
                  : "bg-[#111215] border-[#23252A] text-[#98A0AC] hover:text-[#F1F3F5]"
              }`}
            >
              <span>{cat.name[uiLocale]}</span>
              <span className="font-mono-tech text-[9px] text-[#656D79]">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Dense table */}
      <div className="flex-1 min-h-0 overflow-auto studio-scroll">
        {filteredItems.length === 0 ? (
          <div className="h-[280px] flex flex-col items-center justify-center gap-3 text-[#656D79]">
            <p className="text-[12px] m-0">
              {uiLocale === "ru"
                ? "Записи по выбранному фильтру не найдены."
                : "Tanlangan filtr bo'yicha yozuvlar topilmadi."}
            </p>
            <button
              type="button"
              onClick={openNew}
              className="h-[28px] px-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              {isProducts
                ? uiLocale === "ru"
                  ? "Создать товар"
                  : "Mahsulot yaratish"
                : uiLocale === "ru"
                  ? "Создать статью"
                  : "Maqola yaratish"}
            </button>
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 bg-[#111215] z-10">
              <tr className="font-mono-tech text-[9px] uppercase tracking-[0.08em] text-[#98A0AC]">
                <th className="py-2 px-3 border-b border-r border-[#23252A] w-[58px]">
                  Img
                </th>
                <th className="py-2 px-3 border-b border-r border-[#23252A]">
                  {uiLocale === "ru" ? "Название / Slug" : "Nomi / Slug"}
                </th>
                <th className="py-2 px-3 border-b border-r border-[#23252A] w-[150px]">
                  {uiLocale === "ru" ? "Категория" : "Toifa"}
                </th>
                <th className="py-2 px-3 border-b border-r border-[#23252A] w-[140px]">
                  {isProducts
                    ? uiLocale === "ru"
                      ? "Цена (UZS)"
                      : "Narx (UZS)"
                    : uiLocale === "ru"
                      ? "Дата"
                      : "Sana"}
                </th>
                <th className="py-2 px-3 border-b border-r border-[#23252A] w-[112px]">
                  RU / UZ
                </th>
                <th className="py-2 px-3 border-b border-r border-[#23252A] w-[82px]">
                  Status
                </th>
                <th className="py-2 px-3 border-b border-[#23252A] w-[76px] text-right">
                  Act
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const cat = project.categories.find((c) => c.id === item.categoryId);
                const ruOk = Boolean(
                  item.content.ru?.title?.trim() && item.content.ru?.excerpt?.trim()
                );
                const uzOk = Boolean(
                  item.content.uz?.title?.trim() && item.content.uz?.excerpt?.trim()
                );
                const displayTitle =
                  item.content[contentLocale]?.title ||
                  item.content.ru?.title ||
                  item.content.uz?.title ||
                  item.slug;
                const displayBadge =
                  item.content[contentLocale]?.badge || item.content.ru?.badge;

                return (
                  <tr
                    key={item.id}
                    data-testid={`cms-row-${item.id}`}
                    onClick={() => openEdit(item)}
                    className="hover:bg-[#191C22] cursor-pointer transition-colors"
                  >
                    <td className="py-2 px-3 border-b border-r border-[#23252A]">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt=""
                          className="w-[42px] h-[28px] object-cover border border-[#2A2E37] block bg-[#0C0D10]"
                        />
                      ) : (
                        <div className="w-[42px] h-[28px] border border-[#23252A] bg-[#0C0D10] flex items-center justify-center font-mono-tech text-[8px] text-[#4B525E]">
                          NO
                        </div>
                      )}
                    </td>
                    <td className="py-2 px-3 border-b border-r border-[#23252A]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[12px] font-medium text-[#F1F3F5] truncate">
                          {displayTitle}
                        </span>
                        {displayBadge ? (
                          <span className="font-mono-tech text-[8px] px-1.5 py-0.5 bg-[#1B1E25] border border-[#2A2E37] text-[#C9CFD8] uppercase shrink-0">
                            {displayBadge}
                          </span>
                        ) : null}
                      </div>
                      <div className="font-mono-tech text-[9px] text-[#656D79] mt-0.5">
                        items/{item.slug}.html
                      </div>
                    </td>
                    <td className="py-2 px-3 border-b border-r border-[#23252A] text-[11px] text-[#C9CFD8]">
                      {cat?.name[uiLocale] ?? "—"}
                    </td>
                    <td className="py-2 px-3 border-b border-r border-[#23252A] font-mono-tech text-[11px] text-[#F1F3F5]">
                      {isProducts
                        ? item.priceUzs !== undefined
                          ? formatUzs(item.priceUzs)
                          : "0 UZS"
                        : item.publishedAt}
                    </td>
                    <td className="py-2 px-3 border-b border-r border-[#23252A]">
                      <div className="flex items-center gap-2 font-mono-tech text-[9px]">
                        <span className="flex items-center gap-0.5 text-[#E5E7EB]">
                          RU
                          {ruOk ? (
                            <Check className="w-3 h-3 text-[#22C55E]" strokeWidth={2} />
                          ) : (
                            <AlertCircle className="w-3 h-3 text-[#F59E0B]" strokeWidth={2} />
                          )}
                        </span>
                        <span className="flex items-center gap-0.5 text-[#E5E7EB]">
                          UZ
                          {uzOk ? (
                            <Check className="w-3 h-3 text-[#22C55E]" strokeWidth={2} />
                          ) : (
                            <AlertCircle className="w-3 h-3 text-[#F59E0B]" strokeWidth={2} />
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="py-2 px-3 border-b border-r border-[#23252A]">
                      <span
                        className={`font-mono-tech text-[9px] px-1.5 py-0.5 border uppercase ${
                          item.status === "published"
                            ? "bg-[#22C55E]/10 border-[#22C55E]/40 text-[#86EFAC]"
                            : "bg-[#1B1E25] border-[#2A2E37] text-[#98A0AC]"
                        }`}
                      >
                        {item.status === "published" ? "PUB" : "DRAFT"}
                      </span>
                    </td>
                    <td
                      className="py-2 px-3 border-b border-[#23252A] text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          title="Edit"
                          className="w-[24px] h-[24px] border border-[#23252A] hover:border-[#2563EB] flex items-center justify-center text-[#98A0AC] hover:text-[#F1F3F5] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCmsItem(item.id)}
                          title="Delete"
                          className="w-[24px] h-[24px] border border-[#23252A] hover:border-[#EF4444] flex items-center justify-center text-[#98A0AC] hover:text-[#EF4444] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {drawerOpen ? (
        <CmsItemDrawer
          key={editingItem?.id ?? "new-item"}
          item={editingItem}
          defaultCategoryId={selectedCategoryId}
          onClose={() => {
            setDrawerOpen(false);
            setEditingItem(null);
          }}
        />
      ) : null}
    </main>
  );
}
