/* ==========================================================================
   CampusConnect - Main JavaScript
   Handles navigation, active links, back-to-top, favorites, event filtering,
   dynamic event details + related events, registration with booking IDs,
   and contact form validation.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  initNavigation();
  initBackToTop();
  initFeaturedEvents();
  initEventsPage();
  initEventDetailsPage();
  initRegistrationPage();
  initContactForm();
});

/* ==========================================================================
   1. Navigation Bar (Mobile Hamburger Menu & Active Link Highlight)
   ========================================================================== */
function initNavigation() {
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', function () {
      const isOpen = navMenu.classList.toggle('open');
      hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) {
        navMenu.classList.remove('open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Highlight active navigation item
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  const currentHash = window.location.hash;

  navLinks.forEach(function (link) {
    link.classList.remove('active');
    const href = link.getAttribute('href');

    if (currentFile === 'about.html' && currentHash === '#contact') {
      if (href === 'about.html#contact') link.classList.add('active');
    } else if (currentFile === 'event-details.html') {
      if (href === 'events.html') link.classList.add('active');
    } else if (href === currentFile) {
      link.classList.add('active');
    }
  });
}

/* ==========================================================================
   2. Back-to-Top Button
   ========================================================================== */
function initBackToTop() {
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (!backToTopBtn) return;

  window.addEventListener('scroll', function () {
    backToTopBtn.classList.toggle('visible', window.scrollY > 300);
  });

  backToTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ==========================================================================
   Helper: Attach Favorite / Bookmark Click Listeners to Event Cards
   ========================================================================== */
function bindFavoriteButtons(container) {
  if (!container || typeof toggleFavoriteEvent === 'undefined') return;

  container.querySelectorAll('.favorite-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const eventId = btn.getAttribute('data-favorite-id');
      const isFav = toggleFavoriteEvent(eventId);
      btn.classList.toggle('is-favorite', isFav);
      btn.setAttribute(
        'aria-label',
        isFav ? 'Remove from favorites' : 'Save to favorites'
      );
      btn.setAttribute(
        'title',
        isFav ? 'Saved in Favorites' : 'Save to Favorites'
      );
    });
  });
}

/* ==========================================================================
   3. Home Page: Featured Events
   ========================================================================== */
function initFeaturedEvents() {
  const featuredGrid = document.getElementById('featuredEventsGrid');
  if (!featuredGrid || typeof CAMPUS_EVENTS === 'undefined') return;

  featuredGrid.innerHTML = CAMPUS_EVENTS.map(function (eventItem) {
    return createEventCardHTML(eventItem, {
      showRegister: false,
      showFavorite: true,
      showTime: false
    });
  }).join('');

  bindFavoriteButtons(featuredGrid);
}

/* ==========================================================================
   4. Events Page: Search & Category Filtering
   ========================================================================== */
function initEventsPage() {
  const eventsGrid = document.getElementById('eventsGrid');
  const searchInput = document.getElementById('eventSearch');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const noEventsMessage = document.getElementById('noEventsMessage');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');

  if (!eventsGrid || typeof CAMPUS_EVENTS === 'undefined') return;

  let activeCategory = 'All';
  let searchQuery = '';

  function renderFilteredEvents() {
    const filtered = CAMPUS_EVENTS.filter(function (eventItem) {
      const matchesCategory =
        activeCategory === 'All' || eventItem.category === activeCategory;
      const matchesSearch = eventItem.title
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      eventsGrid.innerHTML = '';
      eventsGrid.classList.add('hidden');
      if (noEventsMessage) noEventsMessage.classList.remove('hidden');
    } else {
      eventsGrid.classList.remove('hidden');
      if (noEventsMessage) noEventsMessage.classList.add('hidden');
      eventsGrid.innerHTML = filtered
        .map(function (eventItem) {
          return createEventCardHTML(eventItem, {
            showRegister: true,
            showFavorite: true,
            showTime: true
          });
        })
        .join('');
      bindFavoriteButtons(eventsGrid);
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', function (event) {
      searchQuery = event.target.value;
      renderFilteredEvents();
    });
  }

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      filterButtons.forEach(function (btn) {
        btn.classList.remove('active');
      });
      button.classList.add('active');
      activeCategory = button.getAttribute('data-category') || 'All';
      renderFilteredEvents();
    });
  });

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', function () {
      activeCategory = 'All';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      filterButtons.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-category') === 'All');
      });
      renderFilteredEvents();
    });
  }

  renderFilteredEvents();
}

/* ==========================================================================
   5. Event Details Page: Dynamic Event Info, Favorites & Related Events
   ========================================================================== */
function initEventDetailsPage() {
  const container = document.getElementById('eventDetailsContainer');
  const relatedGrid = document.getElementById('relatedEventsGrid');
  const relatedSection = document.getElementById('relatedEventsSection');
  if (!container || typeof getEventById === 'undefined') return;

  const params = new URLSearchParams(window.location.search);
  const eventId = params.get('event');
  const selectedEvent = eventId ? getEventById(eventId) : null;

  if (!selectedEvent) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>No Event Selected</h2>
        <p>We could not find the event you are looking for. Please browse our upcoming campus events and select one to view its full details.</p>
        <a href="events.html" class="btn btn-primary">Explore All Events</a>
      </div>
    `;
    if (relatedSection) relatedSection.classList.add('hidden');
    return;
  }

  document.title = selectedEvent.title + ' | CampusConnect';

  const highlightsHTML = selectedEvent.highlights
    .map(function (item) {
      return `
        <div class="expect-item">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span>${item}</span>
        </div>
      `;
    })
    .join('');

  const registerUrl = 'register.html?event=' + encodeURIComponent(selectedEvent.id);
  const favorited = isEventFavorite(selectedEvent.id);

  container.innerHTML = `
    <article class="details-card">
      <div class="details-banner">
        <img src="${selectedEvent.image}" alt="${selectedEvent.title}">
        <span class="details-banner-badge">${selectedEvent.category}</span>
      </div>
      <div class="details-body">
        <h1 class="details-title">${selectedEvent.title}</h1>

        <div class="details-meta-grid">
          <div class="details-meta-box">
            <div class="details-meta-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </div>
            <div>
              <span class="details-meta-label">Date</span>
              <span class="details-meta-value">${selectedEvent.date}</span>
            </div>
          </div>

          <div class="details-meta-box">
            <div class="details-meta-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </div>
            <div>
              <span class="details-meta-label">Time</span>
              <span class="details-meta-value">${selectedEvent.time}</span>
            </div>
          </div>

          <div class="details-meta-box">
            <div class="details-meta-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
            </div>
            <div>
              <span class="details-meta-label">Venue</span>
              <span class="details-meta-value">${selectedEvent.venue}</span>
            </div>
          </div>

          <div class="details-meta-box">
            <div class="details-meta-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
              </svg>
            </div>
            <div>
              <span class="details-meta-label">Available Seats</span>
              <span class="details-meta-value">${selectedEvent.availableSeats}</span>
            </div>
          </div>
        </div>

        <div class="details-section">
          <h2>About This Event</h2>
          <p>${selectedEvent.fullDescription}</p>
        </div>

        <div class="details-section">
          <h2>Event Highlights</h2>
          <div class="expect-list">
            ${highlightsHTML}
          </div>
        </div>

        <div class="details-actions">
          <a href="${registerUrl}" class="btn btn-primary">Register Now</a>
          <button type="button" id="detailsFavoriteBtn" class="btn btn-secondary">
            ${favorited ? 'Saved in Favorites' : 'Add to Favorites'}
          </button>
          <a href="events.html" class="btn btn-secondary">Back to Events</a>
        </div>
      </div>
    </article>
  `;

  // Wire up the Add to Favorites button on the details page
  const detailsFavBtn = document.getElementById('detailsFavoriteBtn');
  if (detailsFavBtn) {
    detailsFavBtn.addEventListener('click', function () {
      const nowFav = toggleFavoriteEvent(selectedEvent.id);
      detailsFavBtn.textContent = nowFav ? 'Saved in Favorites' : 'Add to Favorites';
    });
  }

  // Render Related Events (other 3 events)
  if (relatedGrid && typeof CAMPUS_EVENTS !== 'undefined') {
    const relatedEvents = CAMPUS_EVENTS.filter(function (item) {
      return item.id !== selectedEvent.id;
    }).slice(0, 3);

    relatedGrid.innerHTML = relatedEvents
      .map(function (item) {
        return createEventCardHTML(item, {
          showRegister: false,
          showFavorite: true,
          showTime: true
        });
      })
      .join('');

    bindFavoriteButtons(relatedGrid);
  }
}

/* ==========================================================================
   6. Registration Page: Validation, Booking IDs & localStorage
   ========================================================================== */
function generateBookingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return 'CC-2026-' + randomDigits;
}

function initRegistrationPage() {
  const form = document.getElementById('registrationForm');
  if (!form) return;

  const STORAGE_KEY = 'campusConnectRegistrations';
  const eventSelect = document.getElementById('eventSelect');
  const selectedEventBanner = document.getElementById('selectedEventBanner');
  const formAlert = document.getElementById('registrationAlert');
  const savedListContainer = document.getElementById('savedRegistrationsList');

  const params = new URLSearchParams(window.location.search);
  const preselectedEventId = params.get('event');

  if (preselectedEventId && eventSelect && typeof getEventById !== 'undefined') {
    const matchedEvent = getEventById(preselectedEventId);
    if (matchedEvent) {
      eventSelect.value = matchedEvent.id;
      if (selectedEventBanner) {
        selectedEventBanner.classList.remove('hidden');
        selectedEventBanner.textContent =
          'Selected Event: ' + matchedEvent.title + ' (' + matchedEvent.date + ' • ' + matchedEvent.venue + ')';
      }
    }
  }

  function getSavedRegistrations() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      return [];
    }
  }

  function renderMyRegistrations() {
    if (!savedListContainer) return;
    const registrations = getSavedRegistrations();

    if (registrations.length === 0) {
      savedListContainer.innerHTML =
        '<p class="section-subtitle" style="font-size:0.9rem;">You have not registered for any events in this browser yet.</p>';
      return;
    }

    savedListContainer.innerHTML = registrations
      .map(function (reg) {
        const bookingCode = reg.bookingId || 'CC-2026-0000';
        return `
          <div class="registration-item">
            <div>
              <strong>${reg.eventTitle}</strong><br>
              <span>${reg.fullName} (${reg.studentId}) • ${reg.department}</span>
            </div>
            <span class="booking-id-badge">ID: ${bookingCode}</span>
          </div>
        `;
      })
      .join('');
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) input.classList.toggle('is-invalid', Boolean(message));
    if (errorEl) errorEl.textContent = message;
  }

  function showAlert(type, message) {
    if (!formAlert) return;
    formAlert.className = 'alert alert-' + type;
    formAlert.textContent = message;
    formAlert.classList.remove('hidden');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const studentId = document.getElementById('studentId').value.trim();
    const email = document.getElementById('email').value.trim();
    const department = document.getElementById('department').value;
    const selectedEventId = eventSelect.value;
    const phone = document.getElementById('phone').value.trim();

    let isValid = true;

    if (fullName.length < 3) {
      setFieldError('fullName', 'fullNameError', 'Please enter your full name (at least 3 characters).');
      isValid = false;
    } else {
      setFieldError('fullName', 'fullNameError', '');
    }

    if (!studentId) {
      setFieldError('studentId', 'studentIdError', 'Please enter your Student ID or Roll Number.');
      isValid = false;
    } else {
      setFieldError('studentId', 'studentIdError', '');
    }

    const emailPattern = /^\S+@\S+\.\S+$/;
    if (!emailPattern.test(email)) {
      setFieldError('email', 'emailError', 'Please enter a valid university email address.');
      isValid = false;
    } else {
      setFieldError('email', 'emailError', '');
    }

    if (!department) {
      setFieldError('department', 'departmentError', 'Please select your department.');
      isValid = false;
    } else {
      setFieldError('department', 'departmentError', '');
    }

    if (!selectedEventId) {
      setFieldError('eventSelect', 'eventSelectError', 'Please select an event.');
      isValid = false;
    } else {
      setFieldError('eventSelect', 'eventSelectError', '');
    }

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 7) {
      setFieldError('phone', 'phoneError', 'Please enter a valid phone number (at least 7 digits).');
      isValid = false;
    } else {
      setFieldError('phone', 'phoneError', '');
    }

    if (!isValid) {
      showAlert('error', 'Please fix the highlighted fields before submitting.');
      return;
    }

    const registrations = getSavedRegistrations();
    const isDuplicate = registrations.some(function (item) {
      const sameEvent = item.eventId === selectedEventId;
      const sameStudentId = item.studentId.toLowerCase() === studentId.toLowerCase();
      const sameEmail = item.email.toLowerCase() === email.toLowerCase();
      return sameEvent && (sameStudentId || sameEmail);
    });

    const selectedEventObj =
      typeof getEventById !== 'undefined' ? getEventById(selectedEventId) : null;
    const eventTitle = selectedEventObj ? selectedEventObj.title : selectedEventId;

    if (isDuplicate) {
      showAlert(
        'error',
        'Duplicate registration prevented: This Student ID or Email is already registered for "' +
          eventTitle +
          '".'
      );
      return;
    }

    const bookingId = generateBookingId();
    registrations.push({
      bookingId: bookingId,
      fullName: fullName,
      studentId: studentId,
      email: email,
      department: department,
      eventId: selectedEventId,
      eventTitle: eventTitle,
      phone: phone,
      registeredAt: new Date().toISOString()
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));

    showAlert(
      'success',
      'Registration confirmed for "' +
        eventTitle +
        '"! Your Booking ID is ' +
        bookingId +
        '.'
    );

    form.reset();
    if (selectedEventBanner) selectedEventBanner.classList.add('hidden');
    renderMyRegistrations();
  });

  renderMyRegistrations();
}

/* ==========================================================================
   7. About & Contact Page: Contact Form Validation
   ========================================================================== */
function initContactForm() {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  const contactAlert = document.getElementById('contactAlert');

  function setContactError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) input.classList.toggle('is-invalid', Boolean(message));
    if (errorEl) errorEl.textContent = message;
  }

  contactForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    let isValid = true;

    if (name.length < 2) {
      setContactError('contactName', 'contactNameError', 'Please enter your name.');
      isValid = false;
    } else {
      setContactError('contactName', 'contactNameError', '');
    }

    const emailPattern = /^\S+@\S+\.\S+$/;
    if (!emailPattern.test(email)) {
      setContactError('contactEmail', 'contactEmailError', 'Please enter a valid email address.');
      isValid = false;
    } else {
      setContactError('contactEmail', 'contactEmailError', '');
    }

    if (message.length < 10) {
      setContactError(
        'contactMessage',
        'contactMessageError',
        'Please enter a message (at least 10 characters).'
      );
      isValid = false;
    } else {
      setContactError('contactMessage', 'contactMessageError', '');
    }

    if (!isValid) {
      if (contactAlert) {
        contactAlert.className = 'alert alert-error';
        contactAlert.textContent = 'Please complete all required fields correctly.';
        contactAlert.classList.remove('hidden');
      }
      return;
    }

    if (contactAlert) {
      contactAlert.className = 'alert alert-success';
      contactAlert.textContent =
        'Thank you, ' +
        name +
        '! Your message has been validated. (Frontend demo: no message was delivered to a server.)';
      contactAlert.classList.remove('hidden');
    }

    contactForm.reset();
  });
}
