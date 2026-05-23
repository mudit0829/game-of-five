const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');
const errorMessage = document.getElementById('errorMessage');
const rememberMeCheckbox = document.getElementById('rememberMe');

const loginButton = loginForm.querySelector('.login-button');
const buttonTextEl = loginButton.querySelector('.button-text');

const memoryStore = {};

function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (e) {
    return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
  }
}

function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (e) {
    memoryStore[key] = String(value);
  }
}

function safeStorageRemove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (e) {
    delete memoryStore[key];
  }
}

togglePassword.addEventListener('click', () => {
  const newType = passwordInput.type === 'password' ? 'text' : 'password';
  passwordInput.type = newType;
  togglePassword.classList.toggle('active');
});

function showError(msg) {
  if (!errorMessage) return;
  errorMessage.textContent = msg || 'Something went wrong';
  errorMessage.classList.add('show');
  setTimeout(() => {
    errorMessage.classList.remove('show');
  }, 4000);
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const rememberMe = rememberMeCheckbox.checked;

  if (!username || !password) {
    showError('Please fill in both fields.');
    return;
  }

  loginButton.disabled = true;
  buttonTextEl.textContent = 'Logging in...';

  try {
    const response = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        password,
        remember_me: rememberMe,
      }),
    });

    const data = await response.json();

    if (response.ok && data.success) {
      if (rememberMe) {
        safeStorageSet('username', username);
      } else {
        safeStorageRemove('username');
      }

      if (data.user_id !== undefined && data.user_id !== null) {
        safeStorageSet('user_id', data.user_id);
      }

      if (data.token) {
        safeStorageSet('token', data.token);
      }

      window.location.href = data.redirect || '/home';
    } else {
      showError(data.message || 'Invalid username or password');
    }
  } catch (err) {
    console.error('Login error', err);
    showError('Connection error. Please try again.');
  } finally {
    loginButton.disabled = false;
    buttonTextEl.textContent = 'Login';
  }
});

window.addEventListener('DOMContentLoaded', () => {
  const saved = safeStorageGet('username');
  if (saved) {
    usernameInput.value = saved;
    rememberMeCheckbox.checked = true;
  }
});
