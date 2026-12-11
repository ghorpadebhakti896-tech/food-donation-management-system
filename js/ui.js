/**
 * NourishBridge — Shared UI Components, Navigation, Toasts & Formatters
 */
(function (global) {
  'use strict';

  const ICONS = {
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    mapPin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    package: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16.5 9.4-9-5.19"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCategoryImage(category) {
    const cat = String(category || '').toLowerCase();
    if (cat.includes('bakery') || cat.includes('fruit') || cat.includes('produce') || cat.includes('vegetable')) {
      return 'assets/images/food-produce.jpg';
    }
    if (cat.includes('packaged') || cat.includes('dairy')) {
      return 'assets/images/hero-community.jpg';
    }
    return 'assets/images/food-meals.jpg';
  }

  function renderStatusBadge(status) {
    const s = String(status || 'Available');
    let cls = 'badge-available';
    if (s === 'Requested') cls = 'badge-requested';
    else if (s === 'Donated') cls = 'badge-donated';
    return `<span class="badge ${cls}"><span class="badge-dot"></span>${escapeHtml(s)}</span>`;
  }

  function formatExpiry(expiryIso) {
    if (!expiryIso) return { label: 'No expiry set', formatted: '—', urgent: false, expired: false };
    const dt = new Date(expiryIso);
    if (Number.isNaN(dt.getTime())) {
      return { label: String(expiryIso), formatted: String(expiryIso), urgent: false, expired: false };
    }
    const diffMs = dt.getTime() - Date.now();
    const formatted = dt.toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    if (diffMs <= 0) {
      return { label: 'Expired (' + formatted + ')', formatted, urgent: true, expired: true };
    }
    const totalMins = Math.floor(diffMs / 60000);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    let remaining = '';
    if (hrs >= 24) {
      const days = Math.floor(hrs / 24);
      const remHrs = hrs % 24;
      remaining = `${days}d ${remHrs}h left`;
    } else if (hrs > 0) {
      remaining = `${hrs}h ${mins}m left`;
    } else {
      remaining = `${mins}m left`;
    }
    return {
      label: `${remaining} (${formatted})`,
      formatted,
      remaining,
      urgent: totalMins <= 240,
      expired: false
    };
  }

  function formatRelativeTime(iso) {
    if (!iso) return '';
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '';
    const mins = Math.max(1, Math.floor((Date.now() - dt.getTime()) / 60000));
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  function showToast(message, type) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast' + (type === 'error' ? ' toast-error' : type === 'info' ? ' toast-info' : '');
    toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  function renderNavbar(activePage) {
    const header = document.getElementById('site-navbar');
    if (!header) return;

    const user = global.NourishStorage.getCurrentUser();
    const links = [
      { id: 'home', label: 'Home', href: 'index.html' },
      { id: 'donor', label: 'Donor Dashboard', href: 'donor-dashboard.html' },
      { id: 'ngo', label: 'NGO Dashboard', href: 'ngo-dashboard.html' },
      { id: 'about', label: 'About Us', href: 'about.html' },
      { id: 'contact', label: 'Contact Us', href: 'contact.html' }
    ];

    const navListHtml = links
      .map(
        (l) =>
          `<li><a class="nav-link ${activePage === l.id ? 'active' : ''}" href="${l.href}">${escapeHtml(
            l.label
          )}</a></li>`
      )
      .join('');

    const authHtml = user
      ? `
        <div class="user-pill" title="${escapeHtml(user.email)}">
          <span class="user-pill-role">${escapeHtml(user.role)}</span>
          <span>${escapeHtml(user.name)}</span>
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="nav-logout-btn">Logout</button>
      `
      : `
        <a href="auth.html" class="btn btn-outline btn-sm">Login</a>
        <a href="auth.html?tab=register" class="btn btn-primary btn-sm">Register</a>
      `;

    const mobileAuthHtml = user
      ? `
        <div class="user-pill">
          <span class="user-pill-role">${escapeHtml(user.role)}</span>
          <span>${escapeHtml(user.name)}</span>
        </div>
        <button type="button" class="btn btn-outline" id="mobile-logout-btn">Logout</button>
      `
      : `
        <a href="auth.html" class="btn btn-outline">Login</a>
        <a href="auth.html?tab=register" class="btn btn-primary">Register Account</a>
      `;

    header.className = 'navbar';
    header.innerHTML = `
      <div class="container nav-inner">
        <a href="index.html" class="brand" aria-label="NourishBridge Home">
          <span class="brand-icon">${ICONS.leaf}</span>
          <span>Nourish<span>Bridge</span></span>
        </a>
        <ul class="nav-links">${navListHtml}</ul>
        <div class="nav-actions">${authHtml}</div>
        <button type="button" class="nav-toggle" id="nav-toggle-btn" aria-label="Toggle Menu" aria-expanded="false">
          ${ICONS.menu}
        </button>
      </div>
      <div class="mobile-menu" id="mobile-menu">
        <ul class="mobile-nav-list">${navListHtml}</ul>
        <div class="mobile-nav-actions">${mobileAuthHtml}</div>
      </div>
    `;

    const toggleBtn = document.getElementById('nav-toggle-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (toggleBtn && mobileMenu) {
      toggleBtn.addEventListener('click', () => {
        const open = mobileMenu.classList.toggle('open');
        toggleBtn.setAttribute('aria-expanded', String(open));
        toggleBtn.innerHTML = open ? ICONS.close : ICONS.menu;
      });
    }

    const handleLogout = () => {
      global.NourishStorage.logoutUser();
      showToast('You have been signed out.');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 450);
    };

    const logoutBtn = document.getElementById('nav-logout-btn');
    const mobileLogoutBtn = document.getElementById('mobile-logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    if (mobileLogoutBtn) mobileLogoutBtn.addEventListener('click', handleLogout);
  }

  function renderFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    footer.className = 'footer';
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="brand footer-brand">
              <span class="brand-icon">${ICONS.leaf}</span>
              <span>Nourish<span>Bridge</span></span>
            </a>
            <p style="font-size: 0.92rem; max-width: 320px; color: var(--slate-400);">
              Connecting hotels, restaurants, hostels, and individuals with verified NGOs to rescue surplus food and nourish communities.
            </p>
          </div>
          <div>
            <h4>Platform</h4>
            <ul class="footer-links">
              <li><a href="index.html">Home</a></li>
              <li><a href="donor-dashboard.html">Donor Dashboard</a></li>
              <li><a href="ngo-dashboard.html">NGO Dashboard</a></li>
              <li><a href="auth.html">Login &amp; Register</a></li>
            </ul>
          </div>
          <div>
            <h4>Organization</h4>
            <ul class="footer-links">
              <li><a href="about.html">About Us</a></li>
              <li><a href="contact.html">Contact Us</a></li>
              <li><a href="donor-dashboard.html#add-donation">Donate Food Now</a></li>
              <li><a href="ngo-dashboard.html">Request Surplus Food</a></li>
            </ul>
          </div>
          <div>
            <h4>24/7 Rescue Desk</h4>
            <ul class="footer-links">
              <li>Helpline: +1 (800) 555-FOOD</li>
              <li>Email: rescue@nourishbridge.org</li>
              <li>450 Greenway Commons, Suite 210</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; ${new Date().getFullYear()} NourishBridge Food Donation Management System.</span>
          <span>Zero Food Waste &bull; LocalStorage Live Demo</span>
        </div>
      </div>
    `;
  }

  global.NourishUI = {
    ICONS,
    escapeHtml,
    getCategoryImage,
    renderStatusBadge,
    formatExpiry,
    formatRelativeTime,
    showToast,
    renderNavbar,
    renderFooter
  };
})(window);
