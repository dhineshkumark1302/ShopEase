document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('products');
  renderFooter();
  loadProductDetails();
});

const relatedMap = new Map();

async function loadProductDetails() {
  const container = document.getElementById('product-detail-container');
  const breadcrumbName = document.getElementById('breadcrumb-name');
  const relatedSection = document.getElementById('related-section');
  const relatedGrid = document.getElementById('related-products-grid');

  const productId = new URLSearchParams(window.location.search).get('id');
  if (!productId) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📦</div>
        <h3>No product selected</h3>
        <p>Browse our catalog to pick a product and view full specifications.</p>
        <a href="products.html" class="btn btn-primary">Browse Products</a>
      </div>
    `;
    return;
  }

  try {
    const data = await apiRequest(`/products/${encodeURIComponent(productId)}`);
    const product = data.product;
    const related = data.relatedProducts || [];

    document.title = `${product.name} – ShopEase`;
    if (breadcrumbName) breadcrumbName.textContent = product.name;

    const originalPrice = computeOriginalPrice(product.price, product.discount);
    const stock = Number(product.stock || 0);
    let selectedQty = 1;

    container.innerHTML = `
      <div class="detail-card">
        <div class="detail-image-box">
          <img
            src="${escapeHtml(resolveImageUrl(product.image))}"
            alt="${escapeHtml(product.name)}"
            onerror="this.src='/assets/images/placeholder.svg'"
          />
        </div>

        <div class="detail-meta">
          <span class="product-category">${escapeHtml(product.category)} • ${escapeHtml(product.brand || 'ShopEase Select')}</span>
          <h1>${escapeHtml(product.name)}</h1>

          <div class="rating-row" style="font-size: 0.95rem;">
            <span class="stars">${renderStars(product.rating)}</span>
            <strong>${Number(product.rating || 4.5).toFixed(1)}</strong>
            <span class="rating-count">(${product.numReviews || 24} verified reviews)</span>
          </div>

          <div class="detail-price-box">
            <span class="price-current">${formatPrice(product.price)}</span>
            ${originalPrice ? `<span class="price-old" style="font-size: 1.05rem;">${formatPrice(originalPrice)}</span>` : ''}
            ${
              product.discount > 0
                ? `<span class="discount-badge" style="position: static;">Save ${escapeHtml(product.discount)}%</span>`
                : ''
            }
          </div>

          <p style="color: var(--text-muted); margin-bottom: 20px; font-size: 0.98rem;">
            ${escapeHtml(product.description)}
          </p>

          <div style="margin-bottom: 20px;">
            <strong>Availability: </strong>
            ${
              stock > 0
                ? `<span style="color: var(--success); font-weight: 700;">In Stock (${stock} units available)</span>`
                : `<span style="color: var(--danger); font-weight: 700;">Currently Out of Stock</span>`
            }
          </div>

          <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 22px;">
            <div>
              <span style="display: block; font-size: 0.8rem; font-weight: 700; color: var(--text-light); margin-bottom: 5px;">Quantity</span>
              <div class="qty-stepper">
                <button type="button" id="qty-dec" ${stock === 0 ? 'disabled' : ''}>−</button>
                <span id="qty-value">1</span>
                <button type="button" id="qty-inc" ${stock === 0 ? 'disabled' : ''}>+</button>
              </div>
            </div>

            <div style="display: flex; gap: 12px; flex: 1; padding-top: 18px; min-width: 240px;">
              <button type="button" class="btn btn-primary btn-lg" style="flex: 1;" id="detail-add-cart" ${stock === 0 ? 'disabled' : ''}>
                ${stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button type="button" class="btn btn-secondary btn-lg" id="detail-buy-now" ${stock === 0 ? 'disabled' : ''}>
                Buy Now
              </button>
            </div>
          </div>

          <div style="border-top: 1px solid var(--border); padding-top: 16px; display: grid; gap: 6px; font-size: 0.86rem; color: var(--text-muted);">
            <div>✓ Free express shipping on orders over $100</div>
            <div>✓ 14-day easy replacement guarantee</div>
          </div>
        </div>
      </div>
    `;

    const qtyValueEl = document.getElementById('qty-value');
    document.getElementById('qty-dec')?.addEventListener('click', () => {
      if (selectedQty > 1) {
        selectedQty -= 1;
        qtyValueEl.textContent = selectedQty;
      }
    });

    document.getElementById('qty-inc')?.addEventListener('click', () => {
      if (selectedQty < stock) {
        selectedQty += 1;
        qtyValueEl.textContent = selectedQty;
      } else {
        showToast(`Maximum available stock is ${stock}.`, 'warning');
      }
    });

    document.getElementById('detail-add-cart')?.addEventListener('click', () => {
      addToCart(product, selectedQty);
    });

    document.getElementById('detail-buy-now')?.addEventListener('click', () => {
      if (addToCart(product, selectedQty)) {
        window.location.href = 'checkout.html';
      }
    });

    if (related.length && relatedSection && relatedGrid) {
      related.forEach((p) => relatedMap.set(p._id, p));
      relatedSection.style.display = 'block';
      relatedGrid.innerHTML = related.map(renderProductCard).join('');
    }
  } catch (error) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">❌</div>
        <h3>Product Not Found</h3>
        <p>${escapeHtml(error.message)}</p>
        <a href="products.html" class="btn btn-primary">Back to Products</a>
      </div>
    `;
  }
}

document.addEventListener('click', (event) => {
  const btn = event.target.closest('.js-add-cart');
  if (!btn) return;
  const product = relatedMap.get(btn.dataset.id);
  if (product) {
    addToCart(product, 1);
  }
});
