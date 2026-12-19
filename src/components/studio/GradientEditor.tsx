"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Plus, Trash2, X } from "lucide-react";
import { GRADIENT_PRESETS } from "@/lib/default-styles";
import {
  parseGradientCss,
  serializeGradientCss,
  type GradientState,
  type RadialShape,
} from "@/lib/gradient-utils";
import type { Locale } from "@/types/project";

interface GradientEditorProps {
  value: string;
  onChange: (nextCss: string) => void;
  label: string;
  locale: Locale;
  overridden?: boolean;
  onResetOverride?: () => void;
  onInspectStart?: () => void;
  onInspectEnd?: () => void;
}

export function GradientEditor({
  value,
  onChange,
  label,
  locale,
  overridden,
  onResetOverride,
  onInspectStart,
  onInspectEnd,
}: GradientEditorProps) {
  const state = parseGradientCss(value);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
    };
  }, []);

  const commitState = (next: GradientState) => {
    onInspectStart?.();
    onChange(serializeGradientCss(next));
  };

  const ensureEnabled = (overrides: Partial<GradientState>): GradientState => ({
    ...state,
    enabled: true,
    stops:
      state.stops.length >= 2
        ? state.stops
        : [
            { color: "#0f172a", pos: 0 },
            { color: "#1e3a8a", pos: 100 },
          ],
    ...overrides,
  });

  const startTrackDrag = (stopIndex: number, e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedIdx(stopIndex);
    onInspectStart?.();

    const updateFromClientX = (clientX: number) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const pct = Math.max(
        0,
        Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100))
      );
      const nextStops = state.stops.map((s, idx) =>
        idx === stopIndex ? { ...s, pos: pct } : s
      );
      commitState({ ...state, enabled: true, stops: nextStops });
    };

    updateFromClientX(e.clientX);

    const onMove = (ev: PointerEvent) => updateFromClientX(ev.clientX);
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      dragCleanupRef.current = null;
      onInspectEnd?.();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    dragCleanupRef.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  };

  const previewCss = state.enabled
    ? serializeGradientCss({
        ...state,
        type: "linear",
        angle: 90,
      })
    : "none";

  const addStop = () => {
    if (state.stops.length >= 5) return;
    const nextStops = [
      ...state.stops,
      { color: "#2563eb", pos: 50 },
    ].sort((a, b) => a.pos - b.pos);
    commitState(ensureEnabled({ stops: nextStops }));
    setSelectedIdx(Math.min(nextStops.length - 1, selectedIdx + 1));
    onInspectEnd?.();
  };

  const reverseStops = () => {
    const colors = [...state.stops].map((s) => s.color).reverse();
    const nextStops = state.stops.map((s, i) => ({ ...s, color: colors[i] }));
    commitState(ensureEnabled({ stops: nextStops }));
    onInspectEnd?.();
  };

  const removeStop = (idx: number) => {
    if (state.stops.length <= 2) return;
    const nextStops = state.stops.filter((_, i) => i !== idx);
    commitState({ ...state, stops: nextStops });
    setSelectedIdx(0);
    onInspectEnd?.();
  };

  return (
    <div
      className="px-3 py-2 border-b border-[#23252A] flex flex-col gap-2"
      onMouseEnter={onInspectStart}
      onMouseLeave={onInspectEnd}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {overridden ? (
            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0" />
          ) : null}
          <span className="text-[11px] text-[#B6BDC8] truncate">{label}</span>
          {overridden && onResetOverride ? (
            <button
              type="button"
              onClick={onResetOverride}
              className="text-[#656D79] hover:text-[#F1F3F5] cursor-pointer"
              title="Reset to Desktop"
            >
              <X className="w-2.5 h-2.5" strokeWidth={2} />
            </button>
          ) : null}
        </div>
        {state.enabled ? (
          <button
            type="button"
            data-testid="gradient-clear-btn"
            onClick={() => {
              onInspectStart?.();
              onChange("");
              onInspectEnd?.();
            }}
            className="font-mono-tech text-[9px] text-[#656D79] hover:text-[#EF4444] uppercase cursor-pointer"
          >
            {locale === "ru" ? "Сброс" : "O'chirish"}
          </button>
        ) : null}
      </div>

      {/* Quick Presets */}
      <div className="grid grid-cols-5 border border-[#23252A]">
        {GRADIENT_PRESETS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              onInspectStart?.();
              onChange(g.value);
              onInspectEnd?.();
            }}
            className={`h-[21px] text-[9px] border-r last:border-r-0 border-[#23252A] cursor-pointer ${
              value === g.value
                ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                : "bg-[#0E1014] text-[#98A0AC] hover:text-[#F1F3F5]"
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Mode Switch: Linear | Radial */}
      <div className="grid grid-cols-2 border border-[#23252A]">
        <button
          type="button"
          data-testid="gradient-type-linear"
          onClick={() => {
            commitState(ensureEnabled({ type: "linear" }));
            onInspectEnd?.();
          }}
          className={`h-[24px] font-mono-tech text-[10px] uppercase border-r border-[#23252A] cursor-pointer ${
            state.enabled && state.type === "linear"
              ? "bg-[#2563EB]/25 text-[#F1F3F5]"
              : "bg-[#0E1014] text-[#98A0AC] hover:text-[#F1F3F5]"
          }`}
        >
          Linear
        </button>
        <button
          type="button"
          data-testid="gradient-type-radial"
          onClick={() => {
            commitState(ensureEnabled({ type: "radial" }));
            onInspectEnd?.();
          }}
          className={`h-[24px] font-mono-tech text-[10px] uppercase cursor-pointer ${
            state.enabled && state.type === "radial"
              ? "bg-[#2563EB]/25 text-[#F1F3F5]"
              : "bg-[#0E1014] text-[#98A0AC] hover:text-[#F1F3F5]"
          }`}
        >
          Radial
        </button>
      </div>

      {state.enabled ? (
        <>
          {/* Interactive draggable boundary bar */}
          <div className="flex flex-col gap-1">
            <div
              ref={trackRef}
              className="relative h-[24px] w-full border border-[#2F333A] select-none"
              style={{ backgroundImage: previewCss }}
            >
              {state.stops.map((stop, idx) => (
                <button
                  key={idx}
                  type="button"
                  data-testid={`gradient-handle-${idx}`}
                  onPointerDown={(e) => startTrackDrag(idx, e)}
                  style={{
                    left: `${stop.pos}%`,
                    backgroundColor: stop.color,
                  }}
                  title={`${stop.color} ${stop.pos}%`}
                  className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-[12px] h-[28px] border-2 cursor-ew-resize shadow-md ${
                    selectedIdx === idx
                      ? "border-[#2563EB] z-20"
                      : "border-[#F1F3F5] z-10"
                  }`}
                />
              ))}
            </div>
            <div className="flex justify-between font-mono-tech text-[8px] text-[#656D79]">
              <span>0%</span>
              <span>
                {locale === "ru"
                  ? "Тяните маркеры для границ"
                  : "Chegarani siljitish uchun torting"}
              </span>
              <span>100%</span>
            </div>
          </div>

          {/* Linear angle OR Radial shape + center */}
          {state.type === "linear" ? (
            <div className="flex flex-col gap-1.5 p-2 bg-[#0C0D10] border border-[#23252A]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] text-[#98A0AC]">
                  {locale === "ru" ? "Угол наклона" : "Burchak"}
                </span>
                <div className="flex items-center border border-[#23252A] bg-[#111215]">
                  <input
                    type="number"
                    data-testid="gradient-angle-input"
                    min={0}
                    max={360}
                    value={state.angle}
                    onChange={(e) =>
                      commitState({
                        ...state,
                        angle: Math.max(0, Math.min(360, Number(e.target.value) || 0)),
                      })
                    }
                    className="w-[42px] h-[20px] px-1 text-right font-mono-tech text-[10px] text-[#F1F3F5] bg-transparent focus:outline-none"
                  />
                  <span className="font-mono-tech text-[9px] text-[#656D79] px-1 border-l border-[#23252A]">
                    deg
                  </span>
                </div>
              </div>
              <input
                type="range"
                className="studio-slider w-full"
                min={0}
                max={360}
                value={state.angle}
                onChange={(e) =>
                  commitState({ ...state, angle: Number(e.target.value) })
                }
              />
              <div className="grid grid-cols-5 border border-[#23252A]">
                {[0, 45, 90, 135, 180].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => {
                      commitState({ ...state, angle: deg });
                      onInspectEnd?.();
                    }}
                    className={`h-[18px] font-mono-tech text-[8px] border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                      state.angle === deg
                        ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                        : "bg-[#111215] text-[#656D79] hover:text-[#F1F3F5]"
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 p-2 bg-[#0C0D10] border border-[#23252A]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] text-[#98A0AC]">
                  {locale === "ru" ? "Форма" : "Shakl"}
                </span>
                <div className="grid grid-cols-2 border border-[#23252A]">
                  {(["circle", "ellipse"] as RadialShape[]).map((sh) => (
                    <button
                      key={sh}
                      type="button"
                      data-testid={`gradient-radial-${sh}`}
                      onClick={() => {
                        commitState({ ...state, shape: sh });
                        onInspectEnd?.();
                      }}
                      className={`px-2 h-[20px] font-mono-tech text-[9px] uppercase border-r last:border-r-0 border-[#23252A] cursor-pointer ${
                        state.shape === sh
                          ? "bg-[#2563EB]/25 text-[#F1F3F5]"
                          : "bg-[#111215] text-[#656D79] hover:text-[#F1F3F5]"
                      }`}
                    >
                      {sh}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono-tech text-[9px] text-[#98A0AC]">
                    <span>Center X</span>
                    <span className="text-[#F1F3F5]">{state.radialX}%</span>
                  </div>
                  <input
                    type="range"
                    data-testid="gradient-radial-x"
                    className="studio-slider w-full"
                    min={0}
                    max={100}
                    value={state.radialX}
                    onChange={(e) =>
                      commitState({ ...state, radialX: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono-tech text-[9px] text-[#98A0AC]">
                    <span>Center Y</span>
                    <span className="text-[#F1F3F5]">{state.radialY}%</span>
                  </div>
                  <input
                    type="range"
                    data-testid="gradient-radial-y"
                    className="studio-slider w-full"
                    min={0}
                    max={100}
                    value={state.radialY}
                    onChange={(e) =>
                      commitState({ ...state, radialY: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* Color stops list */}
          <div className="flex flex-col border border-[#23252A] bg-[#0C0D10]">
            <div className="px-2 py-1.5 border-b border-[#23252A] flex items-center justify-between bg-[#14161B]">
              <span className="font-mono-tech text-[9px] uppercase text-[#98A0AC]">
                {locale === "ru" ? "Цвета и границы" : "Ranglar va chegaralar"} (
                {state.stops.length}/5)
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={reverseStops}
                  title={locale === "ru" ? "Развернуть цвета" : "Ranglarni aylantirish"}
                  className="h-[19px] px-1.5 border border-[#23252A] hover:border-[#2563EB] text-[#98A0AC] hover:text-[#F1F3F5] flex items-center cursor-pointer"
                >
                  <ArrowLeftRight className="w-2.5 h-2.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  data-testid="gradient-add-stop-btn"
                  disabled={state.stops.length >= 5}
                  onClick={addStop}
                  className="h-[19px] px-1.5 bg-[#2563EB]/20 border border-[#2563EB]/60 hover:bg-[#2563EB] text-[#F1F3F5] font-mono-tech text-[8px] uppercase flex items-center gap-0.5 cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-2.5 h-2.5" strokeWidth={2} />
                  {locale === "ru" ? "Цвет" : "Rang"}
                </button>
              </div>
            </div>

            {state.stops.map((stop, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedIdx(idx)}
                className={`p-2 border-b last:border-b-0 border-[#23252A] flex flex-col gap-1.5 ${
                  selectedIdx === idx ? "bg-[#161922]" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      data-testid={`gradient-stop-color-${idx}`}
                      value={stop.color.startsWith("#") ? stop.color : "#0f172a"}
                      onChange={(e) => {
                        const nextStops = state.stops.map((s, i) =>
                          i === idx ? { ...s, color: e.target.value } : s
                        );
                        commitState({ ...state, stops: nextStops });
                      }}
                      className="w-[22px] h-[20px] bg-transparent border border-[#2F333A] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={stop.color}
                      onChange={(e) => {
                        const nextStops = state.stops.map((s, i) =>
                          i === idx ? { ...s, color: e.target.value } : s
                        );
                        commitState({ ...state, stops: nextStops });
                      }}
                      className="w-[68px] h-[20px] px-1.5 font-mono-tech text-[9px] bg-[#111215] border border-[#23252A] text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <div className="flex items-center border border-[#23252A] bg-[#111215]">
                      <input
                        type="number"
                        data-testid={`gradient-stop-pos-${idx}`}
                        min={0}
                        max={100}
                        value={stop.pos}
                        onChange={(e) => {
                          const pos = Math.max(
                            0,
                            Math.min(100, Number(e.target.value) || 0)
                          );
                          const nextStops = state.stops.map((s, i) =>
                            i === idx ? { ...s, pos } : s
                          );
                          commitState({ ...state, stops: nextStops });
                        }}
                        className="w-[38px] h-[20px] px-1 text-right font-mono-tech text-[9px] text-[#F1F3F5] bg-transparent focus:outline-none"
                      />
                      <span className="font-mono-tech text-[8px] text-[#656D79] px-1 border-l border-[#23252A]">
                        %
                      </span>
                    </div>

                    {state.stops.length > 2 ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeStop(idx);
                        }}
                        className="p-0.5 text-[#656D79] hover:text-[#EF4444] cursor-pointer"
                        title="Remove stop"
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                      </button>
                    ) : null}
                  </div>
                </div>

                <input
                  type="range"
                  className="studio-slider w-full"
                  min={0}
                  max={100}
                  value={stop.pos}
                  onChange={(e) => {
                    const pos = Number(e.target.value);
                    const nextStops = state.stops.map((s, i) =>
                      i === idx ? { ...s, pos } : s
                    );
                    commitState({ ...state, stops: nextStops });
                  }}
                />
              </div>
            ))}
          </div>

          {/* Direct editable CSS output */}
          <input
            type="text"
            data-testid="gradient-css-input"
            value={value}
            onChange={(e) => {
              onInspectStart?.();
              onChange(e.target.value);
            }}
            className="h-[24px] px-2 font-mono-tech text-[9px] bg-[#0C0D10] border border-[#23252A] text-[#98A0AC] focus:text-[#F1F3F5] focus:outline-none focus:border-[#2563EB]"
          />
        </>
      ) : null}
    </div>
  );
}
