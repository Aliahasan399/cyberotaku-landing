/* ============================================================
   CyberOtaku — Interactive Shopping Cart App
   ============================================================
   A vanilla JS shopping experience with LocalStorage persistence.
   Written for portfolio-readability — clean, commented, modular.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // =============================================================
  //  1. PRODUCT CATALOG
  //  Static data — in production this would come from an API.
  // =============================================================
  const products = [
    { id: 1,  name: 'Neon Genesis Figure',      category: 'Figures',      image: 'https://images.unsplash.com/photo-1566576912328-58e22867e104?w=400&h=400&fit=crop', rating: 4.8, reviews: 246, price: 49.99 },
    { id: 2,  name: 'Cyber Samurai Hoodie',      category: 'Apparel',      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop', rating: 4.6, reviews: 189, price: 59.99 },
    { id: 3,  name: 'Pixel Blade Keychain',      category: 'Accessories',  image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop', rating: 4.9, reviews: 312, price: 14.99 },
    { id: 4,  name: 'Holographic Poster Pack',   category: 'Posters',      image: 'https://images.unsplash.com/photo-1534445867742-43195f401b6c?w=400&h=400&fit=crop', rating: 4.7, reviews: 158, price: 24.99 },
    { id: 5,  name: 'Limited Edition Cap',       category: 'Apparel',      image: 'https://images.unsplash.com/photo-1521369909029-2afed882baee?w=400&h=400&fit=crop', rating: 4.5, reviews: 97,  price: 34.99 },
    { id: 6,  name: 'Anime Soundtrack Vinyl',    category: 'Music',        image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop', rating: 4.9, reviews: 204, price: 39.99 },
    { id: 7,  name: 'Mystery Figure Box',        category: 'Figures',      image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=400&fit=crop', rating: 4.4, reviews: 421, price: 29.99 },
    { id: 8,  name: 'Retro Game Cartridge',      category: 'Collectibles', image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b2a1f?w=400&h=400&fit=crop', rating: 4.8, reviews: 136, price: 44.99 },
  ];

  // Build a quick-lookup map so we can fetch a product by ID in O(1)
  const productMap = {};
  products.forEach(p => { productMap[p.id] = p; });

  // =============================================================
  //  2. DOM REFS
  //  Cache element lookups so we're not querying the DOM repeatedly.
  // =============================================================
  const grid            = document.getElementById('productGrid');
  const badge           = document.getElementById('cartBadge');
  const drawerBody      = document.getElementById('cartDrawerBody');
  const drawerTotal     = document.getElementById('cartDrawerTotal');
  const drawerCount     = document.getElementById('cartDrawerCount');
  const cartToggle      = document.getElementById('cartToggle');
  const cartDrawer      = document.getElementById('cartDrawer');
  const cartOverlay     = document.getElementById('cartOverlay');
  const cartDrawerClose = document.getElementById('cartDrawerClose');
  const navbar          = document.getElementById('navbar');
  const navToggle       = document.getElementById('navToggle');
  const navMenu         = document.getElementById('navMenu');

  // =============================================================
  //  3. LOCALSTORAGE KEY
  // =============================================================
  const STORAGE_KEY = 'cyberotaku_cart';

  // =============================================================
  //  4. CART STATE
  //  cartItems: array of { id, name, price, image, qty }
  //  Initialised from LocalStorage so the cart survives refreshes.
  // =============================================================

  /** Load cart from LocalStorage (returns empty array if nothing saved) */
  function loadCart() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      // Corrupted data? Start fresh.
      return [];
    }
  }

  /** Save current cart to LocalStorage */
  function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
  }

  // Initialise cart from saved state
  let cartItems = loadCart();

  // =============================================================
  //  5. PRODUCT CARD RENDERER
  // =============================================================

  /** Convert a numeric rating (e.g. 4.8) into ★/☆ stars */
  function renderStars(rating) {
    const full  = Math.floor(rating);
    const half  = rating - full >= 0.5;
    let s = '';
    for (let i = 0; i < full; i++) s += '★';
    if (half) s += '★';
    for (let i = full + (half ? 1 : 0); i < 5; i++) s += '☆';
    return s;
  }

  /** Create a single <article class="product-card"> from product data */
  function createCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.id = product.id;

    card.innerHTML = `
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-category">${product.category}</span>
      </div>
      <div class="product-body">
        <h3 class="product-name"><a href="#">${product.name}</a></h3>
        <div class="product-rating">
          <span class="stars">${renderStars(product.rating)}</span>
          ${product.rating} (${product.reviews})
        </div>
        <div class="product-footer">
          <span class="product-price">$${product.price.toFixed(2)}</span>
          <button class="btn-add" data-id="${product.id}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add
          </button>
        </div>
      </div>
    `;

    return card;
  }

  // Inject all cards into the grid
  products.forEach(p => grid.appendChild(createCard(p)));

  // =============================================================
  //  6. CART DRAWER RENDERER
  //  Reads cartItems and redraws the drawer contents + totals.
  // =============================================================

  function renderCartDrawer() {
    // ── Empty state ──
    if (cartItems.length === 0) {
      drawerBody.innerHTML = `
        <div class="cart-drawer-empty">
          <div class="cart-drawer-empty-icon">🛍️</div>
          <p class="cart-drawer-empty-text">Your cart is empty.<br>Add some gear to get started.</p>
        </div>
      `;
      drawerTotal.textContent = '$0.00';
      drawerCount.textContent = '(0)';
      return;
    }

    // ── Build item rows ──
    let html = '';
    let total = 0;

    cartItems.forEach((item) => {
      const lineTotal = item.price * item.qty;
      total += lineTotal;

      html += `
        <div class="cart-item">
          <img class="cart-item-img" src="${item.image}" alt="${item.name}" loading="lazy">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">$${lineTotal.toFixed(2)}</div>
          </div>
          <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove ${item.name}">✕</button>
        </div>
      `;
    });

    drawerBody.innerHTML = html;
    drawerTotal.textContent = `$${total.toFixed(2)}`;
    drawerCount.textContent = `(${cartItems.reduce((s, i) => s + i.qty, 0)})`;

    // ── Wire up remove buttons ──
    // Each remove button's data-id holds the product ID to delete.
    drawerBody.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.currentTarget.dataset.id);
        cartItems = cartItems.filter(item => item.id !== id);
        saveCart();            // 📦 persist to LocalStorage
        updateBadge();
        renderCartDrawer();    // re-render with item removed
      });
    });
  }

  // =============================================================
  //  7. BADGE UPDATER
  //  Syncs the navbar badge with total item quantity.
  // =============================================================

  function updateBadge() {
    const count = cartItems.reduce((s, i) => s + i.qty, 0);
    badge.textContent = count;

    // Bump animation — a quick elastic pop to draw attention
    badge.classList.add('bump');
    setTimeout(() => badge.classList.remove('bump'), 300);
  }

  // =============================================================
  //  8. ADD TO CART
  //  Delegated click on the product grid.
  //  If the product is already in the cart we increment qty instead
  //  of duplicating the entry.
  // =============================================================

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add');
    if (!btn) return;

    const id      = parseInt(btn.dataset.id);
    const product = productMap[id];
    if (!product) return;

    // ── Existing item? Just bump quantity ──
    const existing = cartItems.find(item => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cartItems.push({
        id:    product.id,
        name:  product.name,
        price: product.price,
        image: product.image,
        qty:   1,
      });
    }

    saveCart();            // 📦 persist to LocalStorage
    updateBadge();
    renderCartDrawer();

    // ── Visual "Added!" feedback on the button ──
    btn.classList.add('added');
    btn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      Added
    `;

    // Revert after 1.5 s
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Add
      `;
    }, 1500);
  });

  // =============================================================
  //  9. CART DRAWER TOGGLE
  //  Opens / closes the slide-out sidebar + overlay.
  // =============================================================

  function openDrawer() {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden'; // prevent background scroll
  }

  function closeDrawer() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ── Open  → cart icon click ──
  cartToggle.addEventListener('click', (e) => {
    e.preventDefault();
    openDrawer();
  });

  // ── Close → ✕ button or overlay backdrop ──
  cartDrawerClose.addEventListener('click', closeDrawer);
  cartOverlay.addEventListener('click', closeDrawer);

  // =============================================================
  //  10. INIT — restore badge + drawer from LocalStorage on load
  // =============================================================

  updateBadge();
  renderCartDrawer();

  // =============================================================
  //  11. NAVBAR: SCROLL EFFECT
  //  Adds a .scrolled class for extra opacity + shadow on scroll.
  // =============================================================

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  // =============================================================
  //  12. MOBILE MENU TOGGLE
  //  Hamburger icon slides the nav in from the right on small screens.
  // =============================================================

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('open');
    document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
  });

  // Close the mobile menu when a nav link is tapped
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // =============================================================
  //  13. ACTIVE NAV LINK HIGHLIGHT
  //  Highlights the current section's link as the user scrolls.
  // =============================================================

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function updateActiveLink() {
    const scrollPos = window.scrollY + 120; // offset for fixed navbar

    sections.forEach(section => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink);
  updateActiveLink(); // run once on load

  // =============================================================
  //  14. SCROLL-REVEAL ANIMATION
  //  Product cards fade + slide up as they enter the viewport.
  //  Uses IntersectionObserver with staggered delays for a cascade.
  // =============================================================

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.style.opacity    = '1';
            entry.target.style.transform  = 'translateY(0)';
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.product-card').forEach((card, i) => {
      card.style.opacity    = '0';
      card.style.transform  = 'translateY(30px)';
      card.style.transition = `opacity 0.6s ease, transform 0.6s ease`;
      card.style.transitionDelay = `${i * 0.08}s`; // cascade each card
      observer.observe(card);
    });
  }

  // =============================================================
  //  15. READY
  // =============================================================

  console.log('🔷 CyberOtaku — cart ready with LocalStorage persistence');
});
