# SiteCraft Studio & Mini-CMS (`sitecraft-cms`) — Единый план проекта (PLAN.md)

Документ объединяет **I. PRD**, **II. SPEC** и **III. DESIGN & План задач** в формате `Шаг 1.` (`1.1`, `1.2`, ...), начиная с визуальной части (UI/интерфейс).

---

## I. PRD (Product Requirements Document)

### 1. Видение продукта
**SiteCraft Studio & Mini-CMS** — локальная профессиональная студия для визуальной сборки многостраничных сайтов и управления контентом (статьи / товары в `UZS`) с поддержкой двух языков (`RU` / `UZ` латиница), приёмом готовых HTML/Tailwind-блоков из Chrome-расширения, авто-оптимизацией изображений в `WebP`, ИИ-переводом и выгрузкой полностью автономного статического ZIP-архива (без привязки к бэкенду).

### 2. Целевая аудитория и сценарии
- **Веб-мастера и предприниматели (RU / UZ):** собирают сайт из готовых нишевых шаблонов, правят тексты прямо на холсте, настраивают геометрию, отступы, цвета и адаптив (Desktop / Tablet / Mobile) через ползунки без написания CSS.
- **Контент-менеджеры:** наполняют статьи или каталог товаров в `UZS`, управляют категориями и загружают фото с авто-сжатием в `WebP`.
- **Разработчики и AI-инженеры:** импортируют секции с любых сайтов через Chrome-расширение по REST API (`POST /api/blocks/import`), адаптируют их под палитру проекта, переводят через Gemini / Groq и экспортируют готовый пакет на GitHub Pages / любой хостинг.

### 3. Ключевые функциональные модули
1. **Визуальный 3-колоночный конструктор страниц** (уровень Tilda / Elementor / Webflow):
   - 4 контрастных стартовых шаблона на реалистичном RU/UZ контенте без Lorem Ipsum (новостной портал, интернет-магазин в `UZS`, бизнес-лендинг, корпоративный сайт/услуги).
   - Drag-and-Drop перестановка блоков и вставка новых с чёткой линией вставки, дублирование, скрытие, удаление, переключение брейкпоинтов (`1280px` / `768px` / `390px`), независимый скролл во всех 3 колонках и история Undo / Redo (`Ctrl+Z` / `Ctrl+Shift+Z`).
   - Гибридное редактирование: клик по тексту на холсте правит текст inline, полные поля, изображения и стили — в правом инспекторе.
   - 5 аккордеонов панели «Дизайн» (Макет и размеры, Отступы, Скругление/рамки/тень, Фон и цвета, Типографика) с независимыми переопределениями `responsive: { tablet?, mobile? }`.
2. **Интеграция с Chrome-расширением**:
   - Открытый API `POST /api/blocks/import` (CORS `OPTIONS`, опциональный токен `x-cms-token` / `Authorization: Bearer`), `GET /api/blocks/custom`, `DELETE /api/blocks/custom/[id]`.
   - Санитизация HTML, сохранение в локальную персистентную БД (+ SQL-схема `db/schema.sql` для Neon / Supabase), опциональный `autoTranslate: true` без срыва сохранения при отсутствии ключей ИИ.
   - Мини-превью в левой панели «Мои блоки из Chrome», домен источника, категория, просмотр `Design Prompt` в Slide-over шторке, Drag-and-Drop на холст, правка `data-field` на RU/UZ, тумблер «Адаптировать под палитру сайта» и runtime-компиляция Tailwind-классов.
3. **Media Library + авто-WebP**:
   - `POST /api/media/upload` (валидация типа и размера до 10 МБ, ресайз до 1600px, конвертация в `.webp` через `sharp` в `public/uploads/`), `GET /api/media`, `DELETE /api/media/[filename]`, `GET /api/media/file/[filename]`.
   - Переиспользуемый Drag-and-Drop компонент `ImageUploader` с вкладками «Загруженные», «Встроенные» и прямым URL.
4. **Мини-CMS (Записи и категории)**:
   - Статьи (для новостей/корпоративного сайта) или товары с ценой в `UZS`, фото, бейджем и описанием (для магазина).
   - Плотная таблица в стиле Linear/Sanity/Webflow + Slide-over редактор на RU/UZ, управление категориями и динамическая фильтрация внутри блока ленты (`cms-feed`).
5. **Мультиязычность RU / UZ и ИИ-перевод**:
   - Переключение языка интерфейса студии и контента (`RU / UZ` латиница), индикаторы полноты перевода (`RU` ✓ / `UZ` !).
   - Серверный маршрут `POST /api/ai/translate` на Gemini API (`@google/genai`, `gemini-4-hydrogen`) с автоматическим fallback на Groq API (`llama-3.3-70b-versatile`).
6. **Экспорт в автономный ZIP-архив**:
   - Модальное окно с аудитом локализации RU/UZ, списком файлов и выгрузкой многостраничного сайта (`index.html`, дополнительные страницы, `items/<slug>.html`, `styles.css`, `app.js`, `assets/`).
   - Авто-копирование `.webp` и встроенной графики в `assets/` с переписыванием путей, выгрузка всех настроенных стилей + `@media (max-width: 1024px)` / `@media (max-width: 768px)` + скомпилированных Tailwind-классов Chrome-блоков, рабочий переключатель RU/UZ и фильтрация категорий в `app.js`.

### 4. Критерии приёмки
- `npm run lint`, `tsc --noEmit` и `npm run build` завершаются с кодом 0 после каждого шага.
- E2E-тесты Playwright (финальный шаг) проходят все 7 сценариев из ТЗ: прокрутка холста (`scrollTop > 0`), шаблоны/брейкпоинты/DnD/Undo-Redo, ползунки + Mobile-переопределения, загрузка PNG -> `.webp` без 404, импорт Chrome-блока с CORS и `autoTranslate: true`, создание категории и товара в `UZS`, скачивание и проверка структуры ZIP.

---

## II. SPEC (Technical Specification)

### 1. Стек и архитектура
- **Frontend / Fullstack:** Next.js 16 (App Router, `--webpack` для корректной работы с путями кириллицы на Windows), React 19, TypeScript 5 (strict).
- **Стилизация:** Tailwind CSS v4 (`@tailwindcss/postcss`), локальные шрифты через `@fontsource/inter`, `@fontsource/jetbrains-mono`, `@fontsource/pt-serif`, `@fontsource/manrope` (без зависимости от Google Fonts при сборке).
- **Состояние:** Zustand 5 с сохранением в `localStorage` и историей Undo/Redo (`past` / `future`, лимит 50 снимков).
- **Drag-and-Drop:** `@dnd-kit/core` + `@dnd-kit/sortable` (`PointerSensor` с `activationConstraint: { distance: 6 }`) для перестановки блоков + HTML5 Drag-and-Drop для вставки из левой панели с линией вставки.
- **Изображения:** `sharp` (ресайз max 1600px, `.webp`, quality 82).
- **Хранение данных:** персистентная локальная файловая БД `data/cms-db.json` (работает «из коробки» без внешних сервисов) + готовая SQL-схема `db/schema.sql` для Neon / Supabase PostgreSQL.
- **ИИ-перевод:** `@google/genai` >= 3.5.0 (`client.interactions.create` на `gemini-4-hydrogen`, `response_format` JSON) + автоматический HTTP fallback на Groq API (`https://api.groq.com/openai/v1/chat/completions`).
- **Экспорт:** `jszip` (формирование автономного ZIP на сервере или клиенте).
- **E2E-тестирование:** Playwright.

### 2. Модель данных (TypeScript)
- `SiteProject`: `id`, `templateId`, `name`, `theme: ProjectTheme`, `pages: SitePage[]`, `activePageId`, `cmsMode: 'articles' | 'products'`, `categories: CmsCategory[]`, `items: CmsItem[]`.
- `SitePage`: `id`, `slug`, `title: Record<Locale, string>`, `blocks: SiteBlock[]`.
- `SiteBlock`: `id`, `type: BlockType`, `hidden?: boolean`, `content: Record<Locale, BlockTextContent>`, `items?: BlockCardItem[]`, `media?: BlockMediaConfig`, `styles: BlockStyleConfig`, `cmsConfig?: { categoryId: string; limit: number; showFilter: boolean }`, `chrome?: ChromeBlockInstance`.
- `BlockStyleConfig`: расширяет `BaseBlockStyleConfig` (поля 5 аккордеонов: `widthPercent`, `containerMaxWidth`, `minHeight`, `alignX`, `alignY`, `mediaPosition`, `columns`, `gap`, `paddingTop`, `paddingBottom`, `paddingX`, `marginTop`, `marginBottom`, `blockRadius`, `cardRadius`, `buttonRadius`, `borderWidth`, `borderColor`, `shadow`, `opacity`, `sectionTheme`, `bgColor`, `bgGradient`, `bgImage`, `bgOverlay`, `textColor`, `accentColor`, `headingFont`, `headingSize`, `bodySize`, `fontWeight`, `lineHeight`, `letterSpacing`) и содержит `responsive?: { tablet?: Partial<BaseBlockStyleConfig>; mobile?: Partial<BaseBlockStyleConfig> }`.
- `CustomChromeBlock`: `id`, `name`, `category`, `sourceUrl`, `domain`, `previewImage`, `html`, `compiledCss`, `designPrompt`, `fields: { ru: Record<string, string>; uz: Record<string, string> }`, `createdAt`.
- `CmsCategory` / `CmsItem`: локализованные `ru` / `uz`, `slug`, `categoryId`, `priceUzs?`, `badge?`, `imageUrl`, `publishedAt`, `status`.
- `MediaAsset`: `filename`, `url`, `originalName`, `width`, `height`, `sizeBytes`, `createdAt`.

### 3. Контракты API
| Маршрут | Метод | Назначение |
| --- | --- | --- |
| `/api/blocks/import` | `POST`, `OPTIONS` | Импорт блока из Chrome-расширения (CORS, опциональная проверка `x-cms-token` / `Authorization: Bearer`, санитизация HTML, опциональный `autoTranslate: true`). |
| `/api/blocks/custom` | `GET` | Список сохранённых Chrome-блоков. |
| `/api/blocks/custom/[id]` | `DELETE` | Удаление Chrome-блока по ID. |
| `/api/media/upload` | `POST` | Валидация типа и размера (до 10 МБ), авто-ресайз до 1600px и сжатие в `.webp` через `sharp` в `public/uploads/`. |
| `/api/media` | `GET` | Список загруженных `.webp`-файлов с размерами и URL. |
| `/api/media/[filename]` | `DELETE` | Удаление файла из `public/uploads/`. |
| `/api/media/file/[filename]` | `GET` | Динамическая отдача файлов из `public/uploads/` без 404 в `next dev` и `next start`. |
| `/api/ai/translate` | `POST` | Структурный перевод RU ↔ UZ (Gemini `gemini-4-hydrogen` + fallback Groq). |

### 4. Пошаговая настройка внешних сервисов (`.env`)

Все переменные задаются в файле `.env` в корне папки `sitecraft-cms` (уже создан автоматически на основе `.env.example`).

#### А. Получение `GEMINI_API_KEY` (Google AI Studio — основной ИИ-переводчик)
1. Откройте браузер и перейдите на [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey).
2. Войдите в свой Google-аккаунт (если ещё не вошли).
3. Нажмите синюю кнопку **`Create API key`** в правом верхнем углу.
4. В открывшемся окне выберите существующий проект Google Cloud (или нажмите **`Create API key in new project`**).
5. Скопируйте сгенерированную строку, начинающуюся с `AIza...`.
6. Откройте файл `sitecraft-cms/.env` и вставьте ключ в строку `GEMINI_API_KEY="AIza..."`.
7. Сохраните файл и перезапустите `npm run dev`.

#### Б. Получение `GROQ_API_KEY` (GroqCloud — резервный ИИ-переводчик)
1. Перейдите на [https://console.groq.com/keys](https://console.groq.com/keys).
2. Авторизуйтесь через Google или GitHub (кнопка **`Continue with Google`** / **`Continue with GitHub`**).
3. В левом меню выберите раздел **`API Keys`**.
4. Нажмите кнопку **`Create API Key`**.
5. В поле `Display Name` введите например `sitecraft-cms` и нажмите **`Submit`**.
6. Сразу скопируйте ключ, начинающийся с `gsk_...` (после закрытия окна он больше не отобразится).
7. Вставьте ключ в `sitecraft-cms/.env` в строку `GROQ_API_KEY="gsk_..."`.

#### В. Опционально: подключение облачной БД PostgreSQL (Neon / Supabase)
По умолчанию проект работает на локальной персистентной БД `data/cms-db.json` и не требует облачной БД для запуска. Если вы захотите подключить облачный PostgreSQL:
1. Зайдите на [https://console.neon.tech](https://console.neon.tech), нажмите **`New Project`**, задайте имя `sitecraft-cms` и регион.
2. В разделе **`Dashboard`** скопируйте строку подключения **`Connection string`** (начинается с `postgresql://...`).
3. Откройте вкладку **`SQL Editor`**, вставьте содержимое файла `db/schema.sql` (будет создан на Шаге 2) и нажмите **`Run`**.
4. Вставьте строку подключения в `sitecraft-cms/.env` в поле `DATABASE_URL="postgresql://..."`.

#### Г. Опционально: защита импорта из Chrome-расширения (`CMS_IMPORT_TOKEN`)
- Если оставить `CMS_IMPORT_TOKEN=""` пустым, endpoint `POST /api/blocks/import` принимает запросы открыто (удобно для локального тестирования).
- Если задать любой секретный токен в `.env`, расширение должно передавать его в заголовке `x-cms-token: <токен>` или `Authorization: Bearer <токен>`.

---

## III. DESIGN & План реализации задач

### Дизайн-система студии (Anti-Slop, утверждено по результатам теста UX/UI)
- **Тема оболочки:** Dark Graphite (`#0C0D10` левый рельс 48px, `#111215` панели и шапка, `#18191D` подложка холста, `#23252A` 1px разделители).
- **Акцент:** Инженерный кобальт `#2563EB` (hover `#1D4ED8`, мягкий тинт `rgba(37,99,235,0.14)`). Запрещены фиолетово-розовые градиенты и неон.
- **Плотность:** Ультра-плотная табличная сетка в духе классического Webflow Designer с видимыми `1px solid #23252A` разделителями ячеек (`11px–12px` `Inter`, числа/px/%/UZS в `JetBrains Mono tabular-nums`, высота контролов `26px–28px`).
- **Иконографика:** Строгие монохромные иконки `lucide-react` (`strokeWidth={1.5}`, `14px–16px`) + моноширинные микро-чипы (`RU`, `UZ`, `WEBP`, `1280PX`). **Полный запрет эмодзи в UI и шаблонах.**
- **4 непохожих арт-дирекшна стартовых шаблонов:**
  1. `news-portal` — **«Toshkent Xabarlari / Ташкентские Ведомости»**: газетная классика, `PT Serif`, тёплая бумага `#FAF9F5`, акцентный кармин `#991B1B`.
  2. `ecommerce-uzs` — **«Qahva Lab Toshkent»**: чёткий ритейл с сеткой карточек, `Manrope` + `JetBrains Mono`, цены в `UZS`.
  3. `business-landing` — **«HisobFlow»**: швейцарская геометрия, крупный гротеск `Inter`, контраст `#0F1115` / `#F3F4F6`, углы `0–4px`, без градиентов.
  4. `corporate-services` — **«Me'mor & Logistika Group»**: строгий индустриальный графит `#141716`, минеральный камень `#EAECE9`, хвойный акцент `#1B4332`.

### Пошаговый план задач

#### Шаг 1. Визуальная студия, 4 шаблона RU/UZ, холст DnD и инспектор вёрстки (текущий этап)
- `1.1` Инициализация проекта Next.js 16 + TypeScript + Tailwind v4, локальных шрифтов `@fontsource`, токенов тёмного графита `#111215` / `#2563EB` и Webflow-сетки `1px` ячеек.
- `1.2` Типы данных (`src/types/project.ts`), генератор адаптивного CSS (`src/lib/style-generator.ts`), дефолтные стили, словарь интерфейса `RU/UZ` и аудит локализации.
- `1.3` 4 визуально непохожих стартовых шаблона на реалистичном RU/UZ контенте без Lorem Ipsum (`news-portal`, `ecommerce-uzs`, `business-landing`, `corporate-services`) + библиотека стандартных блоков.
- `1.4` 3-колоночный каркас с независимым скроллом, `LeftRail` (48px), `TopBar` (40px, брейкпоинты `1280/768/390`, `RU/UZ` с индикаторами полноты, Undo/Redo), холст с линейкой ширины, `@dnd-kit` перестановкой, HTML5 вставкой с линией `"Вставить сюда"` и inline-редактированием текстов.
- `1.5` Правый инспектор «Дизайн» с 5 сворачиваемыми аккордеонами (ползунок + числовое поле + пресеты `0/S/M/L/XL`, цветная точка переопределённых `Tablet`/`Mobile` свойств со сбросом к Desktop) и вкладка «Контент».

#### Шаг 2. Интеграция с Chrome-расширением и персистентная БД
- `2.1` Локальное персистентное хранилище `data/cms-db.json` и готовая SQL-схема `db/schema.sql` для Neon / Supabase.
- `2.2` Санитизатор HTML и runtime-компилятор Tailwind-классов для импортированных Chrome-блоков.
- `2.3` API маршруты `POST /api/blocks/import` (CORS `OPTIONS`, `x-cms-token`/`Bearer`, `autoTranslate: true`), `GET /api/blocks/custom`, `DELETE /api/blocks/custom/[id]`.
- `2.4` Раздел «Мои блоки из Chrome» в левой панели с живым мини-превью, доменом источника, категорией и Slide-over просмотром `Design Prompt`.
- `2.5` Вставка Chrome-блока через Drag-and-Drop на холст, правка полей `data-field` на RU/UZ и тумблер «Адаптировать под палитру сайта».

#### Шаг 3. Media Library и авто-сжатие в WebP
- `3.1` Серверная обработка изображений через `sharp`: `POST /api/media/upload` (валидация типа и размера до 10 МБ, ресайз до 1600px, `.webp`).
- `3.2` Маршруты `GET /api/media`, `DELETE /api/media/[filename]` и динамическая отдача `GET /api/media/file/[filename]`.
- `3.3` Переиспользуемый Drag-and-Drop загрузчик `ImageUploader` с вкладками «Загруженные», «Встроенные» и полем прямого URL.
- `3.4` Встраивание `ImageUploader` в правый инспектор (фото Hero, фоновое изображение секции) и вкладку «Медиа» левого рельса.
- `3.5` Проверка корректного отображения загруженных `.webp`-фото в `next dev` и `next start`.

#### Шаг 4. Мини-CMS (статьи / товары в UZS) и категории
- `4.1` Подключение хранилища записей и категорий (статьи или товары с ценой в `UZS`, бейджем, фото, описанием на RU/UZ).
- `4.2` Плотная таблица Мини-CMS в рабочей зоне (поиск, фильтр по категориям, статусы локализации RU/UZ).
- `4.3` Боковая шторка `Slide-over` для создания и редактирования записей с встроенным `ImageUploader`.
- `4.4` Управление категориями (создание, переименование RU/UZ, удаление) и привязка записей к категориям.
- `4.5` Живая синхронизация блока `cms-feed` на холсте с реальными записями и фильтрацией по категориям.

#### Шаг 5. ИИ-перевод RU ↔ UZ (Gemini + Groq fallback)
- `5.1` Серверный модуль перевода на `@google/genai` (`interactions.create`, `gemini-4-hydrogen`, JSON-схема) с fallback на Groq API.
- `5.2` Route Handler `POST /api/ai/translate` с валидацией Zod и безопасным чтением ключей строго из `process.env`.
- `5.3` Интеграция кнопки «Перевести через ИИ (RU ↔ UZ)» в инспектор блока, шапку (вся страница) и шторку записи Мини-CMS.
- `5.4` Интеграция авто-перевода `autoTranslate: true` в `POST /api/blocks/import` без срыва сохранения при отсутствии ключей.
- `5.5` Полная проверка индикаторов готовности локализации (`RU` ✓ / `UZ` !) на уровне полей, блоков и страниц.

#### Шаг 6. Автономный ZIP-экспорт и E2E-тестирование Playwright
- `6.1` Генератор статического HTML/CSS/JS для многостраничного сайта (`index.html`, доп. страницы, `items/<slug>.html`).
- `6.2` Сборка автономного `styles.css` (все ползунковые стили, `@media (max-width: 1024px)`, `@media (max-width: 768px)`, скомпилированный Tailwind Chrome-блоков и бренд-адаптация).
- `6.3` Автономный `app.js` (живой переключатель `RU / UZ`, фильтрация категорий в `cms-feed`, FAQ-аккордеон) и копирование `.webp` + встроенной графики в `assets/` с переписыванием путей.
- `6.4` Модальное окно экспорта с проверкой готовности RU/UZ, деревом файлов и скачиванием ZIP-архива.
- `6.5` Написание и прогон E2E-тестов Playwright по всем 7 обязательным сценариям + финальная проверка `lint`, `typecheck` и `build`.
