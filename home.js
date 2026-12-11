/**
 * NourishBridge — Home Page Controller
 */
(function () {
  'use strict';

  const { NourishStorage, NourishUI } = window;
  const { escapeHtml, getCategoryImage, renderStatusBadge, formatExpiry, ICONS, showToast } = NourishUI;

  function renderStats() {
    const stats = NourishStorage.getStats();
    const servingsEl = document.getElementById('stat-servings');
    const availableEl = document.getElementById('stat-available');
    const donatedEl = document.getElementById('stat-donated');

    if (servingsEl) servingsEl.textContent = stats.totalServings + '+';
    if (availableEl) availableEl.textContent = String(stats.availableCount);
    if (donatedEl) donatedEl.textContent = String(stats.donatedCount);
  }

  function renderFeaturedDonations() {
    const container = document.getElementById('home-featured-donations');
    if (!container) return;

    const all = NourishStorage.getDonations();
    const available = all.filter((d) => d.status === 'Available').slice(0, 3);
    const items = available.length > 0 ? available : all.slice(0, 3);

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>No food donations posted yet</h3>
          <p>Be the first donor to post surplus food for nearby NGOs.</p>
          <a href="donor-dashboard.html" class="btn btn-primary">Add Food Donation</a>
        </div>
      `;
      return;
    }

    container.innerHTML = items
      .map((item) => {
        const exp = formatExpiry(item.expiryTime);
        const imgSrc = getCategoryImage(item.category);
        const actionBtn =
          item.status === 'Available'
            ? `<button type="button" class="btn btn-primary btn-sm home-request-btn" data-id="${escapeHtml(
                item.id
              )}">Request Food</button>`
            : `<a href="ngo-dashboard.html" class="btn btn-outline btn-sm">View in NGO Dashboard</a>`;

        return `
          <article class="donation-card">
            <div class="donation-card-media">
              <img src="${imgSrc}" alt="${escapeHtml(item.foodName)}" />
              <div class="badge-status-overlay">${renderStatusBadge(item.status)}</div>
              <span class="badge-category-overlay">${escapeHtml(item.category)} &bull; ${escapeHtml(item.dietary)}</span>
            </div>
            <div class="donation-card-body">
              <div class="donation-card-header">
                <div>
                  <span class="donation-donor">${escapeHtml(item.donorName)} (${escapeHtml(item.donorType)})</span>
                  <h3 class="donation-card-title">${escapeHtml(item.foodName)}</h3>
                </div>
              </div>
              <div class="donation-meta">
                <div class="meta-row">${ICONS.package}<span><strong>Quantity:</strong> ${escapeHtml(
          item.quantity
        )} ${escapeHtml(item.unit)} (~${escapeHtml(item.servingsEstimate)} servings)</span></div>
                <div class="meta-row">${ICONS.mapPin}<span>${escapeHtml(item.location)}</span></div>
                <div class="meta-row">${ICONS.clock}<span class="${exp.urgent ? 'text-green' : ''}" style="${
          exp.urgent ? 'color: var(--red-600); font-weight: 600;' : ''
        }"><strong>Expires:</strong> ${escapeHtml(exp.label)}</span></div>
              </div>
            </div>
            <div class="donation-card-footer">
              ${actionBtn}
              <a href="ngo-dashboard.html" class="btn btn-secondary btn-sm">Details</a>
            </div>
          </article>
        `;
      })
      .join('');

    container.querySelectorAll('.home-request-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const user = NourishStorage.getCurrentUser();
        const ngoName = user && user.role === 'ngo' ? user.name : 'HopeHands Foundation (Quick Request)';
        NourishStorage.requestDonation(id, {
          ngoName,
          pickupEta: 'Within 45 mins',
          ngoNote: 'Requested directly from NourishBridge Home feed.'
        });
        showToast(`Food requested by ${ngoName}! Status updated to Requested.`);
        renderStats();
        renderFeaturedDonations();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    NourishUI.renderNavbar('home');
    NourishUI.renderFooter();
    renderStats();
    renderFeaturedDonations();
  });
})();
