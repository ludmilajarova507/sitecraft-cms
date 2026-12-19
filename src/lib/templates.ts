import type { SiteProject, TemplateId } from "@/types/project";
import { createDefaultStyleForType } from "./default-styles";
import { BUILTIN_VISUALS } from "./media-art";

export function createTemplateProject(templateId: TemplateId): SiteProject {
  switch (templateId) {
    case "news-portal":
      return createNewsPortalTemplate();
    case "ecommerce-uzs":
      return createEcommerceTemplate();
    case "business-landing":
      return createBusinessLandingTemplate();
    case "corporate-services":
    default:
      return createCorporateTemplate();
  }
}

export const TEMPLATE_META: Array<{
  id: TemplateId;
  code: string;
  name: Record<"ru" | "uz", string>;
  niche: Record<"ru" | "uz", string>;
  swatches: [string, string, string];
}> = [
  {
    id: "news-portal",
    code: "NEWS",
    name: { ru: "Ташкентские Ведомости", uz: "Toshkent Xabarlari" },
    niche: { ru: "Новостной портал (Serif)", uz: "Yangiliklar portali (Serif)" },
    swatches: ["#FAF9F5", "#1C1917", "#991B1B"],
  },
  {
    id: "ecommerce-uzs",
    code: "SHOP",
    name: { ru: "Qahva Lab Toshkent", uz: "Qahva Lab Toshkent" },
    niche: { ru: "Интернет-магазин (UZS)", uz: "Internet-do'kon (UZS)" },
    swatches: ["#F8F6F2", "#1F1A17", "#B45309"],
  },
  {
    id: "business-landing",
    code: "SAAS",
    name: { ru: "HisobFlow B2B", uz: "HisobFlow B2B" },
    niche: { ru: "Бизнес-лендинг (Swiss)", uz: "Biznes-lending (Swiss)" },
    swatches: ["#F3F4F6", "#0F1115", "#2563EB"],
  },
  {
    id: "corporate-services",
    code: "CORP",
    name: { ru: "Me'mor & Logistika", uz: "Me'mor & Logistika" },
    niche: { ru: "Корпоративный / услуги", uz: "Korporativ / xizmatlar" },
    swatches: ["#EAECE9", "#141716", "#1B4332"],
  },
];

function createNewsPortalTemplate(): SiteProject {
  return {
    id: "proj-news-portal",
    templateId: "news-portal",
    name: "Toshkent Xabarlari",
    niche: { ru: "Новостной портал", uz: "Yangiliklar portali" },
    description: {
      ru: "Деловая и технологическая пресса Узбекистана. Газетная вёрстка с Serif-заголовками.",
      uz: "O'zbekiston biznes va texnologiya matbuoti. Serif sarlavhali gazeta maketi.",
    },
    cmsMode: "articles",
    theme: {
      surface: "#FAF9F5",
      surfaceMuted: "#EFECE4",
      darkSurface: "#1C1917",
      ink: "#1C1917",
      inkMuted: "#57534E",
      darkInk: "#FAF9F5",
      accent: "#991B1B",
      accentInk: "#FFFFFF",
      border: "#D6D1C4",
      fontSans: "'Inter', sans-serif",
      fontSerif: "'PT Serif', Georgia, serif",
      fontMono: "'JetBrains Mono', monospace",
    },
    categories: [
      { id: "cat-econ", slug: "economy", name: { ru: "Экономика", uz: "Iqtisodiyot" } },
      { id: "cat-tech", slug: "technology", name: { ru: "Технологии", uz: "Texnologiya" } },
      { id: "cat-infra", slug: "infrastructure", name: { ru: "Инфраструктура", uz: "Infratuzilma" } },
    ],
    items: [
      {
        id: "art-1",
        slug: "it-export-uzbekistan-2026",
        categoryId: "cat-tech",
        imageUrl: BUILTIN_VISUALS.newsCard2,
        publishedAt: "2026-12-18",
        status: "published",
        content: {
          ru: {
            title: "Экспорт ИТ-услуг из Узбекистана превысил 940 млн долларов за год",
            excerpt: "Более 2 100 резидентов IT Park вышли на рынки США, Европы и стран Залива.",
            body: "По итогам 2026 года объём экспорта программного обеспечения и сервисной разработки вырос на 41,8% год к году. Основной вклад внесли продуктовые команды в Ташкенте, Самарканде и Фергане.",
            badge: "ГЛАВНОЕ",
            author: "Азиз Рахимов",
          },
          uz: {
            title: "O'zbekistondan IT-xizmatlar eksporti bir yilda 940 mln dollardan oshdi",
            excerpt: "IT Parkning 2 100 dan ortiq rezidenti AQSh, Yevropa va Fors ko'rfazi bozorlariga chiqdi.",
            body: "2026-yil yakunlariga ko'ra dasturiy ta'minot va xizmatlar eksporti o'tgan yilga nisbatan 41,8 foizga o'sdi. Asosiy ulush Toshkent, Samarqand va Farg'onadagi jamoalarga to'g'ri keldi.",
            badge: "ASOSIY",
            author: "Aziz Rahimov",
          },
        },
      },
      {
        id: "art-2",
        slug: "cb-rate-review-december",
        categoryId: "cat-econ",
        imageUrl: BUILTIN_VISUALS.newsCard1,
        publishedAt: "2026-12-16",
        status: "published",
        content: {
          ru: {
            title: "Центробанк сохранил базовую ставку на уровне 13,5% годовых",
            excerpt: "Регулятор отметил замедление базовой инфляции и устойчивый приток депозитов в сумах.",
            body: "На очередном заседании правления Центрального банка принято решение оставить ключевую ставку без изменений. Прогноз годовой инфляции на 2027 год скорректирован в коридоре 7,5–8,5%.",
            badge: "АНАЛИТИКА",
            author: "Дилноза Назарова",
          },
          uz: {
            title: "Markaziy bank asosiy stavkani yillik 13,5% darajasida saqlab qoldi",
            excerpt: "Regulyator bazaviy inflyatsiya sekinlashgani va so'mdagi omonatlar o'sishini qayd etdi.",
            body: "Markaziy bank boshqaruvining navbatdagi yig'ilishida asosiy stavkani o'zgarishsiz qoldirish to'g'risida qaror qabul qilindi. 2027-yil uchun inflyatsiya prognozi 7,5–8,5% etib belgilandi.",
            badge: "TAHLIL",
            author: "Dilnoza Nazarova",
          },
        },
      },
      {
        id: "art-3",
        slug: "tashkent-metro-new-line",
        categoryId: "cat-infra",
        imageUrl: BUILTIN_VISUALS.corpCard1,
        publishedAt: "2026-12-14",
        status: "published",
        content: {
          ru: {
            title: "Запущена новая ветка скоростного транспорта до массива Сергели",
            excerpt: "Среднее время поездки в центр сократилось с 55 до 24 минут в часы пик.",
            body: "Составы оснащены системой автоведения и оплатой по NFC и QR-коду через единую транспортную карту.",
            badge: "ГОРОД",
            author: "Фаррух Алиев",
          },
          uz: {
            title: "Sergeli massiviga qadar yangi tezkor transport yo'nalishi ishga tushirildi",
            excerpt: "Tig'iz vaqtlarda markazgacha bo'lgan yo'l vaqti 55 daqiqadan 24 daqiqaga qisqardi.",
            body: "Poyezdlar avtomatik boshqaruv tizimi hamda NFC va QR-kod orqali to'lov imkoniyati bilan jihozlangan.",
            badge: "SHAHAR",
            author: "Farrux Aliyev",
          },
        },
      },
      {
        id: "art-4",
        slug: "tier-3-datacenter-tashkent",
        categoryId: "cat-tech",
        imageUrl: BUILTIN_VISUALS.newsHero,
        publishedAt: "2026-12-11",
        status: "published",
        content: {
          ru: {
            title: "Новый дата-центр уровня Tier III открыт в технопарке Ташкента",
            excerpt: "Мощность площадки составляет 12 МВт для банковского сектора и облачных провайдеров.",
            body: "Инфраструктура поддерживает резервирование питания по схеме 2N и прямой пиринг в TAS-IX.",
            badge: "ТЕХНО",
            author: "Азиз Рахимов",
          },
          uz: {
            title: "Toshkent texnoparkida Tier III darajali yangi ma'lumotlar markazi ochildi",
            excerpt: "Maydon quvvati bank sektori va bulutli provayderlar uchun 12 MVt ni tashkil etadi.",
            body: "Infratuzilma 2N sxemasi bo'yicha zaxira quvvat va TAS-IX da to'g'ridan-to'g'ri ulanishni qo'llab-quvvatlaydi.",
            badge: "TEXNO",
            author: "Aziz Rahimov",
          },
        },
      },
    ],
    activePageId: "news-home",
    pages: [
      {
        id: "news-home",
        slug: "index",
        title: { ru: "Главная", uz: "Bosh sahifa" },
        blocks: [
          {
            id: "news-nav",
            type: "navbar",
            content: {
              ru: { brand: "TOSHKENT XABARLARI", primaryCta: "Подписка", primaryHref: "#news-cta" },
              uz: { brand: "TOSHKENT XABARLARI", primaryCta: "Obuna", primaryHref: "#news-cta" },
            },
            styles: createDefaultStyleForType("navbar", {
              sectionTheme: "light",
              headingFont: "serif",
              borderWidth: 1,
              borderColor: "#1C1917",
            }),
          },
          {
            id: "news-hero",
            type: "hero",
            content: {
              ru: {
                badge: "ВЫПУСК № 248 // 19 ДЕКАБРЯ 2026",
                title: "Экспорт ИТ-сектора Узбекистана приблизился к миллиарду долларов",
                subtitle:
                  "Редакционный разбор: как изменилась структура рынков сбыта, зарплаты инженеров и спрос на локальные дата-центры в Ташкенте.",
                primaryCta: "Читать материал",
                primaryHref: "#news-feed",
                secondaryCta: "Подборка макроэкономики",
                secondaryHref: "#news-stats",
              },
              uz: {
                badge: "248-SON // 19-DEKABR 2026",
                title: "O'zbekiston IT-sektori eksporti bir milliard dollarga yaqinlashdi",
                subtitle:
                  "Tahririyat tahlili: sotuv bozorlari tuzilmasi, muhandislar maoshi va Toshkentdagi ma'lumotlar markazlariga talab qanday o'zgardi.",
                primaryCta: "Maqolani o'qish",
                primaryHref: "#news-feed",
                secondaryCta: "Makroiqtisodiyot sharhi",
                secondaryHref: "#news-stats",
              },
            },
            media: {
              imageUrl: BUILTIN_VISUALS.newsHero,
              imageAlt: { ru: "График роста IT экспорта", uz: "IT eksport o'sish grafigi" },
            },
            styles: createDefaultStyleForType("hero", {
              sectionTheme: "light",
              headingFont: "serif",
              headingSize: 46,
              paddingTop: 56,
              paddingBottom: 56,
              cardRadius: 0,
              buttonRadius: 0,
            }),
          },
          {
            id: "news-stats",
            type: "stats",
            content: {
              ru: { badge: "СВОДКА ДНЯ", title: "Ключевые индикаторы рынка" },
              uz: { badge: "KUN XULOSASI", title: "Bozorning asosiy ko'rsatkichlari" },
            },
            items: [
              {
                id: "ns-1",
                meta: "12 860 UZS",
                content: {
                  ru: { title: "Курс USD / UZS", description: "ЦБ РУз на 19 декабря" },
                  uz: { title: "USD / UZS kursi", description: "19-dekabr holatiga" },
                },
              },
              {
                id: "ns-2",
                meta: "13.5%",
                content: {
                  ru: { title: "Базовая ставка", description: "Без изменений с октября" },
                  uz: { title: "Asosiy stavka", description: "Oktabrdan beri o'zgarishsiz" },
                },
              },
              {
                id: "ns-3",
                meta: "$940M",
                content: {
                  ru: { title: "IT-экспорт", description: "+41.8% к прошлому году" },
                  uz: { title: "IT-eksport", description: "O'tgan yilga nisbatan +41.8%" },
                },
              },
              {
                id: "ns-4",
                meta: "2 140",
                content: {
                  ru: { title: "Резиденты IT Park", description: "Активные экспортёры" },
                  uz: { title: "IT Park rezidentlari", description: "Faol eksportchilar" },
                },
              },
            ],
            styles: createDefaultStyleForType("stats", {
              sectionTheme: "muted",
              headingFont: "serif",
              cardRadius: 0,
              paddingTop: 36,
              paddingBottom: 36,
            }),
          },
          {
            id: "news-feed",
            type: "cms-feed",
            content: {
              ru: {
                badge: "ЛЕНТА РЕДАКЦИИ",
                title: "Свежие статьи и аналитика",
                subtitle: "Фильтруйте материалы по рубрикам экономики, технологий и инфраструктуры.",
              },
              uz: {
                badge: "TAHRIRIYAT LENTASI",
                title: "So'nggi maqolalar va tahlil",
                subtitle: "Iqtisodiyot, texnologiya va infratuzilma ruknlari bo'yicha filtrlang.",
              },
            },
            cmsConfig: { categoryId: "all", limit: 4, showFilter: true },
            styles: createDefaultStyleForType("cms-feed", {
              sectionTheme: "light",
              headingFont: "serif",
              cardRadius: 0,
              buttonRadius: 0,
              columns: 2,
            }),
          },
          {
            id: "news-cta",
            type: "cta",
            content: {
              ru: {
                badge: "УТРЕННИЙ ДАЙДЖЕСТ",
                title: "Главные экономические новости в 08:00 без шума",
                subtitle: "Краткая сводка курсов, законов и сделок в Узбекистане два раза в неделю.",
                primaryCta: "Оформить подписку",
                primaryHref: "#news-footer",
              },
              uz: {
                badge: "TONGGI DAYJEST",
                title: "Soat 08:00 da ortiqcha shovqinsiz muhim iqtisodiy xabarlar",
                subtitle: "Haftasiga ikki marta valyuta kurslari, qonunlar va bitimlar bo'yicha qisqa sharh.",
                primaryCta: "Obuna bo'lish",
                primaryHref: "#news-footer",
              },
            },
            styles: createDefaultStyleForType("cta", {
              sectionTheme: "dark",
              headingFont: "serif",
              buttonRadius: 0,
            }),
          },
          {
            id: "news-footer",
            type: "footer",
            content: {
              ru: {
                brand: "TOSHKENT XABARLARI",
                subtitle: "Редакция: Ташкент, ул. Бухоро, 10",
                note: "editors@xabarlari.uz | +998 71 233 18 40",
                copyright: "2026 Издательский дом Toshkent Xabarlari.",
              },
              uz: {
                brand: "TOSHKENT XABARLARI",
                subtitle: "Tahririyat: Toshkent, Buxoro ko'chasi, 10",
                note: "editors@xabarlari.uz | +998 71 233 18 40",
                copyright: "2026 Toshkent Xabarlari nashriyot uyi.",
              },
            },
            styles: createDefaultStyleForType("footer", {
              sectionTheme: "dark",
              headingFont: "serif",
            }),
          },
        ],
      },
      {
        id: "news-about",
        slug: "editorial",
        title: { ru: "Редакция", uz: "Tahririyat" },
        blocks: [
          {
            id: "news-about-nav",
            type: "navbar",
            content: {
              ru: { brand: "TOSHKENT XABARLARI", primaryCta: "На главную", primaryHref: "#index" },
              uz: { brand: "TOSHKENT XABARLARI", primaryCta: "Bosh sahifa", primaryHref: "#index" },
            },
            styles: createDefaultStyleForType("navbar", { headingFont: "serif" }),
          },
          {
            id: "news-about-feat",
            type: "features",
            content: {
              ru: {
                badge: "РЕДАКЦИОННЫЕ СТАНДАРТЫ",
                title: "Принципы проверки фактов",
                subtitle: "Мы публикуем только материалы с подтверждёнными источниками и цифрами.",
              },
              uz: {
                badge: "TAHRIRIYAT STANDARTLARI",
                title: "Faktlarni tekshirish tamoyillari",
                subtitle: "Biz faqat tasdiqlangan manbalar va raqamlarga ega materiallarni chop etamiz.",
              },
            },
            items: [
              {
                id: "naf-1",
                meta: "01",
                content: {
                  ru: { title: "Два источника", description: "Любая финансовая новость подтверждается независимо." },
                  uz: { title: "Ikki manba", description: "Har bir moliyaviy xabar mustaqil ravishda tasdiqlanadi." },
                },
              },
              {
                id: "naf-2",
                meta: "02",
                content: {
                  ru: { title: "Открытые правки", description: "Все обновления в статьях фиксируются со временем." },
                  uz: { title: "Ochiq tuzatishlar", description: "Maqolalardagi barcha yangilanishlar vaqt bilan belgilanadi." },
                },
              },
              {
                id: "naf-3",
                meta: "03",
                content: {
                  ru: { title: "Два языка", description: "Равноценные выпуски на русском и узбекском (латиница)." },
                  uz: { title: "Ikki til", description: "Rus va o'zbek (lotin) tillarida teng qiymatli nashrlar." },
                },
              },
            ],
            styles: createDefaultStyleForType("features", {
              headingFont: "serif",
              cardRadius: 0,
            }),
          },
        ],
      },
    ],
  };
}

function createEcommerceTemplate(): SiteProject {
  return {
    id: "proj-ecommerce-uzs",
    templateId: "ecommerce-uzs",
    name: "Qahva Lab Toshkent",
    niche: { ru: "Интернет-магазин (UZS)", uz: "Internet-do'kon (UZS)" },
    description: {
      ru: "Магазин кофемашин, спешелти-зерна и аксессуаров с ценами в UZS и доставкой по РУз.",
      uz: "Qahva mashinalari, maxsus qovurilgan don va aksessuarlar do'koni — UZS narxlarda.",
    },
    cmsMode: "products",
    theme: {
      surface: "#F8F6F2",
      surfaceMuted: "#ECE7DE",
      darkSurface: "#1F1A17",
      ink: "#1F1A17",
      inkMuted: "#62584F",
      darkInk: "#FAF8F4",
      accent: "#B45309",
      accentInk: "#FFFFFF",
      border: "#DCD5C9",
      fontSans: "'Manrope', 'Inter', sans-serif",
      fontSerif: "'PT Serif', Georgia, serif",
      fontMono: "'JetBrains Mono', monospace",
    },
    categories: [
      { id: "cat-machines", slug: "machines", name: { ru: "Кофемашины", uz: "Qahva mashinalari" } },
      { id: "cat-beans", slug: "beans", name: { ru: "Свежая обжарка", uz: "Yangi qovurilgan don" } },
      { id: "cat-tools", slug: "tools", name: { ru: "Аксессуары", uz: "Aksessuarlar" } },
    ],
    items: [
      {
        id: "prod-1",
        slug: "espresso-m2-dual-boiler",
        categoryId: "cat-machines",
        priceUzs: 14900000,
        imageUrl: BUILTIN_VISUALS.coffeeProd1,
        publishedAt: "2026-12-18",
        status: "published",
        content: {
          ru: {
            title: "Эспрессо-машина Qahva M-2 Dual Boiler",
            excerpt: "Два независимых бойлера, PID-термоконтроль и ротационная помпа 9 бар.",
            body: "Подходит для дома и небольших кофеен до 60 чашек в день. Официальная гарантия 24 месяца в сервисном центре Ташкента.",
            badge: "ХИТ",
          },
          uz: {
            title: "Qahva M-2 Dual Boiler espresso mashinasi",
            excerpt: "Ikkita mustaqil boyler, PID harorat nazorati va 9 barli rotatsion nasos.",
            body: "Uy va kuniga 60 tagacha finjon tayyorlaydigan kichik qahvaxonalar uchun mos. Toshkentda 24 oy rasmiy kafolat.",
            badge: "XIT",
          },
        },
      },
      {
        id: "prod-2",
        slug: "ethiopia-yirgacheffe-250g",
        categoryId: "cat-beans",
        priceUzs: 165000,
        imageUrl: BUILTIN_VISUALS.coffeeProd2,
        publishedAt: "2026-12-17",
        status: "published",
        content: {
          ru: {
            title: "Эфиопия Иргачефф — 250 г",
            excerpt: "Мытая обработка, ноты бергамота, персика и чёрного чая. Обжарка под фильтр.",
            body: "Обжариваем каждую среду в Ташкенте небольшими партиями. Упаковка с клапаном дегазации.",
            badge: "СВЕЖЕЕ",
          },
          uz: {
            title: "Efiopiya Yirgacheffe — 250 g",
            excerpt: "Yuvilgan ishlov, bergamot, shaftoli va qora choy ta'mlari. Filtr uchun qovurilgan.",
            body: "Har chorshanba Toshkentda kichik partiyalarda qovuriladi. Gaz chiqaruvchi klapanli qadoq.",
            badge: "YANGI",
          },
        },
      },
      {
        id: "prod-3",
        slug: "barista-scale-01g",
        categoryId: "cat-tools",
        priceUzs: 690000,
        imageUrl: BUILTIN_VISUALS.coffeeProd3,
        publishedAt: "2026-12-15",
        status: "published",
        content: {
          ru: {
            title: "Весы бариста с таймером (0.1 г)",
            excerpt: "Влагозащитный корпус, USB-C зарядка и авто-старт таймера пролива.",
            body: "Точность взвешивания 0.1 грамма до 2 кг. В комплекте силиконовый термоковрик.",
            badge: "В НАЛИЧИИ",
          },
          uz: {
            title: "Taymerli barista tarozisi (0.1 g)",
            excerpt: "Namlikdan himoyalangan korpus, USB-C quvvatlash va avtomatik taymer.",
            body: "2 kg gacha 0.1 gramm aniqlik. To'plamda silikon issiqlik gilamchasi mavjud.",
            badge: "MAVJUD",
          },
        },
      },
      {
        id: "prod-4",
        slug: "espresso-blend-tashkent-1kg",
        categoryId: "cat-beans",
        priceUzs: 480000,
        imageUrl: BUILTIN_VISUALS.coffeeProd2,
        publishedAt: "2026-12-12",
        status: "published",
        content: {
          ru: {
            title: "Эспрессо-бленд Tashkent House — 1 кг",
            excerpt: "Бразилия и Колумбия 70/30. Плотное тело, тёмный шоколад и жареный фундук.",
            body: "Идеальная база для капучино, латте и классического эспрессо в офисе и кофейне.",
            badge: "ОПТ / РОЗНИЦА",
          },
          uz: {
            title: "Tashkent House espresso blyendi — 1 kg",
            excerpt: "Braziliya va Kolumbiya 70/30. Quyuuq tana, qora shokolad va qovurilgan funduk.",
            body: "Ofis va qahvaxonalarda kapuchino, latte hamda klassik espresso uchun ideal asos.",
            badge: "ULGURJI",
          },
        },
      },
    ],
    activePageId: "shop-home",
    pages: [
      {
        id: "shop-home",
        slug: "index",
        title: { ru: "Каталог", uz: "Katalog" },
        blocks: [
          {
            id: "shop-nav",
            type: "navbar",
            content: {
              ru: { brand: "QAHVA LAB", primaryCta: "Заказать", primaryHref: "#shop-catalog" },
              uz: { brand: "QAHVA LAB", primaryCta: "Buyurtma", primaryHref: "#shop-catalog" },
            },
            styles: createDefaultStyleForType("navbar", {
              sectionTheme: "light",
              borderWidth: 1,
              borderColor: "#DCD5C9",
            }),
          },
          {
            id: "shop-hero",
            type: "hero",
            content: {
              ru: {
                badge: "НОВАЯ ПОСТАВКА // ДЕКАБРЬ 2026",
                title: "Спешелти-оборудование и свежее зерно с доставкой по Узбекистану",
                subtitle:
                  "Прямые цены в UZS, гарантийный сервис в Ташкенте и обжарка каждую среду.",
                primaryCta: "Перейти в каталог",
                primaryHref: "#shop-catalog",
                secondaryCta: "Условия доставки",
                secondaryHref: "#shop-features",
              },
              uz: {
                badge: "YANGI PARTIYA // DEKABR 2026",
                title: "O'zbekiston bo'ylab yetkazib berish bilan maxsus uskunalar va yangi don",
                subtitle:
                  "UZS da to'g'ridan-to'g'ri narxlar, Toshkentda kafolatli servis va har chorshanba qovurish.",
                primaryCta: "Katalogga o'tish",
                primaryHref: "#shop-catalog",
                secondaryCta: "Yetkazib berish shartlari",
                secondaryHref: "#shop-features",
              },
            },
            media: {
              imageUrl: BUILTIN_VISUALS.coffeeHero,
              imageAlt: { ru: "Кофемашина Qahva M-2", uz: "Qahva M-2 mashinasi" },
            },
            styles: createDefaultStyleForType("hero", {
              sectionTheme: "light",
              mediaPosition: "media-left",
              cardRadius: 8,
              buttonRadius: 4,
              headingSize: 44,
            }),
          },
          {
            id: "shop-catalog",
            type: "cms-feed",
            content: {
              ru: {
                badge: "ВИТРИНА",
                title: "Популярные товары в UZS",
                subtitle: "Оплата картами Uzcard, Humo, Payme, Click или по счёту для юрлиц.",
              },
              uz: {
                badge: "VITRINA",
                title: "UZS dagi ommabop mahsulotlar",
                subtitle: "Uzcard, Humo, Payme, Click kartalari yoki yuridik shaxslar hisobi orqali to'lov.",
              },
            },
            cmsConfig: { categoryId: "all", limit: 4, showFilter: true },
            styles: createDefaultStyleForType("cms-feed", {
              sectionTheme: "muted",
              columns: 2,
              cardRadius: 6,
            }),
          },
          {
            id: "shop-features",
            type: "features",
            content: {
              ru: { badge: "СЕРВИС", title: "Почему нас выбирают кофейни" },
              uz: { badge: "SERVIS", title: "Nega qahvaxonalar bizni tanlaydi" },
            },
            items: [
              {
                id: "sf-1",
                meta: "2 ЧАСА",
                content: {
                  ru: { title: "Экспресс-доставка", description: "По Ташкенту курьером в день заказа, по регионам 1–2 дня." },
                  uz: { title: "Tezkor yetkazish", description: "Toshkent bo'ylab buyurtma kunida, hududlarga 1–2 kun." },
                },
              },
              {
                id: "sf-2",
                meta: "24 МЕС",
                content: {
                  ru: { title: "Свой сервис-центр", description: "Запчасти, декальцинация и настройка помола в Мирабаде." },
                  uz: { title: "O'z servis markazi", description: "Ehtiyot qismlar va sozlash Mirobod tumanida." },
                },
              },
              {
                id: "sf-3",
                meta: "0%",
                content: {
                  ru: { title: "Рассрочка 6 мес", description: "Доступна для заказов от 2 000 000 UZS без переплат." },
                  uz: { title: "6 oylik muddatli to'lov", description: "2 000 000 UZS dan boshlab qo'shimcha to'lovsiz." },
                },
              },
            ],
            styles: createDefaultStyleForType("features", {
              sectionTheme: "light",
              cardRadius: 6,
            }),
          },
          {
            id: "shop-footer",
            type: "footer",
            content: {
              ru: {
                brand: "QAHVA LAB TOSHKENT",
                subtitle: "Шоурум: Ташкент, ул. Тараса Шевченко, 24",
                note: "hello@qahvalab.uz | +998 90 120 88 44",
                copyright: "2026 Qahva Lab Toshkent.",
              },
              uz: {
                brand: "QAHVA LAB TOSHKENT",
                subtitle: "Shourum: Toshkent, Taras Shevchenko ko'chasi, 24",
                note: "hello@qahvalab.uz | +998 90 120 88 44",
                copyright: "2026 Qahva Lab Toshkent.",
              },
            },
            styles: createDefaultStyleForType("footer", { sectionTheme: "dark" }),
          },
        ],
      },
      {
        id: "shop-delivery",
        slug: "delivery",
        title: { ru: "Доставка и оплата", uz: "Yetkazib berish" },
        blocks: [
          {
            id: "sd-nav",
            type: "navbar",
            content: {
              ru: { brand: "QAHVA LAB", primaryCta: "Каталог", primaryHref: "#index" },
              uz: { brand: "QAHVA LAB", primaryCta: "Katalog", primaryHref: "#index" },
            },
            styles: createDefaultStyleForType("navbar"),
          },
          {
            id: "sd-faq",
            type: "faq",
            content: {
              ru: { badge: "ИНФОРМАЦИЯ", title: "Условия доставки по Узбекистану" },
              uz: { badge: "MA'LUMOT", title: "O'zbekiston bo'ylab yetkazib berish shartlari" },
            },
            items: [
              {
                id: "sdq-1",
                content: {
                  ru: { title: "Сколько стоит доставка по Ташкенту?", description: "Бесплатно от 500 000 UZS, до этой суммы — 25 000 UZS." },
                  uz: { title: "Toshkentda yetkazib berish narxi qancha?", description: "500 000 UZS dan bepul, ungacha — 25 000 UZS." },
                },
              },
              {
                id: "sdq-2",
                content: {
                  ru: { title: "Работаете ли вы с юридическими лицами?", description: "Да, выставляем ЭСФ через Didox в течение 30 минут." },
                  uz: { title: "Yuridik shaxslar bilan ishlaysizmi?", description: "Ha, Didox orqali 30 daqiqa ichida EHF yuboramiz." },
                },
              },
            ],
            styles: createDefaultStyleForType("faq"),
          },
        ],
      },
    ],
  };
}

function createBusinessLandingTemplate(): SiteProject {
  return {
    id: "proj-business-landing",
    templateId: "business-landing",
    name: "HisobFlow B2B",
    niche: { ru: "Бизнес-лендинг (Fintech)", uz: "Biznes-lending (Fintech)" },
    description: {
      ru: "Швейцарская геометрия, крупный гротеск и строгий B2B SaaS для учёта и ЭСФ.",
      uz: "Shveytsariya geometriyasi va hisob-kitob hamda EHF uchun qat'iy B2B SaaS.",
    },
    cmsMode: "articles",
    theme: {
      surface: "#F3F4F6",
      surfaceMuted: "#E5E7EB",
      darkSurface: "#0F1115",
      ink: "#0F1115",
      inkMuted: "#4B5563",
      darkInk: "#F9FAFB",
      accent: "#2563EB",
      accentInk: "#FFFFFF",
      border: "#D1D5DB",
      fontSans: "'Inter', sans-serif",
      fontSerif: "'PT Serif', Georgia, serif",
      fontMono: "'JetBrains Mono', monospace",
    },
    categories: [
      { id: "cat-guide", slug: "guides", name: { ru: "Гайды", uz: "Qo'llanmalar" } },
      { id: "cat-upd", slug: "updates", name: { ru: "Обновления", uz: "Yangilanishlar" } },
    ],
    items: [
      {
        id: "hf-1",
        slug: "avtomatizaciya-esf-2026",
        categoryId: "cat-guide",
        imageUrl: BUILTIN_VISUALS.swissHero,
        publishedAt: "2026-12-15",
        status: "published",
        content: {
          ru: {
            title: "Как автоматизировать выставление 1 000 ЭСФ в месяц без ошибок",
            excerpt: "Пошаговый разбор интеграции 1С, склада и платёжного календаря.",
            body: "Правильная маршрутизация документов сокращает время бухгалтерии на 14 часов еженедельно.",
            badge: "ГАЙД",
          },
          uz: {
            title: "Oyiga 1 000 ta EHF yuborishni xatosiz avtomatlashtirish",
            excerpt: "1C, ombor va to'lov taqvimini birlashtirish bo'yicha qadamma-qadam yo'riqnoma.",
            body: "Hujjatlarning to'g'ri marshruti buxgalteriya vaqtini haftasiga 14 soatga tejaydi.",
            badge: "QO'LLANMA",
          },
        },
      },
    ],
    activePageId: "biz-home",
    pages: [
      {
        id: "biz-home",
        slug: "index",
        title: { ru: "Главная", uz: "Bosh sahifa" },
        blocks: [
          {
            id: "biz-nav",
            type: "navbar",
            content: {
              ru: { brand: "HISOBFLOW", primaryCta: "Попробовать", primaryHref: "#biz-pricing" },
              uz: { brand: "HISOBFLOW", primaryCta: "Sinab ko'rish", primaryHref: "#biz-pricing" },
            },
            styles: createDefaultStyleForType("navbar", {
              sectionTheme: "dark",
              buttonRadius: 2,
            }),
          },
          {
            id: "biz-hero",
            type: "hero",
            content: {
              ru: {
                badge: "B2B FINTECH // UZ",
                title: "Финансовый учёт, касса и ЭСФ в одном строгом интерфейсе",
                subtitle:
                  "Контролируйте прибыль по филиалам, сверяйте выписки банков РУз и отправляйте закрывающие документы за секунды.",
                primaryCta: "Открыть тарифы",
                primaryHref: "#biz-pricing",
                secondaryCta: "Смотреть демо",
                secondaryHref: "#biz-features",
              },
              uz: {
                badge: "B2B FINTECH // UZ",
                title: "Moliyaviy hisob, kassa va EHF bitta qat'iy interfeysda",
                subtitle:
                  "Filiallar foydasini nazorat qiling, O'zbekiston bank ko'chirmalarini solishtiring va hujjatlarni soniyalarda yuboring.",
                primaryCta: "Tariflarni ko'rish",
                primaryHref: "#biz-pricing",
                secondaryCta: "Demo ko'rish",
                secondaryHref: "#biz-features",
              },
            },
            media: {
              imageUrl: BUILTIN_VISUALS.swissHero,
              imageAlt: { ru: "Дашборд HisobFlow", uz: "HisobFlow paneli" },
            },
            styles: createDefaultStyleForType("hero", {
              sectionTheme: "dark",
              headingSize: 50,
              cardRadius: 2,
              buttonRadius: 2,
            }),
          },
          {
            id: "biz-features",
            type: "features",
            content: {
              ru: { badge: "АРХИТЕКТУРА", title: "Минимум кликов — максимум контроля" },
              uz: { badge: "ARXITEKTURA", title: "Minimal kliklar — maksimal nazorat" },
            },
            items: [
              {
                id: "bf-1",
                meta: "01",
                content: {
                  ru: { title: "Синхронизация с банками", description: "Автоматический импорт выписок в UZS каждые 15 минут." },
                  uz: { title: "Banklar bilan sinxron", description: "Har 15 daqiqada UZS ko'chirmalarni avtomatik yuklash." },
                },
              },
              {
                id: "bf-2",
                meta: "02",
                content: {
                  ru: { title: "Пакетные ЭСФ", description: "Подписание сотен актов и счетов одной ЭЦП за раз." },
                  uz: { title: "Paketli EHF", description: "Yuzlab dalolatnoma va hisoblarni bitta ERI bilan imzolash." },
                },
              },
              {
                id: "bf-3",
                meta: "03",
                content: {
                  ru: { title: "Управленческий P&L", description: "Прогноз кассовых разрывов на 90 дней вперёд." },
                  uz: { title: "Boshqaruv P&L", description: "90 kun oldinga kassa uzilishlari prognozi." },
                },
              },
              {
                id: "bf-4",
                meta: "04",
                content: {
                  ru: { title: "Роли и аудит", description: "Журнал каждого изменения для главбуха и собственника." },
                  uz: { title: "Rollar va audit", description: "Bosh buxgalter va rahbar uchun har bir o'zgarish jurnali." },
                },
              },
            ],
            styles: createDefaultStyleForType("features", {
              sectionTheme: "light",
              columns: 4,
              cardRadius: 2,
              borderWidth: 0,
            }),
          },
          {
            id: "biz-pricing",
            type: "pricing",
            content: {
              ru: { badge: "ЦЕНЫ В UZS", title: "Тарифы для бизнеса" },
              uz: { badge: "UZS NARXLAR", title: "Biznes uchun tariflar" },
            },
            items: [
              {
                id: "bp-1",
                price: "290 000 UZS / мес",
                content: {
                  ru: {
                    label: "START",
                    title: "ИП и стартапы",
                    description: "1 юрлицо, до 3 пользователей.",
                    buttonText: "Начать",
                    features: ["Банковские выписки", "ЭСФ до 200/мес", "Отчёт ДДС"],
                  },
                  uz: {
                    label: "START",
                    title: "YATT va startaplar",
                    description: "1 yuridik shaxs, 3 tagacha foydalanuvchi.",
                    buttonText: "Boshlash",
                    features: ["Bank ko'chirmalari", "Oyiga 200 EHF", "Pul oqimi hisoboti"],
                  },
                },
              },
              {
                id: "bp-2",
                price: "790 000 UZS / мес",
                highlighted: true,
                content: {
                  ru: {
                    label: "PRO",
                    title: "Компании в росте",
                    description: "До 5 юрлиц и 15 пользователей.",
                    buttonText: "Выбрать PRO",
                    features: ["Безлимитные ЭСФ", "P&L по проектам", "API и 1С"],
                  },
                  uz: {
                    label: "PRO",
                    title: "O'sayotgan kompaniyalar",
                    description: "5 tagacha yuridik shaxs va 15 xodim.",
                    buttonText: "PRO tanlash",
                    features: ["Cheksiz EHF", "Loyiha bo'yicha P&L", "API va 1C"],
                  },
                },
              },
              {
                id: "bp-3",
                price: "1 950 000 UZS / мес",
                content: {
                  ru: {
                    label: "ENTERPRISE",
                    title: "Холдинги",
                    description: "Индивидуальный контур и SLA.",
                    buttonText: "Запросить КП",
                    features: ["Консолидация группы", "Выделенный сервер", "Обучение"],
                  },
                  uz: {
                    label: "ENTERPRISE",
                    title: "Xoldinglar",
                    description: "Individual kontur va SLA.",
                    buttonText: "Taklif so'rash",
                    features: ["Guruh konsolidatsiyasi", "Alohida server", "O'qitish"],
                  },
                },
              },
            ],
            styles: createDefaultStyleForType("pricing", {
              sectionTheme: "muted",
              cardRadius: 2,
              buttonRadius: 2,
            }),
          },
          {
            id: "biz-footer",
            type: "footer",
            content: {
              ru: {
                brand: "HISOBFLOW",
                subtitle: "Ташкент, БЦ Poytaxt, офис 504",
                note: "sales@hisobflow.uz | +998 78 150 22 00",
                copyright: "2026 HisobFlow Technologies.",
              },
              uz: {
                brand: "HISOBFLOW",
                subtitle: "Toshkent, Poytaxt BM, 504-ofis",
                note: "sales@hisobflow.uz | +998 78 150 22 00",
                copyright: "2026 HisobFlow Technologies.",
              },
            },
            styles: createDefaultStyleForType("footer", { sectionTheme: "dark" }),
          },
        ],
      },
    ],
  };
}

function createCorporateTemplate(): SiteProject {
  return {
    id: "proj-corporate-services",
    templateId: "corporate-services",
    name: "Me'mor & Logistika",
    niche: { ru: "Корпоративный сайт / услуги", uz: "Korporativ sayt / xizmatlar" },
    description: {
      ru: "Индустриальный графит и хвойный акцент для строительно-логистического холдинга.",
      uz: "Qurilish va logistika xoldingi uchun qat'iy grafit hamda qarag'ay aksenti.",
    },
    cmsMode: "articles",
    theme: {
      surface: "#EAECE9",
      surfaceMuted: "#DCE0DA",
      darkSurface: "#141716",
      ink: "#141716",
      inkMuted: "#47524C",
      darkInk: "#EAECE9",
      accent: "#1B4332",
      accentInk: "#FFFFFF",
      border: "#C7CCC5",
      fontSans: "'Inter', sans-serif",
      fontSerif: "'PT Serif', Georgia, serif",
      fontMono: "'JetBrains Mono', monospace",
    },
    categories: [
      { id: "cat-proj", slug: "projects", name: { ru: "Объекты", uz: "Obyektlar" } },
      { id: "cat-log", slug: "logistics", name: { ru: "Логистика", uz: "Logistika" } },
    ],
    items: [
      {
        id: "corp-1",
        slug: "sergeli-terminal-a",
        categoryId: "cat-proj",
        imageUrl: BUILTIN_VISUALS.corpCard1,
        publishedAt: "2026-12-10",
        status: "published",
        content: {
          ru: {
            title: "Логистический терминал класса А «Сергели-01»",
            excerpt: "Площадь хранения 48 000 м², 36 доков и температурные камеры.",
            body: "Объект введён в эксплуатацию на 2 недели раньше контрактного срока с сертификацией пожарной безопасности.",
            badge: "СДАНО 2026",
          },
          uz: {
            title: "A toifali «Sergeli-01» logistika terminali",
            excerpt: "48 000 m2 saqlash maydoni, 36 ta dok va harorat kameralari.",
            body: "Obyekt shartnoma muddatidan 2 hafta oldin foydalanishga topshirildi.",
            badge: "2026 TOPSHIRILDI",
          },
        },
      },
      {
        id: "corp-2",
        slug: "fergana-corridor-route",
        categoryId: "cat-log",
        imageUrl: BUILTIN_VISUALS.corpCard2,
        publishedAt: "2026-12-05",
        status: "published",
        content: {
          ru: {
            title: "Регулярная магистраль Ташкент — Самарканд — Фергана",
            excerpt: "Ежедневные рейсы рефрижераторов и паллетная доставка за 18 часов.",
            body: "Онлайн-контроль температуры в кузове и страхование каждого груза на полную стоимость.",
            badge: "МАРШРУТ",
          },
          uz: {
            title: "Toshkent — Samarqand — Farg'ona muntazam magistrali",
            excerpt: "Har kungi refrijerator qatnovlari va 18 soatda paletli yetkazish.",
            body: "Kuzovdagi haroratni onlayn nazorat qilish va har bir yukni to'liq sug'urtalash.",
            badge: "YO'NALISH",
          },
        },
      },
    ],
    activePageId: "corp-home",
    pages: [
      {
        id: "corp-home",
        slug: "index",
        title: { ru: "Главная", uz: "Bosh sahifa" },
        blocks: [
          {
            id: "corp-nav",
            type: "navbar",
            content: {
              ru: { brand: "ME'MOR & LOGISTIKA", primaryCta: "Запросить тендер", primaryHref: "#corp-cta" },
              uz: { brand: "ME'MOR & LOGISTIKA", primaryCta: "Tender so'rash", primaryHref: "#corp-cta" },
            },
            styles: createDefaultStyleForType("navbar", { sectionTheme: "dark" }),
          },
          {
            id: "corp-hero",
            type: "hero",
            content: {
              ru: {
                badge: "ИНДУСТРИАЛЬНЫЙ ХОЛДИНГ // С 2012 ГОДА",
                title: "Строим складские комплексы и управляем цепочками поставок",
                subtitle:
                  "Проектирование, генподряд и контрактная логистика класса А по всему Узбекистану с фиксированными сроками.",
                primaryCta: "Наши объекты",
                primaryHref: "#corp-feed",
                secondaryCta: "Показатели группы",
                secondaryHref: "#corp-stats",
              },
              uz: {
                badge: "INDUSTRIYA XOLDINGI // 2012-YILDAN",
                title: "Ombor majmualarini quramiz va yetkazish zanjirlarini boshqaramiz",
                subtitle:
                  "O'zbekiston bo'ylab qat'iy muddatlarda A toifali loyihalash, bosh pudrat va shartnomaviy logistika.",
                primaryCta: "Obyektlarimiz",
                primaryHref: "#corp-feed",
                secondaryCta: "Guruh ko'rsatkichlari",
                secondaryHref: "#corp-stats",
              },
            },
            media: {
              imageUrl: BUILTIN_VISUALS.corpHero,
              imageAlt: { ru: "Логистический терминал", uz: "Logistika terminali" },
            },
            styles: createDefaultStyleForType("hero", {
              sectionTheme: "dark",
              headingSize: 44,
              cardRadius: 0,
              buttonRadius: 0,
            }),
          },
          {
            id: "corp-stats",
            type: "stats",
            content: {
              ru: { badge: "МАСШТАБ", title: "Ключевые показатели холдинга" },
              uz: { badge: "MIQYOS", title: "Xoldingning asosiy ko'rsatkichlari" },
            },
            items: [
              {
                id: "cs-1",
                meta: "420 000 m2",
                content: {
                  ru: { title: "Сдано площадей", description: "За последние 10 лет" },
                  uz: { title: "Topshirilgan maydon", description: "So'nggi 10 yilda" },
                },
              },
              {
                id: "cs-2",
                meta: "14",
                content: {
                  ru: { title: "Логистических хабов", description: "В 9 регионах РУз" },
                  uz: { title: "Logistika xablari", description: "9 ta hududda" },
                },
              },
              {
                id: "cs-3",
                meta: "98.4%",
                content: {
                  ru: { title: "Точность поставок", description: "По графику OTIF" },
                  uz: { title: "Yetkazish aniqligi", description: "OTIF grafigi bo'yicha" },
                },
              },
              {
                id: "cs-4",
                meta: "ISO 9001",
                content: {
                  ru: { title: "Контроль качества", description: "Международный аудит" },
                  uz: { title: "Sifat nazorati", description: "Xalqaro audit" },
                },
              },
            ],
            styles: createDefaultStyleForType("stats", {
              sectionTheme: "muted",
              cardRadius: 0,
            }),
          },
          {
            id: "corp-feed",
            type: "cms-feed",
            content: {
              ru: {
                badge: "ПОРТФОЛИО",
                title: "Реализованные проекты и маршруты",
              },
              uz: {
                badge: "PORTFOLIO",
                title: "Amalga oshirilgan loyihalar va yo'nalishlar",
              },
            },
            cmsConfig: { categoryId: "all", limit: 4, showFilter: true },
            styles: createDefaultStyleForType("cms-feed", {
              sectionTheme: "light",
              columns: 2,
              cardRadius: 0,
            }),
          },
          {
            id: "corp-cta",
            type: "cta",
            content: {
              ru: {
                badge: "ТЕНДЕРЫ И ПАРТНЁРСТВО",
                title: "Нужен расчёт строительства или логистики?",
                subtitle: "Инженеры подготовят технико-коммерческое предложение за 48 часов.",
                primaryCta: "Связаться с дирекцией",
                primaryHref: "#corp-footer",
              },
              uz: {
                badge: "TENDER VA HAMKORLIK",
                title: "Qurilish yoki logistika hisob-kitobi kerakmi?",
                subtitle: "Muhandislar 48 soat ichida texnik-tijorat taklifini tayyorlaydi.",
                primaryCta: "Direksiya bilan bog'lanish",
                primaryHref: "#corp-footer",
              },
            },
            styles: createDefaultStyleForType("cta", {
              sectionTheme: "accent",
              buttonRadius: 0,
            }),
          },
          {
            id: "corp-footer",
            type: "footer",
            content: {
              ru: {
                brand: "ME'MOR & LOGISTIKA GROUP",
                subtitle: "Ташкент, Сергелийский район, промзона 4",
                note: "corp@memor-group.uz | +998 71 299 05 00",
                copyright: "2026 Me'mor & Logistika Group.",
              },
              uz: {
                brand: "ME'MOR & LOGISTIKA GROUP",
                subtitle: "Toshkent, Sergeli tumani, 4-sanoat zonasi",
                note: "corp@memor-group.uz | +998 71 299 05 00",
                copyright: "2026 Me'mor & Logistika Group.",
              },
            },
            styles: createDefaultStyleForType("footer", { sectionTheme: "dark" }),
          },
        ],
      },
    ],
  };
}
