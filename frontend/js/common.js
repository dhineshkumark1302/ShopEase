/**
 * Shared Navigation, Footer, Product Card Renderer & Toast Notifications
 */

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPrice(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

function computeOriginalPrice(price, discount) {
  const d = Number(discount || 0);
  if (d <= 0 || d >= 95) return null;
  return Number((Number(price) / (1 - d / 100)).toFixed(2));
}

function renderStars(rating = 4.5) {
  const rounded = Math.round(Number(rating) * 2) / 2;
  const full = Math.floor(rounded);
  const empty = 5 - full;
  return `${'★'.repeat(full)}${'☆'.repeat(empty)}`;
}

function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: '✓',
    error: '✕',
    warning: '!',
    info: 'ℹ'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || '•'}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}

function updateCartBadge() {
  const badge = document.getElementById('nav-cart-count');
  if (badge) {
    badge.textContent = getCartCount();
  }
}

function logoutUser() {
  clearSession();
  showToast('You have been logged out.', 'info');
  renderNavbar();
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 450);
}

function renderNavbar(activePage = '') {
  const mount = document.getElementById('navbar-mount');
  if (!mount) return;

  const user = getCurrentUser();
  const cartCount = getCartCount();
  const initialSearch = new URLSearchParams(window.location.search).get('search') || '';

  const authMarkup = user
    ? `
      <div class="user-pill" title="${escapeHtml(user.email)}">
        <span class="user-avatar">${escapeHtml(user.name.charAt(0).toUpperCase())}</span>
        <span>${escapeHtml(user.name.split(' ')[0])}</span>
      </div>
      ${
        user.role === 'admin'
          ? `<a href="admin.html" class="btn btn-sm btn-secondary">Admin Panel</a>`
          : ''
      }
      <button type="button" id="nav-logout-btn" class="btn btn-sm btn-outline-light">Logout</button>
    `
    : `
      <a href="login.html" class="btn btn-sm btn-outline-light">Login</a>
      <a href="register.html" class="btn btn-sm btn-primary">Register</a>
    `;

  mount.innerHTML = `
    <div class="promo-strip">
      Free Express Shipping on orders over <strong>$100</strong> • Internship Showcase Build for <strong>SAKRIX GROUP</strong>
    </div>
    <header class="navbar">
      <div class="container navbar-inner">
        <a href="index.html" class="brand-logo">
          <span class="brand-mark">S</span>
          <span>Shop<em>Ease</em></span>
        </a>

        <form class="nav-search" id="global-search-form" role="search">
          <input
            type="search"
            id="global-search-input"
            placeholder="Search headphones, sneakers, watches, home..."
            value="${escapeHtml(initialSearch)}"
            aria-label="Search products"
          />
          <button type="submit">Search</button>
        </form>

        <nav class="nav-links" id="nav-links">
          <a href="index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}">Home</a>
          <a href="products.html" class="nav-link ${activePage === 'products' ? 'active' : ''}">Products</a>
          ${
            user
              ? `<a href="orders.html" class="nav-link ${activePage === 'orders' ? 'active' : ''}">My Orders</a>`
              : ''
          }
          ${
            user && user.role === 'admin'
              ? `<a href="admin.html" class="nav-link ${activePage === 'admin' ? 'active' : ''}">Dashboard</a>`
              : ''
          }
        </nav>

        <div class="nav-actions">
          <a href="cart.html" class="cart-btn" aria-label="Shopping Cart">
            <span>🛒</span>
            <span>Cart</span>
            <span class="cart-badge" id="nav-cart-count">${cartCount}</span>
          </a>
          ${authMarkup}
          <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Toggle Menu">☰</button>
        </div>
      </div>
    </header>
  `;

  const searchForm = document.getElementById('global-search-form');
  searchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('global-search-input').value.trim();
    const targetUrl = q ? `products.html?search=${encodeURIComponent(q)}` : 'products.html';
    window.location.href = targetUrl;
  });

  document.getElementById('nav-logout-btn')?.addEventListener('click', logoutUser);

  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('nav-links')?.classList.toggle('open');
  });
}

function renderFooter() {
  const mount = document.getElementById('footer-mount');
  if (!mount) return;

  mount.innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="brand-logo" style="margin-bottom: 12px;">
              <span class="brand-mark">S</span>
              <span>Shop<em>Ease</em></span>
            </a>
            <p style="font-size: 0.9rem; color: #94a3b8; max-width: 320px;">
              Modern full-stack e-commerce platform built with Vanilla JS, Node.js, Express, and MongoDB for the SAKRIX GROUP Full Stack Development Internship.
            </p>
          </div>
          <div>
            <h4>Shop Categories</h4>
            <ul>
              <li><a href="products.html?category=Electronics">Electronics</a></li>
              <li><a href="products.html?category=Fashion">Fashion</a></li>
              <li><a href="products.html?category=Home%20%26%20Living">Home & Living</a></li>
              <li><a href="products.html?category=Accessories">Accessories</a></li>
            </ul>
          </div>
          <div>
            <h4>Customer Account</h4>
            <ul>
              <li><a href="cart.html">Shopping Cart</a></li>
              <li><a href="orders.html">Track My Orders</a></li>
              <li><a href="login.html">Sign In</a></li>
              <li><a href="register.html">Create Account</a></li>
            </ul>
          </div>
          <div>
            <h4>Contact & Support</h4>
            <ul>
              <li>Email: support@shopease.com</li>
              <li>Phone: +91 98765 43210</li>
              <li>Location: SAKRIX GROUP Tech Park, Bengaluru</li>
              <li>Hours: Mon–Sat, 9:00 AM – 8:00 PM IST</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} ShopEase – Modern E-commerce Shopping Platform. All rights reserved.</span>
          <span>Built for SAKRIX GROUP Internship Task 1</span>
        </div>
      </div>
    </footer>
  `;
}

function renderProductCard(product) {
  const originalPrice = computeOriginalPrice(product.price, product.discount);
  const stock = Number(product.stock || 0);
  const stockBadge =
    stock === 0
      ? '<span class="stock-badge out-stock">Out of Stock</span>'
      : stock <= 5
        ? `<span class="stock-badge low-stock">Only ${stock} left</span>`
        : '<span class="stock-badge in-stock">In Stock</span>';

  return `
    <article class="product-card" data-product-id="${escapeHtml(product._id)}">
      <a href="product-details.html?id=${encodeURIComponent(product._id)}" class="product-media">
        ${
          product.discount > 0
            ? `<span class="discount-badge">-${escapeHtml(product.discount)}% OFF</span>`
            : ''
        }
        ${stockBadge}
        <img
          src="${escapeHtml(resolveImageUrl(product.image))}"
          alt="${escapeHtml(product.name)}"
          loading="lazy"
          onerror="this.src='/assets/images/placeholder.svg'"
        />
      </a>
      <div class="product-body">
        <span class="product-category">${escapeHtml(product.category)}</span>
        <a href="product-details.html?id=${encodeURIComponent(product._id)}" class="product-title">
          ${escapeHtml(product.name)}
        </a>
        <div class="rating-row">
          <span class="stars">${renderStars(product.rating)}</span>
          <span>${Number(product.rating || 4.5).toFixed(1)}</span>
          <span class="rating-count">(${product.numReviews || 24})</span>
        </div>
        <div class="price-row">
          <span class="price-current">${formatPrice(product.price)}</span>
          ${originalPrice ? `<span class="price-old">${formatPrice(originalPrice)}</span>` : ''}
        </div>
        <div class="product-actions">
          <button
            type="button"
            class="btn btn-primary btn-sm js-add-cart"
            data-id="${escapeHtml(product._id)}"
            ${stock === 0 ? 'disabled' : ''}
          >
            ${stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
          <a href="product-details.html?id=${encodeURIComponent(product._id)}" class="btn btn-outline btn-sm">
            View
          </a>
        </div>
      </div>
    </article>
  `;
}

function renderSkeletonCards(count = 4) {
  return Array.from({ length: count })
    .map(
      () => `
      <div class="product-card" style="padding: 16px;">
        <div class="skeleton" style="height: 190px; margin-bottom: 14px;"></div>
        <div class="skeleton" style="height: 14px; width: 45%; margin-bottom: 10px;"></div>
        <div class="skeleton" style="height: 18px; width: 90%; margin-bottom: 10px;"></div>
        <div class="skeleton" style="height: 22px; width: 55%; margin-bottom: 14px;"></div>
        <div class="skeleton" style="height: 36px; width: 100%;"></div>
      </div>
    `
    )
    .join('');
}

window.addEventListener('shopease:cart-updated', updateCartBadge);
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEYS.CART) updateCartBadge();
});
