/**
 * ShopEase API Client & Auth/Cart Storage Utilities
 */

const API_BASE = (() => {
  const { protocol, hostname, port } = window.location;
  if (protocol === 'file:' || (port && port !== '5000')) {
    return `http://${hostname || 'localhost'}:5000/api`;
  }
  return '/api';
})();

const STORAGE_KEYS = {
  TOKEN: 'shopease_token',
  USER: 'shopease_user',
  CART: 'shopease_cart'
};

function getToken() {
  return localStorage.getItem(STORAGE_KEYS.TOKEN);
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(token, user) {
  localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
}

function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent('shopease:cart-updated', { detail: cart }));
}

function clearCart() {
  saveCart([]);
}

function addToCart(product, quantity = 1) {
  const cart = getCart();
  const productId = product._id || product.productId;
  const maxStock = Number(product.stock ?? 99);

  if (maxStock <= 0) {
    showToast('This product is currently out of stock.', 'error');
    return false;
  }

  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    const nextQty = existing.quantity + quantity;
    if (nextQty > maxStock) {
      showToast(`Only ${maxStock} units available in stock.`, 'warning');
      existing.quantity = maxStock;
    } else {
      existing.quantity = nextQty;
      showToast(`Updated "${product.name}" quantity to ${existing.quantity}.`, 'success');
    }
    existing.stock = maxStock;
    existing.price = Number(product.price);
  } else {
    const clampedQty = Math.min(quantity, maxStock);
    cart.push({
      productId,
      name: product.name,
      price: Number(product.price),
      discount: Number(product.discount || 0),
      image: product.image,
      category: product.category,
      stock: maxStock,
      quantity: clampedQty
    });
    showToast(`Added "${product.name}" to your cart!`, 'success');
  }

  saveCart(cart);
  return true;
}

function updateCartQuantity(productId, nextQty) {
  const cart = getCart();
  const target = cart.find((item) => item.productId === productId);
  if (!target) return;

  if (nextQty <= 0) {
    removeFromCart(productId);
    return;
  }

  const maxStock = Number(target.stock ?? 99);
  if (nextQty > maxStock) {
    showToast(`Maximum available stock is ${maxStock}.`, 'warning');
    target.quantity = maxStock;
  } else {
    target.quantity = nextQty;
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  const next = getCart().filter((item) => item.productId !== productId);
  saveCart(next);
  showToast('Item removed from cart.', 'info');
}

function resolveImageUrl(imagePath) {
  if (!imagePath) return '/assets/images/placeholder.svg';
  if (/^https?:\/\//i.test(imagePath) || imagePath.startsWith('data:')) {
    return imagePath;
  }
  if (API_BASE.startsWith('http')) {
    const origin = API_BASE.replace(/\/api$/, '');
    return imagePath.startsWith('/') ? `${origin}${imagePath}` : `${origin}/${imagePath}`;
  }
  return imagePath;
}

async function apiRequest(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  let data;
  try {
    data = await response.json();
  } catch {
    data = { success: false, message: 'Unexpected server response.' };
  }

  if (!response.ok) {
    if (response.status === 401 && token && !endpoint.includes('/auth/login')) {
      clearSession();
    }
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}
