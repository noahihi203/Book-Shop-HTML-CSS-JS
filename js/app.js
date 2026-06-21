// Pages & Co. — Main Application

'use strict';

/* ============================================================
   STATE
   ============================================================ */
const state = {
  bag: [],           // [{ bookId, qty }]
  currentPage: 'home',
  currentBookId: null,
  activeFilter: 'All',
  sortBy: 'featured',
};

/* ============================================================
   UTILITIES
   ============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function fmt(n) {
  return '$' + Number(n).toFixed(2);
}

function starSVG() {
  return `<svg viewBox="0 0 24 24" width="11" height="11"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
}

/* ============================================================
   TOAST
   ============================================================ */
let toastTimer;
function showToast(msg) {
  const toast = $('#toast');
  const msgEl = $('#toastMsg');
  msgEl.textContent = msg;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

/* ============================================================
   BAG
   ============================================================ */
function getBagTotal() {
  return state.bag.reduce((sum, item) => {
    const book = BOOKS.find(b => b.id === item.bookId);
    return sum + (book ? book.price * item.qty : 0);
  }, 0);
}

function getBagCount() {
  return state.bag.reduce((sum, item) => sum + item.qty, 0);
}

function updateBagUI() {
  const count = getBagCount();
  $('#bagCount').textContent = count;
}

function addToBag(bookId) {
  const existing = state.bag.find(i => i.bookId === bookId);
  if (existing) {
    existing.qty++;
  } else {
    state.bag.push({ bookId, qty: 1 });
  }
  updateBagUI();
  const book = BOOKS.find(b => b.id === bookId);
  if (book) showToast(`"${book.title}" added to bag`);
}

function removeFromBag(bookId) {
  state.bag = state.bag.filter(i => i.bookId !== bookId);
  updateBagUI();
  renderBagPage();
}

function updateQty(bookId, delta) {
  const item = state.bag.find(i => i.bookId === bookId);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  updateBagUI();
  renderBagPage();
}

/* ============================================================
   BUILD BOOK CARD HTML
   ============================================================ */
function buildBookCard(book, extraClass = '') {
  const badge = book.badge === 'bestseller'
    ? `<span class="book-badge book-badge--bestseller">Bestseller</span>`
    : book.badge === 'new'
    ? `<span class="book-badge book-badge--new">New</span>`
    : '';

  const originalPrice = book.originalPrice
    ? `<span class="book-card__price-original">${fmt(book.originalPrice)}</span>`
    : '';

  return `
    <article class="book-card ${extraClass}" data-book-id="${book.id}" role="button" tabindex="0" aria-label="View ${book.title} by ${book.author}">
      <div class="book-card__cover-wrap">
        <div class="book-card__cover ${book.cover}">
          ${badge}
          <div class="book-card__cover-text">
            <div class="book-card__cover-title">${book.title}</div>
            <div class="book-card__cover-author">${book.author}</div>
          </div>
        </div>
      </div>
      <div class="book-card__info">
        <p class="book-card__title">${book.title}</p>
        <p class="book-card__author">${book.author}</p>
        <div class="book-card__meta">
          <span class="book-card__price">${fmt(book.price)}</span>
          ${originalPrice}
          <span class="book-card__rating">${starSVG()} ${book.rating}</span>
        </div>
      </div>
    </article>`;
}

/* ============================================================
   RENDER HOME SECTIONS
   ============================================================ */
function renderHome() {
  // Featured (5 books)
  const featured = BOOKS.filter(b => b.featured).slice(0, 5);
  $('#featuredGrid').innerHTML = featured.map(b => buildBookCard(b)).join('');

  // Bestsellers (4 books with badge)
  const bestsellers = BOOKS.filter(b => b.badge === 'bestseller').slice(0, 4);
  $('#bestsellersGrid').innerHTML = bestsellers.map(b => buildBookCard(b)).join('');

  // New arrivals (4 books)
  const newArrivals = BOOKS.filter(b => b.badge === 'new').slice(0, 4);
  $('#newArrivalsGrid').innerHTML = newArrivals.map(b => buildBookCard(b)).join('');
}

/* ============================================================
   RENDER LIST PAGE
   ============================================================ */
function renderListPage() {
  let books = [...BOOKS];

  // Filter
  if (state.activeFilter !== 'All') {
    books = books.filter(b => b.genre === state.activeFilter);
  }

  // Sort
  switch (state.sortBy) {
    case 'price-asc':  books.sort((a, b) => a.price - b.price); break;
    case 'price-desc': books.sort((a, b) => b.price - a.price); break;
    case 'rating':     books.sort((a, b) => b.rating - a.rating); break;
    case 'newest':     books.sort((a, b) => b.year - a.year); break;
    default: break; // featured = original order
  }

  // Update title
  const titleEl = $('#listPageTitle');
  const subtitleEl = $('#listPageSubtitle');
  if (state.activeFilter === 'All') {
    titleEl.textContent = 'All books';
    subtitleEl.textContent = `${books.length} titles in the collection`;
  } else {
    titleEl.textContent = state.activeFilter;
    subtitleEl.textContent = `${books.length} title${books.length !== 1 ? 's' : ''}`;
  }

  // Render grid
  $('#listGrid').innerHTML = books.map(b => buildBookCard(b)).join('');

  // Active filter tab
  $$('.filter-tab').forEach(tab => {
    tab.classList.toggle('is-active', tab.dataset.filter === state.activeFilter);
  });
}

/* ============================================================
   RENDER DETAIL PAGE
   ============================================================ */
function renderDetailPage(bookId) {
  const book = BOOKS.find(b => b.id === bookId);
  if (!book) return;

  state.currentBookId = bookId;

  $('#detailBreadcrumb').textContent = book.title;
  $('#detailCover').className = `detail__cover ${book.cover}`;
  $('#detailCoverTitle').textContent = book.title;
  $('#detailCoverAuthor').textContent = book.author;
  $('#detailGenre').textContent = book.genre.toUpperCase();
  $('#detailTitle').textContent = book.title;
  $('#detailAuthor').textContent = book.author;
  $('#detailRating').textContent = book.rating;
  $('#detailPages').textContent = `${book.pages} pages`;
  $('#detailYear').textContent = book.year;
  $('#detailPrice').innerHTML = fmt(book.price);
  $('#detailOriginalPrice').textContent = book.originalPrice ? fmt(book.originalPrice) : '';
  $('#detailOriginalPrice').style.display = book.originalPrice ? '' : 'none';
  $('#detailDesc').textContent = book.desc;
  $('#detailBtnPrice').textContent = fmt(book.price);
  $('#detailFormat').textContent = book.format;
  $('#detailPagesSpec').textContent = book.pages;
  $('#detailPublished').textContent = book.year;
  $('#detailPublisher').textContent = book.publisher;
  $('#detailISBN').textContent = book.isbn;

  // You may also like: same genre, exclude current
  const similar = BOOKS.filter(b => b.id !== bookId && b.genre === book.genre).slice(0, 4);
  const fallback = BOOKS.filter(b => b.id !== bookId).slice(0, 4);
  const alsoLike = similar.length >= 2 ? similar : fallback;
  $('#alsoLikeGrid').innerHTML = alsoLike.map(b => buildBookCard(b)).join('');
}

/* ============================================================
   RENDER BAG PAGE
   ============================================================ */
function renderBagPage() {
  const bagItems = $('#bagItems');
  const bagEmpty = $('#bagEmpty');

  if (state.bag.length === 0) {
    bagItems.innerHTML = '';
    bagEmpty.style.display = 'block';
    $('#subtotalLabel').textContent = 'Subtotal (0 items)';
    $('#subtotalValue').textContent = '$0.00';
    $('#totalValue').textContent = '$0.00';
    return;
  }

  bagEmpty.style.display = 'none';
  const totalCount = getBagCount();
  const total = getBagTotal();

  bagItems.innerHTML = state.bag.map(item => {
    const book = BOOKS.find(b => b.id === item.bookId);
    if (!book) return '';
    const linePrice = book.price * item.qty;
    return `
      <div class="bag-item">
        <div class="bag-item__cover ${book.cover}" style="width:64px;height:98px;border-radius:4px;flex-shrink:0;box-shadow:0 2px 8px rgba(0,0,0,.12);position:relative;overflow:hidden;background-size:cover;"></div>
        <div class="bag-item__info">
          <p class="bag-item__title">${book.title}</p>
          <p class="bag-item__author">${book.author}</p>
          <button class="bag-item__remove" data-remove="${book.id}">Remove</button>
        </div>
        <div class="bag-item__right">
          <div class="quantity-control">
            <button class="qty-btn" data-qty-change="-1" data-qty-id="${book.id}" aria-label="Decrease quantity">−</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" data-qty-change="1" data-qty-id="${book.id}" aria-label="Increase quantity">+</button>
          </div>
          <span class="bag-item__price">${fmt(linePrice)}</span>
        </div>
      </div>`;
  }).join('');

  const shipping = total >= 35 ? 'Free' : fmt(5.99);
  const shippingAmount = total >= 35 ? 0 : 5.99;

  $('#subtotalLabel').textContent = `Subtotal (${totalCount} item${totalCount !== 1 ? 's' : ''})`;
  $('#subtotalValue').textContent = fmt(total);
  $('#shippingValue').textContent = shipping;
  $('#totalValue').textContent = fmt(total + shippingAmount);
}

/* ============================================================
   PAGE ROUTING
   ============================================================ */
function navigate(page, options = {}) {
  // Hide all pages
  $$('.page-view').forEach(p => p.classList.remove('is-active'));

  // Show target
  const pageEl = $(`#page-${page}`);
  if (!pageEl) return;
  pageEl.classList.add('is-active');
  state.currentPage = page;

  // Close mobile menu
  $('#mobileMenu').classList.remove('is-open');

  // Page-specific setup
  if (page === 'home') {
    renderHome();
  } else if (page === 'list') {
    if (options.filter) state.activeFilter = options.filter;
    else state.activeFilter = 'All';
    renderListPage();
  } else if (page === 'detail') {
    renderDetailPage(options.bookId);
  } else if (page === 'bag') {
    renderBagPage();
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ============================================================
   EVENT DELEGATION
   ============================================================ */
document.addEventListener('click', function(e) {
  const target = e.target;

  // [data-page] navigation links
  const pageLink = target.closest('[data-page]');
  if (pageLink) {
    const page = pageLink.dataset.page;
    const filter = pageLink.dataset.filter || null;
    navigate(page, filter ? { filter } : {});
    return;
  }

  // Book card click → detail
  const bookCard = target.closest('.book-card');
  if (bookCard) {
    const bookId = parseInt(bookCard.dataset.bookId, 10);
    navigate('detail', { bookId });
    return;
  }

  // Add to bag from detail
  if (target.closest('#detailAddBtn')) {
    addToBag(state.currentBookId);
    return;
  }

  // Wishlist
  if (target.closest('#wishlistBtn')) {
    const btn = $('#wishlistBtn');
    const isWished = btn.classList.toggle('wished');
    showToast(isWished ? 'Added to wishlist' : 'Removed from wishlist');
    return;
  }

  // Remove from bag
  const removeBtn = target.closest('[data-remove]');
  if (removeBtn) {
    removeFromBag(parseInt(removeBtn.dataset.remove, 10));
    return;
  }

  // Quantity change
  const qtyBtn = target.closest('[data-qty-change]');
  if (qtyBtn) {
    const bookId = parseInt(qtyBtn.dataset.qtyId, 10);
    const delta = parseInt(qtyBtn.dataset.qtyChange, 10);
    updateQty(bookId, delta);
    return;
  }

  // Bag button → bag page
  if (target.closest('#bagBtn')) {
    navigate('bag');
    return;
  }

  // Sign in buttons → open modal
  if (target.closest('#signinBtn') || target.closest('#signinFromBag') || target.closest('#checkoutBtn')) {
    openModal();
    return;
  }

  // Modal close
  if (target.closest('#modalClose') || target.id === 'loginModal') {
    closeModal();
    return;
  }

  // Sign in from modal
  if (target.closest('#signInModalBtn')) {
    handleSignIn();
    return;
  }

  // Hero nav buttons
  if (target.closest('#heroPrev')) { changeSlide(-1); return; }
  if (target.closest('#heroNext')) { changeSlide(1); return; }

  // Hero dots
  const dot = target.closest('.hero__dot');
  if (dot) {
    goToSlide(parseInt(dot.dataset.index, 10));
    return;
  }

  // Filter tabs
  const filterTab = target.closest('.filter-tab');
  if (filterTab) {
    state.activeFilter = filterTab.dataset.filter;
    state.sortBy = $('#sortSelect').value;
    renderListPage();
    return;
  }
});

// Sort select
$('#sortSelect')?.addEventListener('change', function() {
  state.sortBy = this.value;
  renderListPage();
});

// Keyboard navigation for book cards & genre cards
document.addEventListener('keydown', function(e) {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest('.book-card, .genre-card');
  if (card) {
    e.preventDefault();
    card.click();
  }
});

/* ============================================================
   HAMBURGER MENU
   ============================================================ */
$('#hamburgerBtn').addEventListener('click', function() {
  const menu = $('#mobileMenu');
  menu.classList.toggle('is-open');
  // Animate hamburger
  const spans = $$('span', this);
  const isOpen = menu.classList.contains('is-open');
  if (isOpen) {
    spans[0].style.transform = 'rotate(45deg) translate(4px, 4px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(4px, -4px)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.opacity = '';
    spans[2].style.transform = '';
  }
});

/* ============================================================
   HERO SLIDER
   ============================================================ */
let currentSlide = 0;
const slides = () => $$('.hero__slide');
const dots = () => $$('.hero__dot');

function goToSlide(index) {
  slides().forEach((s, i) => s.classList.toggle('is-active', i === index));
  dots().forEach((d, i) => d.classList.toggle('is-active', i === index));
  currentSlide = index;
}

function changeSlide(delta) {
  const n = slides().length;
  goToSlide((currentSlide + delta + n) % n);
}

// Auto-advance every 5 seconds
let sliderInterval = setInterval(() => changeSlide(1), 5000);

// Reset interval on manual nav
function resetSliderInterval() {
  clearInterval(sliderInterval);
  sliderInterval = setInterval(() => changeSlide(1), 5000);
}

$('#heroPrev')?.addEventListener('click', resetSliderInterval);
$('#heroNext')?.addEventListener('click', resetSliderInterval);

// Pause on hover
$('#heroSlider')?.addEventListener('mouseenter', () => clearInterval(sliderInterval));
$('#heroSlider')?.addEventListener('mouseleave', () => {
  sliderInterval = setInterval(() => changeSlide(1), 5000);
});

/* ============================================================
   MODAL
   ============================================================ */
function openModal() {
  const modal = $('#loginModal');
  modal.classList.add('is-open');
  setTimeout(() => $('#emailInput')?.focus(), 100);
}

function closeModal() {
  $('#loginModal').classList.remove('is-open');
}

function handleSignIn() {
  const email = $('#emailInput').value.trim();
  const pw = $('#passwordInput').value;
  if (!email || !pw) {
    showToast('Please fill in all fields');
    return;
  }
  closeModal();
  showToast(`Welcome back, ${email.split('@')[0]}!`);
}

// Close modal on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#loginModal').classList.contains('is-open')) {
    closeModal();
  }
});

// Enter key on modal form
$('#passwordInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') handleSignIn();
});

/* ============================================================
   SEARCH (simple filter on list page)
   ============================================================ */
$('#searchInput')?.addEventListener('input', function() {
  const q = this.value.trim().toLowerCase();
  if (!q) return;

  // Navigate to list and filter
  state.activeFilter = 'All';
  navigate('list');

  // Filter grid manually
  $$('.book-card', $('#listGrid')).forEach(card => {
    const bookId = parseInt(card.dataset.bookId, 10);
    const book = BOOKS.find(b => b.id === bookId);
    if (!book) return;
    const match = book.title.toLowerCase().includes(q) ||
                  book.author.toLowerCase().includes(q) ||
                  book.genre.toLowerCase().includes(q);
    card.style.display = match ? '' : 'none';
  });
});

/* ============================================================
   INIT
   ============================================================ */
renderHome();


/* ============================================================
   SCROLL REVEAL
   ============================================================ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

function observeReveal() {
  $$('.section').forEach((el) => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
}

observeReveal();


/* ============================================================
   SKELETON LOADING
   ============================================================ */
function buildSkeletonCards(count) {
  return Array.from({ length: count }, () => `
    <article class="book-card book-card--skeleton">
      <div class="book-card__cover-wrap">
        <div class="skeleton skeleton-cover"></div>
      </div>
      <div class="book-card__info">
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-author"></div>
        <div class="skeleton skeleton-price"></div>
      </div>
    </article>`).join('');
}

function renderWithSkeleton(gridId, books, delay = 400) {
  const grid = $(`#${gridId}`);
  if (!grid) return;
  grid.innerHTML = buildSkeletonCards(books.length || 5);
  setTimeout(() => {
    grid.innerHTML = books.map((b) => buildBookCard(b)).join('');
    observeReveal();
  }, delay);
}
