"use client";

import { useState } from "react";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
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

function adjustUzsPriceLabel(raw: string, annual: boolean): string {
  if (!annual) return raw;
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return raw;
  const num = Number(digits);
  if (!Number.isFinite(num) || num <= 0) return raw;
  const discounted = Math.round((num * 0.8) / 1000) * 1000;
  return `${formatUzs(discounted)}${raw.includes("/") ? ` / ${raw.split("/")[1].trim()}` : ""}`;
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
  const [heroTokenIdx, setHeroTokenIdx] = useState(0);
  const [activeStatId, setActiveStatId] = useState<string | null>(
    block.items?.[0]?.id ?? null
  );
  const [billingAnnual, setBillingAnnual] = useState(false);
  const [activeTestimonialId, setActiveTestimonialId] = useState<string | null>(
    block.items?.[0]?.id ?? null
  );

  const bgImage = block.styles.bgImage?.trim();
  const heroTokens =
    locale === "ru"
      ? ["Desktop 1280", "Tablet 768", "Mobile 390", "RU / UZ"]
      : ["Desktop 1280", "Tablet 768", "Mobile 390", "UZ / RU"];

  const renderContent = () => {
    switch (block.type) {
      /* Pool #3315509334 Sticky Capsule Header */
      case "navbar":
        return (
          <div className="sc-oui-nav-shell">
            <div className="flex items-center gap-2.5">
              <span className="sc-oui-status-dot" />
              <EditableText
                value={c.brand ?? "SITECRAFT"}
                onChange={(v) => onUpdateText("brand", v)}
                tag="span"
                className="font-bold tracking-tight text-[15px]"
                dataTestId={`editable-${block.id}-brand`}
              />
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              <span className="sc-oui-nav-pill">
                {locale === "ru" ? "Обзор" : "Sharh"}
              </span>
              <span className="sc-oui-nav-pill">
                {locale === "ru" ? "Каталог" : "Katalog"}
              </span>
              <span className="sc-oui-nav-pill">
                {locale === "ru" ? "Тарифы" : "Tariflar"}
              </span>
              <span className="sc-oui-nav-pill">
                {locale === "ru" ? "Контакты" : "Aloqa"}
              </span>
            </div>
            <EditableText
              value={c.primaryCta ?? "Связаться"}
              onChange={(v) => onUpdateText("primaryCta", v)}
              tag="span"
              className="sc-btn-primary"
            />
          </div>
        );

      /* Mintlify #3753565459 Telemetry Rail + Graphical #3974087381 Pill Token Hero */
      case "hero": {
        const mediaPos = block.styles.mediaPosition;
        return (
          <div className="sc-hero-split" data-media-pos={mediaPos}>
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2">
                {c.badge ? (
                  <EditableText
                    value={c.badge}
                    onChange={(v) => onUpdateText("badge", v)}
                    tag="span"
                    className="font-mono-tech text-[10px] uppercase tracking-[0.12em] px-2.5 py-1 border"
                  />
                ) : null}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setHeroTokenIdx((idx) => (idx + 1) % heroTokens.length);
                  }}
                  className="sc-oui-pill-token"
                  title="Cycle viewport mode token"
                >
                  <span className="sc-oui-status-dot" />
                  <span>{heroTokens[heroTokenIdx]}</span>
                </button>
              </div>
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
              <div className="sc-hero-media sc-oui-media-window">
                <div className="sc-oui-media-bar">
                  <span className="sc-oui-window-dots">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span>OPEN UI // VIEWPORT</span>
                </div>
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

      /* Ferrari Luce #3325970406 Instrument Cluster Metrics */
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
              {(block.items ?? []).map((item, idx) => {
                const ic = item.content[locale] ?? item.content.ru;
                const active = activeStatId === item.id;
                const gaugePct = [86, 94, 72, 98][idx % 4];
                return (
                  <div
                    key={item.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveStatId(item.id);
                    }}
                    className="sc-card p-5 flex flex-col gap-1.5 cursor-pointer"
                    style={
                      active
                        ? { borderColor: "var(--blk-accent)" }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between font-mono-tech text-[9px] uppercase opacity-65">
                      <span>[{String(idx + 1).padStart(2, "0")}]</span>
                      <span>{active ? "ACTIVE" : "TELEMETRY"}</span>
                    </div>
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
                    <div className="sc-oui-gauge-track">
                      <div
                        className="sc-oui-gauge-fill"
                        style={{ width: `${active ? 100 : gaugePct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      /* Linear Plan #3557941466 Horizon Reticle Bento Features */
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
              {(block.items ?? []).map((item, idx) => {
                const ic = item.content[locale] ?? item.content.ru;
                return (
                  <div key={item.id} className="sc-card p-6 flex flex-col gap-2.5">
                    <div className="sc-oui-reticle-bar">
                      <EditableText
                        value={item.meta ?? String(idx + 1).padStart(2, "0")}
                        onChange={(v) => onUpdateCard(item.id, "meta", v)}
                        tag="span"
                        className="font-mono-tech text-[10px] font-semibold"
                      />
                      <span className="sc-oui-ticks">
                        <span />
                        <span />
                        <span />
                        <span />
                        <span />
                      </span>
                    </div>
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

      /* Avara #3818276127 Product / News Showcase Cards + Aave Scale Filter Tabs */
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
                  className="px-3.5 py-1.5 text-[12px] font-medium border cursor-pointer transition-colors"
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
                      className="px-3.5 py-1.5 text-[12px] font-medium border cursor-pointer transition-colors"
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
                  <article
                    key={item.id}
                    className="sc-card sc-oui-feed-card flex flex-col"
                  >
                    {item.imageUrl ? (
                      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--blk-border)]">
                        <img
                          src={item.imageUrl}
                          alt={ic.title}
                          className="w-full h-full object-cover block"
                        />
                        {ic.badge ? (
                          <span
                            className="absolute top-2.5 left-2.5 font-mono-tech text-[9px] uppercase px-2 py-0.5 font-semibold"
                            style={{
                              background: "var(--blk-bg)",
                              color: "var(--blk-fg)",
                              border: "1px solid var(--blk-border)",
                            }}
                          >
                            {ic.badge}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                    <div className="p-5 flex flex-col gap-2.5 flex-1">
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] uppercase opacity-75">
                        <span>{cat?.name[locale] ?? cmsMode}</span>
                        <span>{item.publishedAt}</span>
                      </div>
                      <h3 className="text-[17px] font-semibold m-0 leading-snug">
                        {ic.title}
                      </h3>
                      <p className="sc-body m-0 text-[13px] flex-1">
                        {ic.excerpt}
                      </p>
                      <div className="pt-2.5 border-t border-[var(--blk-border)] flex items-center justify-between">
                        {cmsMode === "products" && item.priceUzs !== undefined ? (
                          <span className="font-mono-tech text-[15px] font-semibold">
                            {formatUzs(item.priceUzs)}
                          </span>
                        ) : (
                          <span className="font-mono-tech text-[10px] uppercase opacity-70">
                            {ic.author ?? (locale === "ru" ? "Редакция" : "Tahririyat")}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-[12px] font-medium">
                          {locale === "ru" ? "Подробнее" : "Batafsil"}
                          <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        );
      }

      /* Aave #3776165833 Segmented Period Switcher + X Money Pricing Cards */
      case "pricing":
        return (
          <div className="flex flex-col gap-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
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

              <div
                className="inline-flex border"
                style={{
                  borderColor: "var(--blk-border)",
                  borderRadius: "var(--blk-btn-radius, 4px)",
                  overflow: "hidden",
                }}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBillingAnnual(false);
                  }}
                  className="px-3.5 py-1.5 font-mono-tech text-[10px] uppercase cursor-pointer"
                  style={{
                    background: !billingAnnual ? "var(--blk-accent)" : "transparent",
                    color: !billingAnnual ? "var(--blk-accent-fg)" : "var(--blk-fg)",
                  }}
                >
                  {locale === "ru" ? "Месяц" : "Oy"}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBillingAnnual(true);
                  }}
                  className="px-3.5 py-1.5 font-mono-tech text-[10px] uppercase cursor-pointer"
                  style={{
                    background: billingAnnual ? "var(--blk-accent)" : "transparent",
                    color: billingAnnual ? "var(--blk-accent-fg)" : "var(--blk-fg)",
                  }}
                >
                  {locale === "ru" ? "Год -20%" : "Yil -20%"}
                </button>
              </div>
            </div>

            <div className="sc-grid">
              {(block.items ?? []).map((item) => {
                const ic = item.content[locale] ?? item.content.ru;
                const priceDisplay = billingAnnual
                  ? adjustUzsPriceLabel(item.price ?? "", true)
                  : (item.price ?? "");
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
                    <div className="flex items-center justify-between gap-2">
                      {ic.label ? (
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.1em] opacity-75">
                          {ic.label}
                        </span>
                      ) : null}
                      {item.highlighted ? (
                        <span
                          className="font-mono-tech text-[9px] uppercase px-2 py-0.5 font-semibold"
                          style={{
                            background: "var(--blk-accent)",
                            color: "var(--blk-accent-fg)",
                          }}
                        >
                          {locale === "ru" ? "РЕКОМЕНДУЕМ" : "TAVSIYA"}
                        </span>
                      ) : null}
                    </div>
                    <EditableText
                      value={ic.title}
                      onChange={(v) => onUpdateCard(item.id, "title", v)}
                      tag="h3"
                      className="text-[19px] font-semibold m-0"
                    />
                    {billingAnnual ? (
                      <div className="font-mono-tech text-[22px] font-semibold">
                        {priceDisplay}
                      </div>
                    ) : (
                      <EditableText
                        value={item.price ?? ""}
                        onChange={(v) => onUpdateCard(item.id, "price", v)}
                        tag="div"
                        className="font-mono-tech text-[22px] font-semibold"
                      />
                    )}
                    <EditableText
                      value={ic.description}
                      onChange={(v) => onUpdateCard(item.id, "description", v)}
                      tag="p"
                      className="sc-body m-0 text-[13px]"
                    />
                    {ic.features && ic.features.length > 0 ? (
                      <ul className="m-0 p-0 list-none flex flex-col gap-2 text-[13px] pt-2.5 border-t border-[var(--blk-border)]">
                        {ic.features.map((f, idx) => (
                          <li key={idx} className="flex items-center gap-2 opacity-90">
                            <Check
                              className="w-3.5 h-3.5 shrink-0"
                              style={{ color: "var(--blk-accent)" }}
                              strokeWidth={2}
                            />
                            <span>{f}</span>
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

      /* Stripe Sessions #3248833128 Editorial Speaker / Client Cards */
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
                const initials = (ic.title || "SC")
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((w) => w[0]?.toUpperCase() ?? "")
                  .join("");
                const active = activeTestimonialId === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTestimonialId(item.id);
                    }}
                    className="sc-card p-5 flex flex-col gap-4 cursor-pointer"
                    style={
                      active
                        ? { borderColor: "var(--blk-accent)" }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="w-8 h-8 flex items-center justify-center font-mono-tech text-[11px] font-semibold border"
                        style={{
                          borderColor: active ? "var(--blk-accent)" : "var(--blk-border)",
                          background: active
                            ? "var(--blk-accent)"
                            : "transparent",
                          color: active ? "var(--blk-accent-fg)" : "var(--blk-fg)",
                          borderRadius: "var(--blk-btn-radius, 4px)",
                        }}
                      >
                        {initials}
                      </span>
                      <span className="font-mono-tech text-[9px] uppercase opacity-60">
                        VERIFIED
                      </span>
                    </div>
                    <EditableText
                      value={ic.description}
                      onChange={(v) => onUpdateCard(item.id, "description", v)}
                      tag="p"
                      className="sc-body m-0 text-[14px] flex-1"
                    />
                    <div className="pt-2.5 border-t border-[var(--blk-border)]">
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

      /* Skiper UI #3474951791 Fluid Numbered Accordion */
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
              {(block.items ?? []).map((item, idx) => {
                const ic = item.content[locale] ?? item.content.ru;
                const open = openFaqId === item.id;
                return (
                  <div
                    key={item.id}
                    className="sc-card"
                    style={
                      open
                        ? { borderLeft: "3px solid var(--blk-accent)" }
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenFaqId(open ? null : item.id);
                      }}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="font-mono-tech text-[10px] opacity-60 shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-[15px] font-semibold truncate">
                          {ic.title}
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          open ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                    <div
                      className="sc-oui-accordion-body"
                      data-open={open ? "true" : "false"}
                    >
                      <div className="sc-oui-accordion-inner">
                        <div className="px-5 pb-4 pl-12 sc-body text-[14px]">
                          {ic.description}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      /* Evervault #3984005438 Tokenized Threshold CTA */
      case "cta":
        return (
          <div className="sc-oui-cta-split">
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

            <div className="sc-oui-matrix-panel">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--blk-border)] text-[9px] uppercase">
                <span>OPEN UI // READY</span>
                <span className="sc-oui-status-dot" />
              </div>
              <div>8F2C 4A91 E01B 7D3A</div>
              <div>19D4 0B72 3E6F A821</div>
              <div>C409 7A12 5E88 F01C</div>
              <div className="pt-2 mt-2 border-t border-[var(--blk-border)] text-[10px]">
                {locale === "ru" ? "EXPORT // ZIP + WEBP" : "EXPORT // ZIP + WEBP"}
              </div>
            </div>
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

      /* Dia #3637010134 Typographic Signature Footer */
      case "footer":
      default:
        return (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="sc-oui-status-dot" />
                  <EditableText
                    value={c.brand ?? "SITECRAFT"}
                    onChange={(v) => onUpdateText("brand", v)}
                    tag="div"
                    className="text-[15px] font-bold tracking-tight"
                  />
                </div>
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
            <div className="sc-oui-dia-band" />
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
      {block.type === "hero" ? <div className="sc-oui-telemetry-rail" /> : null}
      <div className="sc-block-inner">{renderContent()}</div>
    </section>
  );
}
