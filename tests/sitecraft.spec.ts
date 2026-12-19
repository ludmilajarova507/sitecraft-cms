import { readFile } from "fs/promises";
import { expect, test } from "@playwright/test";
import JSZip from "jszip";
import sharp from "sharp";

test.describe("SiteCraft Studio & Mini-CMS Full E2E", () => {
  test("executes all 7 core user workflows end-to-end", async ({ page, request }) => {
    let uploadedFilename = "";
    let importedChromeId = "";

    try {
      await page.goto("/");
      await expect(page.getByTestId("canvas-frame")).toBeVisible();

      // 1. Canvas mouse-wheel scroll (scrollTop > 0)
      const canvasScroll = page.getByTestId("canvas-scroll-container");
      const box = await canvasScroll.boundingBox();
      expect(box).not.toBeNull();
      await page.mouse.move(box!.x + box!.width / 2, box!.y + 180);
      await page.mouse.wheel(0, 700);
      await page.waitForTimeout(250);
      const scrollTop = await canvasScroll.evaluate((el) => el.scrollTop);
      expect(scrollTop).toBeGreaterThan(0);

      // Scroll back to top for clean element interactions
      await canvasScroll.evaluate((el) => {
        el.scrollTop = 0;
      });

      // 2. Template switch, Breakpoints, Drag-and-Drop insertion, and Undo / Redo
      await page.getByTestId("template-select").selectOption("ecommerce-uzs");
      await expect(page.getByTestId("canvas-frame")).toContainText("UZS");

      await page.getByTestId("bp-tablet").click();
      await expect(page.getByTestId("canvas-frame")).toHaveAttribute(
        "data-canvas-bp",
        "tablet"
      );
      await page.getByTestId("bp-mobile").click();
      await expect(page.getByTestId("canvas-frame")).toHaveAttribute(
        "data-canvas-bp",
        "mobile"
      );
      await page.getByTestId("bp-desktop").click();
      await expect(page.getByTestId("canvas-frame")).toHaveAttribute(
        "data-canvas-bp",
        "desktop"
      );

      const blocksBeforeAdd = await page
        .locator('[data-testid^="canvas-block-"]')
        .count();

      // HTML5 drag-and-drop preset block onto canvas
      await page
        .getByTestId("preset-block-cta")
        .dragTo(page.getByTestId("canvas-scroll-container"));
      await expect(page.locator('[data-testid^="canvas-block-"]')).toHaveCount(
        blocksBeforeAdd + 1
      );

      // Undo -> Redo
      await page.getByTestId("undo-btn").click();
      await expect(page.locator('[data-testid^="canvas-block-"]')).toHaveCount(
        blocksBeforeAdd
      );
      await page.getByTestId("redo-btn").click();
      await expect(page.locator('[data-testid^="canvas-block-"]')).toHaveCount(
        blocksBeforeAdd + 1
      );

      // 3. Design Inspector sliders & independent Mobile responsive overrides
      await page.locator('[data-block-type="hero"]').first().click();
      await page.getByTestId("inspector-tab-design").click();

      await page.getByTestId("style-width-input").fill("85");
      await page.getByTestId("style-minheight-input").fill("520");
      await page.getByTestId("align-x-center").click();

      // Verify DevTools Box-Model / Live HUD appears when adjusting properties
      await expect(page.getByTestId("block-spacing-overlay")).toBeVisible();
      await expect(page.getByTestId("live-style-hud")).toContainText("center");

      // Open Borders accordion and adjust blockRadius
      await page.getByRole("button", { name: /Скругление, рамки и тень/i }).click();
      await page.getByTestId("style-blockradius-input").fill("20");

      // Switch to Mobile and override widthPercent independently
      await page.getByTestId("bp-mobile").click();
      await expect(page.getByTestId("inspector-bp-badge")).toContainText("MOBILE");
      await page.getByTestId("style-width-input").fill("94");

      // Switch back to Desktop -> desktop width stays 85
      await page.getByTestId("bp-desktop").click();
      await expect(page.getByTestId("style-width-input")).toHaveValue("85");

      // 4. Real PNG upload -> auto-compressed .webp & served without 404
      await page.getByTestId("inspector-tab-content").click();
      const pngBuffer = await sharp({
        create: {
          width: 120,
          height: 80,
          channels: 4,
          background: { r: 37, g: 99, b: 235, alpha: 1 },
        },
      })
        .png()
        .toBuffer();

      const uploadResponsePromise = page.waitForResponse(
        (res) =>
          res.url().includes("/api/media/upload") &&
          res.request().method() === "POST"
      );

      await page.getByTestId("hero-image-file-input").setInputFiles({
        name: "e2e-test-photo.png",
        mimeType: "image/png",
        buffer: pngBuffer,
      });

      const uploadRes = await uploadResponsePromise;
      expect(uploadRes.status()).toBe(201);
      const uploadJson = (await uploadRes.json()) as {
        asset: { filename: string; url: string };
      };
      expect(uploadJson.asset.filename.endsWith(".webp")).toBe(true);
      uploadedFilename = uploadJson.asset.filename;

      // Verify dynamic file route serves WebP without 404 in production next start
      const mediaGet = await request.get(uploadJson.asset.url);
      expect(mediaGet.status()).toBe(200);
      expect(mediaGet.headers()["content-type"]).toContain("image/webp");

      const heroImg = page.locator('[data-block-type="hero"] img').first();
      await expect(heroImg).toBeVisible();
      const naturalWidth = await heroImg.evaluate(
        (img: HTMLImageElement) => img.naturalWidth
      );
      expect(naturalWidth).toBeGreaterThan(0);

      // 5. Chrome Extension Block Import (CORS OPTIONS + POST autoTranslate: true)
      const optionsRes = await request.fetch("/api/blocks/import", {
        method: "OPTIONS",
      });
      expect(optionsRes.status()).toBe(204);
      expect(optionsRes.headers()["access-control-allow-origin"]).toBe("*");

      const importRes = await request.post("/api/blocks/import", {
        data: {
          name: "E2E Promo Banner",
          category: "cta",
          sourceUrl: "https://example-design.uz/blocks/promo",
          html: `<div class="bg-slate-900 text-white p-10 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-6"><h2 class="text-3xl font-bold" data-field="headline">Ускорьте продажи</h2><a href="#buy" class="bg-blue-600 px-6 py-3 rounded-md inline-block" data-field="cta">Оставить заявку</a></div>`,
          designPrompt: "High-contrast dark promo banner with sharp grid alignment.",
          fields: {
            ru: {
              headline: "Ускорьте продажи",
              cta: "Оставить заявку",
            },
            uz: {},
          },
          autoTranslate: true,
        },
      });
      expect(importRes.status()).toBe(201);
      const importJson = (await importRes.json()) as {
        block: { id: string; fields: { ru: Record<string, string>; uz: Record<string, string> } };
      };
      importedChromeId = importJson.block.id;
      expect(importJson.block.fields.uz.headline).toBeTruthy();

      // Open Chrome tab, inspect Design Prompt drawer, insert onto canvas
      await page.getByTestId("rail-tab-chrome").click();
      await expect(
        page.getByTestId(`chrome-block-card-${importedChromeId}`)
      ).toBeVisible();

      await page.getByTestId(`chrome-prompt-btn-${importedChromeId}`).click();
      await expect(page.getByTestId("chrome-prompt-text")).toContainText(
        "High-contrast dark promo banner"
      );
      await page.getByRole("button", { name: "Закрыть" }).click();

      await page.getByTestId(`chrome-insert-btn-${importedChromeId}`).click();
      await expect(page.getByTestId("chrome-adapt-theme-toggle")).toBeVisible();
      await page.getByTestId("chrome-adapt-theme-toggle").check();
      await expect(
        page.locator('[data-block-type="chrome-custom"] [data-adapt-theme="true"]').first()
      ).toBeVisible();

      // Edit data-field on RU and UZ
      await page.getByTestId("inspector-tab-content").click();
      await page.getByTestId("chrome-field-headline").fill("Новый заголовок RU");
      await page.getByTestId("locale-uz").click();
      await page.getByTestId("chrome-field-headline").fill("Yangi sarlavha UZ");
      await expect(page.getByTestId("canvas-frame")).toContainText(
        "Yangi sarlavha UZ"
      );
      await page.getByTestId("locale-ru").click();
      await expect(page.getByTestId("canvas-frame")).toContainText(
        "Новый заголовок RU"
      );

      // 6. Mini-CMS: Create category & product in UZS
      await page.getByTestId("rail-tab-cms").click();
      await page.getByTestId("cms-cat-name-ru").fill("Кофемолки");
      await page.getByTestId("cms-cat-name-uz").fill("Qahva maydalagichlar");
      await page.getByTestId("cms-cat-add-btn").click();
      await expect(page.getByTestId("left-panel-scroll")).toContainText("Кофемолки");

      await page.getByTestId("cms-new-item-btn").click();
      await expect(page.getByTestId("cms-item-drawer")).toBeVisible();
      await page.getByTestId("cms-item-price-uzs").fill("3250000");
      await page.getByTestId("cms-item-title-ru").fill("Кофемолка Eureka E2E");
      await page.getByTestId("cms-item-excerpt-ru").fill("Жернова 65 мм для эспрессо.");
      await page.getByTestId("cms-item-lang-uz").click();
      await page.getByTestId("cms-item-title-uz").fill("Eureka E2E qahva maydalagich");
      await page.getByTestId("cms-item-excerpt-uz").fill("Espresso uchun 65 mm tegirmon.");
      await page.getByTestId("cms-item-save-btn").click();

      await expect(page.locator("table")).toContainText("Eureka E2E");
      await expect(page.locator("table")).toContainText("3 250 000 UZS");

      // 7. Export ZIP modal & archive content verification
      await page.getByTestId("export-zip-open-btn").click();
      await expect(page.getByTestId("export-zip-modal")).toBeVisible();

      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByTestId("export-zip-download-btn").click(),
      ]);
      const zipPath = await download.path();
      expect(zipPath).not.toBeNull();
      const zipBuf = await readFile(zipPath!);
      const zip = await JSZip.loadAsync(zipBuf);
      const fileNames = Object.keys(zip.files);

      expect(fileNames).toContain("index.html");
      expect(fileNames).toContain("styles.css");
      expect(fileNames).toContain("app.js");
      expect(fileNames.some((n) => n.startsWith("items/") && n.endsWith(".html"))).toBe(true);
      expect(
        fileNames.some((n) => n.startsWith("assets/") && n.endsWith(".webp"))
      ).toBe(true);

      const cssContent = await zip.file("styles.css")!.async("string");
      expect(cssContent).toContain("@media (max-width: 1024px)");
      expect(cssContent).toContain("@media (max-width: 768px)");
      expect(cssContent).toContain("width: 94%");
      expect(cssContent).toContain(".bg-slate-900");
      expect(cssContent).toContain(".rounded-xl");
      expect(cssContent).toContain('data-adapt-theme="true"');

      const jsContent = await zip.file("app.js")!.async("string");
      expect(jsContent).toContain("sitecraft_lang");
      expect(jsContent).toContain("data-filter-cat");
    } finally {
      if (uploadedFilename) {
        await request.delete(`/api/media/${encodeURIComponent(uploadedFilename)}`);
      }
      if (importedChromeId) {
        await request.delete(`/api/blocks/custom/${encodeURIComponent(importedChromeId)}`);
      }
    }
  });
});
