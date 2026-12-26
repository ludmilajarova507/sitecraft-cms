"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  BlockCardItem,
  BlockMediaConfig,
  BlockStyleKey,
  BlockTextContent,
  BlockType,
  Breakpoint,
  BaseBlockStyleConfig,
  CmsCategory,
  CmsItem,
  CustomChromeBlock,
  Locale,
  ProjectTheme,
  SiteBlock,
  SiteProject,
  StudioTab,
  TemplateId,
} from "@/types/project";
import { createTemplateProject } from "@/lib/templates";
import { createBlockFromPreset } from "@/lib/block-presets";
import { createDefaultStyleForType } from "@/lib/default-styles";
import { slugifyText } from "@/lib/slugify";

const MAX_HISTORY = 50;

function cloneProject(project: SiteProject): SiteProject {
  return JSON.parse(JSON.stringify(project)) as SiteProject;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function updateActivePageBlocks(
  project: SiteProject,
  updater: (blocks: SiteBlock[]) => SiteBlock[]
): SiteProject {
  return {
    ...project,
    pages: project.pages.map((p) =>
      p.id === project.activePageId ? { ...p, blocks: updater(p.blocks) } : p
    ),
  };
}

interface StudioState {
  project: SiteProject;
  past: SiteProject[];
  future: SiteProject[];
  selectedBlockId: string | null;
  breakpoint: Breakpoint;
  contentLocale: Locale;
  uiLocale: Locale;
  activeTab: StudioTab;
  inspectorTab: "design" | "content";
  showHiddenBlocks: boolean;
  hasHydrated: boolean;
  activeInspectStyleKey: BlockStyleKey | null;
  pinBoxModelOverlay: boolean;

  setHasHydrated: (v: boolean) => void;
  setActiveInspectStyleKey: (key: BlockStyleKey | null) => void;
  setPinBoxModelOverlay: (pinned: boolean) => void;
  setActiveTab: (tab: StudioTab) => void;
  setInspectorTab: (tab: "design" | "content") => void;
  setBreakpoint: (bp: Breakpoint) => void;
  setContentLocale: (locale: Locale) => void;
  setUiLocale: (locale: Locale) => void;
  setShowHiddenBlocks: (v: boolean) => void;
  selectBlock: (blockId: string | null) => void;

  selectTemplate: (templateId: TemplateId) => void;
  setActivePage: (pageId: string) => void;
  addPage: (titleRu: string, titleUz: string, slug: string) => void;
  deletePage: (pageId: string) => void;
  updateProjectTheme: (patch: Partial<ProjectTheme>) => void;

  setCmsMode: (mode: "articles" | "products") => void;
  addCmsCategory: (nameRu: string, nameUz: string, slug?: string) => string;
  updateCmsCategory: (
    id: string,
    patch: { nameRu?: string; nameUz?: string; slug?: string }
  ) => void;
  deleteCmsCategory: (id: string) => void;
  addCmsItem: (item: Omit<CmsItem, "id">) => string;
  updateCmsItem: (id: string, patch: Partial<Omit<CmsItem, "id">>) => void;
  deleteCmsItem: (id: string) => void;
  applyBlockTranslation: (
    blockId: string,
    targetLocale: Locale,
    translated: Record<string, string>
  ) => void;
  applyPageTranslation: (
    pageId: string,
    targetLocale: Locale,
    translated: Record<string, string>
  ) => void;
  applyCategoriesTranslation: (
    targetLocale: Locale,
    translated: Record<string, string>
  ) => void;

  addBlock: (type: BlockType, insertIndex?: number) => void;
  addChromeBlock: (
    customBlock: CustomChromeBlock,
    insertIndex?: number,
    adaptToTheme?: boolean
  ) => void;
  updateChromeBlockField: (
    blockId: string,
    locale: Locale,
    fieldKey: string,
    value: string
  ) => void;
  toggleChromeAdaptTheme: (blockId: string, adaptToTheme: boolean) => void;
  moveBlock: (fromIndex: number, toIndex: number) => void;
  duplicateBlock: (blockId: string) => void;
  toggleHideBlock: (blockId: string) => void;
  deleteBlock: (blockId: string) => void;

  updateBlockContent: (
    blockId: string,
    locale: Locale,
    key: keyof BlockTextContent,
    value: string
  ) => void;
  updateBlockCardItem: (
    blockId: string,
    itemId: string,
    locale: Locale,
    field: "title" | "description" | "label" | "buttonText" | "meta" | "price",
    value: string
  ) => void;
  addBlockCardItem: (blockId: string) => void;
  removeBlockCardItem: (blockId: string, itemId: string) => void;
  updateBlockMedia: (blockId: string, patch: Partial<BlockMediaConfig>) => void;
  updateBlockCmsConfig: (
    blockId: string,
    patch: { categoryId?: string; limit?: number; showFilter?: boolean }
  ) => void;

  updateBlockStyle: (
    blockId: string,
    breakpoint: Breakpoint,
    patch: Partial<BaseBlockStyleConfig>
  ) => void;
  resetBlockStyleProperty: (
    blockId: string,
    breakpoint: Breakpoint,
    key: BlockStyleKey
  ) => void;
  resetAllBlockStyles: (blockId: string) => void;

  undo: () => void;
  redo: () => void;
}

const initialProject = createTemplateProject("news-portal");
const initialSelectedId = initialProject.pages[0]?.blocks[1]?.id ?? null;

export const useProjectStore = create<StudioState>()(
  persist(
    (set, get) => {
      const commitProject = (
        updater: (prev: SiteProject) => SiteProject,
        extra: Partial<StudioState> = {}
      ) => {
        const state = get();
        const snapshot = cloneProject(state.project);
        const nextProject = updater(state.project);
        const nextPast = [...state.past, snapshot].slice(-MAX_HISTORY);
        set({
          project: nextProject,
          past: nextPast,
          future: [],
          ...extra,
        });
      };

      return {
        project: initialProject,
        past: [],
        future: [],
        selectedBlockId: initialSelectedId,
        breakpoint: "desktop",
        contentLocale: "ru",
        uiLocale: "ru",
        activeTab: "blocks",
        inspectorTab: "design",
        showHiddenBlocks: true,
        hasHydrated: false,
        activeInspectStyleKey: null,
        pinBoxModelOverlay: false,

        setHasHydrated: (v) => set({ hasHydrated: v }),
        setActiveInspectStyleKey: (key) => set({ activeInspectStyleKey: key }),
        setPinBoxModelOverlay: (pinned) => set({ pinBoxModelOverlay: pinned }),
        setActiveTab: (tab) => set({ activeTab: tab }),
        setInspectorTab: (tab) => set({ inspectorTab: tab }),
        setBreakpoint: (bp) => set({ breakpoint: bp }),
        setContentLocale: (locale) => set({ contentLocale: locale }),
        setUiLocale: (locale) => set({ uiLocale: locale }),
        setShowHiddenBlocks: (v) => set({ showHiddenBlocks: v }),
        selectBlock: (blockId) => set({ selectedBlockId: blockId }),

        selectTemplate: (templateId) => {
          const next = createTemplateProject(templateId);
          const defaultBlock =
            next.pages[0]?.blocks[1]?.id ?? next.pages[0]?.blocks[0]?.id ?? null;
          commitProject(() => next, { selectedBlockId: defaultBlock });
        },

        setActivePage: (pageId) => {
          const state = get();
          const target = state.project.pages.find((p) => p.id === pageId);
          if (!target) return;
          set({
            project: { ...state.project, activePageId: pageId },
            selectedBlockId: target.blocks[0]?.id ?? null,
          });
        },

        addPage: (titleRu, titleUz, slugRaw) => {
          const slug =
            slugRaw
              .toLowerCase()
              .replace(/[^a-z0-9-]+/g, "-")
              .replace(/^-|-$/g, "") || `page-${Date.now().toString(36)}`;
          const newPageId = makeId("page");
          const heroBlock = createBlockFromPreset("hero", makeId("b"));
          commitProject(
            (prev) => ({
              ...prev,
              activePageId: newPageId,
              pages: [
                ...prev.pages,
                {
                  id: newPageId,
                  slug,
                  title: {
                    ru: titleRu.trim() || "Новая страница",
                    uz: titleUz.trim() || titleRu.trim() || "Yangi sahifa",
                  },
                  blocks: [heroBlock],
                },
              ],
            }),
            { selectedBlockId: heroBlock.id }
          );
        },

        deletePage: (pageId) => {
          const state = get();
          if (state.project.pages.length <= 1) return;
          const remaining = state.project.pages.filter((p) => p.id !== pageId);
          const nextActiveId =
            state.project.activePageId === pageId
              ? remaining[0].id
              : state.project.activePageId;
          const nextActivePage = remaining.find((p) => p.id === nextActiveId);
          commitProject(
            (prev) => ({
              ...prev,
              pages: remaining,
              activePageId: nextActiveId,
            }),
            { selectedBlockId: nextActivePage?.blocks[0]?.id ?? null }
          );
        },

        updateProjectTheme: (patch) => {
          commitProject((prev) => ({
            ...prev,
            theme: { ...prev.theme, ...patch },
          }));
        },

        setCmsMode: (mode) => {
          commitProject((prev) => ({
            ...prev,
            cmsMode: mode,
          }));
        },

        addCmsCategory: (nameRu, nameUz, slugRaw) => {
          const id = makeId("cat");
          const cleanRu = nameRu.trim() || nameUz.trim() || "Категория";
          const cleanUz = nameUz.trim() || cleanRu;
          const slug = slugifyText(slugRaw?.trim() || cleanUz || cleanRu, "cat");
          const category: CmsCategory = {
            id,
            slug,
            name: { ru: cleanRu, uz: cleanUz },
          };
          commitProject((prev) => ({
            ...prev,
            categories: [...prev.categories, category],
          }));
          return id;
        },

        updateCmsCategory: (id, patch) => {
          commitProject((prev) => ({
            ...prev,
            categories: prev.categories.map((cat) => {
              if (cat.id !== id) return cat;
              return {
                ...cat,
                slug:
                  patch.slug !== undefined && patch.slug.trim()
                    ? slugifyText(patch.slug, "cat")
                    : cat.slug,
                name: {
                  ru: patch.nameRu !== undefined ? patch.nameRu : cat.name.ru,
                  uz: patch.nameUz !== undefined ? patch.nameUz : cat.name.uz,
                },
              };
            }),
          }));
        },

        deleteCmsCategory: (id) => {
          commitProject((prev) => {
            const remainingCats = prev.categories.filter((c) => c.id !== id);
            const fallbackCatId = remainingCats[0]?.id ?? "";
            return {
              ...prev,
              categories: remainingCats,
              items: prev.items.map((item) =>
                item.categoryId === id
                  ? { ...item, categoryId: fallbackCatId }
                  : item
              ),
            };
          });
        },

        addCmsItem: (item) => {
          const id = makeId("item");
          const safeSlug = slugifyText(
            item.slug || item.content.uz.title || item.content.ru.title,
            "item"
          );
          commitProject((prev) => ({
            ...prev,
            items: [
              {
                ...item,
                id,
                slug: safeSlug,
              },
              ...prev.items,
            ],
          }));
          return id;
        },

        updateCmsItem: (id, patch) => {
          commitProject((prev) => ({
            ...prev,
            items: prev.items.map((item) => {
              if (item.id !== id) return item;
              return {
                ...item,
                ...patch,
                slug:
                  patch.slug !== undefined && patch.slug.trim()
                    ? slugifyText(patch.slug, "item")
                    : item.slug,
              };
            }),
          }));
        },

        deleteCmsItem: (id) => {
          commitProject((prev) => ({
            ...prev,
            items: prev.items.filter((item) => item.id !== id),
          }));
        },

        applyBlockTranslation: (blockId, targetLocale, translated) => {
          const applyToBlock = (b: SiteBlock): SiteBlock => {
            if (b.id !== blockId) return b;
            let next: SiteBlock = JSON.parse(JSON.stringify(b)) as SiteBlock;
            for (const [k, v] of Object.entries(translated)) {
              if (!v || !v.trim()) continue;
              if (k.startsWith("chrome.") && next.chrome) {
                const ck = k.slice(7);
                next = {
                  ...next,
                  chrome: {
                    ...next.chrome,
                    fields: {
                      ...next.chrome.fields,
                      [targetLocale]: {
                        ...(next.chrome.fields[targetLocale] ?? {}),
                        [ck]: v,
                      },
                    },
                  },
                };
              } else if (k.startsWith("content.")) {
                const ck = k.slice(8) as keyof BlockTextContent;
                next = {
                  ...next,
                  content: {
                    ...next.content,
                    [targetLocale]: {
                      ...(next.content[targetLocale] ?? {}),
                      [ck]: v,
                    },
                  },
                };
              } else if (k.startsWith("item.") && next.items) {
                const rest = k.slice(5);
                const featMarker = ".feat.";
                if (rest.includes(featMarker)) {
                  const [itemId, idxStr] = rest.split(featMarker);
                  const idx = Number(idxStr);
                  next.items = next.items.map((it) => {
                    if (it.id !== itemId) return it;
                    const baseFeatures = [
                      ...(it.content[targetLocale]?.features ??
                        it.content.ru?.features ??
                        []),
                    ];
                    baseFeatures[idx] = v;
                    return {
                      ...it,
                      content: {
                        ...it.content,
                        [targetLocale]: {
                          ...it.content[targetLocale],
                          features: baseFeatures,
                        },
                      },
                    };
                  });
                } else {
                  const dotIdx = rest.lastIndexOf(".");
                  if (dotIdx > 0) {
                    const itemId = rest.slice(0, dotIdx);
                    const field = rest.slice(dotIdx + 1) as
                      | "label"
                      | "title"
                      | "description"
                      | "buttonText";
                    next.items = next.items.map((it) =>
                      it.id === itemId
                        ? {
                            ...it,
                            content: {
                              ...it.content,
                              [targetLocale]: {
                                ...it.content[targetLocale],
                                [field]: v,
                              },
                            },
                          }
                        : it
                    );
                  }
                }
              }
            }
            return next;
          };

          commitProject((prev) => updateActivePageBlocks(prev, (blocks) => blocks.map(applyToBlock)));
        },

        applyPageTranslation: (pageId, targetLocale, translated) => {
          commitProject((prev) => {
            const groupedByBlock: Record<string, Record<string, string>> = {};
            let pageTitle: string | undefined;

            for (const [k, v] of Object.entries(translated)) {
              if (!v || !v.trim()) continue;
              if (k === "page.title") {
                pageTitle = v;
              } else if (k.startsWith("blk.")) {
                const sep = k.indexOf("::");
                if (sep > 4) {
                  const blockId = k.slice(4, sep);
                  const innerKey = k.slice(sep + 2);
                  groupedByBlock[blockId] ??= {};
                  groupedByBlock[blockId][innerKey] = v;
                }
              }
            }

            return {
              ...prev,
              pages: prev.pages.map((p) => {
                if (p.id !== pageId) return p;
                return {
                  ...p,
                  title: pageTitle
                    ? { ...p.title, [targetLocale]: pageTitle }
                    : p.title,
                  blocks: p.blocks.map((b) => {
                    const blockMap = groupedByBlock[b.id];
                    if (!blockMap) return b;
                    const cloned = JSON.parse(JSON.stringify(b)) as SiteBlock;
                    for (const [ik, iv] of Object.entries(blockMap)) {
                      if (ik.startsWith("chrome.") && cloned.chrome) {
                        cloned.chrome.fields[targetLocale] = {
                          ...(cloned.chrome.fields[targetLocale] ?? {}),
                          [ik.slice(7)]: iv,
                        };
                      } else if (ik.startsWith("content.")) {
                        cloned.content[targetLocale] = {
                          ...(cloned.content[targetLocale] ?? {}),
                          [ik.slice(8) as keyof BlockTextContent]: iv,
                        };
                      } else if (ik.startsWith("item.") && cloned.items) {
                        const rest = ik.slice(5);
                        const featMarker = ".feat.";
                        if (rest.includes(featMarker)) {
                          const [itemId, idxStr] = rest.split(featMarker);
                          const idx = Number(idxStr);
                          cloned.items = cloned.items.map((it) => {
                            if (it.id !== itemId) return it;
                            const feats = [
                              ...(it.content[targetLocale]?.features ??
                                it.content.ru?.features ??
                                []),
                            ];
                            feats[idx] = iv;
                            return {
                              ...it,
                              content: {
                                ...it.content,
                                [targetLocale]: {
                                  ...it.content[targetLocale],
                                  features: feats,
                                },
                              },
                            };
                          });
                        } else {
                          const dotIdx = rest.lastIndexOf(".");
                          if (dotIdx > 0) {
                            const itemId = rest.slice(0, dotIdx);
                            const field = rest.slice(dotIdx + 1) as
                              | "label"
                              | "title"
                              | "description"
                              | "buttonText";
                            cloned.items = cloned.items.map((it) =>
                              it.id === itemId
                                ? {
                                    ...it,
                                    content: {
                                      ...it.content,
                                      [targetLocale]: {
                                        ...it.content[targetLocale],
                                        [field]: iv,
                                      },
                                    },
                                  }
                                : it
                            );
                          }
                        }
                      }
                    }
                    return cloned;
                  }),
                };
              }),
            };
          });
        },

        applyCategoriesTranslation: (targetLocale, translated) => {
          commitProject((prev) => ({
            ...prev,
            categories: prev.categories.map((cat) => {
              const val = translated[`cat.${cat.id}`];
              if (!val || !val.trim()) return cat;
              return {
                ...cat,
                name: { ...cat.name, [targetLocale]: val },
              };
            }),
          }));
        },

        addBlock: (type, insertIndex) => {
          const block = createBlockFromPreset(type, makeId("i"));
          commitProject(
            (prev) =>
              updateActivePageBlocks(prev, (blocks) => {
                const next = [...blocks];
                if (
                  insertIndex !== undefined &&
                  insertIndex >= 0 &&
                  insertIndex <= next.length
                ) {
                  next.splice(insertIndex, 0, block);
                } else {
                  next.push(block);
                }
                return next;
              }),
            { selectedBlockId: block.id }
          );
        },

        addChromeBlock: (customBlock, insertIndex, adaptToTheme = false) => {
          const blockId = `chrome-${makeId("c")}`;
          const block: SiteBlock = {
            id: blockId,
            type: "chrome-custom",
            label: customBlock.name,
            content: {
              ru: { title: customBlock.name },
              uz: { title: customBlock.name },
            },
            chrome: {
              customBlockId: customBlock.id,
              name: customBlock.name,
              category: customBlock.category,
              sourceUrl: customBlock.sourceUrl,
              domain: customBlock.domain,
              html: customBlock.html,
              compiledCss: customBlock.compiledCss,
              designPrompt: customBlock.designPrompt,
              adaptToTheme,
              fields: {
                ru: { ...(customBlock.fields?.ru ?? {}) },
                uz: { ...(customBlock.fields?.uz ?? {}) },
              },
            },
            styles: createDefaultStyleForType("chrome-custom", {
              paddingTop: 0,
              paddingBottom: 0,
              paddingX: 0,
              containerMaxWidth: 1440,
            }),
          };
          commitProject(
            (prev) =>
              updateActivePageBlocks(prev, (blocks) => {
                const next = [...blocks];
                if (
                  insertIndex !== undefined &&
                  insertIndex >= 0 &&
                  insertIndex <= next.length
                ) {
                  next.splice(insertIndex, 0, block);
                } else {
                  next.push(block);
                }
                return next;
              }),
            { selectedBlockId: block.id }
          );
        },

        updateChromeBlockField: (blockId, locale, fieldKey, value) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) => {
                if (b.id !== blockId || !b.chrome) return b;
                return {
                  ...b,
                  chrome: {
                    ...b.chrome,
                    fields: {
                      ...b.chrome.fields,
                      [locale]: {
                        ...b.chrome.fields[locale],
                        [fieldKey]: value,
                      },
                    },
                  },
                };
              })
            )
          );
        },

        toggleChromeAdaptTheme: (blockId, adaptToTheme) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) => {
                if (b.id !== blockId || !b.chrome) return b;
                return {
                  ...b,
                  chrome: {
                    ...b.chrome,
                    adaptToTheme,
                  },
                };
              })
            )
          );
        },

        moveBlock: (fromIndex, toIndex) => {
          if (fromIndex === toIndex) return;
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) => {
              if (
                fromIndex < 0 ||
                fromIndex >= blocks.length ||
                toIndex < 0 ||
                toIndex >= blocks.length
              ) {
                return blocks;
              }
              const next = [...blocks];
              const [moved] = next.splice(fromIndex, 1);
              next.splice(toIndex, 0, moved);
              return next;
            })
          );
        },

        duplicateBlock: (blockId) => {
          const copyId = makeId("dup");
          commitProject(
            (prev) =>
              updateActivePageBlocks(prev, (blocks) => {
                const idx = blocks.findIndex((b) => b.id === blockId);
                if (idx === -1) return blocks;
                const copy = JSON.parse(JSON.stringify(blocks[idx])) as SiteBlock;
                copy.id = copyId;
                const next = [...blocks];
                next.splice(idx + 1, 0, copy);
                return next;
              }),
            { selectedBlockId: copyId }
          );
        },

        toggleHideBlock: (blockId) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) =>
                b.id === blockId ? { ...b, hidden: !b.hidden } : b
              )
            )
          );
        },

        deleteBlock: (blockId) => {
          const state = get();
          const activePage = state.project.pages.find(
            (p) => p.id === state.project.activePageId
          );
          const remaining =
            activePage?.blocks.filter((b) => b.id !== blockId) ?? [];
          const nextSelected =
            state.selectedBlockId === blockId
              ? (remaining[0]?.id ?? null)
              : state.selectedBlockId;

          commitProject(
            (prev) => updateActivePageBlocks(prev, (blocks) => blocks.filter((b) => b.id !== blockId)),
            { selectedBlockId: nextSelected }
          );
        },

        updateBlockContent: (blockId, locale, key, value) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) =>
                b.id === blockId
                  ? {
                      ...b,
                      content: {
                        ...b.content,
                        [locale]: {
                          ...b.content[locale],
                          [key]: value,
                        },
                      },
                    }
                  : b
              )
            )
          );
        },

        updateBlockCardItem: (blockId, itemId, locale, field, value) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) => {
                if (b.id !== blockId || !b.items) return b;
                return {
                  ...b,
                  items: b.items.map((item) => {
                    if (item.id !== itemId) return item;
                    if (field === "meta" || field === "price") {
                      return { ...item, [field]: value };
                    }
                    return {
                      ...item,
                      content: {
                        ...item.content,
                        [locale]: {
                          ...item.content[locale],
                          [field]: value,
                        },
                      },
                    };
                  }),
                };
              })
            )
          );
        },

        addBlockCardItem: (blockId) => {
          const newItem: BlockCardItem = {
            id: makeId("card"),
            meta: "NEW",
            content: {
              ru: { title: "Новый пункт", description: "Краткое описание элемента." },
              uz: { title: "Yangi band", description: "Elementning qisqa tavsifi." },
            },
          };
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) =>
                b.id === blockId
                  ? { ...b, items: [...(b.items ?? []), newItem] }
                  : b
              )
            )
          );
        },

        removeBlockCardItem: (blockId, itemId) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) =>
                b.id === blockId && b.items
                  ? { ...b, items: b.items.filter((it) => it.id !== itemId) }
                  : b
              )
            )
          );
        },

        updateBlockMedia: (blockId, patch) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) =>
                b.id === blockId
                  ? { ...b, media: { ...(b.media ?? {}), ...patch } }
                  : b
              )
            )
          );
        },

        updateBlockCmsConfig: (blockId, patch) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) =>
                b.id === blockId
                  ? {
                      ...b,
                      cmsConfig: {
                        categoryId: b.cmsConfig?.categoryId ?? "all",
                        limit: b.cmsConfig?.limit ?? 4,
                        showFilter: b.cmsConfig?.showFilter ?? true,
                        ...patch,
                      },
                    }
                  : b
              )
            )
          );
        },

        updateBlockStyle: (blockId, breakpoint, patch) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) => {
                if (b.id !== blockId) return b;
                if (breakpoint === "desktop") {
                  return {
                    ...b,
                    styles: {
                      ...b.styles,
                      ...patch,
                    },
                  };
                }
                return {
                  ...b,
                  styles: {
                    ...b.styles,
                    responsive: {
                      ...(b.styles.responsive ?? {}),
                      [breakpoint]: {
                        ...(b.styles.responsive?.[breakpoint] ?? {}),
                        ...patch,
                      },
                    },
                  },
                };
              })
            )
          );
        },

        resetBlockStyleProperty: (blockId, breakpoint, key) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) => {
                if (b.id !== blockId) return b;
                if (breakpoint === "desktop") {
                  const defaults = createDefaultStyleForType(b.type);
                  return {
                    ...b,
                    styles: {
                      ...b.styles,
                      [key]: defaults[key],
                    },
                  };
                }
                const nextBucket = { ...(b.styles.responsive?.[breakpoint] ?? {}) };
                delete nextBucket[key];
                return {
                  ...b,
                  styles: {
                    ...b.styles,
                    responsive: {
                      ...(b.styles.responsive ?? {}),
                      [breakpoint]: nextBucket,
                    },
                  },
                };
              })
            )
          );
        },

        resetAllBlockStyles: (blockId) => {
          commitProject((prev) =>
            updateActivePageBlocks(prev, (blocks) =>
              blocks.map((b) =>
                b.id === blockId
                  ? { ...b, styles: createDefaultStyleForType(b.type) }
                  : b
              )
            )
          );
        },

        undo: () => {
          const state = get();
          if (state.past.length === 0) return;
          const previous = state.past[state.past.length - 1];
          const nextPast = state.past.slice(0, -1);
          const nextFuture = [cloneProject(state.project), ...state.future].slice(
            0,
            MAX_HISTORY
          );
          set({
            project: previous,
            past: nextPast,
            future: nextFuture,
          });
        },

        redo: () => {
          const state = get();
          if (state.future.length === 0) return;
          const next = state.future[0];
          const nextFuture = state.future.slice(1);
          const nextPast = [...state.past, cloneProject(state.project)].slice(
            -MAX_HISTORY
          );
          set({
            project: next,
            past: nextPast,
            future: nextFuture,
          });
        },
      };
    },
    {
      name: "sitecraft-studio-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        project: state.project,
        selectedBlockId: state.selectedBlockId,
        breakpoint: state.breakpoint,
        contentLocale: state.contentLocale,
        uiLocale: state.uiLocale,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
