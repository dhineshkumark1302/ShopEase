document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('cart');
  renderFooter();
  initCheckoutPage();
});

function initCheckoutPage() {
  const container = document.getElementById('checkout-container');
  const user = getCurrentUser();
  const token = getToken();
  const cart = getCart();

  if (!user || !token) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔒</div>
        <h3>Sign in required for checkout</h3>
        <p>Please log in or register an account so we can save your order and let you track delivery.</p>
        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <a href="login.html?redirect=checkout.html" class="btn btn-primary">Log In to Checkout</a>
          <a href="register.html?redirect=checkout.html" class="btn btn-outline">Create Account</a>
        </div>
      </div>
    `;
    return;
  }

  if (!cart.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Add items to your cart before proceeding to checkout.</p>
        <a href="products.html" class="btn btn-primary">Browse Products</a>
      </div>
    `;
    return;
  }

  const subtotal = Number(
    cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0).toFixed(2)
  );
  const shippingFee = subtotal >= 100 ? 0 : 9.99;
  const totalAmount = Number((subtotal + shippingFee).toFixed(2));

  container.innerHTML = `
    <div class="two-col-layout">
      <form class="panel" id="checkout-form" novalidate>
        <h2 class="panel-title">1. Customer & Delivery Details</h2>

        <div class="form-grid-2">
          <div class="form-group">
            <label for="chk-name">Full Name</label>
            <input type="text" id="chk-name" class="form-control" value="${escapeHtml(user.name)}" required />
          </div>
          <div class="form-group">
            <label for="chk-email">Email Address</label>
            <input type="email" id="chk-email" class="form-control" value="${escapeHtml(user.email)}" required />
          </div>
        </div>

        <div class="form-group">
          <label for="chk-phone">Phone Number</label>
          <input type="tel" id="chk-phone" class="form-control" placeholder="+91 98765 43210" required />
        </div>

        <div class="form-group">
          <label for="chk-street">Street Address / Apartment</label>
          <input type="text" id="chk-street" class="form-control" placeholder="123 MG Road, Indiranagar" required />
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label for="chk-city">City</label>
            <input type="text" id="chk-city" class="form-control" placeholder="Bengaluru" required />
          </div>
          <div class="form-group">
            <label for="chk-state">State</label>
            <input type="text" id="chk-state" class="form-control" placeholder="Karnataka" required />
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label for="chk-postal">Postal / ZIP Code</label>
            <input type="text" id="chk-postal" class="form-control" placeholder="560038" required />
          </div>
          <div class="form-group">
            <label for="chk-country">Country</label>
            <input type="text" id="chk-country" class="form-control" value="India" required />
          </div>
        </div>

        <h2 class="panel-title" style="margin-top: 22px;">2. Simulated Payment Method</h2>
        <div class="payment-options" id="payment-options">
          <label class="payment-option selected">
            <input type="radio" name="paymentMethod" value="Credit / Debit Card (Simulated)" checked />
            <div>
              <strong>Credit / Debit Card (Simulated)</strong>
              <div style="font-size: 0.82rem; color: var(--text-light);">Instant simulated card authorization — no real charge</div>
            </div>
          </label>
          <label class="payment-option">
            <input type="radio" name="paymentMethod" value="UPI / Wallet (Simulated)" />
            <div>
              <strong>UPI / Digital Wallet (Simulated)</strong>
              <div style="font-size: 0.82rem; color: var(--text-light);">Instant simulated UPI confirmation</div>
            </div>
          </label>
          <label class="payment-option">
            <input type="radio" name="paymentMethod" value="Cash on Delivery" />
            <div>
              <strong>Cash on Delivery (COD)</strong>
              <div style="font-size: 0.82rem; color: var(--text-light);">Pay in cash or UPI upon delivery</div>
            </div>
          </label>
        </div>

        <div class="form-error" id="checkout-err" style="margin-top: 14px;"></div>

        <button type="submit" class="btn btn-primary btn-lg" id="place-order-btn" style="width: 100%; margin-top: 22px;">
          Place Order (${formatPrice(totalAmount)})
        </button>
      </form>

      <aside class="panel" style="position: sticky; top: 90px;">
        <h2 class="panel-title">Order Summary (${cart.length} item${cart.length === 1 ? '' : 's'})</h2>
        <div style="display: grid; gap: 12px; margin-bottom: 18px; max-height: 320px; overflow-y: auto;">
          ${cart
            .map(
              (item) => `
            <div style="display: flex; gap: 12px; align-items: center;">
              <img
                src="${escapeHtml(resolveImageUrl(item.image))}"
                alt="${escapeHtml(item.name)}"
                style="width: 52px; height: 52px; object-fit: contain; background: var(--bg); border-radius: 8px; padding: 4px; border: 1px solid var(--border);"
                onerror="this.src='/assets/images/placeholder.svg'"
              />
              <div style="flex: 1; min-width: 0;">
                <div style="font-weight: 700; font-size: 0.88rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${escapeHtml(item.name)}
                </div>
                <div style="font-size: 0.8rem; color: var(--text-light);">Qty: ${item.quantity} × ${formatPrice(item.price)}</div>
              </div>
              <strong style="font-size: 0.9rem;">${formatPrice(item.price * item.quantity)}</strong>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="summary-row">
          <span>Subtotal</span>
          <strong>${formatPrice(subtotal)}</strong>
        </div>
        <div class="summary-row">
          <span>Shipping</span>
          <strong>${shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}</strong>
        </div>
        <div class="summary-total">
          <span>Total Payable</span>
          <span>${formatPrice(totalAmount)}</span>
        </div>
      </aside>
    </div>
  `;

  document.querySelectorAll('#payment-options .payment-option').forEach((label) => {
    label.addEventListener('click', () => {
      document.querySelectorAll('#payment-options .payment-option').forEach((el) => el.classList.remove('selected'));
      label.classList.add('selected');
    });
  });

  document.getElementById('checkout-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fullName = document.getElementById('chk-name').value.trim();
    const email = document.getElementById('chk-email').value.trim();
    const phone = document.getElementById('chk-phone').value.trim();
    const street = document.getElementById('chk-street').value.trim();
    const city = document.getElementById('chk-city').value.trim();
    const state = document.getElementById('chk-state').value.trim();
    const postalCode = document.getElementById('chk-postal').value.trim();
    const country = document.getElementById('chk-country').value.trim() || 'India';
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value;

    const errEl = document.getElementById('checkout-err');
    errEl.textContent = '';
    errEl.classList.remove('visible');

    if (!fullName || !email || !phone || !street || !city || !state || !postalCode) {
      errEl.textContent = 'Please complete every required shipping and contact field.';
      errEl.classList.add('visible');
      return;
    }

    if (phone.replace(/\D/g, '').length < 7) {
      errEl.textContent = 'Please enter a valid phone number.';
      errEl.classList.add('visible');
      return;
    }

    const placeBtn = document.getElementById('place-order-btn');
    placeBtn.disabled = true;
    placeBtn.textContent = 'Processing Order...';

    try {
      const payload = {
        products: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        customerDetails: { fullName, email, phone },
        deliveryAddress: { street, city, state, postalCode, country },
        paymentMethod
      };

      const data = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      clearCart();
      showToast(`Order ${data.order.orderNumber} confirmed!`, 'success');
      renderOrderConfirmation(container, data.order);
    } catch (error) {
      errEl.textContent = error.message;
      errEl.classList.add('visible');
      showToast(error.message, 'error');
      placeBtn.disabled = false;
      placeBtn.textContent = `Place Order (${formatPrice(totalAmount)})`;
    }
  });
}

function renderOrderConfirmation(container, order) {
  container.innerHTML = `
    <div class="panel" style="max-width: 720px; margin: 0 auto; text-align: center; padding: 40px 28px;">
      <div style="width: 68px; height: 68px; margin: 0 auto 16px; border-radius: 50%; background: var(--success-soft); color: var(--success); display: grid; place-items: center; font-size: 2rem; font-weight: 800;">
        ✓
      </div>
      <h2 style="font-size: 1.8rem; font-weight: 800; color: var(--navy); margin-bottom: 8px;">Order Confirmed!</h2>
      <p style="color: var(--text-muted); margin-bottom: 20px;">
        Thank you, <strong>${escapeHtml(order.customerDetails.fullName)}</strong>. Your order has been saved and inventory updated.
      </p>

      <div style="background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 18px; text-align: left; margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 10px;">
          <span>Order ID: <strong>${escapeHtml(order.orderNumber)}</strong></span>
          <span>Status: <span class="status-badge status-${escapeHtml(order.orderStatus.replace(/\s+/g, '-'))}">${escapeHtml(order.orderStatus)}</span></span>
        </div>
        <div style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 6px;">
          Payment: <strong>${escapeHtml(order.paymentMethod)}</strong> (${escapeHtml(order.paymentStatus)})
        </div>
        <div style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 6px;">
          Shipping To: ${escapeHtml(order.deliveryAddress.street)}, ${escapeHtml(order.deliveryAddress.city)}, ${escapeHtml(order.deliveryAddress.state)} - ${escapeHtml(order.deliveryAddress.postalCode)}
        </div>
        <div style="font-size: 1.05rem; margin-top: 10px;">
          Total Paid: <strong>${formatPrice(order.totalAmount)}</strong>
        </div>
      </div>

      <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
        <a href="orders.html" class="btn btn-primary btn-lg">Track My Orders</a>
        <a href="products.html" class="btn btn-outline btn-lg">Continue Shopping</a>
      </div>
    </div>
  `;
}
