document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.service-card');
  const toast = document.getElementById('toast');

  // Подсчет карточек в кнопке "Все решения"
  const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
  if (allBtn) {
    allBtn.textContent = `Все решения (${cards.length})`;
  }

  // Фильтрация каталога
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const cats = card.dataset.cat || '';
        if (filter === 'all' || cats.includes(filter)) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Кнопка "Заказать ->" в карточке подставляет тему в форму и скроллит к ней
  const serviceInput = document.getElementById('serviceInput');
  const hireSection = document.getElementById('hire');
  document.querySelectorAll('.btn-order').forEach(btn => {
    btn.addEventListener('click', () => {
      const serviceName = btn.dataset.service || '';
      if (serviceInput) {
        serviceInput.value = serviceName;
      }
      if (hireSection) {
        hireSection.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => serviceInput && serviceInput.focus(), 400);
      }
    });
  });

  // Копирование контактов
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2400);
  }

  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.copy;
      if (navigator.clipboard && val) {
        navigator.clipboard.writeText(val).then(() => {
          showToast(`Скопировано: ${val}`);
        });
      }
    });
  });

  // Отправка заявки в Telegram с готовым текстом
  const hireForm = document.getElementById('hireForm');
  if (hireForm) {
    hireForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const service = document.getElementById('serviceInput').value.trim();
      const contact = document.getElementById('contactInput').value.trim();
      const details = document.getElementById('detailsInput').value.trim();

      const lines = [
        'Привет, Алексей! Хочу обсудить задачу ($20/час):',
        `• Направление: ${service}`,
        `• Мой контакт: ${contact}`,
        details ? `• Детали: ${details}` : ''
      ].filter(Boolean);

      const text = lines.join('\n');
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      showToast('Текст заявки скопирован! Открываю Telegram...');
      const tgUrl = `https://t.me/+79606259557?text=${encodeURIComponent(text)}`;
      window.open(tgUrl, '_blank', 'noopener');
    });
  }
});
