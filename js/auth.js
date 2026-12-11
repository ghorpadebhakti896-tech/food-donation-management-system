/**
 * NourishBridge — Login & Registration Controller
 */
(function () {
  'use strict';

  const { NourishStorage, NourishUI } = window;
  const { showToast } = NourishUI;

  function redirectByRole(user) {
    if (!user) return;
    window.location.href = user.role === 'ngo' ? 'ngo-dashboard.html' : 'donor-dashboard.html';
  }

  document.addEventListener('DOMContentLoaded', () => {
    NourishUI.renderNavbar('auth');
    NourishUI.renderFooter();

    const tabLoginBtn = document.getElementById('tab-login-btn');
    const tabRegisterBtn = document.getElementById('tab-register-btn');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const errorBox = document.getElementById('auth-error-box');

    const regRoleInput = document.getElementById('reg-role');
    const regTypeSelect = document.getElementById('reg-type');
    const regTypeLabel = document.getElementById('reg-type-label');
    const regNameInput = document.getElementById('reg-name');

    function showError(msg) {
      if (!msg) {
        errorBox.style.display = 'none';
        errorBox.textContent = '';
      } else {
        errorBox.style.display = 'block';
        errorBox.textContent = msg;
      }
    }

    function setTab(tab) {
      showError('');
      const isRegister = tab === 'register';
      tabLoginBtn.classList.toggle('active', !isRegister);
      tabRegisterBtn.classList.toggle('active', isRegister);
      tabLoginBtn.setAttribute('aria-selected', String(!isRegister));
      tabRegisterBtn.setAttribute('aria-selected', String(isRegister));
      loginForm.style.display = isRegister ? 'none' : 'block';
      registerForm.style.display = isRegister ? 'block' : 'none';
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'register') {
      setTab('register');
    }

    tabLoginBtn.addEventListener('click', () => setTab('login'));
    tabRegisterBtn.addEventListener('click', () => setTab('register'));

    // Role selector in registration
    document.querySelectorAll('.role-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.role-option').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        const role = btn.getAttribute('data-role');
        regRoleInput.value = role;

        if (role === 'ngo') {
          regTypeLabel.innerHTML = 'NGO Category <span class="req">*</span>';
          regNameInput.placeholder = 'e.g. HopeHands Relief Foundation';
          regTypeSelect.innerHTML = `
            <option value="Community NGO">Community NGO</option>
            <option value="Food Rescue Network">Food Rescue Network</option>
            <option value="Homeless Shelter">Homeless Shelter</option>
            <option value="Youth &amp; Orphanage Trust">Youth &amp; Orphanage Trust</option>
          `;
        } else {
          regTypeLabel.innerHTML = 'Donor Type <span class="req">*</span>';
          regNameInput.placeholder = 'e.g. Green Garden Hotel';
          regTypeSelect.innerHTML = `
            <option value="Hotel">Hotel</option>
            <option value="Restaurant">Restaurant</option>
            <option value="Hostel">Hostel</option>
            <option value="Individual">Individual</option>
          `;
        }
      });
    });

    // Demo login buttons
    document.querySelectorAll('.demo-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const userId = btn.getAttribute('data-demo-id');
        const user = NourishStorage.loginDemoUser(userId);
        if (user) {
          showToast(`Signed in as ${user.name} (${user.role.toUpperCase()})`);
          setTimeout(() => redirectByRole(user), 400);
        }
      });
    });

    // Login submit
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showError('');
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      const res = NourishStorage.loginUser(email, password);
      if (!res.ok) {
        showError(res.error);
        return;
      }
      showToast(`Welcome back, ${res.user.name}!`);
      setTimeout(() => redirectByRole(res.user), 400);
    });

    // Register submit
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showError('');
      const payload = {
        role: regRoleInput.value,
        name: document.getElementById('reg-name').value.trim(),
        donorType: regTypeSelect.value,
        email: document.getElementById('reg-email').value.trim(),
        phone: document.getElementById('reg-phone').value.trim(),
        location: document.getElementById('reg-location').value.trim(),
        password: document.getElementById('reg-password').value
      };

      if (!payload.name || !payload.email || !payload.location || payload.password.length < 6) {
        showError('Please fill in all required fields with a password of at least 6 characters.');
        return;
      }

      const res = NourishStorage.registerUser(payload);
      if (!res.ok) {
        showError(res.error);
        return;
      }
      showToast(`Account created for ${res.user.name}!`);
      setTimeout(() => redirectByRole(res.user), 450);
    });
  });
})();
