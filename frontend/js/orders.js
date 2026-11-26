document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('orders');
  renderFooter();
  loadMyOrders();
});

const TRACKING_STEPS = ['Pending', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];

async function loadMyOrders() {
  const container = document.getElementById('orders-container');
  const user = getCurrentUser();
  const token = getToken();

  if (!user || !token) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔒</div>
        <h3>Please log in to view your orders</h3>
        <p>Sign in with your ShopEase account to inspect order details and track delivery status.</p>
        <a href="login.html?redirect=orders.html" class="btn btn-primary">Sign In</a>
      </div>
    `;
    return;
  }

  try {
    const data = await apiRequest('/orders/my-orders');
    const orders = data.orders || [];

    if (!orders.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📦</div>
          <h3>No orders placed yet</h3>
          <p>Once you place an order, it will appear here with real-time tracking updates.</p>
          <a href="products.html" class="btn btn-primary">Browse Products</a>
        </div>
      `;
      return;
    }

    container.innerHTML = orders.map(renderOrderCard).join('');
  } catch (error) {
    showToast(error.message || 'Failed to load orders.', 'error');
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <h3>Unable to load orders</h3>
        <p>${escapeHtml(error.message)}</p>
      </div>
    `;
  }
}

function renderOrderTracker(status) {
  if (status === 'Cancelled') {
    return `
      <div style="background: var(--danger-soft); color: #991b1b; padding: 10px 14px; border-radius: 8px; font-weight: 600; font-size: 0.88rem; margin: 14px 0;">
        ✕ This order has been cancelled.
      </div>
    `;
  }

  const currentIdx = Math.max(0, TRACKING_STEPS.indexOf(status));

  return `
    <div class="order-tracker">
      ${TRACKING_STEPS.map((step, index) => {
        const cls = index < currentIdx ? 'done' : index === currentIdx ? 'current' : '';
        return `
          <div class="tracker-step ${cls}">
            <div class="tracker-dot">${index < currentIdx ? '✓' : index + 1}</div>
            <span>${escapeHtml(step)}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderOrderCard(order) {
  const formattedDate = new Date(order.createdAt).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const badgeClass = `status-${escapeHtml(order.orderStatus.replace(/\s+/g, '-'))}`;

  return `
    <article class="order-card">
      <div class="order-header">
        <div>
          <div style="font-size: 1.05rem; font-weight: 800; color: var(--navy);">
            Order #${escapeHtml(order.orderNumber || order._id)}
          </div>
          <div style="font-size: 0.84rem; color: var(--text-light);">
            Placed on ${escapeHtml(formattedDate)} • ${escapeHtml(order.paymentMethod)}
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 14px;">
          <span class="status-badge ${badgeClass}">${escapeHtml(order.orderStatus)}</span>
          <strong style="font-size: 1.15rem;">${formatPrice(order.totalAmount)}</strong>
        </div>
      </div>

      ${renderOrderTracker(order.orderStatus)}

      <div style="display: grid; gap: 10px; margin-top: 14px;">
        ${order.products
          .map(
            (item) => `
          <div style="display: flex; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid var(--border);">
            <img
              src="${escapeHtml(resolveImageUrl(item.image))}"
              alt="${escapeHtml(item.name)}"
              style="width: 52px; height: 52px; object-fit: contain; background: var(--bg); border-radius: 8px; padding: 4px; border: 1px solid var(--border);"
              onerror="this.src='/assets/images/placeholder.svg'"
            />
            <div style="flex: 1;">
              <div style="font-weight: 700; font-size: 0.94rem;">${escapeHtml(item.name)}</div>
              <div style="font-size: 0.82rem; color: var(--text-light);">
                Qty: ${item.quantity} × ${formatPrice(item.price)}
              </div>
            </div>
            <strong>${formatPrice(item.price * item.quantity)}</strong>
          </div>
        `
          )
          .join('')}
      </div>

      <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border); font-size: 0.85rem; color: var(--text-muted); display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
        <span>
          <strong>Ship to:</strong> ${escapeHtml(order.customerDetails?.fullName || '')}, ${escapeHtml(order.deliveryAddress?.street || '')}, ${escapeHtml(order.deliveryAddress?.city || '')} ${escapeHtml(order.deliveryAddress?.postalCode || '')}
        </span>
        <span><strong>Payment Status:</strong> ${escapeHtml(order.paymentStatus)}</span>
      </div>
    </article>
  `;
}
