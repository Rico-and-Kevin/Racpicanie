// Регистрация
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('errorMessage');

    const displayName = document.getElementById('displayName').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
      showError('errorMessage', 'Пароли не совпадают');
      return;
    }

    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: { displayName, email, password }
      });
      alert('Регистрация успешна! Проверьте email для подтверждения.');
      window.location.href = 'login.html';
    } catch (err) {
      showError('errorMessage', err.message);
    }
  });
}

// Вход
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  // Проверка параметра confirmed
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('confirmed') === '1') {
    document.getElementById('successMessage').style.display = 'block';
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('errorMessage');

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password }
      });
      window.location.href = 'profile.html';
    } catch (err) {
      showError('errorMessage', err.message);
    }
  });
}

// Восстановление пароля
const forgotForm = document.getElementById('forgotForm');
if (forgotForm) {
  forgotForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('errorMessage');
    document.getElementById('successMessage').style.display = 'none';

    const email = document.getElementById('email').value.trim();

    try {
      await apiRequest('/auth/forgot', {
        method: 'POST',
        body: { email }
      });
      document.getElementById('successMessage').style.display = 'block';
    } catch (err) {
      showError('errorMessage', err.message);
    }
  });
}

// Сброс пароля
const resetForm = document.getElementById('resetForm');
if (resetForm) {
  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('errorMessage');

    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (!token) {
      showError('errorMessage', 'Неверная ссылка');
      return;
    }

    if (password !== confirmPassword) {
      showError('errorMessage', 'Пароли не совпадают');
      return;
    }

    try {
      await apiRequest('/auth/reset', {
        method: 'POST',
        body: { token, newPassword: password }
      });
      alert('Пароль изменён! Теперь вы можете войти.');
      window.location.href = 'login.html';
    } catch (err) {
      showError('errorMessage', err.message);
    }
  });
}

// Подтверждение email
const statusMessage = document.getElementById('statusMessage');
if (statusMessage) {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');

  if (token) {
    window.location.href = `${API_URL}/auth/confirm?token=${token}`;
  } else {
    statusMessage.textContent = 'Неверная ссылка';
  }
}
