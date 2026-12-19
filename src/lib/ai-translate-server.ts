import "server-only";

import { GoogleGenAI } from "@google/genai";
import type { Locale } from "@/types/project";

export type TranslationProvider = "gemini" | "groq" | "fallback";

export interface TranslationResult {
  translated: Record<string, string>;
  provider: TranslationProvider;
  model: string;
}

function isRealKey(val: string | undefined): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed.toLowerCase().includes("your-")) return false;
  return true;
}

const OFFLINE_RU_UZ_PHRASES: Array<[RegExp, string]> = [
  [/добро пожаловать/gi, "Xush kelibsiz"],
  [/узнать больше/gi, "Batafsil bilish"],
  [/подробнее/gi, "Batafsil"],
  [/оставить заявку/gi, "Ariza qoldirish"],
  [/связаться с нами/gi, "Biz bilan bog'lanish"],
  [/связаться/gi, "Bog'lanish"],
  [/начать бесплатно/gi, "Bepul boshlash"],
  [/начать сейчас/gi, "Hozir boshlash"],
  [/купить сейчас/gi, "Hozir xarid qilish"],
  [/добавить в корзину/gi, "Savatga qo'shish"],
  [/перейти в каталог/gi, "Katalogga o'tish"],
  [/каталог/gi, "Katalog"],
  [/тарифы/gi, "Tariflar"],
  [/преимущества/gi, "Afzalliklar"],
  [/отзывы/gi, "Fikrlar"],
  [/контакты/gi, "Aloqa"],
  [/компания/gi, "kompaniya"],
  [/платформа/gi, "platforma"],
  [/бизнес/gi, "biznes"],
  [/решение/gi, "yechim"],
  [/услуги/gi, "xizmatlar"],
  [/цена/gi, "narx"],
  [/бесплатно/gi, "bepul"],
  [/быстро/gi, "tezkor"],
  [/надёжно/gi, "ishonchli"],
  [/надежно/gi, "ishonchli"],
  [/ташкент/gi, "Toshkent"],
  [/узбекистан/gi, "O'zbekiston"],
  [/новинка/gi, "Yangilik"],
  [/доставка/gi, "Yetkazib berish"],
  [/гарантия/gi, "Kafolat"],
];

const OFFLINE_UZ_RU_PHRASES: Array<[RegExp, string]> = [
  [/xush kelibsiz/gi, "Добро пожаловать"],
  [/batafsil bilish/gi, "Узнать больше"],
  [/batafsil/gi, "Подробнее"],
  [/ariza qoldirish/gi, "Оставить заявку"],
  [/biz bilan bog'lanish/gi, "Связаться с нами"],
  [/bog'lanish/gi, "Связаться"],
  [/bepul boshlash/gi, "Начать бесплатно"],
  [/hozir boshlash/gi, "Начать сейчас"],
  [/hozir xarid qilish/gi, "Купить сейчас"],
  [/savatga qo'shish/gi, "Добавить в корзину"],
  [/katalogga o'tish/gi, "Перейти в каталог"],
  [/katalog/gi, "Каталог"],
  [/tariflar/gi, "Тарифы"],
  [/afzalliklar/gi, "Преимущества"],
  [/fikrlar/gi, "Отзывы"],
  [/aloqa/gi, "Контакты"],
  [/yetkazib berish/gi, "Доставка"],
  [/kafolat/gi, "Гарантия"],
  [/toshkent/gi, "Ташкент"],
  [/o'zbekiston/gi, "Узбекистан"],
];

const CYR_TO_LAT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j",
  з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ц: "ts",
  ч: "ch", ш: "sh", щ: "sh", ъ: "'", ы: "i", ь: "", э: "e", ю: "yu", я: "ya",
};

function offlineTranslateText(text: string, from: Locale, to: Locale): string {
  if (!text.trim() || from === to) return text;
  if (from === "ru" && to === "uz") {
    let out = text;
    for (const [pattern, replacement] of OFFLINE_RU_UZ_PHRASES) {
      out = out.replace(pattern, replacement);
    }
    return out.replace(/[А-Яа-яЁё]+/g, (word) => {
      let res = "";
      for (const ch of word) {
        const lower = ch.toLowerCase();
        const mapped = CYR_TO_LAT[lower];
        if (mapped === undefined) {
          res += ch;
        } else if (ch !== lower && mapped.length > 0) {
          res += mapped[0].toUpperCase() + mapped.slice(1);
        } else {
          res += mapped;
        }
      }
      return res;
    });
  }
  if (from === "uz" && to === "ru") {
    let out = text;
    for (const [pattern, replacement] of OFFLINE_UZ_RU_PHRASES) {
      out = out.replace(pattern, replacement);
    }
    return out;
  }
  return text;
}

function buildJsonSchema(keys: string[]) {
  const properties: Record<string, { type: string }> = {};
  for (const k of keys) {
    properties[k] = { type: "string" };
  }
  return {
    type: "object",
    properties,
    required: keys,
  };
}

function parseJsonRecord(
  rawText: string | null | undefined,
  keys: string[]
): Record<string, string> | null {
  if (!rawText) return null;
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    const out: Record<string, string> = {};
    for (const k of keys) {
      const val = parsed[k];
      if (typeof val === "string") out[k] = val;
    }
    return Object.keys(out).length > 0 ? out : null;
  } catch {
    return null;
  }
}

export async function translateRecordFields(
  fields: Record<string, string>,
  from: Locale,
  to: Locale
): Promise<TranslationResult> {
  const keys = Object.keys(fields).filter((k) => {
    const val = fields[k];
    return typeof val === "string" && val.trim().length > 0;
  });

  if (keys.length === 0 || from === to) {
    return {
      translated: from === to ? { ...fields } : {},
      provider: "fallback",
      model: "none",
    };
  }

  const subset: Record<string, string> = {};
  for (const k of keys) subset[k] = fields[k];

  const langName = (l: Locale) =>
    l === "ru" ? "Russian" : "Uzbek (Latin script, modern business tone)";

  const systemInstruction = `You are a professional business translator between ${langName(from)} and ${langName(to)}. Return ONLY a valid JSON object preserving the exact keys provided. Keep numbers, prices (UZS), brand names, and URLs intact. Do not add emojis.`;

  // 1. Primary: Gemini API (@google/genai Interactions API)
  const geminiKey = process.env.GEMINI_API_KEY;
  const geminiModel = process.env.GEMINI_MODEL || "gemini-4-hydrogen";
  if (isRealKey(geminiKey)) {
    try {
      const ai = new GoogleGenAI({ apiKey: geminiKey });
      const interaction = await ai.interactions.create({
        model: geminiModel,
        system_instruction: systemInstruction,
        input: JSON.stringify(subset),
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: buildJsonSchema(keys),
        },
      });
      const parsed = parseJsonRecord(interaction.output_text, keys);
      if (parsed) {
        return { translated: parsed, provider: "gemini", model: geminiModel };
      }
    } catch {
      // Fall through cleanly to Groq or offline fallback
    }
  }

  // 2. Fallback: Groq API
  const groqKey = process.env.GROQ_API_KEY;
  const groqModel = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
  if (isRealKey(groqKey)) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: groqModel,
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: JSON.stringify(subset) },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = data.choices?.[0]?.message?.content;
        const parsed = parseJsonRecord(content, keys);
        if (parsed) {
          return { translated: parsed, provider: "groq", model: groqModel };
        }
      }
    } catch {
      // Fall through cleanly to offline fallback
    }
  }

  // 3. Offline safe fallback (never breaks import or studio editing)
  const translated: Record<string, string> = {};
  for (const k of keys) {
    translated[k] = offlineTranslateText(subset[k], from, to);
  }
  return { translated, provider: "fallback", model: "local-dictionary" };
}
