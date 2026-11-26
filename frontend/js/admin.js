document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('admin');
  renderFooter();
  initAdminDashboard();
});

const ADMIN_ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

let adminProductsCache = [];

function initAdminDashboard() {
  const user = getCurrentUser();
  const token = getToken();
  const guardEl = document.getElementById('admin-guard-msg');
  const contentEl = document.getElementById('admin-dashboard-content');
  const addBtn = document.getElementById('open-add-product-btn');

  if (!user || !token || user.role !== 'admin') {
    if (addBtn) addBtn.style.display = 'none';
    guardEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🛡️</div>
        <h3>Admin Access Required</h3>
        <p>Please sign in with an Administrator account (e.g. <code>admin@shopease.com</code>) to access the Admin Control Center.</p>
        <a href="login.html?redirect=admin.html" class="btn btn-primary">Go to Admin Login</a>
      </div>
    `;
    return;
  }

  contentEl.style.display = 'block';
  bindAdminTabs();
  bindProductModal();
  loadAdminData();
}

function bindAdminTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const selected = btn.dataset.tab;
      ['products', 'orders', 'users'].forEach((name) => {
        const panel = document.getElementById(`tab-${name}`);
        if (panel) panel.style.display = name === selected ? 'block' : 'none';
      });
    });
  });
}

async function loadAdminData() {
  try {
    const [productsRes, ordersRes, usersRes] = await Promise.all([
      apiRequest('/products'),
      apiRequest('/orders'),
      apiRequest('/auth/users')
    ]);

    adminProductsCache = productsRes.products || [];
    const orders = ordersRes.orders || [];
    const stats = ordersRes.stats || {};
    const users = usersRes.users || [];

    document.getElementById('stat-sales').textContent = formatPrice(stats.totalSales || 0);
    document.getElementById('stat-orders').textContent = stats.totalOrders ?? orders.length;
    document.getElementById('stat-pending').textContent = stats.pendingOrders ?? 0;
    document.getElementById('stat-catalog').textContent = `${adminProductsCache.length} / ${users.length}`;

    renderAdminProducts(adminProductsCache);
    renderAdminOrders(orders);
    renderAdminUsers(users);
  } catch (error) {
    showToast(error.message || 'Failed to load admin data.', 'error');
  }
}

function renderAdminProducts(products) {
  const tbody = document.getElementById('admin-products-tbody');
  if (!tbody) return;

  if (!products.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No products found.</td></tr>';
    return;
  }

  tbody.innerHTML = products
    .map(
      (p) => `
    <tr>
      <td>
        <div style="display: flex; align-items: center; gap: 10px;">
          <img
            src="${escapeHtml(resolveImageUrl(p.image))}"
            alt="${escapeHtml(p.name)}"
            style="width: 44px; height: 44px; object-fit: contain; border-radius: 6px; background: var(--bg); padding: 3px; border: 1px solid var(--border);"
            onerror="this.src='/assets/images/placeholder.svg'"
          />
          <div>
            <strong>${escapeHtml(p.name)}</strong>
            <div style="font-size: 0.78rem; color: var(--text-light);">${escapeHtml(p.brand || '')}</div>
          </div>
        </div>
      </td>
      <td>${escapeHtml(p.category)}</td>
      <td><strong>${formatPrice(p.price)}</strong></td>
      <td>${p.discount || 0}%</td>
      <td>${p.stock}</td>
      <td>${Number(p.rating || 4.5).toFixed(1)} ★</td>
      <td>
        <div style="display: flex; gap: 6px;">
          <button type="button" class="btn btn-outline btn-sm js-edit-product" data-id="${escapeHtml(p._id)}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm js-delete-product" data-id="${escapeHtml(p._id)}">Delete</button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');

  tbody.querySelectorAll('.js-edit-product').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = adminProductsCache.find((p) => p._id === btn.dataset.id);
      if (product) openProductModal(product);
    });
  });

  tbody.querySelectorAll('.js-delete-product').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const product = adminProductsCache.find((p) => p._id === btn.dataset.id);
      if (!confirm(`Delete "${product?.name || 'this product'}"?`)) return;

      try {
        await apiRequest(`/products/${encodeURIComponent(btn.dataset.id)}`, { method: 'DELETE' });
        showToast('Product deleted successfully.', 'success');
        loadAdminData();
      } catch (error) {
        showToast(error.message, 'error');
      }
    });
  });
}

function renderAdminOrders(orders) {
  const tbody = document.getElementById('admin-orders-tbody');
  if (!tbody) return;

  if (!orders.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No customer orders yet.</td></tr>';
    return;
  }

  tbody.innerHTML = orders
    .map(
      (order) => `
    <tr>
      <td><strong>${escapeHtml(order.orderNumber || order._id)}</strong></td>
      <td>
        <div>${escapeHtml(order.customerDetails?.fullName || order.userId?.name || 'Customer')}</div>
        <div style="font-size: 0.78rem; color: var(--text-light);">${escapeHtml(order.customerDetails?.email || order.userId?.email || '')}</div>
      </td>
      <td>${order.products?.reduce((s, i) => s + i.quantity, 0) || 0} item(s)</td>
      <td><strong>${formatPrice(order.totalAmount)}</strong></td>
      <td>${new Date(order.createdAt).toLocaleDateString()}</td>
      <td>
        <select class="form-select js-order-status" data-id="${escapeHtml(order._id)}" style="min-width: 160px; padding: 6px 10px;">
          ${ADMIN_ORDER_STATUSES.map(
            (st) => `<option value="${st}" ${order.orderStatus === st ? 'selected' : ''}>${st}</option>`
          ).join('')}
        </select>
      </td>
    </tr>
  `
    )
    .join('');

  tbody.querySelectorAll('.js-order-status').forEach((select) => {
    select.addEventListener('change', async () => {
      const orderId = select.dataset.id;
      const orderStatus = select.value;

      try {
        await apiRequest(`/orders/${encodeURIComponent(orderId)}/status`, {
          method: 'PUT',
          body: JSON.stringify({ orderStatus })
        });
        showToast(`Order status updated to "${orderStatus}".`, 'success');
        loadAdminData();
      } catch (error) {
        showToast(error.message, 'error');
      }
    });
  });
}

function renderAdminUsers(users) {
  const tbody = document.getElementById('admin-users-tbody');
  if (!tbody) return;

  if (!users.length) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No registered users found.</td></tr>';
    return;
  }

  tbody.innerHTML = users
    .map(
      (u) => `
    <tr>
      <td><strong>${escapeHtml(u.name)}</strong></td>
      <td>${escapeHtml(u.email)}</td>
      <td>
        <span class="status-badge ${u.role === 'admin' ? 'status-Confirmed' : 'status-Delivered'}">
          ${escapeHtml(u.role.toUpperCase())}
        </span>
      </td>
      <td>${u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
    </tr>
  `
    )
    .join('');
}

function bindProductModal() {
  const modal = document.getElementById('product-modal');
  const form = document.getElementById('product-form');

  document.getElementById('open-add-product-btn')?.addEventListener('click', () => openProductModal(null));
  document.getElementById('close-product-modal')?.addEventListener('click', () => modal.classList.remove('open'));
  document.getElementById('cancel-product-modal')?.addEventListener('click', () => modal.classList.remove('open'));

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('prod-id').value;
    const payload = {
      name: document.getElementById('prod-name').value.trim(),
      category: document.getElementById('prod-category').value,
      brand: document.getElementById('prod-brand').value.trim() || 'ShopEase Select',
      price: Number(document.getElementById('prod-price').value),
      discount: Number(document.getElementById('prod-discount').value || 0),
      stock: Number(document.getElementById('prod-stock').value),
      rating: Number(document.getElementById('prod-rating').value || 4.5),
      image: document.getElementById('prod-image').value.trim(),
      description: document.getElementById('prod-description').value.trim(),
      isFeatured: document.getElementById('prod-featured').checked,
      isTrending: document.getElementById('prod-trending').checked
    };

    const saveBtn = document.getElementById('save-product-btn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    try {
      if (id) {
        await apiRequest(`/products/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        showToast('Product updated successfully!', 'success');
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        showToast('New product added to catalog!', 'success');
      }

      modal.classList.remove('open');
      loadAdminData();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Product';
    }
  });
}

function openProductModal(product) {
  const modal = document.getElementById('product-modal');
  const title = document.getElementById('product-modal-title');

  if (product) {
    title.textContent = 'Edit Product';
    document.getElementById('prod-id').value = product._id;
    document.getElementById('prod-name').value = product.name;
    document.getElementById('prod-category').value = product.category;
    document.getElementById('prod-brand').value = product.brand || 'ShopEase Select';
    document.getElementById('prod-price').value = product.price;
    document.getElementById('prod-discount').value = product.discount || 0;
    document.getElementById('prod-stock').value = product.stock;
    document.getElementById('prod-rating').value = product.rating || 4.5;
    document.getElementById('prod-image').value = product.image;
    document.getElementById('prod-description').value = product.description;
    document.getElementById('prod-featured').checked = Boolean(product.isFeatured);
    document.getElementById('prod-trending').checked = Boolean(product.isTrending);
  } else {
    title.textContent = 'Add New Product';
    document.getElementById('product-form').reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('prod-brand').value = 'ShopEase Select';
    document.getElementById('prod-image').value = '/assets/images/headphones.svg';
    document.getElementById('prod-rating').value = '4.5';
  }

  modal.classList.add('open');
}
