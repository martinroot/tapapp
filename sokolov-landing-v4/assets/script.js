const PALETTES = [
  { g1: 'rgba(99, 102, 241, 0.22)', g2: 'rgba(15, 23, 42, 0.65)', gb: 'rgba(129, 140, 248, 0.35)', t1: '#4f46e5', t2: '#06b6d4' },
  { g1: 'rgba(236, 72, 153, 0.20)', g2: 'rgba(24, 15, 38, 0.68)', gb: 'rgba(244, 114, 182, 0.34)', t1: '#db2777', t2: '#f97316' },
  { g1: 'rgba(16, 185, 129, 0.20)', g2: 'rgba(10, 28, 26, 0.68)', gb: 'rgba(52, 211, 153, 0.34)', t1: '#059669', t2: '#0284c7' },
  { g1: 'rgba(245, 158, 11, 0.20)', g2: 'rgba(30, 20, 12, 0.68)', gb: 'rgba(251, 191, 36, 0.34)', t1: '#d97706', t2: '#dc2626' },
  { g1: 'rgba(139, 92, 246, 0.22)', g2: 'rgba(22, 14, 42, 0.68)', gb: 'rgba(167, 139, 250, 0.35)', t1: '#7c3aed', t2: '#ec4899' },
  { g1: 'rgba(6, 182, 212, 0.22)', g2: 'rgba(10, 25, 38, 0.68)', gb: 'rgba(34, 211, 238, 0.35)', t1: '#0891b2', t2: '#2563eb' },
  { g1: 'rgba(244, 63, 94, 0.20)', g2: 'rgba(32, 12, 22, 0.68)', gb: 'rgba(251, 113, 133, 0.34)', t1: '#e11d48', t2: '#9333ea' },
  { g1: 'rgba(20, 184, 166, 0.20)', g2: 'rgba(11, 29, 32, 0.68)', gb: 'rgba(45, 212, 191, 0.34)', t1: '#0d9488', t2: '#65a30d' }
];

const CASES = [
  // Трафик и Ads
  { cat: 'ads', catName: 'Трафик и Ads', code: 'YANDEX', badge: 'Директ AI', title: 'Автопилот Яндекс.Директ', hook: 'Чистит минус-слова, управляет ставками по API и режет слив бюджета в 2 раза.' },
  { cat: 'ads', catName: 'Трафик и Ads', code: 'META', badge: 'FB Ads', title: 'Конвейер связок для Facebook Ads', hook: 'Генерит 50 вариаций креативов и текстов под разные аудитории за 15 минут.' },
  { cat: 'ads', catName: 'Трафик и Ads', code: 'GOOGLE', badge: 'G-Ads', title: 'Умная оптимизация Google Ads', hook: 'Прогнозирует окупаемость лидов на 7-й день и перераспределяет бюджет на прибыльные кампании.' },
  { cat: 'ads', catName: 'Трафик и Ads', code: 'CPA', badge: 'Keitaro', title: 'Антифрод и клоакинг-фильтр трафика', hook: 'Отсекает ботов, модераторов и скликивание до того, как они съедят ваш бюджет.' },
  { cat: 'ads', catName: 'Трафик и Ads', code: 'SPY', badge: 'Парсер', title: 'AI-шпион за рекламой конкурентов', hook: 'Собирает свежие объявления и лендинги лидеров ниши и сразу пишет адаптацию под вас.' },
  { cat: 'ads', catName: 'Трафик и Ads', code: 'LAND', badge: 'Копия 1:1', title: 'Клонирование и рерайт лендингов', hook: 'Скопирую любой удачный сайт, очищу от чужих трекеров, перепишу смыслы и подключу вашу CRM.' },
  { cat: 'ads', catName: 'Трафик и Ads', code: 'AB', badge: 'Конверсия', title: 'Мультилендинг под каждый запрос', hook: 'Меняет заголовки и офферы на сайте под конкретный ключ из Яндекс.Директа и Facebook.' },
  { cat: 'ads', catName: 'Трафик и Ads', code: 'SEO', badge: 'Дропы', title: 'Восстановление дроп-доменов под трафик', hook: 'Поднимает сайты из WebArchive с AI-рерайтом контента для бесплатного поискового трафика.' },
  { cat: 'ads', catName: 'Трафик и Ads', code: 'PUSH', badge: 'Ретеншн', title: 'Умные пуш- и email-цепочки', hook: 'Дожимает клиентов, бросивших корзину, персональными офферами на базе их поведения.' },
  { cat: 'ads', catName: 'Трафик и Ads', code: 'ROAS', badge: 'Биддер', title: 'Авто-отключение убыточных таргетов', hook: 'Скрипт каждые 15 минут сверяет расход в рекламе с реальными продажами и стопает минусовые связки.' },

  // Видео и контент
  { cat: 'video', catName: 'Видео и контент', code: 'VIDEO', badge: 'WAN 3.0', title: 'Генерация рекламных видео под ключ', hook: 'Создаю цепляющие ролики для Reels, Shorts и таргета без съёмочной группы и актёров.' },
  { cat: 'video', catName: 'Видео и контент', code: 'DECK', badge: 'Слайды', title: 'Видео-презентации и питч-деки с AI', hook: 'Превращаю сухой текст или прайс в упакованную презентацию с озвучкой и визуалом за час.' },
  { cat: 'video', catName: 'Видео и контент', code: 'AVATAR', badge: 'Говорящий AI', title: 'Цифровой двойник спикера для видео', hook: 'Озвучивает новости, обзоры и прогревы вашим голосом и лицом на любом языке.' },
  { cat: 'video', catName: 'Видео и контент', code: 'ZAVOD', badge: '24/7', title: 'Контент-завод для Telegram и соцсетей', hook: 'Сам находит инфоповоды, пишет посты в вашем стиле, рисует обложки и публикует по расписанию.' },
  { cat: 'video', catName: 'Видео и контент', code: 'GPU', badge: 'Flux/LoRA', title: 'Фотосессия товаров на нейро-моделях', hook: 'Помещаю ваш товар в любую локацию или на фотомодель — неотличимо от студийной съёмки.' },
  { cat: 'video', catName: 'Видео и контент', code: 'DUB', badge: 'Перевод', title: 'Перевод и дубляж видео на 20 языков', hook: 'Адаптирую ваши ролики под зарубежные рынки с сохранением тембра голоса и мимики.' },
  { cat: 'video', catName: 'Видео и контент', code: 'CARDS', badge: 'WB / Ozon', title: 'Инфографика и описания для маркетплейсов', hook: 'Массовая генерация продающих карточек и SEO-описаний для тысяч SKU за один вечер.' },
  { cat: 'video', catName: 'Видео и контент', code: 'SHORTS', badge: 'Нарезка', title: 'Авто-нарезка длинных эфиров в Shorts', hook: 'Находит самые яркие моменты в вебинарах, добавляет субтитры и заливает в соцсети.' },
  { cat: 'video', catName: 'Видео и контент', code: 'AUDIO', badge: 'Озвучка', title: 'Генерация джинглов, музыки и голоса', hook: 'Создаю уникальное аудиосопровождение для рекламы, игр и приложений без авторских прав.' },
  { cat: 'video', catName: 'Видео и контент', code: 'ADULT', badge: 'Private GPU', title: 'Приватные GPU-пайплайны без цензуры', hook: 'Разворачиваю закрытые генераторы фото и видео на выделенных серверах Vast.ai.' },

  // Продажи и 1С
  { cat: 'sales', catName: 'Продажи и 1С', code: '1C', badge: 'Синхрон', title: 'Умная связка 1С с сайтом и AI', hook: 'Автоматические выгрузки остатков, цен и заказов без зависаний и ручного труда.' },
  { cat: 'sales', catName: 'Продажи и 1С', code: 'BOT', badge: 'Продажи 24/7', title: 'AI-продажник в Telegram и WhatsApp', hook: 'Отвечает за 3 секунды, знает ваш склад и прайс, доводит клиента до оплаты без галлюцинаций.' },
  { cat: 'sales', catName: 'Продажи и 1С', code: 'CRM', badge: 'Bitrix/Amo', title: 'Автозаполнение CRM после звонков', hook: 'Расшифровывает звонки, сам заполняет поля сделки в Битрикс24/AmoCRM и ставит задачи.' },
  { cat: 'sales', catName: 'Продажи и 1С', code: 'PRICE', badge: 'Прайсы', title: 'AI-разбор прайсов от 100 поставщиков', hook: 'Приводит кривые Excel и PDF прайсы к единой номенклатуре и загружает в 1С.' },
  { cat: 'sales', catName: 'Продажи и 1С', code: 'ROP', badge: 'Контроль', title: 'AI-контроль качества отдела продаж', hook: 'Проверяет 100% диалогов менеджеров по чек-листу и подсвечивает, где теряются деньги.' },
  { cat: 'sales', catName: 'Продажи и 1С', code: 'KP', badge: 'Документы', title: 'Генератор коммерческих предложений', hook: 'Собирает персональное КП и счёт в PDF за 10 секунд прямо из переписки с клиентом.' },
  { cat: 'sales', catName: 'Продажи и 1С', code: 'REV', badge: 'Отзывы', title: 'Автоответы на отзывы WB, Ozon и карт', hook: 'Вежливо отвечает покупателям с учётом конкретного товара и поднимает рейтинг карточки.' },
  { cat: 'sales', catName: 'Продажи и 1С', code: 'SITE', badge: 'Под ключ', title: 'Быстрая разработка сайтов и веб-сервисов', hook: 'Собираю продающие сайты, личные кабинеты и MVP продуктов в 3 раза быстрее студий.' },
  { cat: 'sales', catName: 'Продажи и 1С', code: 'PAY', badge: 'Оплаты', title: 'Приём платежей и крипто-шлюзы', hook: 'Подключаю рекуррентные подписки, СБП и крипто-оплаты с автоматической выдачей доступа.' },
  { cat: 'sales', catName: 'Продажи и 1С', code: 'SUPPORT', badge: '1-я линия', title: 'Техподдержка по базе знаний компании', hook: 'Закрывает до 80% типовых вопросов клиентов по вашим инструкциям и регламентам.' },

  // Агенты и доступ (Проводник)
  { cat: 'agents', catName: 'Агенты и доступ', code: 'PASS', badge: 'Под ключ', title: 'Биллинг, VPN и доступ к топ-моделям', hook: 'Настрою стабильный доступ к Claude, GPT, Gemini и OpenRouter с удобной оплатой для команды.' },
  { cat: 'agents', catName: 'Агенты и доступ', code: 'CLAUDE', badge: 'Claude Code', title: 'Автономный разработчик Claude Code на VDS', hook: 'Разверну на вашем сервере ИИ-инженера, который пишет код, фиксит баги и деплоит задачи.' },
  { cat: 'agents', catName: 'Агенты и доступ', code: 'HERMES', badge: 'Мульти-агент', title: 'Оркестратор команды AI-агентов (Hermes)', hook: 'Связка из нескольких агентов: один ищет данные, второй пишет код, третий проверяет результат.' },
  { cat: 'agents', catName: 'Агенты и доступ', code: 'ROUTER', badge: 'Экономия', title: 'Единый AI-шлюз через OpenRouter', hook: 'Умная маршрутизация запросов: простые задачи идут в дешёвые модели, сложные — в топовые.' },
  { cat: 'agents', catName: 'Агенты и доступ', code: 'N8N', badge: 'Сценарии', title: 'Связка всех сервисов компании через n8n', hook: 'Объединяю почту, Telegram, Google Таблицы, CRM и нейросети в единый конвейер.' },
  { cat: 'agents', catName: 'Агенты и доступ', code: 'QWEN', badge: 'Fine-Tune', title: 'Дообучение Qwen 3.5 под специфику бизнеса', hook: 'Обучаю компактную модель вашему стилю и терминологии — работает быстро и на вашем сервере.' },
  { cat: 'agents', catName: 'Агенты и доступ', code: 'LOCAL', badge: 'Приватность', title: 'Локальные нейросети без утечки данных', hook: 'Разворачиваю модели в закрытом контуре компании — ни один байт не уходит наружу.' },
  { cat: 'agents', catName: 'Агенты и доступ', code: 'HR', badge: 'Онбординг', title: 'AI-наставник для новых сотрудников', hook: 'Обучает новичков по регламентам компании, принимает экзамены и разгружает руководителей.' },
  { cat: 'agents', catName: 'Агенты и доступ', code: 'API', badge: 'Интеграция', title: 'Разработка быстрых REST API и ботов', hook: 'Пишу надёжные бэкенды на Python/FastAPI, которые выдерживают высокие нагрузки.' },
  { cat: 'agents', catName: 'Агенты и доступ', code: 'TEAM', badge: 'Воркшоп', title: 'Практическое обучение сотрудников работе с ИИ', hook: 'Научу ваш штат использовать GPT, Claude и Gemini в ежедневной работе с реальным ростом КПД.' },

  // BigData и аналитика
  { cat: 'data', catName: 'BigData и аналитика', code: 'CH', badge: 'ClickHouse', title: 'Сквозная аналитика на ClickHouse', hook: 'Собираю миллионы событий из рекламы, сайта и CRM в сверхбыструю базу без тормозов.' },
  { cat: 'data', catName: 'BigData и аналитика', code: 'BQ', badge: 'BigQuery', title: 'Хранилище данных и отчёты в BigQuery', hook: 'Прозрачная картинка по выручке, когортам и окупаемости каждого рекламного канала.' },
  { cat: 'data', catName: 'BigData и аналитика', code: 'CHAT-BI', badge: 'Агент-аналитик', title: 'Агент-аналитик в вашем Telegram', hook: 'Спросите в чате «какая прибыль за вчера по Директу?» — агент сам напишет SQL и пришлёт ответ.' },
  { cat: 'data', catName: 'BigData и аналитика', code: 'LTV', badge: 'Прогноз', title: 'Прогноз окупаемости клиентов (LTV)', hook: 'Модель на 7-й день предсказывает, сколько денег принесёт клиент через полгода.' },
  { cat: 'data', catName: 'BigData и аналитика', code: 'APP', badge: 'Mobile', title: 'Аналитика и монетизация мобильных приложений', hook: 'Интеграция App Store, RevenueCat, Firebase и когортный анализ подписок.' },
  { cat: 'data', catName: 'BigData и аналитика', code: 'PARSE', badge: 'Мониторинг', title: 'Парсинг цен и ассортимента конкурентов', hook: 'Ежедневный мониторинг рынка с автоматическим пересчётом ваших цен для максимизации маржи.' },
  { cat: 'data', catName: 'BigData и аналитика', code: 'DASH', badge: 'Metabase', title: 'Дашборд собственника в реальном времени', hook: 'Все ключевые метрики бизнеса на одном экране телефона — выручка, маржа, лиды и остатки.' },
  { cat: 'data', catName: 'BigData и аналитика', code: 'ALERT', badge: 'Алерты', title: 'Умные уведомления об аномалиях', hook: 'Мгновенно сообщит в Telegram, если упала конверсия сайта, отвалилась оплата или выросла цена лида.' },
  { cat: 'data', catName: 'BigData и аналитика', code: 'UNIT', badge: 'Юнит-эк', title: 'Авторасчёт юнит-экономики по товарам', hook: 'Учитывает закупочную цену, логистику, комиссии и рекламу — показывает реальную чистую прибыль.' },
  { cat: 'data', catName: 'BigData и аналитика', code: 'CLEAN', badge: 'Дедупликация', title: 'Очистка и обогащение клиентской базы', hook: 'Находит дубли, обновляет контакты и сегментирует базу для повторных продаж.' }
];

const grid = document.getElementById('catalogGrid');
const searchInput = document.getElementById('catalogSearch');
const pills = document.querySelectorAll('.pill');

let currentFilter = 'all';
let currentQuery = '';

function renderCatalog() {
  const q = currentQuery.trim().toLowerCase();
  const filtered = CASES.filter(item => {
    const matchCat = currentFilter === 'all' || item.cat === currentFilter;
    const matchText = !q ||
      item.title.toLowerCase().includes(q) ||
      item.hook.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q) ||
      item.badge.toLowerCase().includes(q) ||
      item.catName.toLowerCase().includes(q);
    return matchCat && matchText;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 36px; color: #9aa4bc;">Ничего не найдено по запросу «${currentQuery}». Напишите мне — решим нестандартную задачу.</div>`;
    return;
  }

  grid.innerHTML = filtered.map((item, idx) => {
    const p = PALETTES[idx % PALETTES.length];
    const styleVars = `--g1:${p.g1}; --g2:${p.g2}; --gb:${p.gb}; --t1:${p.t1}; --t2:${p.t2};`;
    return `
      <article class="case-card" style="${styleVars}" data-title="${item.title.replace(/"/g, '&quot;')}">
        <div class="case-thumb">
          <span class="thumb-code">${item.code}</span>
          <span class="thumb-badge">${item.badge}</span>
        </div>
        <div class="case-body">
          <div class="case-top">
            <span class="case-cat">${item.catName}</span>
            <span class="case-arrow">Внедрить →</span>
          </div>
          <h3 class="case-title">${item.title}</h3>
          <p class="case-hook">${item.hook}</p>
        </div>
      </article>
    `;
  }).join('');

  document.querySelectorAll('.case-card').forEach(card => {
    card.addEventListener('click', () => {
      const title = card.getAttribute('data-title');
      const taskField = document.getElementById('taskInput');
      taskField.value = `Интересует внедрение: «${title}». Подскажите, как запустим под ключ?`;
      document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => taskField.focus(), 500);
    });
  });
}

pills.forEach(pill => {
  pill.addEventListener('click', () => {
    pills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    currentFilter = pill.getAttribute('data-filter');
    renderCatalog();
  });
});

searchInput.addEventListener('input', (e) => {
  currentQuery = e.target.value;
  renderCatalog();
});

const quickForm = document.getElementById('quickForm');
quickForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const task = document.getElementById('taskInput').value.trim();
  const contact = document.getElementById('contactInput').value.trim();
  const message = `Привет, Алексей!%0AЗадача: ${encodeURIComponent(task)}%0AМой контакт: ${encodeURIComponent(contact)}`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(`Привет, Алексей!
Задача: ${task}
Мой контакт: ${contact}`).catch(() => {});
  }
  window.open(`https://t.me/+79606259557?text=${message}`, '_blank', 'noopener');
});

renderCatalog();
