document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('products');
  renderFooter();
  initCatalogPage();
});

const catalogState = {
  search: '',
  category: 'All',
  sort: 'newest'
};

const catalogProductMap = new Map();
let searchDebounceTimer = null;

function initCatalogPage() {
  const params = new URLSearchParams(window.location.search);
  catalogState.search = params.get('search') || '';
  catalogState.category = params.get('category') || 'All';
  catalogState.sort = params.get('sort') || 'newest';

  const localSearchInput = document.getElementById('local-search-input');
  const sortSelect = document.getElementById('sort-select');

  if (localSearchInput) {
    localSearchInput.value = catalogState.search;
    localSearchInput.addEventListener('input', (e) => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        catalogState.search = e.target.value.trim();
        syncUrlAndFetch();
      }, 240);
    });
  }

  if (sortSelect) {
    sortSelect.value = catalogState.sort;
    sortSelect.addEventListener('change', (e) => {
      catalogState.sort = e.target.value;
      syncUrlAndFetch();
    });
  }

  fetchAndRenderCatalog();
}

function syncUrlAndFetch() {
  const params = new URLSearchParams();
  if (catalogState.search) params.set('search', catalogState.search);
  if (catalogState.category && catalogState.category !== 'All') {
    params.set('category', catalogState.category);
  }
  if (catalogState.sort && catalogState.sort !== 'newest') {
    params.set('sort', catalogState.sort);
  }

  const nextUrl = params.toString() ? `products.html?${params.toString()}` : 'products.html';
  window.history.replaceState({}, '', nextUrl);
  fetchAndRenderCatalog();
}

function renderCategoryPills(categories) {
  const pillsContainer = document.getElementById('category-pills');
  if (!pillsContainer) return;

  const allCategories = ['All', ...categories];
  pillsContainer.innerHTML = allCategories
    .map(
      (cat) => `
      <button
        type="button"
        class="filter-pill ${catalogState.category === cat ? 'active' : ''}"
        data-category="${escapeHtml(cat)}"
      >
        ${escapeHtml(cat)}
      </button>
    `
    )
    .join('');

  pillsContainer.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      catalogState.category = btn.dataset.category;
      syncUrlAndFetch();
    });
  });
}

async function fetchAndRenderCatalog() {
  const grid = document.getElementById('products-grid');
  const heading = document.getElementById('catalog-heading');
  const countEl = document.getElementById('catalog-count');

  if (grid) grid.innerHTML = renderSkeletonCards(8);

  const query = new URLSearchParams();
  if (catalogState.search) query.set('search', catalogState.search);
  if (catalogState.category && catalogState.category !== 'All') {
    query.set('category', catalogState.category);
  }
  if (catalogState.sort) query.set('sort', catalogState.sort);

  try {
    const data = await apiRequest(`/products?${query.toString()}`);
    const products = data.products || [];
    const categories = data.categories || [];

    catalogProductMap.clear();
    products.forEach((p) => catalogProductMap.set(p._id, p));

    renderCategoryPills(categories);

    if (heading) {
      heading.textContent =
        catalogState.category !== 'All'
          ? `${catalogState.category}`
          : catalogState.search
            ? `Search: "${catalogState.search}"`
            : 'All Products';
    }

    if (countEl) {
      countEl.textContent = `Showing ${products.length} product${products.length === 1 ? '' : 's'}`;
    }

    if (!grid) return;

    if (!products.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">🔍</div>
          <h3>No matching products found</h3>
          <p>Try clearing your search keyword or switching to another category.</p>
          <button type="button" class="btn btn-primary" id="reset-filters-btn">Reset Filters</button>
        </div>
      `;
      document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
        catalogState.search = '';
        catalogState.category = 'All';
        catalogState.sort = 'newest';
        const localInput = document.getElementById('local-search-input');
        const sortSel = document.getElementById('sort-select');
        if (localInput) localInput.value = '';
        if (sortSel) sortSel.value = 'newest';
        syncUrlAndFetch();
      });
      return;
    }

    grid.innerHTML = products.map(renderProductCard).join('');
  } catch (error) {
    showToast(error.message || 'Failed to load products.', 'error');
    if (grid) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">⚠️</div>
          <h3>Unable to load catalog</h3>
          <p>${escapeHtml(error.message)}</p>
        </div>
      `;
    }
  }
}

document.addEventListener('click', (event) => {
  const btn = event.target.closest('.js-add-cart');
  if (!btn) return;
  const product = catalogProductMap.get(btn.dataset.id);
  if (product) {
    addToCart(product, 1);
  }
});
