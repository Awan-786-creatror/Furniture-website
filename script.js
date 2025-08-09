// -----------------------------
// script.js — full functionality
// -----------------------------

// Sample product catalog (use your real images or keep these placeholders)
const PRODUCTS = [
  { id: 1, title: "Nordic Sofa 3-seater", price: 49999, oldPrice: 59999, tag: "Sofa",
    img: "https://images.unsplash.com/photo-1616628183454-9f59a4c2f3b1?q=80&w=900&auto=format&fit=crop",
    desc: "Comfortable 3-seater with solid oak legs and durable fabric upholstery." },
  { id: 2, title: "Scandi Accent Chair", price: 14999, oldPrice: null, tag: "Chair",
    img: "https://images.unsplash.com/photo-1549187774-b4e9b0445b13?q=80&w=900&auto=format&fit=crop",
    desc: "Compact chair with curved back and soft cushions." },
  { id: 3, title: "Extendable Dining Table", price: 69999, oldPrice: 79999, tag: "Dining",
    img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=900&auto=format&fit=crop",
    desc: "Seats up to 8 when extended. Solid wood top, steel supports." },
  { id: 4, title: "Minimal Bed Frame", price: 35999, oldPrice: 41999, tag: "Bedroom",
    img: "https://images.unsplash.com/photo-1605379399642-870262d3d051?q=80&w=900&auto=format&fit=crop",
    desc: "Platform bed with slatted support and integrated headboard." },
  { id: 5, title: "Oak Coffee Table", price: 9999, oldPrice: 12999, tag: "Table",
    img: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=900&auto=format&fit=crop",
    desc: "Low profile coffee table with rounded edges." },
  { id: 6, title: "Modular TV Console", price: 27999, oldPrice: null, tag: "Entertainment",
    img: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=900&auto=format&fit=crop",
    desc: "Customizable console with cable management." }
];

// --- State: cart stored as object { productId: qty } persisted to localStorage
let cart = JSON.parse(localStorage.getItem('furni_cart') || '{}');

// --- Utilities
const formatPKR = v => '₨' + Number(v).toLocaleString('en-US');

function saveCart() {
  localStorage.setItem('furni_cart', JSON.stringify(cart));
  renderCart();
}

// --- Render Products
function renderProducts(list = PRODUCTS) {
  const container = document.getElementById('productList') || document.getElementById('product-list') || document.getElementById('product-list');
  // Accept different ids from earlier versions; fallback to querySelector
  const productContainer = container || document.querySelector('#productList') || document.querySelector('#product-list') || document.querySelector('#product-list');
  if (!productContainer) return;

  productContainer.innerHTML = '';
  list.forEach(p => {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-4';
    col.innerHTML = `
      <div class="card product-card h-100">
        ${p.oldPrice ? '<span class="badge badge-sale rounded-pill position-absolute m-2">Sale</span>' : ''}
        <img src="${p.img}" class="card-img-top product-image" alt="${p.title}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${p.title}</h5>
          <p class="text-muted small mb-2">${p.tag}</p>
          <div class="mb-3">
            <span class="price">${formatPKR(p.price)}</span>
            ${p.oldPrice ? `<span class="old-price">${formatPKR(p.oldPrice)}</span>` : ''}
          </div>
          <div class="mt-auto d-flex gap-2">
            <button class="btn btn-outline-secondary btn-sm w-100" onclick="openProductModal(${p.id})">Quick view</button>
            <button class="btn btn-primary btn-sm w-100" onclick="addToCart(${p.id},1)">Add</button>
          </div>
        </div>
      </div>
    `;
    productContainer.appendChild(col);
  });
}

// --- Product Modal
let currentModalProductId = null;
function openProductModal(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  currentModalProductId = id;
  document.getElementById('modalTitle').textContent = p.title;
  const imgEl = document.getElementById('modalImage'); if (imgEl) imgEl.src = p.img;
  const descEl = document.getElementById('modalDescription'); if (descEl) descEl.textContent = p.desc;
  const priceEl = document.getElementById('modalPrice'); if (priceEl) priceEl.textContent = p.price;
  // Show Bootstrap modal
  const modalEl = document.getElementById('productModal');
  if (modalEl) new bootstrap.Modal(modalEl).show();
}

// add from modal
document.addEventListener('click', function (e) {
  if (e.target && e.target.id === 'modalAddToCart') {
    if (currentModalProductId) addToCart(currentModalProductId, 1);
    const modalEl = document.getElementById('productModal');
    if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
  }
});

// --- Cart Functions
function addToCart(id, qty = 1) {
  const key = String(id);
  cart[key] = (cart[key] || 0) + Number(qty);
  saveCart();
  flashCartCount(); // small UX hint
}

function setCartQty(id, qty) {
  const key = String(id);
  qty = Number(qty);
  if (qty <= 0) delete cart[key];
  else cart[key] = qty;
  saveCart();
}

function removeFromCart(id) {
  delete cart[String(id)];
  saveCart();
}

function cartItemsDetailed() {
  const keys = Object.keys(cart);
  return keys.map(k => {
    const prod = PRODUCTS.find(p => p.id === Number(k));
    return { product: prod, qty: cart[k] };
  }).filter(x => x.product); // filter out missing products
}

// --- Render Cart (sidebar)
function renderCart() {
  const cartItemsEl = document.getElementById('cartItems') || document.getElementById('cart-items') || document.getElementById('cart-items');
  const cartCountEl = document.getElementById('cartCount') || document.getElementById('cart-count') || document.getElementById('cartCount');
  const cartTotalEl = document.getElementById('cartTotal') || document.getElementById('cart-total') || document.getElementById('cart-total');

  // compute totals
  const items = cartItemsDetailed();
  let subtotal = 0;
  let totalCount = 0;
  items.forEach(it => {
    subtotal += it.product.price * it.qty;
    totalCount += it.qty;
  });

  // update count badges
  if (cartCountEl) cartCountEl.textContent = totalCount;
  // update total
  if (cartTotalEl) cartTotalEl.textContent = subtotal ? formatPKR(subtotal) : formatPKR(0);

  // render list
  if (cartItemsEl) {
    if (items.length === 0) {
      cartItemsEl.innerHTML = '<div class="text-muted">Your cart is empty.</div>';
    } else {
      cartItemsEl.innerHTML = '';
      items.forEach(it => {
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex align-items-center';
        li.innerHTML = `
          <img src="${it.product.img}" alt="${it.product.title}" width="64" height="64" style="object-fit:cover" class="me-3 rounded">
          <div class="flex-grow-1">
            <div class="fw-medium">${it.product.title}</div>
            <div class="text-muted small">${formatPKR(it.product.price)}</div>
            <div class="mt-2 d-flex align-items-center gap-2">
              <input type="number" min="0" value="${it.qty}" style="width:80px" class="form-control form-control-sm" onchange="setCartQty(${it.product.id}, this.value)">
              <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${it.product.id})">Remove</button>
            </div>
          </div>
        `;
        cartItemsEl.appendChild(li);
      });
    }
  }
}

// small UI flash when adding to cart
function flashCartCount() {
  const el = document.querySelector('#cartCount') || document.querySelector('#cart-count');
  if (!el) return;
  el.classList.add('bg-warning','text-dark','rounded','px-2');
  setTimeout(()=> el.classList.remove('bg-warning','text-dark','rounded','px-2'), 600);
}

// --- Cart Sidebar open/close
const cartSidebar = document.getElementById('cartSidebar');
const cartBtn = document.getElementById('cartBtn');
const closeCartBtn = document.getElementById('closeCart');

function showCartSidebar() {
  if (!cartSidebar) return;
  cartSidebar.style.display = 'block';
  cartSidebar.style.right = '0';
  renderCart();
}

function hideCartSidebar() {
  if (!cartSidebar) return;
  cartSidebar.style.display = 'none';
}

if (cartBtn) cartBtn.addEventListener('click', () => {
  // toggle
  if (cartSidebar && cartSidebar.style.display === 'block') hideCartSidebar();
  else showCartSidebar();
});
if (closeCartBtn) closeCartBtn.addEventListener('click', hideCartSidebar);

// Checkout (simulated)
const checkoutBtn = document.getElementById('checkoutBtn');
if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
  if (Object.keys(cart).length === 0) { alert('Your cart is empty.'); return; }
  // simulate
  alert('Checkout simulated — thank you for your order!');
  cart = {};
  saveCart();
  hideCartSidebar();
});

// --- Search & Sort
const searchInput = document.getElementById('searchInput') || document.getElementById('searchBox') || document.getElementById('search-input');
const sortSelect = document.getElementById('sortSelect') || document.getElementById('sortSelect') || document.getElementById('sort-select');

function filterAndRenderProducts() {
  const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
  let result = PRODUCTS.filter(p => p.title.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q));
  const sortVal = sortSelect ? sortSelect.value : '';
  if (sortVal === 'priceLow') result.sort((a,b) => a.price - b.price);
  if (sortVal === 'priceHigh') result.sort((a,b) => b.price - a.price);
  renderProducts(result);
}
if (searchInput) searchInput.addEventListener('input', filterAndRenderProducts);
if (sortSelect) sortSelect.addEventListener('change', filterAndRenderProducts);

// --- Contact form handler (footer)
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    // Basic validation already via required attributes in HTML
    alert('Thanks! Your message has been sent — we will contact you soon.');
    contactForm.reset();
  });
}

// --- Init on load
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderCart();
  // attach modal add button if exists
  const modalAdd = document.getElementById('modalAddToCart');
  if (modalAdd) modalAdd.addEventListener('click', () => {
    if (currentModalProductId) addToCart(currentModalProductId, 1);
    const modalEl = document.getElementById('productModal');
    if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
  });
});
