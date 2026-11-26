document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('cart');
  renderFooter();
  renderCartPage();
});

function renderCartPage() {
  const container = document.getElementById('cart-content');
  const subtitle = document.getElementById('cart-subtitle');
  const cart = getCart();

  const totalUnits = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  if (subtitle) {
    subtitle.textContent =
      totalUnits > 0
        ? `You have ${totalUnits} item${totalUnits === 1 ? '' : 's'} in your cart`
        : 'Your shopping cart is currently empty';
  }

  if (!cart.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added any products yet. Explore our latest deals!</p>
        <a href="products.html" class="btn btn-primary btn-lg">Start Shopping</a>
      </div>
    `;
    return;
  }

  const subtotal = Number(
    cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0).toFixed(2)
  );
  const shippingFee = subtotal >= 100 ? 0 : 9.99;
  const totalAmount = Number((subtotal + shippingFee).toFixed(2));
  const freeShippingRemaining = Math.max(0, Number((100 - subtotal).toFixed(2)));

  container.innerHTML = `
    <div class="two-col-layout">
      <section class="panel">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 12px; margin-bottom: 12px;">
          <h2 style="font-size: 1.2rem; font-weight: 800;">Cart Items (${cart.length})</h2>
          <button type="button" class="btn btn-outline btn-sm" id="clear-cart-btn">Clear Cart</button>
        </div>

        <div id="cart-items-list">
          ${cart
            .map(
              (item) => `
            <div class="cart-item">
              <img
                src="${escapeHtml(resolveImageUrl(item.image))}"
                alt="${escapeHtml(item.name)}"
                class="cart-item-img"
                onerror="this.src='/assets/images/placeholder.svg'"
              />
              <div>
                <span class="product-category">${escapeHtml(item.category || 'Product')}</span>
                <a href="product-details.html?id=${encodeURIComponent(item.productId)}" style="font-weight: 700; font-size: 1.02rem; display: block; margin-bottom: 6px;">
                  ${escapeHtml(item.name)}
                </a>
                <div style="color: var(--text-muted); font-size: 0.9rem;">
                  Unit Price: <strong>${formatPrice(item.price)}</strong>
                </div>
              </div>

              <div class="cart-item-actions" style="display: flex; flex-direction: column; align-items: flex-end; gap: 10px;">
                <div style="font-size: 1.1rem; font-weight: 800;">
                  ${formatPrice(item.price * item.quantity)}
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                  <div class="qty-stepper">
                    <button type="button" class="js-qty-dec" data-id="${escapeHtml(item.productId)}">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" class="js-qty-inc" data-id="${escapeHtml(item.productId)}">+</button>
                  </div>
                  <button type="button" class="btn btn-danger btn-sm js-remove-item" data-id="${escapeHtml(item.productId)}">
                    Remove
                  </button>
                </div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <aside class="panel" style="position: sticky; top: 90px;">
        <h2 class="panel-title">Order Summary</h2>

        ${
          freeShippingRemaining > 0
            ? `<div style="background: var(--primary-soft); color: #9a3412; padding: 10px 12px; border-radius: 8px; font-size: 0.84rem; font-weight: 600; margin-bottom: 16px;">
                Add <strong>${formatPrice(freeShippingRemaining)}</strong> more to unlock FREE Express Shipping!
              </div>`
            : `<div style="background: var(--success-soft); color: #065f46; padding: 10px 12px; border-radius: 8px; font-size: 0.84rem; font-weight: 600; margin-bottom: 16px;">
                ✓ You unlocked FREE Express Shipping!
              </div>`
        }

        <div class="summary-row">
          <span>Subtotal (${totalUnits} items)</span>
          <strong>${formatPrice(subtotal)}</strong>
        </div>
        <div class="summary-row">
          <span>Shipping Fee</span>
          <strong>${shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}</strong>
        </div>
        <div class="summary-total">
          <span>Total Amount</span>
          <span>${formatPrice(totalAmount)}</span>
        </div>

        <div style="display: grid; gap: 10px; margin-top: 22px;">
          <button type="button" class="btn btn-primary btn-lg" id="proceed-checkout-btn">
            Proceed to Checkout →
          </button>
          <a href="products.html" class="btn btn-outline">Continue Shopping</a>
        </div>
      </aside>
    </div>
  `;

  document.getElementById('clear-cart-btn')?.addEventListener('click', () => {
    clearCart();
    renderCartPage();
  });

  document.querySelectorAll('.js-qty-dec').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = getCart().find((i) => i.productId === btn.dataset.id);
      if (item) {
        updateCartQuantity(item.productId, item.quantity - 1);
        renderCartPage();
      }
    });
  });

  document.querySelectorAll('.js-qty-inc').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = getCart().find((i) => i.productId === btn.dataset.id);
      if (item) {
        updateCartQuantity(item.productId, item.quantity + 1);
        renderCartPage();
      }
    });
  });

  document.querySelectorAll('.js-remove-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      removeFromCart(btn.dataset.id);
      renderCartPage();
    });
  });

  document.getElementById('proceed-checkout-btn')?.addEventListener('click', () => {
    const user = getCurrentUser();
    if (!user || !getToken()) {
      showToast('Please log in to complete your checkout.', 'info');
      window.location.href = 'login.html?redirect=checkout.html';
      return;
    }
    window.location.href = 'checkout.html';
  });
}
