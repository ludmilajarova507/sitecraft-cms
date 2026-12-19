"use client";

import {
  Blocks,
  Puzzle,
  Database,
  FileStack,
  Image as ImageIcon,
} from "lucide-react";
import { STUDIO_I18N } from "@/lib/i18n-studio";
import { useProjectStore } from "@/store/useProjectStore";
import type { StudioTab } from "@/types/project";

export function LeftRail() {
  const activeTab = useProjectStore((s) => s.activeTab);
  const uiLocale = useProjectStore((s) => s.uiLocale);
  const setActiveTab = useProjectStore((s) => s.setActiveTab);

  const t = STUDIO_I18N[uiLocale].tabs;

  const items: Array<{ id: StudioTab; label: string; icon: typeof Blocks }> = [
    { id: "blocks", label: t.blocks, icon: Blocks },
    { id: "chrome", label: t.chrome, icon: Puzzle },
    { id: "pages", label: t.pages, icon: FileStack },
    { id: "cms", label: t.cms, icon: Database },
    { id: "media", label: t.media, icon: ImageIcon },
  ];

  return (
    <aside
      aria-label="Studio Navigation"
      className="w-[48px] shrink-0 h-full bg-[#0C0D10] border-r border-[#23252A] flex flex-col items-center py-1 select-none"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            data-testid={`rail-tab-${item.id}`}
            title={item.label}
            onClick={() => setActiveTab(item.id)}
            className={`relative w-full h-[46px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              active
                ? "text-[#F1F3F5] bg-[#16181D]"
                : "text-[#656D79] hover:text-[#F1F3F5] hover:bg-[#111215]"
            }`}
          >
            {active ? (
              <span className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#2563EB]" />
            ) : null}
            <Icon className="w-4 h-4" strokeWidth={1.5} />
            <span className="font-mono-tech text-[8px] uppercase tracking-wider leading-none mt-0.5">
              {item.label.slice(0, 5)}
            </span>
          </button>
        );
      })}
    </aside>
  );
}
