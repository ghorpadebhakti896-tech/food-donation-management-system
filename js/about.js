/**
 * NourishBridge — About Us Page Controller
 */
(function () {
  'use strict';

  const { NourishStorage, NourishUI } = window;

  document.addEventListener('DOMContentLoaded', () => {
    NourishUI.renderNavbar('about');
    NourishUI.renderFooter();

    const stats = NourishStorage.getStats();
    document.getElementById('about-servings').textContent = stats.totalServings + '+';
    document.getElementById('about-donors').textContent = String(stats.uniqueDonors);
    document.getElementById('about-available').textContent = String(stats.availableCount);
    document.getElementById('about-donated').textContent = String(stats.donatedCount);
  });
})();
