/* ==========================================================================
   CampusConnect - Events Data & Reusable Card Helpers
   Stores all campus events, favorite (bookmark) helpers, and card markup.
   ========================================================================== */

const FAVORITES_STORAGE_KEY = 'campusConnectFavorites';

const CAMPUS_EVENTS = [
  {
    id: 'tech-innovation-summit',
    title: 'Tech Innovation Summit',
    category: 'Technology',
    date: 'December 28, 2026',
    time: '10:00 AM',
    venue: 'Main Auditorium',
    availableSeats: '85 / 150 seats (Sample Data)',
    image: 'assets/images/event-tech.svg',
    shortDescription:
      'Explore the latest technology trends, innovation, artificial intelligence, and future opportunities.',
    fullDescription:
      'Join fellow students, faculty, and industry innovators at the Tech Innovation Summit. Discover how artificial intelligence, cloud computing, and emerging software tools are transforming careers and campus research through inspiring keynotes and live demos.',
    highlights: [
      'Keynote talks from technology leaders and alumni',
      'Live artificial intelligence and robotics demonstrations',
      'Interactive Q&A panel on tech careers and internships',
      'Networking session with campus developer clubs'
    ]
  },
  {
    id: 'annual-sports-gala',
    title: 'Annual Sports Gala',
    category: 'Sports',
    date: 'December 30, 2026',
    time: '09:00 AM',
    venue: 'Sports Complex',
    availableSeats: '140 / 250 seats (Sample Data)',
    image: 'assets/images/event-sports.svg',
    shortDescription:
      'Participate in exciting sports competitions and celebrate teamwork and university spirit.',
    fullDescription:
      'The Annual Sports Gala brings together departments across the university for a full day of friendly competition, athletics, and school pride. Whether you are competing on the field or cheering from the stands, there is energy for everyone.',
    highlights: [
      'Inter-departmental cricket, football, and badminton matches',
      'Track and field races open to all registered students',
      'Team spirit awards and closing medal ceremony',
      'Refreshment stalls and student supporter zones'
    ]
  },
  {
    id: 'creative-arts-exhibition',
    title: 'Creative Arts Exhibition',
    category: 'Arts',
    date: 'January 5, 2027',
    time: '11:00 AM',
    venue: 'Arts Block',
    availableSeats: '60 / 100 seats (Sample Data)',
    image: 'assets/images/event-arts.jpg',
    shortDescription:
      'Explore creativity through paintings, photography, crafts, and artistic performances.',
    fullDescription:
      'Step into a vibrant showcase of student talent at the Creative Arts Exhibition. Walk through curated galleries featuring original paintings, campus photography, handmade crafts, and live acoustic performances by student artists.',
    highlights: [
      'Curated gallery of student paintings and digital art',
      'Campus photography showcase and storytelling wall',
      'Handmade crafts and live sketching booths',
      'Afternoon acoustic music and poetry performances'
    ]
  },
  {
    id: 'entrepreneurship-startup-workshop',
    title: 'Entrepreneurship & Startup Workshop',
    category: 'Workshop',
    date: 'January 8, 2027',
    time: '02:00 PM',
    venue: 'Business Center',
    availableSeats: '42 / 80 seats (Sample Data)',
    image: 'assets/images/event-startup.jpg',
    shortDescription:
      'Learn about entrepreneurship, startup ideas, business planning, and innovation.',
    fullDescription:
      'Turn your ideas into actionable ventures at the Entrepreneurship & Startup Workshop. Designed for aspiring student founders, this hands-on session covers idea validation, lean business planning, and pitching to mentors.',
    highlights: [
      'Step-by-step guide to validating a startup idea',
      'Hands-on business model canvas activity in small teams',
      'Pitch practice with constructive mentor feedback',
      'Insights on campus incubation and funding opportunities'
    ]
  }
];

/**
 * Find an event object by its unique ID.
 */
function getEventById(eventId) {
  return CAMPUS_EVENTS.find(function (eventItem) {
    return eventItem.id === eventId;
  });
}

/**
 * Read saved favorite event IDs from localStorage.
 */
function getFavoriteEventIds() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    return [];
  }
}

/**
 * Check if an event ID is currently saved in favorites.
 */
function isEventFavorite(eventId) {
  return getFavoriteEventIds().includes(eventId);
}

/**
 * Toggle an event ID in localStorage favorites and return the new boolean state.
 */
function toggleFavoriteEvent(eventId) {
  const favorites = getFavoriteEventIds();
  const index = favorites.indexOf(eventId);
  let isNowFavorite = false;

  if (index === -1) {
    favorites.push(eventId);
    isNowFavorite = true;
  } else {
    favorites.splice(index, 1);
    isNowFavorite = false;
  }

  localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  return isNowFavorite;
}

/**
 * Build a reusable HTML string for an event card.
 * @param {Object} eventItem - Event object from CAMPUS_EVENTS
 * @param {Object} options - { showRegister: boolean, showFavorite: boolean, showTime: boolean }
 */
function createEventCardHTML(eventItem, options) {
  const settings = options || {};
  const showRegister = Boolean(settings.showRegister);
  const showFavorite = settings.showFavorite !== false;
  const showTime = settings.showTime !== false;

  const detailsUrl = 'event-details.html?event=' + encodeURIComponent(eventItem.id);
  const registerUrl = 'register.html?event=' + encodeURIComponent(eventItem.id);
  const favorited = isEventFavorite(eventItem.id);

  const favoriteButtonHTML = showFavorite
    ? `
      <button
        type="button"
        class="favorite-btn ${favorited ? 'is-favorite' : ''}"
        data-favorite-id="${eventItem.id}"
        aria-label="${favorited ? 'Remove from favorites' : 'Save to favorites'}"
        title="${favorited ? 'Saved in Favorites' : 'Save to Favorites'}"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
        </svg>
      </button>
    `
    : '';

  const registerButtonHTML = showRegister
    ? `<a href="${registerUrl}" class="btn btn-primary btn-sm">Register</a>`
    : '';

  const detailsButtonClass = showRegister
    ? 'btn btn-secondary btn-sm'
    : 'btn btn-forest btn-sm';

  return `
    <article class="event-card">
      <div class="event-card-image">
        <img src="${eventItem.image}" alt="${eventItem.title}" loading="lazy">
        <span class="event-category-badge">${eventItem.category}</span>
        ${favoriteButtonHTML}
      </div>
      <div class="event-card-body">
        <h3 class="event-card-title">${eventItem.title}</h3>
        <div class="event-meta">
          <div class="event-meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>${eventItem.date}${showTime ? ' • ' + eventItem.time : ''}</span>
          </div>
          <div class="event-meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <span>${eventItem.venue}</span>
          </div>
        </div>
        <p class="event-card-desc">${eventItem.shortDescription}</p>
        <div class="event-card-actions">
          <a href="${detailsUrl}" class="${detailsButtonClass}">View Details</a>
          ${registerButtonHTML}
        </div>
      </div>
    </article>
  `;
}
