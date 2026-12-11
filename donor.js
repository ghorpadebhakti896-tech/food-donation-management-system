/**
 * NourishBridge — Donor Dashboard Controller
 */
(function () {
  'use strict';

  const { NourishStorage, NourishUI } = window;
  const { escapeHtml, renderStatusBadge, formatExpiry, formatRelativeTime, showToast, ICONS } = NourishUI;

  let activeStatus = 'All';
  let activeScope = 'all';
  let searchQuery = '';

  function toLocalInputValue(hoursAhead) {
    const dt = new Date(Date.now() + hoursAhead * 3600 * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    return (
      dt.getFullYear() +
      '-' +
      pad(dt.getMonth() + 1) +
      '-' +
      pad(dt.getDate()) +
      'T' +
      pad(dt.getHours()) +
      ':' +
      pad(dt.getMinutes())
    );
  }

  function renderContextBar() {
    const bar = document.getElementById('donor-context-bar');
    if (!bar) return;
    const user = NourishStorage.getCurrentUser();

    if (user && user.role === 'donor') {
      bar.innerHTML = `
        <div class="context-bar-info">
          <span class="badge badge-available">Donor Active</span>
          <span>Signed in as <strong>${escapeHtml(user.name)}</strong> (${escapeHtml(user.donorType)})</span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a href="ngo-dashboard.html" class="btn btn-outline btn-sm">Preview NGO View</a>
        </div>
      `;
    } else if (user && user.role === 'ngo') {
      bar.innerHTML = `
        <div class="context-bar-info">
          <span class="badge badge-requested">NGO Mode</span>
          <span>You are currently signed in as NGO <strong>${escapeHtml(user.name)}</strong>. Switch to a Donor account to manage personal donations.</span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="switch-demo-donor-btn">Switch to Demo Donor (Grand Emerald Hotel)</button>
          <a href="ngo-dashboard.html" class="btn btn-outline btn-sm">Go to NGO Dashboard</a>
        </div>
      `;
    } else {
      bar.innerHTML = `
        <div class="context-bar-info">
          <span class="badge badge-tag">Guest Mode</span>
          <span>You can post donations directly below, or sign in as a Donor for personalized tracking.</span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="switch-demo-donor-btn">1-Click Demo Donor Login</button>
          <a href="auth.html" class="btn btn-outline btn-sm">Login / Register</a>
        </div>
      `;
    }

    const switchBtn = document.getElementById('switch-demo-donor-btn');
    if (switchBtn) {
      switchBtn.addEventListener('click', () => {
        const donor = NourishStorage.loginDemoUser('user-donor-1');
        if (donor) {
          showToast(`Signed in as ${donor.name}`);
          NourishUI.renderNavbar('donor');
          prefillFormFromUser();
          renderAll();
        }
      });
    }
  }

  function prefillFormFromUser() {
    const user = NourishStorage.getCurrentUser();
    const donorNameEl = document.getElementById('donor-name');
    const donorTypeEl = document.getElementById('donor-type');
    const locationEl = document.getElementById('food-location');

    if (user && user.role === 'donor') {
      if (donorNameEl && !donorNameEl.value) donorNameEl.value = user.name || '';
      if (donorTypeEl && user.donorType) donorTypeEl.value = user.donorType;
      if (locationEl && !locationEl.value && user.location) locationEl.value = user.location;
    }
  }

  function renderKPIs(donations) {
    document.getElementById('kpi-total').textContent = String(donations.length);
    document.getElementById('kpi-available').textContent = String(
      donations.filter((d) => d.status === 'Available').length
    );
    document.getElementById('kpi-requested').textContent = String(
      donations.filter((d) => d.status === 'Requested').length
    );
    document.getElementById('kpi-donated').textContent = String(
      donations.filter((d) => d.status === 'Donated').length
    );
  }

  function getScopedDonations() {
    const all = NourishStorage.getDonations();
    const user = NourishStorage.getCurrentUser();
    if (activeScope === 'mine' && user && user.role === 'donor') {
      return all.filter((d) => d.donorId === user.id || d.donorName === user.name);
    }
    return all;
  }

  function renderDonationsList() {
    const container = document.getElementById('donor-donations-list');
    if (!container) return;

    const scoped = getScopedDonations();
    renderKPIs(scoped);

    const q = searchQuery.toLowerCase();
    const filtered = scoped.filter((item) => {
      const statusOk = activeStatus === 'All' || item.status === activeStatus;
      const searchOk =
        !q ||
        item.foodName.toLowerCase().includes(q) ||
        item.donorName.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return statusOk && searchOk;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No matching donations found</h3>
          <p>Try clearing your filter or add a new food donation using the form.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Food &amp; Donor</th>
              <th>Quantity &amp; Location</th>
              <th>Expiry</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map((item) => {
                const exp = formatExpiry(item.expiryTime);
                const ngoInfo =
                  item.status === 'Requested' && item.requestedBy
                    ? `<div style="margin-top:6px; font-size:0.8rem; color: var(--amber-700);">
                        Requested by <strong>${escapeHtml(item.requestedBy)}</strong>
                        ${item.pickupEta ? ' &bull; ETA: ' + escapeHtml(item.pickupEta) : ''}
                      </div>`
                    : item.status === 'Donated' && item.requestedBy
                    ? `<div style="margin-top:6px; font-size:0.8rem; color: var(--teal-700);">
                        Donated to <strong>${escapeHtml(item.requestedBy)}</strong>
                      </div>`
                    : '';

                const markDonatedBtn =
                  item.status !== 'Donated'
                    ? `<button type="button" class="btn btn-primary btn-sm action-donate" data-id="${escapeHtml(
                        item.id
                      )}">Mark Donated</button>`
                    : '';

                const releaseBtn =
                  item.status === 'Requested'
                    ? `<button type="button" class="btn btn-amber btn-sm action-release" data-id="${escapeHtml(
                        item.id
                      )}">Release</button>`
                    : '';

                return `
                  <tr>
                    <td>
                      <div style="font-weight:700; color:var(--slate-900);">${escapeHtml(item.foodName)}</div>
                      <div style="font-size:0.82rem; color:var(--slate-500);">
                        ${escapeHtml(item.donorName)} (${escapeHtml(item.donorType)}) &bull; ${escapeHtml(
                  item.dietary
                )} &bull; ${escapeHtml(formatRelativeTime(item.createdAt))}
                      </div>
                      ${ngoInfo}
                    </td>
                    <td>
                      <div style="font-weight:600;">${escapeHtml(item.quantity)} ${escapeHtml(item.unit)}</div>
                      <div style="font-size:0.82rem; color:var(--slate-500); max-width:220px;">${escapeHtml(
                        item.location
                      )}</div>
                    </td>
                    <td>
                      <span style="font-size:0.84rem; ${
                        exp.urgent ? 'color: var(--red-600); font-weight: 600;' : 'color: var(--slate-600);'
                      }">${escapeHtml(exp.label)}</span>
                    </td>
                    <td>${renderStatusBadge(item.status)}</td>
                    <td>
                      <div class="table-actions">
                        ${markDonatedBtn}
                        ${releaseBtn}
                        <button type="button" class="btn btn-outline btn-sm action-edit" data-id="${escapeHtml(
                          item.id
                        )}">Edit</button>
                        <button type="button" class="btn btn-danger btn-sm action-delete" data-id="${escapeHtml(
                          item.id
                        )}">Delete</button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    // Bind table actions
    container.querySelectorAll('.action-donate').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        NourishStorage.markAsDonated(id);
        showToast('Donation marked as Donated!');
        renderDonationsList();
      });
    });

    container.querySelectorAll('.action-release').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        NourishStorage.releaseRequest(id);
        showToast('Request released. Donation is Available again.', 'info');
        renderDonationsList();
      });
    });

    container.querySelectorAll('.action-delete').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (window.confirm('Delete this food donation listing?')) {
          NourishStorage.deleteDonation(id);
          showToast('Donation listing removed.', 'info');
          renderDonationsList();
        }
      });
    });

    container.querySelectorAll('.action-edit').forEach((btn) => {
      btn.addEventListener('click', () => openEditModal(btn.getAttribute('data-id')));
    });
  }

  function openEditModal(id) {
    const item = NourishStorage.getDonations().find((d) => d.id === id);
    if (!item) return;

    document.getElementById('edit-id').value = item.id;
    document.getElementById('edit-food-name').value = item.foodName;
    document.getElementById('edit-quantity').value = item.quantity;
    document.getElementById('edit-unit').value = item.unit || 'Meals';
    document.getElementById('edit-location').value = item.location;
    document.getElementById('edit-expiry').value = item.expiryTime || toLocalInputValue(4);
    document.getElementById('edit-notes').value = item.notes || '';

    document.getElementById('edit-modal').classList.add('open');
  }

  function closeEditModal() {
    document.getElementById('edit-modal').classList.remove('open');
  }

  function renderAll() {
    renderContextBar();
    renderDonationsList();
  }

  document.addEventListener('DOMContentLoaded', () => {
    NourishUI.renderNavbar('donor');
    NourishUI.renderFooter();

    // Default expiry +4 hours
    const expiryInput = document.getElementById('food-expiry');
    if (expiryInput && !expiryInput.value) {
      expiryInput.value = toLocalInputValue(4);
    }

    prefillFormFromUser();
    renderAll();

    // Quick expiry preset chips
    document.querySelectorAll('.preset-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const hrs = parseFloat(chip.getAttribute('data-hours'));
        if (!Number.isNaN(hrs)) {
          expiryInput.value = toLocalInputValue(hrs);
        }
      });
    });

    // Add Food Donation form submit
    const addForm = document.getElementById('add-donation-form');
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const foodName = document.getElementById('food-name').value.trim();
      const quantity = document.getElementById('food-quantity').value.trim();
      const unit = document.getElementById('food-unit').value;
      const location = document.getElementById('food-location').value.trim();
      const expiryTime = document.getElementById('food-expiry').value;
      const category = document.getElementById('food-category').value;
      const dietary = document.getElementById('food-dietary').value;
      const donorName = document.getElementById('donor-name').value.trim();
      const donorType = document.getElementById('donor-type').value;
      const notes = document.getElementById('food-notes').value.trim();

      if (!foodName || !quantity || !location || !expiryTime) {
        showToast('Please complete Food Name, Quantity, Location, and Expiry Time.', 'error');
        return;
      }

      NourishStorage.addDonation({
        foodName,
        quantity,
        unit,
        location,
        expiryTime,
        category,
        dietary,
        donorName: donorName || 'Community Donor',
        donorType,
        notes
      });

      showToast(`"${foodName}" published and marked Available!`);
      addForm.reset();
      expiryInput.value = toLocalInputValue(4);
      prefillFormFromUser();
      renderDonationsList();
    });

    // Edit Modal bindings
    document.getElementById('close-edit-modal').addEventListener('click', closeEditModal);
    document.getElementById('cancel-edit-btn').addEventListener('click', closeEditModal);
    document.getElementById('edit-modal').addEventListener('click', (e) => {
      if (e.target.id === 'edit-modal') closeEditModal();
    });

    document.getElementById('edit-donation-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-id').value;
      NourishStorage.updateDonation(id, {
        foodName: document.getElementById('edit-food-name').value.trim(),
        quantity: document.getElementById('edit-quantity').value.trim(),
        unit: document.getElementById('edit-unit').value,
        location: document.getElementById('edit-location').value.trim(),
        expiryTime: document.getElementById('edit-expiry').value,
        notes: document.getElementById('edit-notes').value.trim()
      });
      closeEditModal();
      showToast('Donation details updated.');
      renderDonationsList();
    });

    // Status filter pills
    document.querySelectorAll('#donor-status-filters .filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#donor-status-filters .filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeStatus = pill.getAttribute('data-status');
        renderDonationsList();
      });
    });

    // Scope toggle (All vs My Listings)
    document.querySelectorAll('#donor-scope-toggle .filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const scope = pill.getAttribute('data-scope');
        const user = NourishStorage.getCurrentUser();
        if (scope === 'mine' && (!user || user.role !== 'donor')) {
          showToast('Sign in as a Donor to filter your personal listings.', 'info');
          return;
        }
        document.querySelectorAll('#donor-scope-toggle .filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeScope = scope;
        renderDonationsList();
      });
    });

    // Search
    document.getElementById('donor-search').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderDonationsList();
    });

    // Reset sample data
    document.getElementById('reset-sample-btn').addEventListener('click', () => {
      if (window.confirm('Restore default sample donations in localStorage?')) {
        NourishStorage.resetSampleData();
        showToast('Sample donation dataset restored.');
        renderDonationsList();
      }
    });
  });
})();
