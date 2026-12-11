/**
 * NourishBridge — NGO Dashboard Controller
 */
(function () {
  'use strict';

  const { NourishStorage, NourishUI } = window;
  const { escapeHtml, getCategoryImage, renderStatusBadge, formatExpiry, formatRelativeTime, showToast, ICONS } = NourishUI;

  let activeStatus = 'All';
  let searchQuery = '';
  let categoryFilter = 'All';
  let dietaryFilter = 'All';
  let sortMode = 'expiry';

  function renderContextBar() {
    const bar = document.getElementById('ngo-context-bar');
    if (!bar) return;
    const user = NourishStorage.getCurrentUser();

    if (user && user.role === 'ngo') {
      bar.innerHTML = `
        <div class="context-bar-info">
          <span class="badge badge-available">NGO Verified</span>
          <span>Signed in as <strong>${escapeHtml(user.name)}</strong> (${escapeHtml(user.donorType || 'NGO')})</span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a href="donor-dashboard.html" class="btn btn-outline btn-sm">View Donor Portal</a>
        </div>
      `;
    } else if (user && user.role === 'donor') {
      bar.innerHTML = `
        <div class="context-bar-info">
          <span class="badge badge-tag">Donor Session</span>
          <span>Signed in as Donor <strong>${escapeHtml(user.name)}</strong>. Switch to an NGO account to request food as an organization.</span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="switch-demo-ngo-btn">Switch to Demo NGO (HopeHands)</button>
          <a href="donor-dashboard.html" class="btn btn-outline btn-sm">Back to Donor Dashboard</a>
        </div>
      `;
    } else {
      bar.innerHTML = `
        <div class="context-bar-info">
          <span class="badge badge-tag">NGO Preview</span>
          <span>Browse all donations and click <strong>Request Food</strong>, or sign in as a verified NGO.</span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="switch-demo-ngo-btn">1-Click Demo NGO Login</button>
          <a href="auth.html" class="btn btn-outline btn-sm">Login / Register</a>
        </div>
      `;
    }

    const switchBtn = document.getElementById('switch-demo-ngo-btn');
    if (switchBtn) {
      switchBtn.addEventListener('click', () => {
        const ngo = NourishStorage.loginDemoUser('user-ngo-1');
        if (ngo) {
          showToast(`Signed in as ${ngo.name}`);
          NourishUI.renderNavbar('ngo');
          renderAll();
        }
      });
    }
  }

  function renderKPIs() {
    const stats = NourishStorage.getStats();
    document.getElementById('ngo-kpi-available').textContent = String(stats.availableCount);
    document.getElementById('ngo-kpi-servings').textContent = String(stats.availableServings);
    document.getElementById('ngo-kpi-requested').textContent = String(stats.requestedCount);
    document.getElementById('ngo-kpi-donated').textContent = String(stats.donatedCount);
  }

  function getFilteredDonations() {
    const q = searchQuery.toLowerCase();
    const list = NourishStorage.getDonations().filter((item) => {
      const statusOk = activeStatus === 'All' || item.status === activeStatus;
      const catOk = categoryFilter === 'All' || item.category === categoryFilter;
      const dietOk = dietaryFilter === 'All' || item.dietary === dietaryFilter;
      const searchOk =
        !q ||
        item.foodName.toLowerCase().includes(q) ||
        item.donorName.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.donorType.toLowerCase().includes(q);
      return statusOk && catOk && dietOk && searchOk;
    });

    list.sort((a, b) => {
      if (sortMode === 'quantity') {
        return (Number(b.servingsEstimate) || 0) - (Number(a.servingsEstimate) || 0);
      }
      if (sortMode === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      // Soonest expiry first, keeping Available items prioritized when statuses are mixed
      const statusRank = { Available: 0, Requested: 1, Donated: 2 };
      const rankDiff = (statusRank[a.status] ?? 3) - (statusRank[b.status] ?? 3);
      if (rankDiff !== 0) return rankDiff;
      return new Date(a.expiryTime).getTime() - new Date(b.expiryTime).getTime();
    });

    return list;
  }

  function renderGrid() {
    const grid = document.getElementById('ngo-donations-grid');
    if (!grid) return;

    renderKPIs();
    const items = getFilteredDonations();

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>No food donations match your filters</h3>
          <p>Try selecting "All Statuses" or clearing your search query.</p>
          <button type="button" class="btn btn-outline" id="clear-ngo-filters-btn">Reset Filters</button>
        </div>
      `;
      const resetBtn = document.getElementById('clear-ngo-filters-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          activeStatus = 'All';
          searchQuery = '';
          categoryFilter = 'All';
          dietaryFilter = 'All';
          document.getElementById('ngo-search').value = '';
          document.getElementById('ngo-category-filter').value = 'All';
          document.getElementById('ngo-dietary-filter').value = 'All';
          document.querySelectorAll('#ngo-status-filters .filter-pill').forEach((p) => {
            p.classList.toggle('active', p.getAttribute('data-status') === 'All');
          });
          renderGrid();
        });
      }
      return;
    }

    grid.innerHTML = items
      .map((item) => {
        const exp = formatExpiry(item.expiryTime);
        const imgSrc = getCategoryImage(item.category);

        let statusDetailsHtml = '';
        if (item.status === 'Requested') {
          statusDetailsHtml = `
            <div class="donation-ngo-box">
              <strong>Requested by:</strong> ${escapeHtml(item.requestedBy || 'Partner NGO')}<br />
              <span>ETA: ${escapeHtml(item.pickupEta || 'Soon')}</span>
              ${item.ngoNote ? `<div style="margin-top:4px;">"${escapeHtml(item.ngoNote)}"</div>` : ''}
            </div>
          `;
        } else if (item.status === 'Donated') {
          statusDetailsHtml = `
            <div class="donation-ngo-box donated">
              <strong>Donated to:</strong> ${escapeHtml(item.requestedBy || 'Community Partner')}<br />
              <span>Completed ${escapeHtml(formatRelativeTime(item.donatedAt || item.createdAt))}</span>
            </div>
          `;
        }

        let footerActions = '';
        if (item.status === 'Available') {
          footerActions = `
            <button type="button" class="btn btn-primary btn-sm ngo-request-btn" data-id="${escapeHtml(
              item.id
            )}" style="flex: 1;">
              Request Food
            </button>
          `;
        } else if (item.status === 'Requested') {
          footerActions = `
            <button type="button" class="btn btn-primary btn-sm ngo-complete-btn" data-id="${escapeHtml(
              item.id
            )}" style="flex: 1;">
              Confirm Donated
            </button>
            <button type="button" class="btn btn-amber btn-sm ngo-cancel-btn" data-id="${escapeHtml(item.id)}">
              Cancel Request
            </button>
          `;
        } else {
          footerActions = `
            <button type="button" class="btn btn-outline btn-sm" disabled style="flex: 1;">
              Handover Completed
            </button>
          `;
        }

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
                <div class="meta-row">${ICONS.clock}<span style="${
          exp.urgent ? 'color: var(--red-600); font-weight: 600;' : ''
        }"><strong>Expiry:</strong> ${escapeHtml(exp.label)}</span></div>
                <div class="meta-row">${ICONS.phone}<span><strong>Contact:</strong> ${escapeHtml(
          item.contactPhone || 'Via platform'
        )}</span></div>
              </div>
              ${item.notes ? `<div class="donation-note">${escapeHtml(item.notes)}</div>` : ''}
              ${statusDetailsHtml}
            </div>
            <div class="donation-card-footer">
              ${footerActions}
            </div>
          </article>
        `;
      })
      .join('');

    // Bind Request Food buttons
    grid.querySelectorAll('.ngo-request-btn').forEach((btn) => {
      btn.addEventListener('click', () => openRequestModal(btn.getAttribute('data-id')));
    });

    // Bind Confirm Donated buttons
    grid.querySelectorAll('.ngo-complete-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        NourishStorage.markAsDonated(id);
        showToast('Pickup confirmed! Donation status updated to Donated.');
        renderGrid();
      });
    });

    // Bind Cancel Request buttons
    grid.querySelectorAll('.ngo-cancel-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        NourishStorage.releaseRequest(id);
        showToast('Request cancelled. Food listing is Available again.', 'info');
        renderGrid();
      });
    });
  }

  function openRequestModal(id) {
    const item = NourishStorage.getDonations().find((d) => d.id === id);
    if (!item) return;

    const user = NourishStorage.getCurrentUser();
    document.getElementById('req-donation-id').value = item.id;
    document.getElementById('req-ngo-name').value =
      user && user.role === 'ngo' ? user.name : 'HopeHands Foundation';
    document.getElementById('req-ngo-note').value = '';
    document.getElementById('req-food-summary').innerHTML = `
      <strong>${escapeHtml(item.foodName)}</strong><br />
      <span>Donor: ${escapeHtml(item.donorName)} &bull; Qty: ${escapeHtml(item.quantity)} ${escapeHtml(
      item.unit
    )}</span><br />
      <span>Location: ${escapeHtml(item.location)}</span>
    `;
    document.getElementById('request-modal').classList.add('open');
  }

  function closeRequestModal() {
    document.getElementById('request-modal').classList.remove('open');
  }

  function renderAll() {
    renderContextBar();
    renderGrid();
  }

  document.addEventListener('DOMContentLoaded', () => {
    NourishUI.renderNavbar('ngo');
    NourishUI.renderFooter();
    renderAll();

    // Status pills
    document.querySelectorAll('#ngo-status-filters .filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#ngo-status-filters .filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeStatus = pill.getAttribute('data-status');
        renderGrid();
      });
    });

    // Search & Dropdown filters
    document.getElementById('ngo-search').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderGrid();
    });

    document.getElementById('ngo-category-filter').addEventListener('change', (e) => {
      categoryFilter = e.target.value;
      renderGrid();
    });

    document.getElementById('ngo-dietary-filter').addEventListener('change', (e) => {
      dietaryFilter = e.target.value;
      renderGrid();
    });

    document.getElementById('ngo-sort').addEventListener('change', (e) => {
      sortMode = e.target.value;
      renderGrid();
    });

    // Request modal events
    document.getElementById('close-request-modal').addEventListener('click', closeRequestModal);
    document.getElementById('cancel-request-btn').addEventListener('click', closeRequestModal);
    document.getElementById('request-modal').addEventListener('click', (e) => {
      if (e.target.id === 'request-modal') closeRequestModal();
    });

    document.getElementById('request-food-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('req-donation-id').value;
      const ngoName = document.getElementById('req-ngo-name').value.trim();
      const pickupEta = document.getElementById('req-pickup-eta').value;
      const ngoNote = document.getElementById('req-ngo-note').value.trim();

      if (!ngoName) {
        showToast('Please enter your NGO name.', 'error');
        return;
      }

      NourishStorage.requestDonation(id, { ngoName, pickupEta, ngoNote });
      closeRequestModal();
      showToast(`Food requested successfully by ${ngoName}! Status is now Requested.`);
      renderGrid();
    });
  });
})();
