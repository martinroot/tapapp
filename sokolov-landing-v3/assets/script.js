const CASES = [
  // AI-агенты и LLM (10)
  { cat: 'ai', icon: '🤖', title: 'AI-продажник в Telegram 24/7', hook: 'Отвечает за 3 секунды по прайсу и закрывает в оплату без менеджера.', stack: 'GPT / OpenRouter' },
  { cat: 'ai', icon: '💻', title: 'Claude Code на вашем VDS', hook: 'Автономный AI-программист на сервере: пишет фичи, фиксит баги, деплоит.', stack: 'Claude Code / Linux' },
  { cat: 'ai', icon: '🧠', title: 'Hermes мультиагентный офис', hook: 'Команда ИИ-воркеров с общей памятью и распределением задач.', stack: 'Hermes / Python' },
  { cat: 'ai', icon: '🎯', title: 'Fine-Tune Qwen 3.5 под ваш бизнес', hook: 'Своя нейросеть под стиль компании без цензуры и оплаты за токены.', stack: 'Qwen 3.5 / LoRA / GPU' },
  { cat: 'ai', icon: '📚', title: 'RAG-база знаний по 10 000 регламентам', hook: 'Сотрудник спрашивает в чате — бот дает точный ответ со ссылкой на документ.', stack: 'SQLite FTS5 / RAG' },
  { cat: 'ai', icon: '🔀', title: 'Умный шлюз OpenRouter с кэшем', hook: 'Снижает чек за нейросети в 3 раза за счет роутинга моделей под задачу.', stack: 'OpenRouter / FastAPI' },
  { cat: 'ai', icon: '🎙️', title: 'ИИ-контроль качества звонков (ОКК)', hook: 'Расшифровывает 100% звонков и шлет в Telegram косяки менеджеров.', stack: 'Whisper / Gemini' },
  { cat: 'ai', icon: '⚖️', title: 'ИИ-юрист для проверки договоров', hook: 'Подсвечивает скрытые риски и штрафы в договоре за 15 секунд.', stack: 'Claude / GPT' },
  { cat: 'ai', icon: '🧑‍💼', title: 'HR-бот для скрининга резюме', hook: 'Отбирает топ-5 кандидатов из 300 откликов и проводит первичное интервью.', stack: 'LLM / Telegram API' },
  { cat: 'ai', icon: '🛡️', title: 'Приватный LLM в контуре компании', hook: 'Данные не утекают в облако — модели крутятся на вашем железе.', stack: 'vLLM / Docker' },

  // 1С, CRM и сайты (10)
  { cat: '1c', icon: '📦', title: 'Автовыгрузка 1С → Сайт и Маркеты', hook: 'Цены и остатки обновляются сами каждые 5 минут без участия контентщика.', stack: '1С / REST API' },
  { cat: '1c', icon: '🧹', title: 'AI-нормализация прайсов поставщиков', hook: 'Приводит кривые Excel-прайсы к единому виду и грузит в 1С.', stack: 'Python / 1С / GPT' },
  { cat: '1c', icon: '⚡', title: 'Битрикс24 / AmoCRM на автопилоте', hook: 'Бот сам заполняет карточки сделок, ставит задачи и пинает за просрочку.', stack: 'Битрикс / Webhook' },
  { cat: '1c', icon: '🚀', title: 'Быстрый сайт или лендинг под ключ', hook: 'Чистый код без тормозов конструкторов с высокой конверсией в заявку.', stack: 'HTML / JS / FastAPI' },
  { cat: '1c', icon: '🧬', title: 'Точная копия лендинга конкурента', hook: 'Перенос, очистка от чужих трекеров, рерайт текстов и подключение вашей CRM.', stack: 'HTML / AI Rewrite' },
  { cat: '1c', icon: '🛒', title: 'Автоответы на отзывы WB и Ozon', hook: 'Умные ответы с учетом SEO-ключей, повышающие рейтинг карточки.', stack: 'MP API / LLM' },
  { cat: '1c', icon: '💳', title: 'Прием крипто- и фиат-платежей', hook: 'Самописный платежный шлюз с автовыдачей доступа после оплаты.', stack: 'REST API / Crypto' },
  { cat: '1c', icon: '📱', title: 'Веб- и мобильное приложение (MVP)', hook: 'Запуск рабочего продукта с подписками и аналитикой за 2–3 недели.', stack: 'React / Python / Firebase' },
  { cat: '1c', icon: '🧾', title: 'Автосверка платежей и закрывашек', hook: 'Робот сам разносит банковские выписки по счетам в 1С без ошибок.', stack: '1С / Python' },
  { cat: '1c', icon: '🔌', title: 'Связка любых сервисов через REST API', hook: 'Если у программы нет готовой интеграции — напишу надежный коннектор.', stack: 'Python / FastAPI' },

  // Контент и GPU (8)
  { cat: 'content', icon: '🏭', title: 'Контент-завод для соцсетей на n8n', hook: 'Сам находит инфоповоды, пишет посты, генерит картинки и постит по графику.', stack: 'n8n / Gemini / GPT' },
  { cat: 'content', icon: '🎬', title: 'Потоковая генерация видео WAN 3.0', hook: 'Своя GPU-ферма для создания рекламных роликов без лимитов и цензуры.', stack: 'WAN 3.0 / Vast.ai' },
  { cat: 'content', icon: '🔞', title: 'Adult GenAI фото и видео пайплайны', hook: 'Генерация 18+ контента под ключ с API, биллингом и приватными воркерами.', stack: 'Flux / LoRA / GPU' },
  { cat: 'content', icon: '📈', title: 'SEO-машина на 10 000 статей', hook: 'Массовая генерация экспертных страниц под низкочастотный трафик.', stack: 'Python / LLM / SEO' },
  { cat: 'content', icon: '🌍', title: 'Мультиязычный перевод сайта (i18n)', hook: 'Адаптация лендингов и приложений на 20+ языков за один вечер.', stack: 'GPT / i18n' },
  { cat: 'content', icon: '🎨', title: 'Автогенератор рекламных креативов', hook: 'Штампует десятки баннеров и видео-нарезок для тестов в арбитраже.', stack: 'FFmpeg / Flux / API' },
  { cat: 'content', icon: '🔊', title: 'Озвучка и дубляж видео на лету', hook: 'Клонирование голоса и перевод роликов для выхода на бурж-рынки.', stack: 'TTS / Audio AI' },
  { cat: 'content', icon: '🌐', title: 'Восстановление дроп-доменов из Архива', hook: 'Выкачка сайтов из Wayback Machine + AI-рерайт под SEO-сетки.', stack: 'Python / Archive.org' },

  // Медиабаинг и Ads (12)
  { cat: 'ads', icon: '🔥', title: 'Автозалив и контроль Facebook Ads', hook: 'Автоотключение убыточных адсетов и масштабирование плюсовых связок.', stack: 'FB Graph API / Python' },
  { cat: 'ads', icon: '🎯', title: 'Оптимизация Google Ads по LTV', hook: 'Передача реальной окупаемости обратно в Google для обучения алгоритмов.', stack: 'Google Ads API / BigQuery' },
  { cat: 'ads', icon: '🛡️', title: 'Умный клоакинг и фильтрация ботов', hook: 'Отсекаем модераторов, спай-сервисы и скликивание до показа оффера.', stack: 'TDS / Nginx / Python' },
  { cat: 'ads', icon: '🧭', title: 'Настройка Keitaro / Binom + S2S', hook: 'Безупречный проброс постбеков от партнерки до рекламного кабинета.', stack: 'Keitaro / Binom / API' },
  { cat: 'ads', icon: '🕵️', title: 'Антидетект-ферма и автофарм', hook: 'Автоматизация профилей, прокси и прогрева аккаунтов через API и MCP.', stack: 'Python / REST / MCP' },
  { cat: 'ads', icon: '⚡', title: 'Витрина и ротатор трафика (TDS)', hook: 'Умное распределение кликов по GEO, устройствам и конверсии офферов.', stack: 'Python / ClickHouse' },
  { cat: 'ads', icon: '🧲', title: 'Автогенератор прелендов под оффер', hook: 'Быстрая сборка и A/B-тест прокладок под разные ГЕО и боли аудитории.', stack: 'LLM / HTML / CPA' },
  { cat: 'ads', icon: '🚫', title: 'Антифрод-защита Яндекс.Директ', hook: 'Автоматическая блокировка ботов и мусорных площадок РСЯ в реальном времени.', stack: 'Директ API / Python' },
  { cat: 'ads', icon: '📲', title: 'Трекинг мобильных приложений', hook: 'Связка Adjust / Firebase / RevenueCat для контроля подписочных воронок.', stack: 'Adjust / Firebase' },
  { cat: 'ads', icon: '💸', title: 'CPA-сеть или партнерка под ключ', hook: 'Собственный трекер, кабинеты вебмастеров, холд и автовыплаты.', stack: 'Python / SQL / API' },
  { cat: 'ads', icon: '🔔', title: 'Алерты в Telegram по сливу бюджета', hook: 'Мгновенное уведомление, если упал конверт, отвалился домен или вырос CPA.', stack: 'Telegram Bot / Cron' },
  { cat: 'ads', icon: '🧪', title: 'Парсер спай-сервисов и связок', hook: 'Сбор новых креативов и подходов конкурентов с автоанализом через ИИ.', stack: 'Python / Gemini' },

  // BigData и аналитика (10)
  { cat: 'data', icon: '⚡', title: 'Хранилище ClickHouse под миллионы событий', hook: 'Мгновенные отчеты по кликам, лидам и продажам без тормозов.', stack: 'ClickHouse / SQL' },
  { cat: 'data', icon: '📊', title: 'Сквозная аналитика в Google BigQuery', hook: 'Сводим расходы из всех рекламных кабинетов с реальной выручкой из CRM.', stack: 'BigQuery / Python' },
  { cat: 'data', icon: '💬', title: 'Агент-аналитик прямо в Telegram', hook: 'Пишешь текстом «какой ROI по Facebook за вчера?» — бот сам пишет SQL и дает ответ.', stack: 'LLM / ClickHouse / SQL' },
  { cat: 'data', icon: '🔮', title: 'Прогноз LTV на 180 дней по первым 7 дням', hook: 'ML-модель предсказывает, окупится ли когорта пользователей через полгода.', stack: 'BigQuery ML / Python' },
  { cat: 'data', icon: '📉', title: 'Дашборды руководителя в Metabase', hook: 'Вся пульсация бизнеса на одном экране: выручка, маржа, CAC, когорты.', stack: 'Metabase / SQL' },
  { cat: 'data', icon: '👥', title: 'RFM и когортная сегментация базы', hook: 'Находим клиентов на грани оттока и запускаем автовозврат.', stack: 'Python / PostgreSQL' },
  { cat: 'data', icon: '🕷️', title: 'Промышленный парсинг конкурентов', hook: 'Ежедневный сбор цен, ассортимента и акций с любых защищенных сайтов.', stack: 'Python / Playwright' },
  { cat: 'data', icon: '🧭', title: 'Self-hosted веб-аналитика без лимитов', hook: 'Своя замена Яндекс.Метрике и GA4 на вашем сервере с полным контролем данных.', stack: 'ClickHouse / Docker' },
  { cat: 'data', icon: '🧮', title: 'Автоматический P&L и юнит-экономика', hook: 'Ежедневный расчет чистой прибыли с учетом комиссий, налогов и возвратов.', stack: 'Python / Google Sheets' },
  { cat: 'data', icon: '🚨', title: 'Детектор аномалий в продажах', hook: 'Нейросеть замечает просадку конверсии раньше, чем вы потеряете дневной бюджет.', stack: 'Python / ML / TG' }
];

const PALETTES = {
  ai: { from: 'rgba(56, 189, 248, 0.16)', border: 'rgba(56, 189, 248, 0.55)' },
  '1c': { from: 'rgba(251, 191, 36, 0.15)', border: 'rgba(251, 191, 36, 0.5)' },
  content: { from: 'rgba(232, 121, 249, 0.15)', border: 'rgba(232, 121, 249, 0.5)' },
  ads: { from: 'rgba(244, 63, 94, 0.16)', border: 'rgba(244, 63, 94, 0.5)' },
  data: { from: 'rgba(52, 211, 153, 0.15)', border: 'rgba(52, 211, 153, 0.5)' }
};

const grid = document.getElementById('cardsGrid');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');

let activeFilter = 'all';

function renderCards() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = CASES.filter((item) => {
    const matchCat = activeFilter === 'all' || item.cat === activeFilter;
    const matchText =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.hook.toLowerCase().includes(query) ||
      item.stack.toLowerCase().includes(query);
    return matchCat && matchText;
  });

  grid.innerHTML = filtered
    .map((item) => {
      const idx = CASES.indexOf(item) + 1;
      const num = String(idx).padStart(2, '0');
      const pal = PALETTES[item.cat];
      return `
        <article class="case-card" style="--g-from: ${pal.from}; --g-border: ${pal.border};">
          <div>
            <div class="case-card__top">
              <span class="case-icon">${item.icon}</span>
              <span class="case-num">#${num}</span>
            </div>
            <h3 style="margin-top: 10px;">${item.title}</h3>
            <p>${item.hook}</p>
          </div>
          <div class="case-card__foot">
            <span class="case-stack">${item.stack}</span>
            <button type="button" class="case-ask" data-title="${item.title.replace(/"/g, '&quot;')}">Обсудить →</button>
          </div>
        </article>
      `;
    })
    .join('');
}

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderCards();
  });
});

searchInput.addEventListener('input', renderCards);

grid.addEventListener('click', (e) => {
  const btn = e.target.closest('.case-ask');
  if (!btn) return;
  const topicInput = document.getElementById('taskTopic');
  topicInput.value = btn.dataset.title;
  document.getElementById('discuss').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => topicInput.focus(), 400);
});

const taskForm = document.getElementById('taskForm');
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const topic = document.getElementById('taskTopic').value.trim();
  const contact = document.getElementById('taskContact').value.trim();
  const details = document.getElementById('taskDetails').value.trim();

  const message = [
    'Привет, Алексей! Хочу обсудить задачу:',
    `• Задача: ${topic}`,
    `• Контакт: ${contact}`,
    details ? `• Детали: ${details}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  try {
    await navigator.clipboard.writeText(message);
    document.getElementById('formStatus').textContent = 'Заявка скопирована в буфер обмена! Открываю Telegram...';
  } catch (_) {
    document.getElementById('formStatus').textContent = 'Открываю Telegram...';
  }

  window.open('https://t.me/+79606259557', '_blank', 'noopener');
});

renderCards();
