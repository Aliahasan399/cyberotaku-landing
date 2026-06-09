/* ============================================================
   CyberOtaku — Landing Page Scripts
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── SAMPLE PRODUCT DATA ─────────────────────────────── */
  const products = [
    {
      id: 1,
      name: 'Neon Genesis Figure',
      category: 'Figures',
      emoji: '🗡️',
      rating: 4.8,
      reviews: 246,
      price: 49.99,
    },
    {
      id: 2,
      name: 'Cyber Samurai Hoodie',
      category: 'Apparel',
      emoji: '👘',
      rating: 4.6,
      reviews: 189,
      price: 59.99,
    },
    {
      id: 3,
      name: 'Pixel Blade Keychain',
      category: 'Accessories',
      emoji: '🔑',
      rating: 4.9,
      reviews: 312,
      price: 14.99,
    },
    {
      id: 4,
      name: 'Holographic Poster Pack',
      category: 'Posters',
      emoji: '🎴',
      rating: 4.7,
      reviews: 158,
      price: 24.99,
    },
    {
      id: 5,
      name: 'Limited Edition Cap',
      category: 'Apparel',
      emoji: '🧢',
      rating: 4.5,
      reviews: 97,
      price: 34.99,
    },
    {
      id: 6,
      name: 'Anime Soundtrack Vinyl',
      category: 'Music',
      emoji: '🎵',
      rating: 4.9,
      reviews: 204,
      price: 39.99,
    },
    {
      id: 7,
      name: 'Mystery Figure Box',
      category: 'Figures',
      emoji: '📦',
      rating: 4.4,
      reviews: 421,
      price: 29.99,
    },
    {
      id: 8,
      name: 'Retro Game Cartridge',
      category: 'Collectibles',
      emoji: '🕹️',
      rating: 4.8,
      reviews: 136,
      price: 44.99,
    },
  ];

  /* ─── RENDER PRODUCT CARDS ────────────────────────────── */
  const grid = document.getElementById('productGrid');

  function renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    let s = '';
    for (let i = 0; i < full; i++) s += '★';
    if (half) s += '★';
    const empty = 5 - Math.ceil(rating);
    for (let i = 0; i < empty; i++) s += '☆';
    return s;
  }

  function createCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.id = product.id;

    card.innerHTML = `
      <div class="product-image">
        <span class="placeholder-img" role="img" aria-label="${product.name}">${product.emoji}</span>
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

  products.forEach(p => grid.appendChild(createCard(p)));

  /* ─── CART FUNCTIONALITY ──────────────────────────────── */
  const badge = document.getElementById('cartBadge');
  let cartCount = 0;

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add');
    if (!btn) return;

    cartCount++;
    badge.textContent = cartCount;
    badge.classList.add('bump');
    setTimeout(() => badge.classList.remove('bump'), 300);

    btn.classList.add('added');
    btn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      Added
    `;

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

  /* ─── NAVBAR SCROLL EFFECT ────────────────────────────── */
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  /* ─── MOBILE MENU TOGGLE ──────────────────────────────── */
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    menu.classList.toggle('open');
    document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
  });

  /* Close menu on link click */
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      menu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ─── ACTIVE NAV LINK ON SCROLL ───────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function updateActiveLink() {
    const scrollPos = window.scrollY + 120;

    sections.forEach(section => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink);
  updateActiveLink();

  /* ─── SMOOTH REVEAL ON SCROLL (optional enhancement) ─── */
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.product-card').forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(30px)';
      card.style.transition = `opacity 0.6s ease, transform 0.6s ease`;
      card.style.transitionDelay = `${i * 0.08}s`;
      observer.observe(card);
    });
  }

  console.log('🔷 CyberOtaku — ready for business!');
});
