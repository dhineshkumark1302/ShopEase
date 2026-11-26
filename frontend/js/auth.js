document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
  renderFooter();

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  if (loginForm) initLoginPage(loginForm);
  if (registerForm) initRegisterPage(registerForm);
});

function setFieldError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg || '';
  el.classList.toggle('visible', Boolean(msg));
}

function getRedirectTarget(user) {
  const redirect = new URLSearchParams(window.location.search).get('redirect');
  if (redirect && /^[a-zA-Z0-9_-]+\.html/.test(redirect)) {
    return redirect;
  }
  return user?.role === 'admin' ? 'admin.html' : 'index.html';
}

function initLoginPage(form) {
  document.getElementById('fill-customer-btn')?.addEventListener('click', () => {
    document.getElementById('login-email').value = 'customer@shopease.com';
    document.getElementById('login-password').value = 'Customer@123';
  });

  document.getElementById('fill-admin-btn')?.addEventListener('click', () => {
    document.getElementById('login-email').value = 'admin@shopease.com';
    document.getElementById('login-password').value = 'Admin@123';
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const submitBtn = document.getElementById('login-submit-btn');

    setFieldError('login-email-err', '');
    setFieldError('login-password-err', '');
    setFieldError('login-form-err', '');

    let hasError = false;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setFieldError('login-email-err', 'Please enter a valid email address.');
      hasError = true;
    }
    if (!password) {
      setFieldError('login-password-err', 'Password is required.');
      hasError = true;
    }
    if (hasError) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in...';

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      saveSession(data.token, data.user);
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      setTimeout(() => {
        window.location.href = getRedirectTarget(data.user);
      }, 450);
    } catch (error) {
      setFieldError('login-form-err', error.message);
      showToast(error.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign In';
    }
  });
}

function initRegisterPage(form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm').value;
    const submitBtn = document.getElementById('register-submit-btn');

    setFieldError('reg-name-err', '');
    setFieldError('reg-email-err', '');
    setFieldError('reg-password-err', '');
    setFieldError('reg-confirm-err', '');
    setFieldError('reg-form-err', '');

    let hasError = false;
    if (name.length < 2) {
      setFieldError('reg-name-err', 'Full name must be at least 2 characters.');
      hasError = true;
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setFieldError('reg-email-err', 'Please enter a valid email address.');
      hasError = true;
    }
    if (password.length < 6) {
      setFieldError('reg-password-err', 'Password must be at least 6 characters long.');
      hasError = true;
    }
    if (password !== confirmPassword) {
      setFieldError('reg-confirm-err', 'Passwords do not match.');
      hasError = true;
    }
    if (hasError) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating account...';

    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, confirmPassword })
      });

      saveSession(data.token, data.user);
      showToast('Account created successfully!', 'success');
      setTimeout(() => {
        window.location.href = getRedirectTarget(data.user);
      }, 450);
    } catch (error) {
      setFieldError('reg-form-err', error.message);
      showToast(error.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account';
    }
  });
}
