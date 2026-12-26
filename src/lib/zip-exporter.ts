import "server-only";

import JSZip from "jszip";
import type { CmsItem, SiteBlock, SitePage, SiteProject } from "@/types/project";
import { applyDataFieldsToHtml } from "./html-sanitizer";
import { isSafeFilename, readMediaAssetBuffer } from "./media-storage";
import { slugifyText } from "./slugify";
import { generateProjectCss } from "./style-generator";

function escapeHtml(text: string): string {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(text: string): string {
  return escapeHtml(text).replaceAll("'", "&#39;");
}

function formatUzs(val: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(val)} UZS`;
}

function dualText(
  tag: string,
  ru: string,
  uz: string,
  className = ""
): string {
  const safeRu = ru || uz || "";
  const safeUz = uz || ru || "";
  const cls = className ? ` class="${escapeAttr(className)}"` : "";
  return `<${tag}${cls} data-i18n-ru="${escapeAttr(safeRu)}" data-i18n-uz="${escapeAttr(safeUz)}">${escapeHtml(safeRu)}</${tag}>`;
}

const STANDALONE_BASE_CSS = `
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; scroll-behavior: smooth; }
img { max-width: 100%; }
a { color: inherit; }
.sc-nav-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.sc-nav-links { display: flex; align-items: center; gap: 20px; font-size: 13px; flex-wrap: wrap; }
.sc-nav-links a { text-decoration: none; opacity: 0.85; }
.sc-nav-links a:hover { opacity: 1; text-decoration: underline; }
.sc-nav-right { display: flex; align-items: center; gap: 12px; }
.sc-lang-group { display: inline-flex; border: 1px solid var(--blk-border, #d1d5db); overflow: hidden; }
.sc-lang-btn {
  background: transparent;
  color: inherit;
  border: 0;
  padding: 5px 10px;
  font-size: 11px;
  font-family: var(--site-font-mono, monospace);
  cursor: pointer;
  opacity: 0.7;
}
.sc-lang-btn.sc-lang-active {
  background: var(--blk-accent, #2563eb);
  color: var(--blk-accent-fg, #ffffff);
  opacity: 1;
}
.sc-filter-row { display: flex; flex-wrap: wrap; gap: 8px; }
.sc-filter-btn {
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid var(--blk-border, #d1d5db);
  border-radius: var(--blk-btn-radius, 4px);
  background: transparent;
  color: var(--blk-fg, #111827);
  cursor: pointer;
}
.sc-filter-btn.sc-filter-active {
  background: var(--blk-accent, #2563eb);
  border-color: var(--blk-accent, #2563eb);
  color: var(--blk-accent-fg, #ffffff);
}
.sc-cms-card-hidden { display: none !important; }
.sc-cms-media { aspect-ratio: 16 / 10; width: 100%; overflow: hidden; border-bottom: 1px solid var(--blk-border, #d1d5db); }
.sc-cms-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sc-cms-card-body { padding: 20px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
.sc-cms-meta { display: flex; justify-content: space-between; gap: 8px; font-family: var(--site-font-mono, monospace); font-size: 10px; text-transform: uppercase; opacity: 0.75; }
.sc-cms-price-row { padding-top: 10px; margin-top: auto; border-top: 1px solid var(--blk-border, #d1d5db); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.sc-faq-btn { width: 100%; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; background: transparent; color: inherit; border: 0; font-size: 15px; font-weight: 600; text-align: left; cursor: pointer; }
.sc-faq-panel { padding: 0 20px 16px; display: none; }
.sc-faq-item.sc-faq-open .sc-faq-panel { display: block; }
.sc-footer-row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; }
.sc-item-detail { max-width: 920px; margin: 0 auto; padding: 48px 24px 72px; }
.sc-item-back { display: inline-flex; margin-bottom: 24px; font-size: 13px; text-decoration: none; opacity: 0.8; border: 1px solid var(--site-border, #d1d5db); padding: 7px 14px; }
.sc-item-cover { width: 100%; max-height: 460px; object-fit: cover; border: 1px solid var(--site-border, #d1d5db); margin: 24px 0; display: block; }
.sc-item-body { font-size: 16px; line-height: 1.7; white-space: pre-wrap; }
`;

const STANDALONE_APP_JS = `
(function () {
  var STORAGE_KEY = "sitecraft_lang";

  function applyLang(lang) {
    var safeLang = lang === "uz" ? "uz" : "ru";
    document.documentElement.lang = safeLang;
    try { localStorage.setItem(STORAGE_KEY, safeLang); } catch (e) {}

    var nodes = document.querySelectorAll("[data-i18n-ru]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var val = el.getAttribute("data-i18n-" + safeLang);
      if (val !== null) el.textContent = val;
    }

    var htmlBlocks = document.querySelectorAll("[data-i18n-html-ru]");
    for (var h = 0; h < htmlBlocks.length; h++) {
      var hel = htmlBlocks[h];
      var raw = hel.getAttribute("data-i18n-html-" + safeLang);
      if (raw !== null) hel.innerHTML = raw;
    }

    var buttons = document.querySelectorAll("[data-lang-switch]");
    for (var j = 0; j < buttons.length; j++) {
      var btn = buttons[j];
      if (btn.getAttribute("data-lang-switch") === safeLang) {
        btn.classList.add("sc-lang-active");
      } else {
        btn.classList.remove("sc-lang-active");
      }
    }
  }

  function initLang() {
    var initial = "ru";
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "uz" || saved === "ru") initial = saved;
    } catch (e) {}

    document.addEventListener("click", function (ev) {
      var target = ev.target.closest("[data-lang-switch]");
      if (target) {
        applyLang(target.getAttribute("data-lang-switch"));
      }
    });

    applyLang(initial);
  }

  function initFilters() {
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-filter-cat]");
      if (!btn) return;
      var feed = btn.closest("[data-cms-feed]");
      if (!feed) return;
      var cat = btn.getAttribute("data-filter-cat") || "all";

      var allBtns = feed.querySelectorAll("[data-filter-cat]");
      for (var i = 0; i < allBtns.length; i++) {
        allBtns[i].classList.remove("sc-filter-active");
      }
      btn.classList.add("sc-filter-active");

      var cards = feed.querySelectorAll("[data-cms-card]");
      for (var j = 0; j < cards.length; j++) {
        var card = cards[j];
        var cCat = card.getAttribute("data-category") || "";
        if (cat === "all" || cCat === cat) {
          card.classList.remove("sc-cms-card-hidden");
        } else {
          card.classList.add("sc-cms-card-hidden");
        }
      }
    });
  }

  function initFaq() {
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-faq-btn]");
      if (!btn) return;
      var item = btn.closest(".sc-faq-item");
      if (item) item.classList.toggle("sc-faq-open");
    });
  }

  function initOpenUiControls() {
    document.addEventListener("click", function (ev) {
      var pill = ev.target.closest("[data-oui-pill-cycle]");
      if (pill) {
        var list = (pill.getAttribute("data-oui-pill-cycle") || "").split("|");
        if (list.length > 0) {
          var idx = (parseInt(pill.getAttribute("data-idx") || "0", 10) + 1) % list.length;
          pill.setAttribute("data-idx", String(idx));
          var label = pill.querySelector("[data-pill-label]");
          if (label) label.textContent = list[idx];
        }
      }

      var billBtn = ev.target.closest("[data-oui-billing]");
      if (billBtn) {
        var mode = billBtn.getAttribute("data-oui-billing");
        var scope = billBtn.closest("[data-oui-pricing]");
        if (scope) {
          var allBtns = scope.querySelectorAll("[data-oui-billing]");
          for (var i = 0; i < allBtns.length; i++) {
            allBtns[i].classList.toggle("sc-filter-active", allBtns[i].getAttribute("data-oui-billing") === mode);
          }
          var priceEls = scope.querySelectorAll("[data-price-monthly]");
          for (var j = 0; j < priceEls.length; j++) {
            var pel = priceEls[j];
            var nextVal = mode === "annual" ? pel.getAttribute("data-price-annual") : pel.getAttribute("data-price-monthly");
            if (nextVal) pel.textContent = nextVal;
          }
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initLang();
      initFilters();
      initFaq();
      initOpenUiControls();
    });
  } else {
    initLang();
    initFilters();
    initFaq();
    initOpenUiControls();
  }
})();
`;

export async function buildStandaloneSiteZip(
  project: SiteProject
): Promise<{ buffer: Buffer; filename: string; files: string[] }> {
  const zip = new JSZip();
  const assetMap = new Map<string, string>();
  let svgCounter = 1;

  const registerAsset = async (rawUrl: string | undefined): Promise<string> => {
    if (!rawUrl || !rawUrl.trim()) return "";
    const url = rawUrl.trim();
    if (assetMap.has(url)) return assetMap.get(url) ?? "";

    // Uploaded .webp / media served via /api/media/file/[filename]
    if (url.startsWith("/api/media/file/")) {
      const encoded = url.replace("/api/media/file/", "").split("?")[0];
      const fname = decodeURIComponent(encoded);
      if (isSafeFilename(fname)) {
        const read = await readMediaAssetBuffer(fname);
        if (read) {
          zip.file(`assets/${fname}`, read.buffer);
          assetMap.set(url, fname);
          return fname;
        }
      }
    }

    // Inline SVG data-URI graphics
    if (url.startsWith("data:image/svg+xml")) {
      const commaIdx = url.indexOf(",");
      if (commaIdx > 0) {
        const body = url.slice(commaIdx + 1);
        const svgContent = url.includes(";base64")
          ? Buffer.from(body, "base64").toString("utf8")
          : decodeURIComponent(body);
        const fname = `visual-${svgCounter++}.svg`;
        zip.file(`assets/${fname}`, svgContent);
        assetMap.set(url, fname);
        return fname;
      }
    }

    return "";
  };

  // Pre-collect & rewrite all assets from blocks and published CMS items
  const allVisibleBlocks: SiteBlock[] = [];
  for (const page of project.pages) {
    for (const block of page.blocks) {
      if (block.hidden) continue;
      allVisibleBlocks.push(block);
      await registerAsset(block.media?.imageUrl);
      await registerAsset(block.styles.bgImage);
      if (block.chrome) {
        for (const loc of ["ru", "uz"] as const) {
          for (const v of Object.values(block.chrome.fields[loc] ?? {})) {
            if (
              v &&
              (v.startsWith("/api/media/file/") ||
                v.startsWith("data:image/svg+xml"))
            ) {
              await registerAsset(v);
            }
          }
        }
      }
    }
  }

  const publishedItems = project.items.filter((i) => i.status === "published");
  for (const item of publishedItems) {
    await registerAsset(item.imageUrl);
  }

  const resolveUrl = (url: string | undefined, prefix: "" | "../"): string => {
    if (!url || !url.trim()) return "";
    const mapped = assetMap.get(url.trim());
    if (mapped) return `${prefix}assets/${mapped}`;
    return url.trim();
  };

  // Render single block HTML
  const renderBlockHtml = (block: SiteBlock): string => {
    const ru = block.content.ru ?? {};
    const uz = block.content.uz ?? {};
    const bgImg = block.styles.bgImage?.trim()
      ? `<img src="${escapeAttr(resolveUrl(block.styles.bgImage, ""))}" alt="" class="sc-block-bg-img"><div class="sc-block-bg-overlay"></div>`
      : "";

    let inner = "";

    switch (block.type) {
      case "navbar": {
        const navLinks = project.pages
          .map((p) => {
            const href = p.slug === "index" ? "index.html" : `${p.slug}.html`;
            return `<a class="sc-oui-nav-pill" href="${escapeAttr(href)}" data-i18n-ru="${escapeAttr(p.title.ru)}" data-i18n-uz="${escapeAttr(p.title.uz)}">${escapeHtml(p.title.ru)}</a>`;
          })
          .join("");
        inner = `
          <div class="sc-oui-nav-shell">
            <div style="display:flex;align-items:center;gap:10px">
              <span class="sc-oui-status-dot"></span>
              ${dualText("strong", ru.brand ?? project.name, uz.brand ?? project.name)}
            </div>
            <nav class="sc-nav-links">${navLinks}</nav>
            <div class="sc-nav-right">
              <div class="sc-lang-group" role="group" aria-label="Language">
                <button type="button" class="sc-lang-btn sc-lang-active" data-lang-switch="ru">RU</button>
                <button type="button" class="sc-lang-btn" data-lang-switch="uz">UZ</button>
              </div>
              <a href="${escapeAttr(ru.primaryHref || "#")}" class="sc-btn-primary">${dualText("span", ru.primaryCta ?? "Связаться", uz.primaryCta ?? "Bog'lanish")}</a>
            </div>
          </div>`;
        break;
      }

      case "hero": {
        const mediaSrc = resolveUrl(block.media?.imageUrl, "");
        const mediaHtml = mediaSrc
          ? `<div class="sc-hero-media sc-oui-media-window"><div class="sc-oui-media-bar"><span class="sc-oui-window-dots"><span></span><span></span><span></span></span><span>OPEN UI // VIEWPORT</span></div><img src="${escapeAttr(mediaSrc)}" alt="${escapeAttr(ru.title ?? "")}" style="width:100%;height:auto;display:block;object-fit:cover"></div>`
          : "";
        inner = `
          <div class="sc-hero-split" data-media-pos="${escapeAttr(block.styles.mediaPosition)}">
            <div style="display:flex;flex-direction:column;gap:20px">
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
                ${ru.badge || uz.badge ? dualText("span", ru.badge ?? "", uz.badge ?? "") : ""}
                <button type="button" class="sc-oui-pill-token" data-oui-pill-cycle="Desktop 1280|Tablet 768|Mobile 390|RU / UZ" data-idx="0"><span class="sc-oui-status-dot"></span><span data-pill-label="true">Desktop 1280</span></button>
              </div>
              ${dualText("h1", ru.title ?? "", uz.title ?? "", "sc-heading")}
              ${ru.subtitle || uz.subtitle ? dualText("p", ru.subtitle ?? "", uz.subtitle ?? "", "sc-body") : ""}
              <div class="sc-hero-actions">
                ${ru.primaryCta || uz.primaryCta ? `<a href="${escapeAttr(ru.primaryHref || "#")}" class="sc-btn-primary">${dualText("span", ru.primaryCta ?? "", uz.primaryCta ?? "")}</a>` : ""}
                ${ru.secondaryCta || uz.secondaryCta ? `<a href="${escapeAttr(ru.secondaryHref || "#")}" class="sc-btn-secondary">${dualText("span", ru.secondaryCta ?? "", uz.secondaryCta ?? "")}</a>` : ""}
              </div>
            </div>
            ${mediaHtml}
          </div>`;
        break;
      }

      case "stats":
        inner = `
          <div style="display:flex;flex-direction:column;gap:24px">
            ${ru.title || uz.title ? dualText("h2", ru.title ?? "", uz.title ?? "", "sc-heading") : ""}
            <div class="sc-grid">
              ${(block.items ?? [])
                .map(
                  (it, idx) => `
                <div class="sc-card" style="padding:20px;display:flex;flex-direction:column;gap:6px">
                  <div style="display:flex;justify-content:space-between;font-family:var(--site-font-mono);font-size:9px;opacity:0.65"><span>[${String(idx + 1).padStart(2, "0")}]</span><span>TELEMETRY</span></div>
                  <div style="font-family:var(--site-font-mono);font-size:26px;font-weight:600">${escapeHtml(it.meta ?? "")}</div>
                  ${dualText("div", it.content.ru.title, it.content.uz.title)}
                  ${dualText("div", it.content.ru.description, it.content.uz.description, "sc-body")}
                  <div class="sc-oui-gauge-track"><div class="sc-oui-gauge-fill" style="width:${[86, 94, 72, 98][idx % 4]}%"></div></div>
                </div>`
                )
                .join("")}
            </div>
          </div>`;
        break;

      case "features":
        inner = `
          <div style="display:flex;flex-direction:column;gap:28px">
            <div>
              ${ru.badge || uz.badge ? dualText("div", ru.badge ?? "", uz.badge ?? "") : ""}
              ${dualText("h2", ru.title ?? "", uz.title ?? "", "sc-heading")}
              ${ru.subtitle || uz.subtitle ? dualText("p", ru.subtitle ?? "", uz.subtitle ?? "", "sc-body") : ""}
            </div>
            <div class="sc-grid">
              ${(block.items ?? [])
                .map(
                  (it, idx) => `
                <div class="sc-card" style="padding:24px;display:flex;flex-direction:column;gap:10px">
                  <div class="sc-oui-reticle-bar"><span>${escapeHtml(it.meta ?? String(idx + 1).padStart(2, "0"))}</span><span class="sc-oui-ticks"><span></span><span></span><span></span><span></span><span></span></span></div>
                  ${dualText("h3", it.content.ru.title, it.content.uz.title)}
                  ${dualText("p", it.content.ru.description, it.content.uz.description, "sc-body")}
                </div>`
                )
                .join("")}
            </div>
          </div>`;
        break;

      case "cms-feed": {
        const limit = block.cmsConfig?.limit ?? 12;
        const filterCats =
          block.cmsConfig?.showFilter !== false
            ? `<div class="sc-filter-row">
                <button type="button" class="sc-filter-btn sc-filter-active" data-filter-cat="all" data-i18n-ru="Все" data-i18n-uz="Barchasi">Все</button>
                ${project.categories
                  .map(
                    (cat) =>
                      `<button type="button" class="sc-filter-btn" data-filter-cat="${escapeAttr(cat.id)}" data-i18n-ru="${escapeAttr(cat.name.ru)}" data-i18n-uz="${escapeAttr(cat.name.uz)}">${escapeHtml(cat.name.ru)}</button>`
                  )
                  .join("")}
              </div>`
            : "";

        const feedItems = publishedItems.slice(0, limit);
        const cardsHtml = feedItems
          .map((item) => {
            const cat = project.categories.find((c) => c.id === item.categoryId);
            const imgSrc = resolveUrl(item.imageUrl, "");
            return `
              <article class="sc-card" style="display:flex;flex-direction:column" data-cms-card="true" data-category="${escapeAttr(item.categoryId)}">
                ${imgSrc ? `<a href="items/${escapeAttr(item.slug)}.html" class="sc-cms-media"><img src="${escapeAttr(imgSrc)}" alt="${escapeAttr(item.content.ru.title)}"></a>` : ""}
                <div class="sc-cms-card-body">
                  <div class="sc-cms-meta">
                    ${dualText("span", cat?.name.ru ?? project.cmsMode, cat?.name.uz ?? project.cmsMode)}
                    ${dualText("span", item.content.ru.badge ?? item.publishedAt, item.content.uz.badge ?? item.publishedAt)}
                  </div>
                  <h3 style="margin:0;font-size:17px;line-height:1.35">
                    <a href="items/${escapeAttr(item.slug)}.html" style="text-decoration:none" data-i18n-ru="${escapeAttr(item.content.ru.title)}" data-i18n-uz="${escapeAttr(item.content.uz.title)}">${escapeHtml(item.content.ru.title)}</a>
                  </h3>
                  ${dualText("p", item.content.ru.excerpt, item.content.uz.excerpt, "sc-body")}
                  <div class="sc-cms-price-row">
                    ${
                      project.cmsMode === "products" && item.priceUzs !== undefined
                        ? `<strong style="font-family:var(--site-font-mono);font-size:15px">${escapeHtml(formatUzs(item.priceUzs))}</strong>`
                        : `<span style="font-family:var(--site-font-mono);font-size:11px;opacity:0.7">${escapeHtml(item.publishedAt)}</span>`
                    }
                    <a href="items/${escapeAttr(item.slug)}.html" data-i18n-ru="Подробнее" data-i18n-uz="Batafsil" style="font-size:12px;font-weight:600">Подробнее</a>
                  </div>
                </div>
              </article>`;
          })
          .join("");

        inner = `
          <div data-cms-feed="true" style="display:flex;flex-direction:column;gap:24px">
            <div>
              ${dualText("h2", ru.title ?? "", uz.title ?? "", "sc-heading")}
              ${ru.subtitle || uz.subtitle ? dualText("p", ru.subtitle ?? "", uz.subtitle ?? "", "sc-body") : ""}
            </div>
            ${filterCats}
            <div class="sc-grid">${cardsHtml}</div>
          </div>`;
        break;
      }

      case "pricing":
        inner = `
          <div data-oui-pricing="true" style="display:flex;flex-direction:column;gap:28px">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px">
              ${dualText("h2", ru.title ?? "", uz.title ?? "", "sc-heading")}
              <div class="sc-filter-row">
                <button type="button" class="sc-filter-btn sc-filter-active" data-oui-billing="monthly" data-i18n-ru="Месяц" data-i18n-uz="Oy">Месяц</button>
                <button type="button" class="sc-filter-btn" data-oui-billing="annual" data-i18n-ru="Год -20%" data-i18n-uz="Yil -20%">Год -20%</button>
              </div>
            </div>
            <div class="sc-grid">
              ${(block.items ?? [])
                .map((it) => {
                  const monthly = it.price ?? "";
                  const digits = monthly.replace(/[^\d]/g, "");
                  const annualNum = digits ? Math.round((Number(digits) * 0.8) / 1000) * 1000 : 0;
                  const annual = annualNum > 0 ? `${formatUzs(annualNum)}${monthly.includes("/") ? ` / ${monthly.split("/")[1].trim()}` : ""}` : monthly;
                  return `
                <div class="sc-card" style="padding:24px;display:flex;flex-direction:column;gap:12px;${it.highlighted ? "border:2px solid var(--blk-accent)" : ""}">
                  ${it.content.ru.label ? dualText("span", it.content.ru.label, it.content.uz.label ?? it.content.ru.label) : ""}
                  ${dualText("h3", it.content.ru.title, it.content.uz.title)}
                  <div style="font-family:var(--site-font-mono);font-size:22px;font-weight:600" data-price-monthly="${escapeAttr(monthly)}" data-price-annual="${escapeAttr(annual)}">${escapeHtml(monthly)}</div>
                  ${dualText("p", it.content.ru.description, it.content.uz.description, "sc-body")}
                  <a href="${escapeAttr(it.href || "#")}" class="sc-btn-primary" style="margin-top:auto">${dualText("span", it.content.ru.buttonText ?? "Выбрать", it.content.uz.buttonText ?? "Tanlash")}</a>
                </div>`;
                })
                .join("")}
            </div>
          </div>`;
        break;

      case "testimonials":
        inner = `
          <div style="display:flex;flex-direction:column;gap:24px">
            ${dualText("h2", ru.title ?? "", uz.title ?? "", "sc-heading")}
            <div class="sc-grid">
              ${(block.items ?? [])
                .map(
                  (it) => `
                <div class="sc-card" style="padding:20px;display:flex;flex-direction:column;gap:12px">
                  ${dualText("p", it.content.ru.description, it.content.uz.description, "sc-body")}
                  <div>
                    ${dualText("strong", it.content.ru.title, it.content.uz.title)}
                    ${it.meta ? `<div style="font-family:var(--site-font-mono);font-size:11px;opacity:0.7">${escapeHtml(it.meta)}</div>` : ""}
                  </div>
                </div>`
                )
                .join("")}
            </div>
          </div>`;
        break;

      case "faq":
        inner = `
          <div style="display:flex;flex-direction:column;gap:20px">
            ${dualText("h2", ru.title ?? "", uz.title ?? "", "sc-heading")}
            <div style="display:flex;flex-direction:column;gap:8px">
              ${(block.items ?? [])
                .map(
                  (it, idx) => `
                <div class="sc-card sc-faq-item${idx === 0 ? " sc-faq-open" : ""}">
                  <button type="button" class="sc-faq-btn" data-faq-btn="true">
                    ${dualText("span", it.content.ru.title, it.content.uz.title)}
                    <span>+</span>
                  </button>
                  <div class="sc-faq-panel sc-body">
                    ${dualText("p", it.content.ru.description, it.content.uz.description)}
                  </div>
                </div>`
                )
                .join("")}
            </div>
          </div>`;
        break;

      case "cta":
        inner = `
          <div class="sc-oui-cta-split">
            <div style="display:flex;flex-direction:column;gap:16px">
              ${dualText("h2", ru.title ?? "", uz.title ?? "", "sc-heading")}
              ${ru.subtitle || uz.subtitle ? dualText("p", ru.subtitle ?? "", uz.subtitle ?? "", "sc-body") : ""}
              ${ru.primaryCta || uz.primaryCta ? `<div class="sc-hero-actions"><a href="${escapeAttr(ru.primaryHref || "#")}" class="sc-btn-primary">${dualText("span", ru.primaryCta ?? "", uz.primaryCta ?? "")}</a></div>` : ""}
            </div>
            <div class="sc-oui-matrix-panel">
              <div>OPEN UI // READY</div>
              <div>8F2C 4A91 E01B 7D3A</div>
              <div>19D4 0B72 3E6F A821</div>
              <div>EXPORT // ZIP + WEBP</div>
            </div>
          </div>`;
        break;

      case "chrome-custom": {
        if (block.chrome) {
          const rewriteMap = (map: Record<string, string>) => {
            const out: Record<string, string> = {};
            for (const [k, v] of Object.entries(map)) {
              out[k] = resolveUrl(v, "");
            }
            return out;
          };
          const htmlRu = applyDataFieldsToHtml(
            block.chrome.html,
            rewriteMap(block.chrome.fields.ru ?? {})
          );
          const mergedUz: Record<string, string> = {
            ...(block.chrome.fields.ru ?? {}),
            ...Object.fromEntries(
              Object.entries(block.chrome.fields.uz ?? {}).filter(([, v]) => v && v.trim())
            ),
          };
          const htmlUz = applyDataFieldsToHtml(
            block.chrome.html,
            rewriteMap(mergedUz)
          );
          inner = `<div class="chrome-block-surface" data-adapt-theme="${block.chrome.adaptToTheme ? "true" : "false"}" data-i18n-html-ru="${escapeAttr(htmlRu)}" data-i18n-html-uz="${escapeAttr(htmlUz)}">${htmlRu}</div>`;
        }
        break;
      }

      case "footer":
      default:
        inner = `
          <div style="display:flex;flex-direction:column;gap:20px">
            <div class="sc-footer-row">
              <div>
                ${dualText("strong", ru.brand ?? project.name, uz.brand ?? project.name)}
                ${ru.subtitle || uz.subtitle ? dualText("div", ru.subtitle ?? "", uz.subtitle ?? "", "sc-body") : ""}
              </div>
              <div style="font-family:var(--site-font-mono);font-size:11px;opacity:0.75">
                ${ru.note ? `<div>${escapeHtml(ru.note)}</div>` : ""}
                ${ru.copyright || uz.copyright ? dualText("div", ru.copyright ?? "", uz.copyright ?? "") : ""}
              </div>
            </div>
            <div class="sc-oui-dia-band"></div>
          </div>`;
        break;
    }

    const heroRail = block.type === "hero" ? `<div class="sc-oui-telemetry-rail"></div>` : "";
    return `<section id="block-${escapeAttr(block.id)}" data-block-type="${escapeAttr(block.type)}">${bgImg}${heroRail}<div class="sc-block-inner">${inner}</div></section>`;
  };

  // Build styles.css with all slider styles, @media breakpoints, Chrome Tailwind & theme adaptation
  let stylesCss = `${STANDALONE_BASE_CSS}\n${generateProjectCss(
    allVisibleBlocks,
    project.theme,
    "export"
  )}`;
  for (const [origUrl, assetName] of assetMap.entries()) {
    stylesCss = stylesCss.replaceAll(origUrl, `assets/${assetName}`);
  }
  zip.file("styles.css", stylesCss);
  zip.file("app.js", STANDALONE_APP_JS);

  // Build root HTML pages
  const renderPageHtml = (page: SitePage): string => {
    const body = page.blocks
      .filter((b) => !b.hidden)
      .map((b) => renderBlockHtml(b))
      .join("\n");
    return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(project.name)} — ${escapeHtml(page.title.ru)}</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body class="sc-site-root">
  ${body}
  <script src="app.js"></script>
</body>
</html>`;
  };

  for (const page of project.pages) {
    const file = page.slug === "index" ? "index.html" : `${page.slug}.html`;
    zip.file(file, renderPageHtml(page));
  }

  // Build individual CMS detail pages: items/<slug>.html
  const renderItemHtml = (item: CmsItem): string => {
    const cat = project.categories.find((c) => c.id === item.categoryId);
    const imgSrc = resolveUrl(item.imageUrl, "../");
    const ru = item.content.ru;
    const uz = item.content.uz;
    return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(ru.title || uz.title)} — ${escapeHtml(project.name)}</title>
  <link rel="stylesheet" href="../styles.css">
</head>
<body class="sc-site-root">
  <main class="sc-item-detail">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <a href="../index.html" class="sc-item-back" data-i18n-ru="На главную" data-i18n-uz="Bosh sahifaga">На главную</a>
      <div class="sc-lang-group">
        <button type="button" class="sc-lang-btn sc-lang-active" data-lang-switch="ru">RU</button>
        <button type="button" class="sc-lang-btn" data-lang-switch="uz">UZ</button>
      </div>
    </div>
    <div style="font-family:var(--site-font-mono);font-size:11px;opacity:0.75;text-transform:uppercase;margin-bottom:8px">
      ${dualText("span", cat?.name.ru ?? project.cmsMode, cat?.name.uz ?? project.cmsMode)} &middot; ${escapeHtml(item.publishedAt)}
    </div>
    ${dualText("h1", ru.title, uz.title, "sc-heading")}
    ${
      project.cmsMode === "products" && item.priceUzs !== undefined
        ? `<div style="font-family:var(--site-font-mono);font-size:24px;font-weight:700;margin-top:16px">${escapeHtml(formatUzs(item.priceUzs))}</div>`
        : ""
    }
    ${imgSrc ? `<img src="${escapeAttr(imgSrc)}" alt="${escapeAttr(ru.title)}" class="sc-item-cover">` : ""}
    ${dualText("p", ru.excerpt, uz.excerpt, "sc-body")}
    <div class="sc-item-body" data-i18n-ru="${escapeAttr(ru.body || ru.excerpt)}" data-i18n-uz="${escapeAttr(uz.body || uz.excerpt || ru.body)}">${escapeHtml(ru.body || ru.excerpt)}</div>
  </main>
  <script src="../app.js"></script>
</body>
</html>`;
  };

  for (const item of publishedItems) {
    zip.file(`items/${item.slug}.html`, renderItemHtml(item));
  }

  const buffer = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  const safeName = slugifyText(project.name || project.templateId, "site");
  const files = Object.keys(zip.files).sort();

  return {
    buffer,
    filename: `${safeName}-site.zip`,
    files,
  };
}
