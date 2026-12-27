(function () {
  const form = document.querySelector('#setup-form');
  const password = document.querySelector('#setup-password');
  const confirmation = document.querySelector('#setup-password-confirm');
  const submit = document.querySelector('#setup-submit');
  const message = document.querySelector('#setup-message');
  const lead = document.querySelector('#setup-lead');
  const params = new URLSearchParams(location.search);
  const token = params.get('token') || '';
  const reset = params.get('reset') === '1';
  if (reset) {
    document.querySelector('#setup-title').textContent = 'Новий пароль';
    lead.textContent = 'Задайте новий пароль. Після збереження увійдіть з ним.';
  }

  history.replaceState(null, '', location.pathname);
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
    lead.textContent = 'Посилання відсутнє або некоректне. Запросіть нове на сторінці входу.';
    form.hidden = true;
    return;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (password.value !== confirmation.value) {
      message.textContent = 'Паролі не збігаються.';
      confirmation.focus();
      return;
    }
    submit.disabled = true;
    message.textContent = 'Зачекайте…';
    try {
      const result = await AnimalApi.request(reset ? '/api/auth/reset-password' : '/api/auth/complete-signup', {
        method: 'POST',
        body: JSON.stringify({ token, password: password.value })
      });
      if (reset) {
        AnimalApi.clearSession();
        form.hidden = true;
        lead.textContent = 'Пароль змінено. Увійдіть з новим паролем.';
        const link = document.createElement('a');
        link.className = 'button button-primary';
        link.href = 'account.html';
        link.textContent = 'Увійти';
        form.after(link);
        return;
      }
      if (!AnimalApi.saveSession(result)) throw new Error('Пароль збережено, але не вдалося увійти. Перейдіть на сторінку входу.');
      location.href = 'profile.html';
    } catch (error) {
      message.textContent = error.message || 'Не вдалося встановити пароль. Спробуйте ще раз.';
      submit.disabled = false;
    }
  });
}());
