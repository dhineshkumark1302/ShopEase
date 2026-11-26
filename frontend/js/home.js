document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('home');
  renderFooter();
  loadHomeProducts();
});

const homeProductMap = new Map();

async function loadHomeProducts() {
  const featuredGrid = document.getElementById('featured-products-grid');
  const trendingGrid = document.getElementById('trending-products-grid');

  if (featuredGrid) featuredGrid.innerHTML = renderSkeletonCards(4);
  if (trendingGrid) trendingGrid.innerHTML = renderSkeletonCards(4);

  try {
    const [featuredRes, trendingRes] = await Promise.all([
      apiRequest('/products?featured=true&limit=4'),
      apiRequest('/products?trending=true&limit=4')
    ]);

    const featured = featuredRes.products || [];
    const trending = trendingRes.products || [];

    [...featured, ...trending].forEach((p) => homeProductMap.set(p._id, p));

    if (featuredGrid) {
      featuredGrid.innerHTML = featured.length
        ? featured.map(renderProductCard).join('')
        : '<div class="empty-state" style="grid-column: 1 / -1;"><h3>No featured products yet</h3></div>';
    }

    if (trendingGrid) {
      trendingGrid.innerHTML = trending.length
        ? trending.map(renderProductCard).join('')
        : '<div class="empty-state" style="grid-column: 1 / -1;"><h3>No trending products yet</h3></div>';
    }
  } catch (error) {
    showToast(error.message || 'Unable to load products from server.', 'error');
    const errorMarkup = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-icon">⚠️</div>
        <h3>Could not connect to ShopEase API</h3>
        <p>${escapeHtml(error.message)}. Make sure the backend server and MongoDB are running.</p>
      </div>
    `;
    if (featuredGrid) featuredGrid.innerHTML = errorMarkup;
    if (trendingGrid) trendingGrid.innerHTML = '';
  }
}

document.addEventListener('click', (event) => {
  const btn = event.target.closest('.js-add-cart');
  if (!btn) return;
  const product = homeProductMap.get(btn.dataset.id);
  if (product) {
    addToCart(product, 1);
  }
});
