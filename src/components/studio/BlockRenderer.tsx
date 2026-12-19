"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { applyDataFieldsToHtml } from "@/lib/html-sanitizer";
import type {
  BlockTextContent,
  CmsCategory,
  CmsItem,
  Locale,
  SiteBlock,
} from "@/types/project";
import { EditableText } from "./EditableText";

function formatUzs(value: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(value)} UZS`;
}

interface BlockRendererProps {
  block: SiteBlock;
  locale: Locale;
  categories: CmsCategory[];
  cmsItems: CmsItem[];
  cmsMode: "articles" | "products";
  onUpdateText: (key: keyof BlockTextContent, value: string) => void;
  onUpdateCard: (
    itemId: string,
    field: "title" | "description" | "label" | "buttonText" | "meta" | "price",
    value: string
  ) => void;
}

export function BlockRenderer({
  block,
  locale,
  categories,
  cmsItems,
  cmsMode,
  onUpdateText,
  onUpdateCard,
}: BlockRendererProps) {
  const c = block.content[locale] ?? block.content.ru;
  const [activeCategory, setActiveCategory] = useState<string>(
    block.cmsConfig?.categoryId ?? "all"
  );
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    block.items?.[0]?.id ?? null
  );

  const bgImage = block.styles.bgImage?.trim();

  const renderContent = () => {
    switch (block.type) {
      case "navbar":
        return (
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <EditableText
              value={c.brand ?? "SITECRAFT"}
              onChange={(v) => onUpdateText("brand", v)}
              tag="span"
              className="font-bold tracking-tight"
              dataTestId={`editable-${block.id}-brand`}
            />
            <div className="flex items-center gap-5 text-[13px] opacity-80">
              <span>{locale === "ru" ? "Обзор" : "Sharh"}</span>
              <span>{locale === "ru" ? "Каталог" : "Katalog"}</span>
              <span>{locale === "ru" ? "Контакты" : "Aloqa"}</span>
            </div>
            <EditableText
              value={c.primaryCta ?? "Связаться"}
              onChange={(v) => onUpdateText("primaryCta", v)}
              tag="span"
              className="sc-btn-primary"
            />
          </div>
        );

      case "hero": {
        const mediaPos = block.styles.mediaPosition;
        return (
          <div className="sc-hero-split" data-media-pos={mediaPos}>
            <div className="flex flex-col gap-5">
              {c.badge ? (
                <div className="inline-flex">
                  <EditableText
                    value={c.badge}
                    onChange={(v) => onUpdateText("badge", v)}
                    tag="span"
                    className="font-mono-tech text-[11px] uppercase tracking-[0.12em] px-2.5 py-1 border"
                  />
                </div>
              ) : null}
              <EditableText
                value={c.title ?? ""}
                onChange={(v) => onUpdateText("title", v)}
                tag="h1"
                className="sc-heading"
                dataTestId={`editable-${block.id}-title`}
              />
              {c.subtitle ? (
                <EditableText
                  value={c.subtitle}
                  onChange={(v) => onUpdateText("subtitle", v)}
                  tag="p"
                  className="sc-body m-0"
                  dataTestId={`editable-${block.id}-subtitle`}
                />
              ) : null}
              <div className="sc-hero-actions mt-1">
                {c.primaryCta ? (
                  <EditableText
                    value={c.primaryCta}
                    onChange={(v) => onUpdateText("primaryCta", v)}
                    tag="span"
                    className="sc-btn-primary"
                  />
                ) : null}
                {c.secondaryCta ? (
                  <EditableText
                    value={c.secondaryCta}
                    onChange={(v) => onUpdateText("secondaryCta", v)}
                    tag="span"
                    className="sc-btn-secondary"
                  />
                ) : null}
              </div>
            </div>

            {block.media?.imageUrl ? (
              <div
                className="sc-hero-media overflow-hidden border"
                style={{
                  borderRadius: "var(--blk-card-radius, 4px)",
                  borderColor: "var(--blk-border)",
                }}
              >
                <img
                  src={block.media.imageUrl}
                  alt={block.media.imageAlt?.[locale] ?? c.title ?? "Hero visual"}
                  className="w-full h-auto block object-cover"
                />
              </div>
            ) : null}
          </div>
        );
      }

      case "stats":
        return (
          <div className="flex flex-col gap-6">
            {c.title ? (
              <div className="flex flex-col gap-2">
                {c.badge ? (
                  <EditableText
                    value={c.badge}
                    onChange={(v) => onUpdateText("badge", v)}
                    tag="span"
                    className="font-mono-tech text-[10px] uppercase tracking-[0.12em] opacity-70"
                  />
                ) : null}
                <EditableText
                  value={c.title}
                  onChange={(v) => onUpdateText("title", v)}
                  tag="h2"
                  className="sc-heading"
                />
              </div>
            ) : null}
            <div className="sc-grid">
              {(block.items ?? []).map((item) => {
                const ic = item.content[locale] ?? item.content.ru;
                return (
                  <div key={item.id} className="sc-card p-5 flex flex-col gap-1.5">
                    <EditableText
                      value={item.meta ?? "0"}
                      onChange={(v) => onUpdateCard(item.id, "meta", v)}
                      tag="div"
                      className="font-mono-tech text-[26px] font-semibold tracking-tight"
                    />
                    <EditableText
                      value={ic.title}
                      onChange={(v) => onUpdateCard(item.id, "title", v)}
                      tag="div"
                      className="text-[13px] font-semibold"
                    />
                    <EditableText
                      value={ic.description}
                      onChange={(v) => onUpdateCard(item.id, "description", v)}
                      tag="div"
                      className="sc-body text-[12px]"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        );

      case "features":
        return (
          <div className="flex flex-col gap-7">
            <div className="flex flex-col gap-2">
              {c.badge ? (
                <EditableText
                  value={c.badge}
                  onChange={(v) => onUpdateText("badge", v)}
                  tag="span"
                  className="font-mono-tech text-[10px] uppercase tracking-[0.12em] opacity-70"
                />
              ) : null}
              <EditableText
                value={c.title ?? ""}
                onChange={(v) => onUpdateText("title", v)}
                tag="h2"
                className="sc-heading"
              />
              {c.subtitle ? (
                <EditableText
                  value={c.subtitle}
                  onChange={(v) => onUpdateText("subtitle", v)}
                  tag="p"
                  className="sc-body m-0"
                />
              ) : null}
            </div>
            <div className="sc-grid">
              {(block.items ?? []).map((item) => {
                const ic = item.content[locale] ?? item.content.ru;
                return (
                  <div key={item.id} className="sc-card p-6 flex flex-col gap-2.5">
                    {item.meta ? (
                      <EditableText
                        value={item.meta}
                        onChange={(v) => onUpdateCard(item.id, "meta", v)}
                        tag="span"
                        className="font-mono-tech text-[11px] font-semibold opacity-70"
                      />
                    ) : null}
                    <EditableText
                      value={ic.title}
                      onChange={(v) => onUpdateCard(item.id, "title", v)}
                      tag="h3"
                      className="text-[17px] font-semibold m-0"
                    />
                    <EditableText
                      value={ic.description}
                      onChange={(v) => onUpdateCard(item.id, "description", v)}
                      tag="p"
                      className="sc-body m-0"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        );

      case "cms-feed": {
        const effectiveLocalCat =
          activeCategory === "all" ||
          categories.some((cat) => cat.id === activeCategory)
            ? activeCategory
            : "all";
        const selectedCat =
          block.cmsConfig?.categoryId &&
          block.cmsConfig.categoryId !== "all" &&
          categories.some((cat) => cat.id === block.cmsConfig?.categoryId)
            ? block.cmsConfig.categoryId
            : effectiveLocalCat;
        const filtered = cmsItems
          .filter((it) => it.status === "published")
          .filter((it) => selectedCat === "all" || it.categoryId === selectedCat)
          .slice(0, block.cmsConfig?.limit ?? 6);

        return (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              {c.badge ? (
                <EditableText
                  value={c.badge}
                  onChange={(v) => onUpdateText("badge", v)}
                  tag="span"
                  className="font-mono-tech text-[10px] uppercase tracking-[0.12em] opacity-70"
                />
              ) : null}
              <EditableText
                value={c.title ?? ""}
                onChange={(v) => onUpdateText("title", v)}
                tag="h2"
                className="sc-heading"
              />
              {c.subtitle ? (
                <EditableText
                  value={c.subtitle}
                  onChange={(v) => onUpdateText("subtitle", v)}
                  tag="p"
                  className="sc-body m-0"
                />
              ) : null}
            </div>

            {block.cmsConfig?.showFilter !== false ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveCategory("all");
                  }}
                  className="px-3 py-1.5 text-[12px] font-medium border cursor-pointer"
                  style={{
                    borderRadius: "var(--blk-btn-radius, 4px)",
                    borderColor:
                      selectedCat === "all"
                        ? "var(--blk-accent)"
                        : "var(--blk-border)",
                    background:
                      selectedCat === "all"
                        ? "var(--blk-accent)"
                        : "transparent",
                    color:
                      selectedCat === "all"
                        ? "var(--blk-accent-fg)"
                        : "var(--blk-fg)",
                  }}
                >
                  {locale === "ru" ? "Все" : "Barchasi"}
                </button>
                {categories.map((cat) => {
                  const active = selectedCat === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveCategory(cat.id);
                      }}
                      className="px-3 py-1.5 text-[12px] font-medium border cursor-pointer"
                      style={{
                        borderRadius: "var(--blk-btn-radius, 4px)",
                        borderColor: active
                          ? "var(--blk-accent)"
                          : "var(--blk-border)",
                        background: active
                          ? "var(--blk-accent)"
                          : "transparent",
                        color: active
                          ? "var(--blk-accent-fg)"
                          : "var(--blk-fg)",
                      }}
                    >
                      {cat.name[locale]}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div className="sc-grid">
              {filtered.map((item) => {
                const ic = item.content[locale] ?? item.content.ru;
                const cat = categories.find((x) => x.id === item.categoryId);
                return (
                  <article key={item.id} className="sc-card flex flex-col">
                    {item.imageUrl ? (
                      <div className="aspect-[16/10] w-full overflow-hidden border-b border-[var(--blk-border)]">
                        <img
                          src={item.imageUrl}
                          alt={ic.title}
                          className="w-full h-full object-cover block"
                        />
                      </div>
                    ) : null}
                    <div className="p-5 flex flex-col gap-2.5 flex-1">
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] uppercase opacity-75">
                        <span>{cat?.name[locale] ?? cmsMode}</span>
                        <span>{ic.badge ?? item.publishedAt}</span>
                      </div>
                      <h3 className="text-[17px] font-semibold m-0 leading-snug">
                        {ic.title}
                      </h3>
                      <p className="sc-body m-0 text-[13px] flex-1">
                        {ic.excerpt}
                      </p>
                      {cmsMode === "products" && item.priceUzs !== undefined ? (
                        <div className="pt-2 border-t border-[var(--blk-border)] flex items-center justify-between">
                          <span className="font-mono-tech text-[15px] font-semibold">
                            {formatUzs(item.priceUzs)}
                          </span>
                          <span className="text-[12px] font-medium underline">
                            {locale === "ru" ? "Подробнее" : "Batafsil"}
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        );
      }

      case "pricing":
        return (
          <div className="flex flex-col gap-7">
            <div className="flex flex-col gap-2">
              {c.badge ? (
                <EditableText
                  value={c.badge}
                  onChange={(v) => onUpdateText("badge", v)}
                  tag="span"
                  className="font-mono-tech text-[10px] uppercase tracking-[0.12em] opacity-70"
                />
              ) : null}
              <EditableText
                value={c.title ?? ""}
                onChange={(v) => onUpdateText("title", v)}
                tag="h2"
                className="sc-heading"
              />
            </div>
            <div className="sc-grid">
              {(block.items ?? []).map((item) => {
                const ic = item.content[locale] ?? item.content.ru;
                return (
                  <div
                    key={item.id}
                    className="sc-card p-6 flex flex-col gap-3"
                    style={
                      item.highlighted
                        ? { borderColor: "var(--blk-accent)", borderWidth: "2px" }
                        : undefined
                    }
                  >
                    {ic.label ? (
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.1em] opacity-75">
                        {ic.label}
                      </span>
                    ) : null}
                    <EditableText
                      value={ic.title}
                      onChange={(v) => onUpdateCard(item.id, "title", v)}
                      tag="h3"
                      className="text-[19px] font-semibold m-0"
                    />
                    <EditableText
                      value={item.price ?? ""}
                      onChange={(v) => onUpdateCard(item.id, "price", v)}
                      tag="div"
                      className="font-mono-tech text-[22px] font-semibold"
                    />
                    <EditableText
                      value={ic.description}
                      onChange={(v) => onUpdateCard(item.id, "description", v)}
                      tag="p"
                      className="sc-body m-0 text-[13px]"
                    />
                    {ic.features && ic.features.length > 0 ? (
                      <ul className="m-0 p-0 list-none flex flex-col gap-1.5 text-[13px] pt-2 border-t border-[var(--blk-border)]">
                        {ic.features.map((f, idx) => (
                          <li key={idx} className="opacity-85">
                            - {f}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="pt-2 mt-auto">
                      <span className="sc-btn-primary w-full">
                        {ic.buttonText ?? (locale === "ru" ? "Выбрать" : "Tanlash")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case "testimonials":
        return (
          <div className="flex flex-col gap-6">
            <EditableText
              value={c.title ?? ""}
              onChange={(v) => onUpdateText("title", v)}
              tag="h2"
              className="sc-heading"
            />
            <div className="sc-grid">
              {(block.items ?? []).map((item) => {
                const ic = item.content[locale] ?? item.content.ru;
                return (
                  <div key={item.id} className="sc-card p-5 flex flex-col gap-3">
                    <EditableText
                      value={ic.description}
                      onChange={(v) => onUpdateCard(item.id, "description", v)}
                      tag="p"
                      className="sc-body m-0 text-[14px]"
                    />
                    <div className="pt-2 border-t border-[var(--blk-border)]">
                      <EditableText
                        value={ic.title}
                        onChange={(v) => onUpdateCard(item.id, "title", v)}
                        tag="div"
                        className="text-[13px] font-semibold"
                      />
                      {item.meta ? (
                        <div className="font-mono-tech text-[10px] opacity-70 mt-0.5">
                          {item.meta}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case "faq":
        return (
          <div className="flex flex-col gap-5">
            <EditableText
              value={c.title ?? ""}
              onChange={(v) => onUpdateText("title", v)}
              tag="h2"
              className="sc-heading"
            />
            <div className="flex flex-col gap-2">
              {(block.items ?? []).map((item) => {
                const ic = item.content[locale] ?? item.content.ru;
                const open = openFaqId === item.id;
                return (
                  <div key={item.id} className="sc-card">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenFaqId(open ? null : item.id);
                      }}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="text-[15px] font-semibold">
                        {ic.title}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          open ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                    {open ? (
                      <div className="px-5 pb-4 sc-body text-[14px]">
                        {ic.description}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case "cta":
        return (
          <div className="flex flex-col gap-4">
            {c.badge ? (
              <div>
                <EditableText
                  value={c.badge}
                  onChange={(v) => onUpdateText("badge", v)}
                  tag="span"
                  className="font-mono-tech text-[10px] uppercase tracking-[0.12em] opacity-80"
                />
              </div>
            ) : null}
            <EditableText
              value={c.title ?? ""}
              onChange={(v) => onUpdateText("title", v)}
              tag="h2"
              className="sc-heading"
            />
            {c.subtitle ? (
              <EditableText
                value={c.subtitle}
                onChange={(v) => onUpdateText("subtitle", v)}
                tag="p"
                className="sc-body m-0"
              />
            ) : null}
            {c.primaryCta ? (
              <div className="sc-hero-actions pt-1">
                <EditableText
                  value={c.primaryCta}
                  onChange={(v) => onUpdateText("primaryCta", v)}
                  tag="span"
                  className="sc-btn-primary"
                />
              </div>
            ) : null}
          </div>
        );

      case "chrome-custom": {
        if (!block.chrome) return null;
        const localizedFields =
          block.chrome.fields?.[locale] ?? block.chrome.fields?.ru ?? {};
        const mergedFields: Record<string, string> = {
          ...(block.chrome.fields?.ru ?? {}),
          ...Object.fromEntries(
            Object.entries(localizedFields).filter(([, v]) => v && v.trim())
          ),
        };
        const renderedHtml = applyDataFieldsToHtml(
          block.chrome.html,
          mergedFields
        );
        return (
          <div
            className="chrome-block-surface w-full"
            data-adapt-theme={block.chrome.adaptToTheme ? "true" : "false"}
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />
        );
      }

      case "footer":
      default:
        return (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <EditableText
                value={c.brand ?? "SITECRAFT"}
                onChange={(v) => onUpdateText("brand", v)}
                tag="div"
                className="text-[15px] font-bold tracking-tight"
              />
              {c.subtitle ? (
                <EditableText
                  value={c.subtitle}
                  onChange={(v) => onUpdateText("subtitle", v)}
                  tag="div"
                  className="text-[12px] opacity-75"
                />
              ) : null}
            </div>
            <div className="flex flex-col sm:items-end gap-1 font-mono-tech text-[11px] opacity-75">
              {c.note ? <span>{c.note}</span> : null}
              {c.copyright ? <span>{c.copyright}</span> : null}
            </div>
          </div>
        );
    }
  };

  return (
    <section id={`block-${block.id}`} data-block-type={block.type}>
      {bgImage ? (
        <>
          <img src={bgImage} alt="" className="sc-block-bg-img" />
          <div className="sc-block-bg-overlay" />
        </>
      ) : null}
      <div className="sc-block-inner">{renderContent()}</div>
    </section>
  );
}
