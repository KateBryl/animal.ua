(function () {
  const form = document.querySelector('#auth-form');
  const switcher = document.querySelector('#auth-switch');
  const title = document.querySelector('#auth-title');
  const submit = document.querySelector('#auth-submit');
  const message = document.querySelector('#auth-message');
  const lead = document.querySelector('#account-lead');
  const passwordLabel = document.querySelector('#auth-password-label');
  const passwordInput = document.querySelector('#auth-password');
  const honeypot = document.querySelector('#auth-website');
  const forgotButton = document.querySelector('#auth-forgot');
  let signup = false;
  let forgot = false;
  let signupStartedAt = Date.now();
  function render() {
    title.textContent = forgot ? 'Відновити пароль' : signup ? 'Створити акаунт' : 'Увійти в акаунт';
    submit.textContent = forgot ? 'Надіслати посилання' : signup ? 'Зареєструватися' : 'Увійти';
    switcher.textContent = forgot ? 'Повернутися до входу' : signup ? 'Вже маєте акаунт? Увійти' : 'Ще немає акаунта? Зареєструватися';
    lead.textContent = forgot ? 'Вкажіть email свого акаунта — надішлемо посилання для зміни пароля.' : signup ? 'Вкажіть email — надішлемо посилання для встановлення пароля.' : 'Після входу відкриється ваш профіль власника та тварин.';
    forgotButton.hidden = signup || forgot;
    passwordLabel.hidden = signup || forgot;
    passwordInput.required = !signup && !forgot;
    passwordInput.autocomplete = signup ? 'new-password' : 'current-password';
    passwordInput.value = '';
    message.textContent = '';
  }
  switcher.addEventListener('click', () => { if (forgot) { forgot = false; signup = false; } else signup = !signup; if (signup) signupStartedAt = Date.now(); render(); });
  forgotButton.addEventListener('click', () => { forgot = true; render(); });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submit.disabled = true;
    message.textContent = 'Зачекайте…';
    try {
      const email = document.querySelector('#auth-email').value.trim();
      const result = await AnimalApi.request(forgot ? '/api/auth/forgot-password' : signup ? '/api/auth/signup' : '/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(signup || forgot
          ? { email, website: honeypot.value, startedAt: signupStartedAt }
          : { email, password:passwordInput.value })
      });
      if (forgot) { message.textContent = result.message || 'Перевірте пошту.'; return; }
      if (signup) { message.textContent = result.message || 'Перевірте пошту: посилання для встановлення пароля надіслано.'; return; }
      if (!AnimalApi.saveSession(result, { email })) {
        message.textContent = 'Акаунт створено. Увімкніть вхід без підтвердження email у налаштуваннях Supabase або підтвердьте адресу й увійдіть.';
        return;
      }
      location.href = 'profile.html';
    } catch (error) {
      message.textContent = error.message || 'Не вдалося виконати запит. Перевірте підключення до сервера.';
    } finally {
      submit.disabled = false;
    }
  });
  render();
}());
