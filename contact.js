/**
 * NourishBridge — Contact Us Page Controller
 */
(function () {
  'use strict';

  const { NourishStorage, NourishUI } = window;
  const { escapeHtml, formatRelativeTime, showToast } = NourishUI;

  function renderMessages() {
    const wrap = document.getElementById('recent-messages-wrap');
    if (!wrap) return;
    const msgs = NourishStorage.getContactMessages();
    if (msgs.length === 0) {
      wrap.innerHTML = '';
      return;
    }

    wrap.innerHTML = `
      <h4 style="font-size: 0.9rem; color: var(--slate-700); margin-top: 8px;">Your Saved Inquiries (${msgs.length})</h4>
      ${msgs
        .slice(0, 4)
        .map(
          (m) => `
          <div class="message-item">
            <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:4px;">
              <strong>${escapeHtml(m.subject)}</strong>
              <span class="text-muted" style="font-size:0.78rem;">${escapeHtml(formatRelativeTime(m.createdAt))}</span>
            </div>
            <div style="color:var(--slate-600);">${escapeHtml(m.message)}</div>
            <div style="font-size:0.78rem; color:var(--green-800); margin-top:4px;">
              From ${escapeHtml(m.name)} (${escapeHtml(m.role)}) &bull; ${escapeHtml(m.email)}
            </div>
          </div>
        `
        )
        .join('')}
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    NourishUI.renderNavbar('contact');
    NourishUI.renderFooter();
    renderMessages();

    // Prefill if user is signed in
    const user = NourishStorage.getCurrentUser();
    if (user) {
      document.getElementById('contact-name').value = user.name || '';
      document.getElementById('contact-email').value = user.email || '';
    }

    // FAQ accordion
    document.querySelectorAll('#faq-list .faq-question').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        item.classList.toggle('open');
      });
    });

    // Contact form submit
    document.getElementById('contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const role = document.getElementById('contact-role').value;
      const subject = document.getElementById('contact-subject').value.trim();
      const message = document.getElementById('contact-message').value.trim();

      if (!name || !email || !subject || !message) {
        showToast('Please fill out all required fields.', 'error');
        return;
      }

      NourishStorage.saveContactMessage({ name, email, role, subject, message });
      showToast('Thank you! Your message has been sent and saved.');
      document.getElementById('contact-subject').value = '';
      document.getElementById('contact-message').value = '';
      renderMessages();
    });
  });
})();
