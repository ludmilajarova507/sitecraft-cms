import type { BlockType, CustomChromeBlock, Locale } from "@/types/project";

export interface OpenUiSectionSpec {
  code: string;
  app: string;
  patternName: Record<Locale, string>;
  partLabel: Record<Locale, string>;
  group: "header-hero" | "content-grids" | "conversion-footer";
  guideUrl: string;
}

const GUIDE_BASE = "https://github.com/21ar/open-ui/blob/main/guides/references";

export const OPEN_UI_SECTION_SPECS: Record<
  Exclude<BlockType, "chrome-custom">,
  OpenUiSectionSpec
> = {
  navbar: {
    code: "3315509334",
    app: "Pool",
    patternName: {
      ru: "Капсульная шапка с индикатором",
      uz: "Indikatorli kapsula sarlavha",
    },
    partLabel: { ru: "Шапка сайта", uz: "Sayt boshi" },
    group: "header-hero",
    guideUrl: `${GUIDE_BASE}/3315509334/DESIGN.md`,
  },
  hero: {
    code: "3753565459",
    app: "Mintlify",
    patternName: {
      ru: "Hero с телеметрией и пилл-токеном",
      uz: "Telemetriyali va pill-tokenli Hero",
    },
    partLabel: { ru: "Первый экран", uz: "Asosiy ekran" },
    group: "header-hero",
    guideUrl: `${GUIDE_BASE}/3753565459/DESIGN.md`,
  },
  stats: {
    code: "3325970406",
    app: "Ferrari Luce",
    patternName: {
      ru: "Приборная панель метрик",
      uz: "Ko'rsatkichlar paneli",
    },
    partLabel: { ru: "Показатели", uz: "Ko'rsatkichlar" },
    group: "content-grids",
    guideUrl: `${GUIDE_BASE}/3325970406/DESIGN.md`,
  },
  features: {
    code: "3557941466",
    app: "Linear",
    patternName: {
      ru: "Bento-сетка со шкалой горизонта",
      uz: "Gorizont shkalali Bento to'r",
    },
    partLabel: { ru: "Преимущества", uz: "Afzalliklar" },
    group: "content-grids",
    guideUrl: `${GUIDE_BASE}/3557941466/DESIGN.md`,
  },
  "cms-feed": {
    code: "3818276127",
    app: "Avara",
    patternName: {
      ru: "Карточки каталога с масштабированием",
      uz: "Masshtabli katalog kartalari",
    },
    partLabel: { ru: "Каталог / Новости", uz: "Katalog / Yangiliklar" },
    group: "content-grids",
    guideUrl: `${GUIDE_BASE}/3818276127/DESIGN.md`,
  },
  pricing: {
    code: "3776165833",
    app: "Aave",
    patternName: {
      ru: "Тарифы с переключателем периода",
      uz: "Davr almashgichli tariflar",
    },
    partLabel: { ru: "Цены / Тарифы", uz: "Narxlar / Tariflar" },
    group: "conversion-footer",
    guideUrl: `${GUIDE_BASE}/3776165833/DESIGN.md`,
  },
  testimonials: {
    code: "3248833128",
    app: "Stripe Sessions",
    patternName: {
      ru: "Карточки спикеров и отзывов",
      uz: "Spiker va fikr kartalari",
    },
    partLabel: { ru: "Отзывы", uz: "Fikrlar" },
    group: "content-grids",
    guideUrl: `${GUIDE_BASE}/3248833128/DESIGN.md`,
  },
  faq: {
    code: "3474951791",
    app: "Skiper UI",
    patternName: {
      ru: "Плавный аккордеон с нумерацией",
      uz: "Raqamlangan silliq akkordeon",
    },
    partLabel: { ru: "Вопросы и ответы", uz: "Savol-javoblar" },
    group: "content-grids",
    guideUrl: `${GUIDE_BASE}/3474951791/DESIGN.md`,
  },
  cta: {
    code: "3984005438",
    app: "Evervault",
    patternName: {
      ru: "CTA с матрицей токенизации",
      uz: "Tokenizatsiya matritsali CTA",
    },
    partLabel: { ru: "Конверсия (CTA)", uz: "Konversiya (CTA)" },
    group: "conversion-footer",
    guideUrl: `${GUIDE_BASE}/3984005438/DESIGN.md`,
  },
  footer: {
    code: "3637010134",
    app: "Dia",
    patternName: {
      ru: "Подвал с градиентной полосой",
      uz: "Gradient chiziqli quyi qism",
    },
    partLabel: { ru: "Подвал сайта", uz: "Sayt quyi qismi" },
    group: "conversion-footer",
    guideUrl: `${GUIDE_BASE}/3637010134/DESIGN.md`,
  },
};

export const OPEN_UI_CUSTOM_BLUEPRINTS: CustomChromeBlock[] = [
  {
    id: "oui-graphical-hero",
    name: "Graphical Pill Hero (#3974087381)",
    category: "hero",
    sourceUrl: `${GUIDE_BASE}/3974087381/DESIGN.md`,
    domain: "openui.lol / Graphical",
    html: `<div class="bg-stone-50 text-stone-900 p-12 border border-stone-200"><div class="max-w-4xl mx-auto flex flex-col gap-6"><div class="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-stone-500"><span data-field="eyebrow">OPEN UI // 3974087381</span></div><h2 class="text-4xl md:text-5xl font-bold leading-tight tracking-tight" data-field="headline">Проектируйте интерфейсы с точными токенами и живой структурой</h2><p class="text-lg text-stone-600 max-w-2xl leading-relaxed" data-field="subheadline">Ключевые понятия вынесены в компактные пилл-элементы, которые аккуратно перестраивают ритм строки без скачков верстки.</p><div class="flex flex-wrap gap-3 pt-2"><span class="px-4 py-2 rounded-full border border-stone-900 bg-white text-sm font-medium" data-field="pill_one">Компоненты</span><span class="px-4 py-2 rounded-full border border-stone-300 bg-stone-100 text-sm font-medium" data-field="pill_two">Палитра</span><span class="px-4 py-2 rounded-full border border-stone-300 bg-stone-100 text-sm font-medium" data-field="pill_three">Сетка</span><a href="#cta" class="px-6 py-2 rounded-full bg-stone-900 text-white text-sm font-semibold inline-block" data-field="cta">Запустить</a></div></div></div>`,
    designPrompt:
      "Reference: 21ar/open-ui #3974087381 (Graphical Header Pill Tap Interaction). Light editorial ground (#FAFAFA/#F5F5F4), inline pill-shaped tokens anchored inside the statement hierarchy, crisp border contrast, instant reflow on narrow widths, reduced-motion safe.",
    fields: {
      ru: {
        eyebrow: "OPEN UI // 3974087381",
        headline: "Проектируйте интерфейсы с точными токенами и живой структурой",
        subheadline:
          "Ключевые понятия вынесены в компактные пилл-элементы, которые аккуратно перестраивают ритм строки без скачков верстки.",
        pill_one: "Компоненты",
        pill_two: "Палитра",
        pill_three: "Сетка",
        cta: "Запустить",
      },
      uz: {
        eyebrow: "OPEN UI // 3974087381",
        headline: "Aniq tokenlar va jonli tuzilma bilan interfeyslar yarating",
        subheadline:
          "Asosiy tushunchalar qator ritmini buzmasdan moslashadigan ixcham pill elementlarga joylashtirilgan.",
        pill_one: "Komponentlar",
        pill_two: "Palitra",
        pill_three: "To'r",
        cta: "Boshlash",
      },
    },
    createdAt: "2026-12-26T06:00:00.000Z",
  },
  {
    id: "oui-mintlify-hero",
    name: "Mintlify Telemetry Hero (#3753565459)",
    category: "hero",
    sourceUrl: `${GUIDE_BASE}/3753565459/DESIGN.md`,
    domain: "openui.lol / Mintlify",
    html: `<div class="bg-zinc-950 text-zinc-100 p-12 border border-zinc-800"><div class="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center"><div class="flex flex-col gap-5"><span class="font-mono text-xs uppercase tracking-widest text-emerald-400" data-field="eyebrow">INFRA // TAS-IX NODE</span><h2 class="text-4xl font-bold leading-tight tracking-tight" data-field="headline">Документация и API для команд высокой нагрузки</h2><p class="text-base text-zinc-400 leading-relaxed" data-field="subheadline">Темная инженерная поверхность с акцентной телеметрией слева удерживает фокус на главном заголовке и действии.</p><div class="flex flex-wrap gap-3"><a href="#start" class="px-5 py-2.5 bg-emerald-500 text-zinc-950 font-semibold text-sm rounded-md" data-field="cta">Открыть доступ</a><span class="px-4 py-2.5 border border-zinc-700 text-zinc-300 font-mono text-xs rounded-md" data-field="meta">99.98% SLA</span></div></div><div class="p-6 bg-zinc-900 border border-zinc-800 rounded-lg font-mono text-xs flex flex-col gap-3"><div class="flex justify-between text-zinc-400 border-b border-zinc-800 pb-2"><span data-field="panel_title">TELEMETRY // LIVE</span><span class="text-emerald-400">OK</span></div><div class="flex justify-between"><span class="text-zinc-500">LATENCY</span><span data-field="metric_one">18 ms</span></div><div class="flex justify-between"><span class="text-zinc-500">THROUGHPUT</span><span data-field="metric_two">42 400 req/s</span></div><div class="flex justify-between"><span class="text-zinc-500">REGION</span><span data-field="metric_three">UZ-TASH-01</span></div></div></div></div>`,
    designPrompt:
      "Reference: 21ar/open-ui #3753565459 (Mintlify Hero Background Pattern Animation). Deep obsidian ground (#0C0C0F) with emerald telemetry accent (#18E299), developer-focused split layout, static readable fallback for reduced motion.",
    fields: {
      ru: {
        eyebrow: "INFRA // TAS-IX NODE",
        headline: "Документация и API для команд высокой нагрузки",
        subheadline:
          "Темная инженерная поверхность с акцентной телеметрией слева удерживает фокус на главном заголовке и действии.",
        cta: "Открыть доступ",
        meta: "99.98% SLA",
        panel_title: "TELEMETRY // LIVE",
        metric_one: "18 ms",
        metric_two: "42 400 req/s",
        metric_three: "UZ-TASH-01",
      },
      uz: {
        eyebrow: "INFRA // TAS-IX NODE",
        headline: "Yuqori yuklamali jamoalar uchun API va hujjatlar",
        subheadline:
          "Chap tomondagi telemetriya chiziqlari e'tiborni asosiy sarlavha va tugmadan chalg'itmaydi.",
        cta: "Kirishni ochish",
        meta: "99.98% SLA",
        panel_title: "TELEMETRY // LIVE",
        metric_one: "18 ms",
        metric_two: "42 400 req/s",
        metric_three: "UZ-TASH-01",
      },
    },
    createdAt: "2026-12-26T05:55:00.000Z",
  },
  {
    id: "oui-linear-compass",
    name: "Linear Horizon Grid (#3557941466)",
    category: "features",
    sourceUrl: `${GUIDE_BASE}/3557941466/DESIGN.md`,
    domain: "openui.lol / Linear",
    html: `<div class="bg-zinc-950 text-zinc-100 p-12 border border-zinc-800"><div class="max-w-5xl mx-auto flex flex-col gap-8"><div class="flex flex-col gap-2"><span class="font-mono text-xs uppercase tracking-widest text-zinc-400" data-field="eyebrow">00 — HORIZON // 3557941466</span><h2 class="text-3xl font-bold tracking-tight" data-field="headline">Этапы запуска проекта по шкале точности</h2></div><div class="grid grid-cols-1 md:grid-cols-3 gap-4"><div class="p-6 bg-zinc-900 border border-zinc-800 rounded-md flex flex-col gap-3"><span class="font-mono text-xs text-blue-400">01 // INIT</span><h3 class="text-lg font-semibold" data-field="f1_title">Проектирование схемы</h3><p class="text-sm text-zinc-400 leading-relaxed" data-field="f1_desc">Фиксируем блоки, отступы, адаптивные правила и двуязычный словарь RU/UZ.</p></div><div class="p-6 bg-zinc-900 border border-zinc-800 rounded-md flex flex-col gap-3"><span class="font-mono text-xs text-blue-400">02 // NAVIGATE</span><h3 class="text-lg font-semibold" data-field="f2_title">Сборка разделов</h3><p class="text-sm text-zinc-400 leading-relaxed" data-field="f2_desc">Комбинируем шапку, Bento-сетки, каталог в UZS и конверсионные CTA-блоки.</p></div><div class="p-6 bg-zinc-900 border border-zinc-800 rounded-md flex flex-col gap-3"><span class="font-mono text-xs text-blue-400">03 // SHIP</span><h3 class="text-lg font-semibold" data-field="f3_title">Автономная выгрузка</h3><p class="text-sm text-zinc-400 leading-relaxed" data-field="f3_desc">Экспорт в ZIP со стилями @media, оптимизированными WebP и рабочим app.js.</p></div></div></div></div>`,
    designPrompt:
      "Reference: 21ar/open-ui #3557941466 (Linear Plan Compass Horizontal Scroll Interaction). Aerospace-inspired dark reticle layout (#0C0C0F, #29292B borders), numbered milestone anchors (INIT, NAVIGATE, SHIP), tabular mono labels.",
    fields: {
      ru: {
        eyebrow: "00 — HORIZON // 3557941466",
        headline: "Этапы запуска проекта по шкале точности",
        f1_title: "Проектирование схемы",
        f1_desc: "Фиксируем блоки, отступы, адаптивные правила и двуязычный словарь RU/UZ.",
        f2_title: "Сборка разделов",
        f2_desc: "Комбинируем шапку, Bento-сетки, каталог в UZS и конверсионные CTA-блоки.",
        f3_title: "Автономная выгрузка",
        f3_desc: "Экспорт в ZIP со стилями @media, оптимизированными WebP и рабочим app.js.",
      },
      uz: {
        eyebrow: "00 — HORIZON // 3557941466",
        headline: "Aniq shkala bo'yicha loyihani ishga tushirish bosqichlari",
        f1_title: "Sxemani loyihalash",
        f1_desc: "Bloklar, oraliqlar, moslashuvchan qoidalar va RU/UZ lug'atini belgilaymiz.",
        f2_title: "Bo'limlarni yig'ish",
        f2_desc: "Sarlavha, Bento to'rlar, UZS katalog va CTA bloklarini birlashtiramiz.",
        f3_title: "Mustaqil eksport",
        f3_desc: "@media stillar, siqilgan WebP va app.js bilan tayyor ZIP arxiv.",
      },
    },
    createdAt: "2026-12-26T05:50:00.000Z",
  },
  {
    id: "oui-dub-compare",
    name: "Dub Comparison Split (#3693817377)",
    category: "features",
    sourceUrl: `${GUIDE_BASE}/3693817377/DESIGN.md`,
    domain: "openui.lol / Dub",
    html: `<div class="bg-white text-zinc-900 p-12 border border-zinc-200"><div class="max-w-5xl mx-auto flex flex-col gap-6"><div class="flex flex-col gap-1"><span class="font-mono text-xs uppercase tracking-widest text-zinc-500" data-field="eyebrow">COMPARE // 3693817377</span><h2 class="text-3xl font-bold tracking-tight" data-field="headline">Сравнение подходов до и после внедрения</h2></div><div class="grid grid-cols-1 md:grid-cols-2 gap-6"><div class="p-6 bg-zinc-50 border border-zinc-200 rounded-lg flex flex-col gap-3"><span class="font-mono text-xs uppercase text-zinc-500" data-field="left_label">ДО ВНЕДРЕНИЯ</span><div class="text-3xl font-bold font-mono" data-field="left_metric">6 дней</div><p class="text-sm text-zinc-600 leading-relaxed" data-field="left_desc">Ручная верстка страниц, разрозненные переводы и сжатие картинок вручную.</p></div><div class="p-6 bg-zinc-900 text-white border border-zinc-900 rounded-lg flex flex-col gap-3"><span class="font-mono text-xs uppercase text-blue-400" data-field="right_label">С OPEN UI СТУДИЕЙ</span><div class="text-3xl font-bold font-mono" data-field="right_metric">40 минут</div><p class="text-sm text-zinc-300 leading-relaxed" data-field="right_desc">Готовые блоки, авто-WebP, встроенный перевод RU/UZ и экспорт в ZIP за один клик.</p></div></div></div></div>`,
    designPrompt:
      "Reference: 21ar/open-ui #3693817377 (Dub Slide to Compare Interaction). High-contrast side-by-side comparison cards highlighting measurable delta without gradients or decorative noise.",
    fields: {
      ru: {
        eyebrow: "COMPARE // 3693817377",
        headline: "Сравнение подходов до и после внедрения",
        left_label: "ДО ВНЕДРЕНИЯ",
        left_metric: "6 дней",
        left_desc: "Ручная верстка страниц, разрозненные переводы и сжатие картинок вручную.",
        right_label: "С OPEN UI СТУДИЕЙ",
        right_metric: "40 минут",
        right_desc: "Готовые блоки, авто-WebP, встроенный перевод RU/UZ и экспорт в ZIP за один клик.",
      },
      uz: {
        eyebrow: "COMPARE // 3693817377",
        headline: "Joriy etishdan oldin va keyingi taqqoslash",
        left_label: "OLDIN",
        left_metric: "6 kun",
        left_desc: "Sahifalarni qo'lda terish, tarqoq tarjimalar va rasmlarni qo'lda siqish.",
        right_label: "OPEN UI STUDIYA BILAN",
        right_metric: "40 daqiqa",
        right_desc: "Tayyor bloklar, avto-WebP, RU/UZ tarjima va bir klikda ZIP eksport.",
      },
    },
    createdAt: "2026-12-26T05:45:00.000Z",
  },
  {
    id: "oui-aave-pricing",
    name: "Aave Tier Matrix UZS (#3776165833)",
    category: "pricing",
    sourceUrl: `${GUIDE_BASE}/3776165833/DESIGN.md`,
    domain: "openui.lol / Aave",
    html: `<div class="bg-zinc-50 text-zinc-900 p-12 border border-zinc-200"><div class="max-w-5xl mx-auto flex flex-col gap-8"><div class="flex flex-col gap-2"><span class="font-mono text-xs uppercase tracking-widest text-zinc-500" data-field="eyebrow">TARIFFS // 3776165833</span><h2 class="text-3xl font-bold tracking-tight" data-field="headline">Прозрачные тарифы в UZS без скрытых комиссий</h2></div><div class="grid grid-cols-1 md:grid-cols-3 gap-5"><div class="p-6 bg-white border border-zinc-200 rounded-xl flex flex-col gap-3"><span class="font-mono text-xs text-zinc-500">START</span><div class="text-2xl font-bold font-mono" data-field="p1_price">290 000 UZS</div><p class="text-sm text-zinc-600" data-field="p1_desc">Для лендингов и малого бизнеса с 1 сайтом.</p><a href="#cta" class="px-4 py-2 border border-zinc-300 rounded-md text-center text-sm font-medium" data-field="p1_cta">Выбрать</a></div><div class="p-6 bg-zinc-900 text-white border border-blue-600 rounded-xl flex flex-col gap-3"><span class="font-mono text-xs text-blue-400">PRO // BEST</span><div class="text-2xl font-bold font-mono" data-field="p2_price">790 000 UZS</div><p class="text-sm text-zinc-300" data-field="p2_desc">Неограниченные страницы, Mini-CMS и экспорт ZIP.</p><a href="#cta" class="px-4 py-2 bg-blue-600 text-white rounded-md text-center text-sm font-semibold" data-field="p2_cta">Подключить</a></div><div class="p-6 bg-white border border-zinc-200 rounded-xl flex flex-col gap-3"><span class="font-mono text-xs text-zinc-500">HOLDING</span><div class="text-2xl font-bold font-mono" data-field="p3_price">1 950 000 UZS</div><p class="text-sm text-zinc-600" data-field="p3_desc">SLA 99.95%, выделенный контур и аудит RU/UZ.</p><a href="#cta" class="px-4 py-2 border border-zinc-300 rounded-md text-center text-sm font-medium" data-field="p3_cta">Обсудить</a></div></div></div></div>`,
    designPrompt:
      "Reference: 21ar/open-ui #3776165833 (Aave Tab Scale Interaction). Crisp white/obsidian contrast matrix with featured middle card, tabular mono UZS pricing, clean border radius hierarchy.",
    fields: {
      ru: {
        eyebrow: "TARIFFS // 3776165833",
        headline: "Прозрачные тарифы в UZS без скрытых комиссий",
        p1_price: "290 000 UZS",
        p1_desc: "Для лендингов и малого бизнеса с 1 сайтом.",
        p1_cta: "Выбрать",
        p2_price: "790 000 UZS",
        p2_desc: "Неограниченные страницы, Mini-CMS и экспорт ZIP.",
        p2_cta: "Подключить",
        p3_price: "1 950 000 UZS",
        p3_desc: "SLA 99.95%, выделенный контур и аудит RU/UZ.",
        p3_cta: "Обсудить",
      },
      uz: {
        eyebrow: "TARIFFS // 3776165833",
        headline: "Yashirin komissiyasiz UZS dagi shaffof tariflar",
        p1_price: "290 000 UZS",
        p1_desc: "1 ta saytli lending va kichik biznes uchun.",
        p1_cta: "Tanlash",
        p2_price: "790 000 UZS",
        p2_desc: "Cheksiz sahifalar, Mini-CMS va ZIP eksport.",
        p2_cta: "Ulash",
        p3_price: "1 950 000 UZS",
        p3_desc: "SLA 99.95%, ajratilgan kontur va RU/UZ audit.",
        p3_cta: "Muhokama",
      },
    },
    createdAt: "2026-12-26T05:40:00.000Z",
  },
  {
    id: "oui-stripe-speakers",
    name: "Stripe Editorial Cards (#3248833128)",
    category: "testimonials",
    sourceUrl: `${GUIDE_BASE}/3248833128/DESIGN.md`,
    domain: "openui.lol / Stripe Sessions",
    html: `<div class="bg-zinc-100 text-zinc-900 p-12 border border-zinc-200"><div class="max-w-5xl mx-auto flex flex-col gap-6"><div class="flex flex-col gap-1"><span class="font-mono text-xs uppercase tracking-widest text-zinc-500" data-field="eyebrow">VOICES // 3248833128</span><h2 class="text-3xl font-bold tracking-tight" data-field="headline">Отзывы руководителей и продуктовых команд</h2></div><div class="grid grid-cols-1 md:grid-cols-3 gap-5"><div class="p-6 bg-white border border-zinc-200 rounded-lg flex flex-col gap-4"><p class="text-sm text-zinc-700 leading-relaxed" data-field="q1_text">Перенесли витрину на 420 товаров в UZS и сократили время обновления акций в 4 раза.</p><div class="border-t border-zinc-200 pt-3"><div class="font-semibold text-sm" data-field="q1_author">Сардор Каримов</div><div class="font-mono text-xs text-zinc-500" data-field="q1_role">CEO, SilkRoute Logistics</div></div></div><div class="p-6 bg-white border border-zinc-200 rounded-lg flex flex-col gap-4"><p class="text-sm text-zinc-700 leading-relaxed" data-field="q2_text">Единая студия с переводом RU/UZ и проверкой готовности избавила редакцию от пропусков.</p><div class="border-t border-zinc-200 pt-3"><div class="font-semibold text-sm" data-field="q2_author">Дилноза Назарова</div><div class="font-mono text-xs text-zinc-500" data-field="q2_role">Editor, Toshkent Media</div></div></div><div class="p-6 bg-white border border-zinc-200 rounded-lg flex flex-col gap-4"><p class="text-sm text-zinc-700 leading-relaxed" data-field="q3_text">Выгрузка автономного ZIP без бэкенда позволила выложить лендинг на GitHub Pages за минуту.</p><div class="border-t border-zinc-200 pt-3"><div class="font-semibold text-sm" data-field="q3_author">Тимур Абдуллаев</div><div class="font-mono text-xs text-zinc-500" data-field="q3_role">CTO, HisobFlow</div></div></div></div></div></div>`,
    designPrompt:
      "Reference: 21ar/open-ui #3248833128 (Stripe Sessions Speakers Card Swipe Tilt Interaction). Clean editorial card stack (#F9F8F9 ground, crisp white cards, hairline divider above author meta).",
    fields: {
      ru: {
        eyebrow: "VOICES // 3248833128",
        headline: "Отзывы руководителей и продуктовых команд",
        q1_text: "Перенесли витрину на 420 товаров в UZS и сократили время обновления акций в 4 раза.",
        q1_author: "Сардор Каримов",
        q1_role: "CEO, SilkRoute Logistics",
        q2_text: "Единая студия с переводом RU/UZ и проверкой готовности избавила редакцию от пропусков.",
        q2_author: "Дилноза Назарова",
        q2_role: "Editor, Toshkent Media",
        q3_text: "Выгрузка автономного ZIP без бэкенда позволила выложить лендинг на GitHub Pages за минуту.",
        q3_author: "Тимур Абдуллаев",
        q3_role: "CTO, HisobFlow",
      },
      uz: {
        eyebrow: "VOICES // 3248833128",
        headline: "Rahbarlar va mahsulot jamoalari fikrlari",
        q1_text: "UZS dagi 420 ta mahsulot vitrinasini ko'chirib, aksiyalarni yangilash vaqtini 4 baravar qisqartirdik.",
        q1_author: "Sardor Karimov",
        q1_role: "CEO, SilkRoute Logistics",
        q2_text: "RU/UZ tarjima va tayyorlik nazorati tahririyatni bo'sh maydonlardan xalos qildi.",
        q2_author: "Dilnoza Nazarova",
        q2_role: "Editor, Toshkent Media",
        q3_text: "Bekendsiz ZIP eksport yordamida lendingni GitHub Pages ga bir daqiqada joyladik.",
        q3_author: "Timur Abdullayev",
        q3_role: "CTO, HisobFlow",
      },
    },
    createdAt: "2026-12-26T05:35:00.000Z",
  },
  {
    id: "oui-evervault-cta",
    name: "Evervault Cipher CTA (#3984005438)",
    category: "cta",
    sourceUrl: `${GUIDE_BASE}/3984005438/DESIGN.md`,
    domain: "openui.lol / Evervault",
    html: `<div class="bg-slate-950 text-white p-12 border border-slate-800"><div class="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center"><div class="flex flex-col gap-4"><span class="font-mono text-xs uppercase tracking-widest text-indigo-400" data-field="eyebrow">SECURITY // 3984005438</span><h2 class="text-3xl md:text-4xl font-bold tracking-tight" data-field="headline">Готовы перевести сайт на быструю платформу?</h2><p class="text-base text-slate-400 leading-relaxed" data-field="subheadline">Оставьте заявку — подготовим архитектуру, расчёт в UZS и демонстрацию на ваших данных.</p><div class="pt-2"><a href="#contact" class="px-6 py-3 bg-blue-600 text-white text-sm font-semibold rounded-md inline-block" data-field="cta">Запросить расчёт</a></div></div><div class="p-6 bg-slate-900 border border-slate-700 rounded-xl font-mono text-xs text-slate-400 flex flex-col gap-2"><div class="text-indigo-300" data-field="cipher_title">TOKENIZED STREAM // AES-256</div><div class="opacity-75">8F2C 4A91 E01B 7D3A 55C8</div><div class="opacity-60">19D4 0B72 3E6F A821 C409</div><div class="opacity-85 text-white" data-field="cipher_badge">STATUS: VERIFIED READY</div></div></div></div>`,
    designPrompt:
      "Reference: 21ar/open-ui #3984005438 (Evervault Card Scan Animation). Deep obsidian threshold (#000412/#09091F), split conversion copy paired with crisp tokenized cipher block.",
    fields: {
      ru: {
        eyebrow: "SECURITY // 3984005438",
        headline: "Готовы перевести сайт на быструю платформу?",
        subheadline:
          "Оставьте заявку — подготовим архитектуру, расчёт в UZS и демонстрацию на ваших данных.",
        cta: "Запросить расчёт",
        cipher_title: "TOKENIZED STREAM // AES-256",
        cipher_badge: "STATUS: VERIFIED READY",
      },
      uz: {
        eyebrow: "SECURITY // 3984005438",
        headline: "Saytni tezkor platformaga o'tkazishga tayyormisiz?",
        subheadline:
          "Ariza qoldiring — arxitektura, UZS hisob-kitob va o'z ma'lumotlaringizda namoyish tayyorlaymiz.",
        cta: "Hisob-kitob so'rash",
        cipher_title: "TOKENIZED STREAM // AES-256",
        cipher_badge: "STATUS: VERIFIED READY",
      },
    },
    createdAt: "2026-12-26T05:30:00.000Z",
  },
  {
    id: "oui-dia-footer",
    name: "Dia Signature Footer (#3637010134)",
    category: "footer",
    sourceUrl: `${GUIDE_BASE}/3637010134/DESIGN.md`,
    domain: "openui.lol / Dia",
    html: `<div class="bg-stone-100 text-stone-900 border-t border-stone-300"><div class="max-w-5xl mx-auto px-10 py-10 flex flex-col gap-6"><div class="flex flex-col md:flex-row justify-between gap-6"><div><div class="text-xl font-bold tracking-tight" data-field="brand">SITECRAFT // OPEN UI</div><div class="text-sm text-stone-600 mt-1" data-field="address">Ташкент, ул. Амира Темура, 107Б</div></div><div class="font-mono text-xs text-stone-600 flex flex-col gap-1"><span data-field="email">info@sitecraft.uz</span><span data-field="phone">+998 71 200 44 10</span><span data-field="copyright">2026 Все права защищены.</span></div></div></div><div class="h-3 w-full bg-gradient-to-r from-blue-600 via-emerald-500 to-amber-500"></div></div>`,
    designPrompt:
      "Reference: 21ar/open-ui #3637010134 (Dia Footer Gradient on Scroll Interaction). Stark monochromatic typographic footer anchored by a crisp multi-color signature band along the bottom edge.",
    fields: {
      ru: {
        brand: "SITECRAFT // OPEN UI",
        address: "Ташкент, ул. Амира Темура, 107Б",
        email: "info@sitecraft.uz",
        phone: "+998 71 200 44 10",
        copyright: "2026 Все права защищены.",
      },
      uz: {
        brand: "SITECRAFT // OPEN UI",
        address: "Toshkent, Amir Temur ko'chasi, 107B",
        email: "info@sitecraft.uz",
        phone: "+998 71 200 44 10",
        copyright: "2026 Barcha huquqlar himoyalangan.",
      },
    },
    createdAt: "2026-12-26T05:25:00.000Z",
  },
];
