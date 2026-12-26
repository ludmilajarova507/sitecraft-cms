import type { BlockType, SiteBlock } from "@/types/project";
import { createDefaultStyleForType } from "./default-styles";
import { BUILTIN_VISUALS } from "./media-art";
import { OPEN_UI_SECTION_SPECS } from "./open-ui-catalog";

export interface BlockPresetMeta {
  type: Exclude<BlockType, "chrome-custom">;
  category: "header-hero" | "content-grids" | "conversion-footer";
  code: string;
  openUiCode: string;
  openUiApp: string;
}

export const BLOCK_PRESET_LIST: BlockPresetMeta[] = [
  { type: "navbar", category: "header-hero", code: "NAV", openUiCode: OPEN_UI_SECTION_SPECS.navbar.code, openUiApp: OPEN_UI_SECTION_SPECS.navbar.app },
  { type: "hero", category: "header-hero", code: "HERO", openUiCode: OPEN_UI_SECTION_SPECS.hero.code, openUiApp: OPEN_UI_SECTION_SPECS.hero.app },
  { type: "stats", category: "content-grids", code: "STAT", openUiCode: OPEN_UI_SECTION_SPECS.stats.code, openUiApp: OPEN_UI_SECTION_SPECS.stats.app },
  { type: "features", category: "content-grids", code: "BENTO", openUiCode: OPEN_UI_SECTION_SPECS.features.code, openUiApp: OPEN_UI_SECTION_SPECS.features.app },
  { type: "cms-feed", category: "content-grids", code: "CMS", openUiCode: OPEN_UI_SECTION_SPECS["cms-feed"].code, openUiApp: OPEN_UI_SECTION_SPECS["cms-feed"].app },
  { type: "testimonials", category: "content-grids", code: "QUOT", openUiCode: OPEN_UI_SECTION_SPECS.testimonials.code, openUiApp: OPEN_UI_SECTION_SPECS.testimonials.app },
  { type: "faq", category: "content-grids", code: "FAQ", openUiCode: OPEN_UI_SECTION_SPECS.faq.code, openUiApp: OPEN_UI_SECTION_SPECS.faq.app },
  { type: "pricing", category: "conversion-footer", code: "UZS", openUiCode: OPEN_UI_SECTION_SPECS.pricing.code, openUiApp: OPEN_UI_SECTION_SPECS.pricing.app },
  { type: "cta", category: "conversion-footer", code: "CTA", openUiCode: OPEN_UI_SECTION_SPECS.cta.code, openUiApp: OPEN_UI_SECTION_SPECS.cta.app },
  { type: "footer", category: "conversion-footer", code: "FOOT", openUiCode: OPEN_UI_SECTION_SPECS.footer.code, openUiApp: OPEN_UI_SECTION_SPECS.footer.app },
];

export function createBlockFromPreset(type: BlockType, idSuffix: string): SiteBlock {
  const id = `${type}-${idSuffix}`;

  switch (type) {
    case "navbar":
      return {
        id,
        type,
        content: {
          ru: {
            brand: "SITECRAFT",
            primaryCta: "Связаться",
            primaryHref: "#cta",
          },
          uz: {
            brand: "SITECRAFT",
            primaryCta: "Bog'lanish",
            primaryHref: "#cta",
          },
        },
        styles: createDefaultStyleForType("navbar"),
      };
    case "hero":
      return {
        id,
        type,
        content: {
          ru: {
            badge: "ТАШКЕНТ // 2026",
            title: "Заголовок ключевого предложения для бизнеса в Узбекистане",
            subtitle:
              "Короткое и конкретное описание ценности продукта, сроков запуска и измеримого результата без лишних слов.",
            primaryCta: "Оставить заявку",
            primaryHref: "#cta",
            secondaryCta: "Смотреть каталог",
            secondaryHref: "#feed",
          },
          uz: {
            badge: "TOSHKENT // 2026",
            title: "O'zbekiston biznesi uchun asosiy taklif sarlavhasi",
            subtitle:
              "Mahsulot qiymati, ishga tushirish muddati va aniq natija haqida qisqa hamda tushunarli tavsif.",
            primaryCta: "Ariza qoldirish",
            primaryHref: "#cta",
            secondaryCta: "Katalogni ko'rish",
            secondaryHref: "#feed",
          },
        },
        media: {
          imageUrl: BUILTIN_VISUALS.swissHero,
          imageAlt: { ru: "Интерфейс решения", uz: "Yechim interfeysi" },
        },
        styles: createDefaultStyleForType("hero"),
      };
    case "stats":
      return {
        id,
        type,
        content: {
          ru: { badge: "ПОКАЗАТЕЛИ", title: "Цифры за 2026 год" },
          uz: { badge: "KO'RSATKICHLAR", title: "2026-yil raqamlari" },
        },
        items: [
          {
            id: `${id}-1`,
            meta: "14 200+",
            content: {
              ru: { title: "Активных клиентов", description: "В 12 регионах республики" },
              uz: { title: "Faol mijozlar", description: "Respublikaning 12 hududida" },
            },
          },
          {
            id: `${id}-2`,
            meta: "99.95%",
            content: {
              ru: { title: "Доступность SLA", description: "Серверы в Ташкенте" },
              uz: { title: "SLA barqarorligi", description: "Toshkentdagi serverlar" },
            },
          },
          {
            id: `${id}-3`,
            meta: "24 мин",
            content: {
              ru: { title: "Ответ поддержки", description: "RU / UZ без выходных" },
              uz: { title: "Yordam javobi", description: "RU / UZ dam olishsiz" },
            },
          },
          {
            id: `${id}-4`,
            meta: "4.9 / 5",
            content: {
              ru: { title: "Оценка партнёров", description: "По итогам 380 внедрений" },
              uz: { title: "Hamkorlar bahosi", description: "380 ta loyiha yakuniga ko'ra" },
            },
          },
        ],
        styles: createDefaultStyleForType("stats"),
      };
    case "features":
      return {
        id,
        type,
        content: {
          ru: {
            badge: "ПРЕИМУЩЕСТВА",
            title: "Архитектура под реальные нагрузки",
            subtitle: "Три принципа, на которых построена работа сервиса.",
          },
          uz: {
            badge: "AFZALLIKLAR",
            title: "Haqiqiy yuklamalar uchun arxitektura",
            subtitle: "Xizmat ishlashining uchta asosiy tamoyili.",
          },
        },
        items: [
          {
            id: `${id}-1`,
            meta: "01",
            content: {
              ru: {
                title: "Локальная скорость",
                description: "Быстрая загрузка страниц на сетях TAS-IX и мобильном интернете.",
              },
              uz: {
                title: "Mahalliy tezlik",
                description: "TAS-IX va mobil tarmoqlarda sahifalarning tezkor ochilishi.",
              },
            },
          },
          {
            id: `${id}-2`,
            meta: "02",
            content: {
              ru: {
                title: "Оплата в UZS",
                description: "Счета для юрлиц, Payme, Click, Uzcard и Humo без комиссий.",
              },
              uz: {
                title: "UZS da to'lov",
                description: "Yuridik shaxslar uchun hisob, Payme, Click, Uzcard va Humo.",
              },
            },
          },
          {
            id: `${id}-3`,
            meta: "03",
            content: {
              ru: {
                title: "Двуязычный контент",
                description: "Удобное переключение RU / UZ и контроль полноты перевода.",
              },
              uz: {
                title: "Ikki tilli kontent",
                description: "RU / UZ o'tish va tarjima to'liqligini qulay nazorat qilish.",
              },
            },
          },
        ],
        styles: createDefaultStyleForType("features"),
      };
    case "cms-feed":
      return {
        id,
        type,
        content: {
          ru: {
            badge: "МИНИ-CMS",
            title: "Актуальные материалы",
            subtitle: "Данные автоматически подтягиваются из раздела записей и фильтруются по категориям.",
          },
          uz: {
            badge: "MINI-CMS",
            title: "Dolzarb materiallar",
            subtitle: "Ma'lumotlar yozuvlar bo'limidan avtomatik yuklanadi va toifalar bo'yicha filtrlanadi.",
          },
        },
        cmsConfig: {
          categoryId: "all",
          limit: 6,
          showFilter: true,
        },
        styles: createDefaultStyleForType("cms-feed"),
      };
    case "pricing":
      return {
        id,
        type,
        content: {
          ru: {
            badge: "ТАРИФЫ",
            title: "Прозрачные цены в сумах",
            subtitle: "Фиксированная оплата по договору с закрывающими документами.",
          },
          uz: {
            badge: "TARIFLAR",
            title: "So'mda shaffof narxlar",
            subtitle: "Shartnoma asosida qat'iy to'lov va yopuvchi hujjatlar.",
          },
        },
        items: [
          {
            id: `${id}-1`,
            price: "290 000 UZS / мес",
            content: {
              ru: {
                label: "СТАРТ",
                title: "Малый бизнес",
                description: "До 3 сотрудников и 500 документов в месяц.",
                buttonText: "Выбрать план",
                features: ["ЭДО и ЭСФ", "Экспорт в PDF/Excel", "Чат поддержки"],
              },
              uz: {
                label: "BOSHLANG'ICH",
                title: "Kichik biznes",
                description: "3 nafargacha xodim va oyiga 500 ta hujjat.",
                buttonText: "Tanlash",
                features: ["E-hujjat va EHF", "PDF/Excel eksport", "Yordam chati"],
              },
            },
          },
          {
            id: `${id}-2`,
            price: "790 000 UZS / мес",
            highlighted: true,
            content: {
              ru: {
                label: "БИЗНЕС",
                title: "Рост команды",
                description: "До 15 сотрудников, API и контроль остатков.",
                buttonText: "Подключить",
                features: ["Неограниченные ЭСФ", "Интеграция с 1С", "Менеджер RU/UZ"],
              },
              uz: {
                label: "BIZNES",
                title: "Jamoa o'sishi",
                description: "15 nafargacha xodim, API va qoldiqlar nazorati.",
                buttonText: "Ulash",
                features: ["Cheksiz EHF", "1C bilan integratsiya", "RU/UZ menejer"],
              },
            },
          },
          {
            id: `${id}-3`,
            price: "1 950 000 UZS / мес",
            content: {
              ru: {
                label: "ХОЛДИНГ",
                title: "Корпоративный",
                description: "Выделенный контур, SLA 99.95% и аудит.",
                buttonText: "Обсудить",
                features: ["Несколько филиалов", "Приоритетный SLA", "Обучение отдела"],
              },
              uz: {
                label: "XOLDING",
                title: "Korporativ",
                description: "Ajratilgan kontur, SLA 99.95% va audit.",
                buttonText: "Muhokama qilish",
                features: ["Bir nechta filiallar", "Ustuvor SLA", "Bo'limni o'qitish"],
              },
            },
          },
        ],
        styles: createDefaultStyleForType("pricing"),
      };
    case "testimonials":
      return {
        id,
        type,
        content: {
          ru: { badge: "ОТЗЫВЫ", title: "Что говорят клиенты" },
          uz: { badge: "FIKRLAR", title: "Mijozlarimiz fikri" },
        },
        items: [
          {
            id: `${id}-1`,
            meta: "Сардор Каримов, CEO",
            content: {
              ru: {
                title: "SilkRoute Logistics",
                description: "Перевели оформление накладных и отчётность по 4 складам за одну неделю.",
              },
              uz: {
                title: "SilkRoute Logistics",
                description: "4 ta ombor bo'yicha hujjatlar va hisobotlarni bir haftada raqamlashtirdik.",
              },
            },
          },
          {
            id: `${id}-2`,
            meta: "Малика Усманова, COO",
            content: {
              ru: {
                title: "Chorsu Roasters",
                description: "Каталог в UZS с фильтрами по категориям снизил число однотипных вопросов в 3 раза.",
              },
              uz: {
                title: "Chorsu Roasters",
                description: "UZS dagi filtrli katalog bir xil savollar sonini 3 baravar kamaytirdi.",
              },
            },
          },
          {
            id: `${id}-3`,
            meta: "Тимур Абдуллаев, CFO",
            content: {
              ru: {
                title: "NavoiBuild Tech",
                description: "Чёткая структура, быстрая работа на мобильных и поддержка на двух языках.",
              },
              uz: {
                title: "NavoiBuild Tech",
                description: "Aniq tuzilma, telefonda tezkor ishlash va ikki tilda qo'llab-quvvatlash.",
              },
            },
          },
        ],
        styles: createDefaultStyleForType("testimonials"),
      };
    case "faq":
      return {
        id,
        type,
        content: {
          ru: { badge: "ВОПРОСЫ", title: "Частые вопросы" },
          uz: { badge: "SAVOLLAR", title: "Ko'p beriladigan savollar" },
        },
        items: [
          {
            id: `${id}-1`,
            content: {
              ru: {
                title: "Сколько занимает запуск?",
                description: "Базовая настройка и публикация сайта занимают от 1 до 3 рабочих дней.",
              },
              uz: {
                title: "Ishga tushirish qancha vaqt oladi?",
                description: "Asosiy sozlash va saytni e'lon qilish 1 dan 3 ish kunigacha davom etadi.",
              },
            },
          },
          {
            id: `${id}-2`,
            content: {
              ru: {
                title: "Можно ли выгрузить сайт на свой хостинг?",
                description: "Да, готовый архив ZIP открывается автономно и загружается на любой хостинг.",
              },
              uz: {
                title: "Saytni o'z xostingimga yuklash mumkinmi?",
                description: "Ha, tayyor ZIP arxiv mustaqil ochiladi va istalgan xostingga yuklanadi.",
              },
            },
          },
        ],
        styles: createDefaultStyleForType("faq"),
      };
    case "cta":
      return {
        id,
        type,
        content: {
          ru: {
            badge: "СЛЕДУЮЩИЙ ШАГ",
            title: "Запустите проект за один рабочий день",
            subtitle: "Оставьте контакты — подготовим структуру и смету в UZS.",
            primaryCta: "Запросить расчёт",
            primaryHref: "#top",
          },
          uz: {
            badge: "KEYINGI QADAM",
            title: "Loyihani bir ish kunida boshlang",
            subtitle: "Aloqa ma'lumotlaringizni qoldiring — tuzilma va UZS smetani tayyorlaymiz.",
            primaryCta: "Hisob-kitob so'rash",
            primaryHref: "#top",
          },
        },
        styles: createDefaultStyleForType("cta"),
      };
    case "footer":
    default:
      return {
        id,
        type: "footer",
        content: {
          ru: {
            brand: "SITECRAFT",
            subtitle: "Ташкент, ул. Амира Темура, 107Б",
            note: "info@sitecraft.uz | +998 71 200 44 10",
            copyright: "2026 Все права защищены.",
          },
          uz: {
            brand: "SITECRAFT",
            subtitle: "Toshkent, Amir Temur ko'chasi, 107B",
            note: "info@sitecraft.uz | +998 71 200 44 10",
            copyright: "2026 Barcha huquqlar himoyalangan.",
          },
        },
        styles: createDefaultStyleForType("footer"),
      };
  }
}
