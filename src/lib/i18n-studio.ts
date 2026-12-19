import type { BlockType, Locale } from "@/types/project";

export interface StudioDictionary {
  tabs: {
    blocks: string;
    chrome: string;
    pages: string;
    cms: string;
    media: string;
  };
  topbar: {
    template: string;
    page: string;
    undo: string;
    redo: string;
    exportBtn: string;
    exportSoon: string;
    uiLang: string;
  };
  left: {
    libraryTitle: string;
    layersTitle: string;
    addHint: string;
    templatesTitle: string;
    pagesTitle: string;
    newPagePlaceholder: string;
    addPageBtn: string;
    themeTitle: string;
    chromeTitle: string;
    cmsTitle: string;
    mediaTitle: string;
  };
  canvas: {
    rulerLabel: string;
    showHidden: string;
    hideHidden: string;
    dropHere: string;
    emptyPage: string;
    addFirstBlock: string;
    hiddenBadge: string;
    moveUp: string;
    moveDown: string;
    duplicate: string;
    hide: string;
    show: string;
    remove: string;
    inlineHint: string;
  };
  inspector: {
    designTab: string;
    contentTab: string;
    resetAll: string;
    noSelection: string;
    bpEditing: string;
    overrideHint: string;
    resetProp: string;
    sections: {
      layout: string;
      spacing: string;
      borders: string;
      colors: string;
      typography: string;
    };
    fields: {
      widthPercent: string;
      containerMaxWidth: string;
      minHeight: string;
      alignX: string;
      alignY: string;
      mediaPosition: string;
      columns: string;
      gap: string;
      paddingTop: string;
      paddingBottom: string;
      paddingX: string;
      marginTop: string;
      marginBottom: string;
      blockRadius: string;
      cardRadius: string;
      buttonRadius: string;
      borderWidth: string;
      borderColor: string;
      shadow: string;
      opacity: string;
      sectionTheme: string;
      bgColor: string;
      bgGradient: string;
      bgImage: string;
      bgOverlay: string;
      textColor: string;
      accentColor: string;
      headingFont: string;
      headingSize: string;
      bodySize: string;
      fontWeight: string;
      lineHeight: string;
      letterSpacing: string;
    };
    blockNames: Record<BlockType, string>;
  };
}

export const STUDIO_I18N: Record<Locale, StudioDictionary> = {
  ru: {
    tabs: {
      blocks: "Блоки",
      chrome: "Chrome",
      pages: "Страницы",
      cms: "Мини-CMS",
      media: "Медиа",
    },
    topbar: {
      template: "Шаблон",
      page: "Страница",
      undo: "Отменить (Ctrl+Z)",
      redo: "Повторить (Ctrl+Shift+Z)",
      exportBtn: "Экспорт ZIP",
      exportSoon: "Экспорт подключится на Шаге 6",
      uiLang: "UI",
    },
    left: {
      libraryTitle: "Библиотека блоков",
      layersTitle: "Слои страницы",
      addHint: "Клик или перетаскивание на холст",
      templatesTitle: "Стартовые шаблоны (4)",
      pagesTitle: "Страницы сайта",
      newPagePlaceholder: "Название страницы",
      addPageBtn: "Добавить",
      themeTitle: "Палитра проекта",
      chromeTitle: "Мои блоки из Chrome",
      cmsTitle: "Мини-CMS: записи",
      mediaTitle: "Медиабиблиотека",
    },
    canvas: {
      rulerLabel: "ШИРИНА",
      showHidden: "Показать скрытые",
      hideHidden: "Скрыть выключенные",
      dropHere: "Вставить сюда",
      emptyPage: "На этой странице пока нет блоков.",
      addFirstBlock: "Добавить Hero-блок",
      hiddenBadge: "СКРЫТ",
      moveUp: "Выше",
      moveDown: "Ниже",
      duplicate: "Дублировать",
      hide: "Скрыть",
      show: "Показать",
      remove: "Удалить",
      inlineHint: "Кликните по любому тексту на холсте для правки",
    },
    inspector: {
      designTab: "Дизайн",
      contentTab: "Контент",
      resetAll: "Сбросить стили",
      noSelection: "Выберите блок на холсте или в списке слоёв",
      bpEditing: "Правка слоя",
      overrideHint: "Точка — переопределено для экрана",
      resetProp: "Сбросить к Desktop",
      sections: {
        layout: "Макет и размеры",
        spacing: "Отступы",
        borders: "Скругление, рамки и тень",
        colors: "Фон и цвета",
        typography: "Типографика",
      },
      fields: {
        widthPercent: "Ширина блока",
        containerMaxWidth: "Контейнер",
        minHeight: "Мин. высота",
        alignX: "Гориз. выравн.",
        alignY: "Верт. выравн.",
        mediaPosition: "Расположение",
        columns: "Колонки",
        gap: "Промежуток (gap)",
        paddingTop: "Padding Top",
        paddingBottom: "Padding Bottom",
        paddingX: "Padding X",
        marginTop: "Margin Top",
        marginBottom: "Margin Bottom",
        blockRadius: "Скругление блока",
        cardRadius: "Карточки / фото",
        buttonRadius: "Кнопки",
        borderWidth: "Толщина рамки",
        borderColor: "Цвет рамки",
        shadow: "Тень",
        opacity: "Прозрачность",
        sectionTheme: "Тема секции",
        bgColor: "Цвет фона",
        bgGradient: "Градиент",
        bgImage: "Фоновое фото (URL)",
        bgOverlay: "Затемнение",
        textColor: "Цвет текста",
        accentColor: "Акцент",
        headingFont: "Шрифт заголовков",
        headingSize: "Размер заголовка",
        bodySize: "Основной текст",
        fontWeight: "Жирность",
        lineHeight: "Межстрочный",
        letterSpacing: "Трекинг",
      },
      blockNames: {
        navbar: "Шапка (Navbar)",
        hero: "Главный экран (Hero)",
        features: "Преимущества",
        "cms-feed": "Лента CMS",
        pricing: "Тарифы (UZS)",
        stats: "Показатели",
        testimonials: "Отзывы",
        faq: "Вопросы (FAQ)",
        cta: "Призыв (CTA)",
        footer: "Подвал (Footer)",
        "chrome-custom": "Блок из Chrome",
      },
    },
  },
  uz: {
    tabs: {
      blocks: "Bloklar",
      chrome: "Chrome",
      pages: "Sahifalar",
      cms: "Mini-CMS",
      media: "Media",
    },
    topbar: {
      template: "Shablon",
      page: "Sahifa",
      undo: "Bekor qilish (Ctrl+Z)",
      redo: "Qaytarish (Ctrl+Shift+Z)",
      exportBtn: "ZIP eksport",
      exportSoon: "Eksport 6-bosqichda ulanadi",
      uiLang: "UI",
    },
    left: {
      libraryTitle: "Bloklar kutubxonasi",
      layersTitle: "Sahifa qatlamlari",
      addHint: "Bosing yoki xolstga torting",
      templatesTitle: "Boshlang'ich shablonlar (4)",
      pagesTitle: "Sayt sahifalari",
      newPagePlaceholder: "Sahifa nomi",
      addPageBtn: "Qo'shish",
      themeTitle: "Loyiha palitrasi",
      chromeTitle: "Chrome bloklarim",
      cmsTitle: "Mini-CMS: yozuvlar",
      mediaTitle: "Media kutubxona",
    },
    canvas: {
      rulerLabel: "KENGLIK",
      showHidden: "Yashirinlarni ko'rsatish",
      hideHidden: "Yashirinlarni berkitish",
      dropHere: "Shu yerga joylash",
      emptyPage: "Bu sahifada hali bloklar yo'q.",
      addFirstBlock: "Hero blok qo'shish",
      hiddenBadge: "YASHIRIN",
      moveUp: "Yuqoriga",
      moveDown: "Pastga",
      duplicate: "Nusxalash",
      hide: "Yashirish",
      show: "Ko'rsatish",
      remove: "O'chirish",
      inlineHint: "Tahrirlash uchun xolstdagi matn ustiga bosing",
    },
    inspector: {
      designTab: "Dizayn",
      contentTab: "Kontent",
      resetAll: "Stillarni tiklash",
      noSelection: "Xolstda yoki qatlamlar ro'yxatida blokni tanlang",
      bpEditing: "Qatlam tahriri",
      overrideHint: "Nuqta — shu ekran uchun o'zgartirilgan",
      resetProp: "Desktopga tiklash",
      sections: {
        layout: "Maket va o'lchamlar",
        spacing: "Oraliqlar",
        borders: "Burchak, ramka va soya",
        colors: "Fon va ranglar",
        typography: "Tipografika",
      },
      fields: {
        widthPercent: "Blok kengligi",
        containerMaxWidth: "Konteyner",
        minHeight: "Min. balandlik",
        alignX: "Goriz. tekislash",
        alignY: "Vert. tekislash",
        mediaPosition: "Joylashuv",
        columns: "Ustunlar",
        gap: "Orasi (gap)",
        paddingTop: "Padding Top",
        paddingBottom: "Padding Bottom",
        paddingX: "Padding X",
        marginTop: "Margin Top",
        marginBottom: "Margin Bottom",
        blockRadius: "Blok burchagi",
        cardRadius: "Karta / rasm",
        buttonRadius: "Tugmalar",
        borderWidth: "Ramka qalinligi",
        borderColor: "Ramka rangi",
        shadow: "Soya",
        opacity: "Shaffoflik",
        sectionTheme: "Seksiya mavzusi",
        bgColor: "Fon rangi",
        bgGradient: "Gradient",
        bgImage: "Fon rasmi (URL)",
        bgOverlay: "Qoraytirish",
        textColor: "Matn rangi",
        accentColor: "Aksent",
        headingFont: "Sarlavha shrifti",
        headingSize: "Sarlavha o'lchami",
        bodySize: "Asosiy matn",
        fontWeight: "Qalinlik",
        lineHeight: "Qator oralig'i",
        letterSpacing: "Harf oralig'i",
      },
      blockNames: {
        navbar: "Bosh qism (Navbar)",
        hero: "Asosiy ekran (Hero)",
        features: "Afzalliklar",
        "cms-feed": "CMS lentasi",
        pricing: "Tariflar (UZS)",
        stats: "Ko'rsatkichlar",
        testimonials: "Fikrlar",
        faq: "Savollar (FAQ)",
        cta: "Chaqiriq (CTA)",
        footer: "Quyi qism (Footer)",
        "chrome-custom": "Chrome bloki",
      },
    },
  },
};
