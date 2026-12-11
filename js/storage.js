/**
 * NourishBridge — LocalStorage Data Layer & Sample Seed Data
 */
(function (global) {
  'use strict';

  const KEYS = {
    DONATIONS: 'nourishbridge_donations_v1',
    USERS: 'nourishbridge_users_v1',
    SESSION: 'nourishbridge_session_v1',
    MESSAGES: 'nourishbridge_messages_v1'
  };

  function hoursFromNowISO(hours) {
    const dt = new Date(Date.now() + hours * 3600 * 1000);
    // Format as local YYYY-MM-DDTHH:MM for datetime-local compatibility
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

  function buildSeedUsers() {
    return [
      {
        id: 'user-donor-1',
        name: 'Grand Emerald Hotel',
        email: 'donor@grandemerald.com',
        password: 'password123',
        role: 'donor',
        donorType: 'Hotel',
        phone: '+1 (555) 234-8910',
        location: '420 Parkview Avenue, Downtown',
        createdAt: new Date(Date.now() - 86400000 * 14).toISOString()
      },
      {
        id: 'user-donor-2',
        name: 'Sunrise Student Hostel',
        email: 'hostel@sunrise.edu',
        password: 'password123',
        role: 'donor',
        donorType: 'Hostel',
        phone: '+1 (555) 390-1122',
        location: '88 University Ring Road, North Campus',
        createdAt: new Date(Date.now() - 86400000 * 10).toISOString()
      },
      {
        id: 'user-ngo-1',
        name: 'HopeHands Foundation',
        email: 'ngo@hopehands.org',
        password: 'password123',
        role: 'ngo',
        donorType: 'Community NGO',
        phone: '+1 (555) 876-5432',
        location: '19 Oakwood Street, Central District',
        createdAt: new Date(Date.now() - 86400000 * 20).toISOString()
      },
      {
        id: 'user-ngo-2',
        name: 'GreenBite Relief Network',
        email: 'pickup@greenbiterelief.org',
        password: 'password123',
        role: 'ngo',
        donorType: 'Food Rescue NGO',
        phone: '+1 (555) 654-3210',
        location: '305 Riverfront Plaza, East End',
        createdAt: new Date(Date.now() - 86400000 * 18).toISOString()
      }
    ];
  }

  function buildSeedDonations() {
    return [
      {
        id: 'don-101',
        foodName: 'Herb Rice, Lentil Curry & Fresh Flatbread Meals',
        quantity: '45',
        unit: 'Meals',
        servingsEstimate: 45,
        category: 'Cooked Meals',
        dietary: 'Vegetarian',
        location: 'Grand Emerald Hotel — Banquet Kitchen Gate B, Downtown',
        expiryTime: hoursFromNowISO(4.5),
        donorId: 'user-donor-1',
        donorName: 'Grand Emerald Hotel',
        donorType: 'Hotel',
        contactPhone: '+1 (555) 234-8910',
        notes: 'Freshly prepared buffet surplus kept in food-grade stainless warmers. Bring insulated crates.',
        status: 'Available',
        requestedBy: null,
        requestedById: null,
        requestedAt: null,
        pickupEta: null,
        ngoNote: null,
        donatedAt: null,
        createdAt: new Date(Date.now() - 3600000 * 1.2).toISOString()
      },
      {
        id: 'don-102',
        foodName: 'Assorted Artisan Bread Loaves, Croissants & Muffins',
        quantity: '28',
        unit: 'Boxes',
        servingsEstimate: 60,
        category: 'Bakery & Bread',
        dietary: 'Vegetarian',
        location: 'GreenLeaf Bistro & Bakery, 114 Market Street',
        expiryTime: hoursFromNowISO(14),
        donorId: 'user-donor-3',
        donorName: 'GreenLeaf Bistro & Bakery',
        donorType: 'Restaurant',
        contactPhone: '+1 (555) 412-7788',
        notes: 'Baked this morning; sealed in clean paper bakery boxes ready for immediate distribution.',
        status: 'Available',
        requestedBy: null,
        requestedById: null,
        requestedAt: null,
        pickupEta: null,
        ngoNote: null,
        donatedAt: null,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: 'don-103',
        foodName: 'Steamed Rice, Mixed Veg Stir-Fry & Dal Bowls',
        quantity: '35',
        unit: 'Meals',
        servingsEstimate: 35,
        category: 'Cooked Meals',
        dietary: 'Vegan',
        location: 'Sunrise Student Hostel Mess Hall, North Campus',
        expiryTime: hoursFromNowISO(3),
        donorId: 'user-donor-2',
        donorName: 'Sunrise Student Hostel',
        donorType: 'Hostel',
        contactPhone: '+1 (555) 390-1122',
        notes: 'Untouched excess dinner batch. Pickup available at mess loading bay.',
        status: 'Requested',
        requestedBy: 'HopeHands Foundation',
        requestedById: 'user-ngo-1',
        requestedAt: new Date(Date.now() - 1800000).toISOString(),
        pickupEta: 'Within 30 mins',
        ngoNote: 'Van #2 dispatched for North Campus pickup.',
        donatedAt: null,
        createdAt: new Date(Date.now() - 3600000 * 2.5).toISOString()
      },
      {
        id: 'don-104',
        foodName: 'Fresh Apples, Oranges, Bananas & Leafy Greens',
        quantity: '22',
        unit: 'kg',
        servingsEstimate: 50,
        category: 'Fruits & Vegetables',
        dietary: 'Vegan',
        location: 'Harvest Corner Market & Individual Co-op, Westside',
        expiryTime: hoursFromNowISO(26),
        donorId: 'user-donor-4',
        donorName: 'Maya Lin (Community Organizer)',
        donorType: 'Individual',
        contactPhone: '+1 (555) 709-3341',
        notes: 'Surplus weekend community box produce, washed and sorted in 4 crates.',
        status: 'Available',
        requestedBy: null,
        requestedById: null,
        requestedAt: null,
        pickupEta: null,
        ngoNote: null,
        donatedAt: null,
        createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
      },
      {
        id: 'don-105',
        foodName: 'Grilled Chicken Pasta Trays & Roasted Vegetables',
        quantity: '30',
        unit: 'Meals',
        servingsEstimate: 30,
        category: 'Cooked Meals',
        dietary: 'Non-Vegetarian',
        location: 'Saffron Table Restaurant, 55 Harbor Boulevard',
        expiryTime: hoursFromNowISO(5.5),
        donorId: 'user-donor-5',
        donorName: 'Saffron Table Restaurant',
        donorType: 'Restaurant',
        contactPhone: '+1 (555) 982-4401',
        notes: 'Packed in aluminum catering trays with lids. Hot and ready for shelter delivery.',
        status: 'Available',
        requestedBy: null,
        requestedById: null,
        requestedAt: null,
        pickupEta: null,
        ngoNote: null,
        donatedAt: null,
        createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString()
      },
      {
        id: 'don-106',
        foodName: 'Packaged Milk Cartons, Yogurt Cups & Fruit Juice Packs',
        quantity: '48',
        unit: 'Packs',
        servingsEstimate: 48,
        category: 'Dairy & Beverages',
        dietary: 'Vegetarian',
        location: 'Grand Emerald Hotel — Cold Storage Dock, Downtown',
        expiryTime: hoursFromNowISO(36),
        donorId: 'user-donor-1',
        donorName: 'Grand Emerald Hotel',
        donorType: 'Hotel',
        contactPhone: '+1 (555) 234-8910',
        notes: 'Unopened conference catering surplus stored at 4°C.',
        status: 'Requested',
        requestedBy: 'GreenBite Relief Network',
        requestedById: 'user-ngo-2',
        requestedAt: new Date(Date.now() - 2700000).toISOString(),
        pickupEta: 'In 1 hour',
        ngoNote: 'Refrigerated van scheduled for 4:30 PM.',
        donatedAt: null,
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: 'don-107',
        foodName: 'Sealed Dry Ration Kits (Rice, Lentils, Oats & Biscuits)',
        quantity: '40',
        unit: 'Kits',
        servingsEstimate: 120,
        category: 'Packaged Food',
        dietary: 'Vegan',
        location: 'Oakridge Hostel Common Room, South Avenue',
        expiryTime: hoursFromNowISO(72),
        donorId: 'user-donor-6',
        donorName: 'Oakridge Graduate Hostel',
        donorType: 'Hostel',
        contactPhone: '+1 (555) 519-0023',
        notes: 'Student food drive surplus packs; sealed and labeled.',
        status: 'Donated',
        requestedBy: 'HopeHands Foundation',
        requestedById: 'user-ngo-1',
        requestedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
        pickupEta: 'Completed',
        ngoNote: 'Delivered to Eastside Family Shelter.',
        donatedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
      },
      {
        id: 'don-108',
        foodName: 'Breakfast Sandwich Platters & Fresh Fruit Salad',
        quantity: '25',
        unit: 'Meals',
        servingsEstimate: 25,
        category: 'Cooked Meals',
        dietary: 'Vegetarian',
        location: 'Grand Emerald Hotel — Lobby Cafe, Downtown',
        expiryTime: hoursFromNowISO(8),
        donorId: 'user-donor-1',
        donorName: 'Grand Emerald Hotel',
        donorType: 'Hotel',
        contactPhone: '+1 (555) 234-8910',
        notes: 'Collected cleanly from morning corporate seminar.',
        status: 'Donated',
        requestedBy: 'GreenBite Relief Network',
        requestedById: 'user-ngo-2',
        requestedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
        pickupEta: 'Completed',
        ngoNote: 'Distributed at Central Youth Center.',
        donatedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
        createdAt: new Date(Date.now() - 3600000 * 9).toISOString()
      }
    ];
  }

  function ensureInitialized() {
    if (!localStorage.getItem(KEYS.USERS)) {
      localStorage.setItem(KEYS.USERS, JSON.stringify(buildSeedUsers()));
    }
    if (!localStorage.getItem(KEYS.DONATIONS)) {
      localStorage.setItem(KEYS.DONATIONS, JSON.stringify(buildSeedDonations()));
    }
    if (!localStorage.getItem(KEYS.MESSAGES)) {
      localStorage.setItem(KEYS.MESSAGES, JSON.stringify([]));
    }
  }

  function readJSON(key, fallback) {
    ensureInitialized();
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Donations CRUD
  function getDonations() {
    return readJSON(KEYS.DONATIONS, []);
  }

  function saveDonations(list) {
    writeJSON(KEYS.DONATIONS, list);
  }

  function estimateServings(quantity, unit) {
    const num = parseFloat(quantity);
    if (Number.isNaN(num) || num <= 0) return 10;
    const u = String(unit || '').toLowerCase();
    if (u.includes('kg')) return Math.round(num * 3);
    if (u.includes('box') || u.includes('kit') || u.includes('tray')) return Math.round(num * 3);
    return Math.round(num);
  }

  function addDonation(payload) {
    const list = getDonations();
    const currentUser = getCurrentUser();
    const newDonation = {
      id: 'don-' + Date.now(),
      foodName: String(payload.foodName || '').trim(),
      quantity: String(payload.quantity || '').trim(),
      unit: String(payload.unit || 'Meals').trim(),
      servingsEstimate: estimateServings(payload.quantity, payload.unit),
      category: payload.category || 'Cooked Meals',
      dietary: payload.dietary || 'Vegetarian',
      location: String(payload.location || '').trim(),
      expiryTime: payload.expiryTime,
      donorId: currentUser && currentUser.role === 'donor' ? currentUser.id : (payload.donorId || 'guest-donor'),
      donorName: String(payload.donorName || (currentUser ? currentUser.name : 'Community Donor')).trim(),
      donorType: payload.donorType || (currentUser && currentUser.donorType ? currentUser.donorType : 'Restaurant'),
      contactPhone: String(payload.contactPhone || (currentUser ? currentUser.phone : '') || 'Not provided').trim(),
      notes: String(payload.notes || '').trim(),
      status: 'Available',
      requestedBy: null,
      requestedById: null,
      requestedAt: null,
      pickupEta: null,
      ngoNote: null,
      donatedAt: null,
      createdAt: new Date().toISOString()
    };
    list.unshift(newDonation);
    saveDonations(list);
    return newDonation;
  }

  function updateDonation(id, updates) {
    const list = getDonations();
    const idx = list.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    const updated = {
      ...list[idx],
      ...updates
    };
    if (updates.quantity !== undefined || updates.unit !== undefined) {
      updated.servingsEstimate = estimateServings(updated.quantity, updated.unit);
    }
    list[idx] = updated;
    saveDonations(list);
    return updated;
  }

  function deleteDonation(id) {
    const list = getDonations().filter((d) => d.id !== id);
    saveDonations(list);
  }

  function requestDonation(id, ngoDetails) {
    const currentUser = getCurrentUser();
    const ngoName =
      (ngoDetails && ngoDetails.ngoName && ngoDetails.ngoName.trim()) ||
      (currentUser && currentUser.role === 'ngo' ? currentUser.name : 'HopeHands Foundation');
    const ngoId = currentUser && currentUser.role === 'ngo' ? currentUser.id : 'guest-ngo';

    return updateDonation(id, {
      status: 'Requested',
      requestedBy: ngoName,
      requestedById: ngoId,
      requestedAt: new Date().toISOString(),
      pickupEta: (ngoDetails && ngoDetails.pickupEta) || 'Within 1 hour',
      ngoNote: (ngoDetails && ngoDetails.ngoNote) || 'Pickup confirmed via NourishBridge.'
    });
  }

  function releaseRequest(id) {
    return updateDonation(id, {
      status: 'Available',
      requestedBy: null,
      requestedById: null,
      requestedAt: null,
      pickupEta: null,
      ngoNote: null
    });
  }

  function markAsDonated(id) {
    const list = getDonations();
    const item = list.find((d) => d.id === id);
    if (!item) return null;
    return updateDonation(id, {
      status: 'Donated',
      requestedBy: item.requestedBy || 'Direct Community Handover',
      donatedAt: new Date().toISOString()
    });
  }

  function resetSampleData() {
    localStorage.setItem(KEYS.DONATIONS, JSON.stringify(buildSeedDonations()));
    return getDonations();
  }

  // Users & Session Auth
  function getUsers() {
    return readJSON(KEYS.USERS, []);
  }

  function getCurrentUser() {
    ensureInitialized();
    try {
      const raw = localStorage.getItem(KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem(KEYS.SESSION);
    } else {
      const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        donorType: user.donorType || (user.role === 'ngo' ? 'NGO' : 'Restaurant'),
        phone: user.phone || '',
        location: user.location || ''
      };
      localStorage.setItem(KEYS.SESSION, JSON.stringify(safeUser));
    }
  }

  function registerUser(payload) {
    const users = getUsers();
    const normalizedEmail = String(payload.email || '').trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }
    const newUser = {
      id: 'user-' + Date.now(),
      name: String(payload.name || '').trim(),
      email: normalizedEmail,
      password: String(payload.password || ''),
      role: payload.role === 'ngo' ? 'ngo' : 'donor',
      donorType: payload.donorType || (payload.role === 'ngo' ? 'Community NGO' : 'Restaurant'),
      phone: String(payload.phone || '').trim(),
      location: String(payload.location || '').trim(),
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    writeJSON(KEYS.USERS, users);
    setCurrentUser(newUser);
    return { ok: true, user: getCurrentUser() };
  }

  function loginUser(email, password) {
    const users = getUsers();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const match = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === String(password || '')
    );
    if (!match) {
      return { ok: false, error: 'Invalid email or password. Try a demo account or register.' };
    }
    setCurrentUser(match);
    return { ok: true, user: getCurrentUser() };
  }

  function loginDemoUser(userId) {
    const users = getUsers();
    const match = users.find((u) => u.id === userId);
    if (!match) return null;
    setCurrentUser(match);
    return getCurrentUser();
  }

  function logoutUser() {
    localStorage.removeItem(KEYS.SESSION);
  }

  // Contact Messages
  function getContactMessages() {
    return readJSON(KEYS.MESSAGES, []);
  }

  function saveContactMessage(payload) {
    const list = getContactMessages();
    const entry = {
      id: 'msg-' + Date.now(),
      name: String(payload.name || '').trim(),
      email: String(payload.email || '').trim(),
      role: String(payload.role || 'General Inquiry').trim(),
      subject: String(payload.subject || '').trim(),
      message: String(payload.message || '').trim(),
      createdAt: new Date().toISOString()
    };
    list.unshift(entry);
    writeJSON(KEYS.MESSAGES, list);
    return entry;
  }

  // Stats
  function getStats() {
    const donations = getDonations();
    const available = donations.filter((d) => d.status === 'Available');
    const requested = donations.filter((d) => d.status === 'Requested');
    const donated = donations.filter((d) => d.status === 'Donated');
    const totalServings = donations.reduce((acc, d) => acc + (Number(d.servingsEstimate) || 0), 0);
    const availableServings = available.reduce((acc, d) => acc + (Number(d.servingsEstimate) || 0), 0);
    const donatedServings = donated.reduce((acc, d) => acc + (Number(d.servingsEstimate) || 0), 0);
    const uniqueDonors = new Set(donations.map((d) => d.donorName)).size;

    return {
      totalCount: donations.length,
      availableCount: available.length,
      requestedCount: requested.length,
      donatedCount: donated.length,
      totalServings,
      availableServings,
      donatedServings,
      uniqueDonors
    };
  }

  ensureInitialized();

  global.NourishStorage = {
    getDonations,
    saveDonations,
    addDonation,
    updateDonation,
    deleteDonation,
    requestDonation,
    releaseRequest,
    markAsDonated,
    resetSampleData,
    getUsers,
    getCurrentUser,
    registerUser,
    loginUser,
    loginDemoUser,
    logoutUser,
    getContactMessages,
    saveContactMessage,
    getStats
  };
})(window);
