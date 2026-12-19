const STORAGE_KEY = "smileshop.data.v2";
const TOKEN_KEY = "smileshop.token.v1";

const defaultStockIns = [
  { id: "SI-1001", productId: "PD-001", code: "PD-001", name: "เสื้อยืดคอกลมผ้าคอตตอน", qty: 50, cost: 150, date: "2026-12-18", note: "รับรอบแรก" },
  { id: "SI-1002", productId: "PD-006", code: "PD-006", name: "สายชาร์จ TYPE-C ความยาว 1.5 ม.", qty: 100, cost: 90, date: "2026-12-17", note: "สั่งซื้อเพิ่มจากซัพพลายเออร์" },
  { id: "SI-1003", productId: "PD-003", code: "PD-003", name: "ชุดแก้วน้ำสไตล์มินิมอล", qty: 30, cost: 250, date: "2026-12-15", note: "" }
];

const adminTitles = {
  "tab-dashboard": "Dashboard",
  "tab-products": "จัดการสินค้า",
  "tab-stock": "จัดการสต็อก",
  "tab-orders": "คำสั่งซื้อ",
  "tab-expenses": "รายจ่าย",
  "tab-history": "ประวัติการขาย",
  "tab-reports": "รายงาน",
  "tab-users": "ผู้ใช้และบทบาท"
};

const storeViews = {
  home: ["home", "features", "categories", "featured", "about"],
  products: ["products"],
  categories: ["categories", "products"],
  featured: ["featured"],
  about: ["about"],
  account: ["account"],
  "seller-login": ["seller-login"],
  "my-orders": ["my-orders"],
  "product-detail": ["product-detail"],
  "cart-area": ["cart-area"],
  checkout: ["checkout"],
  "order-success": ["order-success"]
};

const tones = ["thumb--a", "thumb--b", "thumb--c", "thumb--d", "thumb--e", "thumb--f", "thumb--g", "thumb--h"];

const orderStatuses = ["รอตรวจสอบ", "กำลังดำเนินการ", "สำเร็จ", "ยกเลิก"];

const statusClasses = {
  "รอตรวจสอบ": "status--wait",
  "กำลังดำเนินการ": "status--ship",
  "สำเร็จ": "status--done",
  "ยกเลิก": "status--cancel"
};

const categoryIcons = {
  "เสื้อผ้า": "i-box",
  "อิเล็กทรอนิกส์": "i-layers",
  "ของใช้ในบ้าน": "i-home",
  "ความงาม": "i-star",
  "ของขวัญ": "i-receipt"
};

const categoryTones = ["cat--green", "cat--blue", "cat--sand", "cat--pink", "cat--purple"];

const state = {
  products: [],
  categories: [],
  token: "",
  user: null,
  users: [],
  stockIns: [],
  cart: [],
  apiOrders: [],
  selectedOrderId: "",
  orderSearch: "",
  category: "",
  search: "",
  detailId: "",
  detailQty: 1,
  storeView: "",
  editingId: "",
  adminSearch: "",
  adminCategory: "",
  stockSearch: ""
};

let el = {};
let started = false;
let noticeTimer = null;

function byId(id) {
  return document.getElementById(id);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (char) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
  });
}

function formatPrice(value) {
  return "฿" + Number(value).toLocaleString("th-TH");
}

function findProduct(id) {
  return state.products.find(function (product) {
    return product.id === id;
  });
}

function getStockStatus(product) {
  if (product.stock <= 0) {
    return { label: "สินค้าหมด", cls: "status--cancel" };
  }
  if (product.stock <= product.lowStock) {
    return { label: "สินค้าใกล้หมด", cls: "status--wait" };
  }
  return { label: "มีสินค้า", cls: "status--done" };
}

function starsHtml(average) {
  let out = '<span class="stars">';
  for (let i = 1; i <= 5; i++) {
    const filled = average !== null && average !== undefined && i <= Math.round(average);
    out += '<svg class="icon star ' + (filled ? "star--on" : "star--off") + '"><use href="#i-star"></use></svg>';
  }
  return out + "</span>";
}

function ratingSummary(average, count) {
  if (!count) {
    return starsHtml(null) + '<span class="stars-text">ยังไม่มีรีวิว</span>';
  }
  return starsHtml(average) +
    '<span class="stars-text">' + escapeHtml(String(average) + " จาก 5 · " + count + " รีวิว") + "</span>";
}

function showNotice(message, type) {
  if (!el.notice) {
    return;
  }
  el.notice.textContent = message;
  el.notice.className = "notice notice--" + (type === "error" ? "error" : "success");
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(function () {
    if (el.notice) {
      el.notice.textContent = "";
      el.notice.className = "notice";
    }
  }, 4000);
}

function showStoreNotice(message, type) {
  if (!el.storeNotice) {
    return;
  }
  el.storeNotice.textContent = message;
  el.storeNotice.className = "notice notice--" + (type === "error" ? "error" : "success");
  window.setTimeout(function () {
    if (el.storeNotice) {
      el.storeNotice.textContent = "";
      el.storeNotice.className = "notice";
    }
  }, 4000);
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      stockIns: state.stockIns,
      cart: state.cart
    }));
  } catch (error) {
    showNotice("เบราว์เซอร์ไม่อนุญาตให้บันทึกข้อมูล", "error");
  }
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      state.stockIns = Array.isArray(data.stockIns) ? data.stockIns : [];
      state.cart = Array.isArray(data.cart) ? data.cart : [];
      return;
    }
  } catch (error) {
    showNotice("อ่านข้อมูลในเบราว์เซอร์ไม่ได้ จึงใช้ข้อมูลตัวอย่าง", "error");
  }

  state.stockIns = clone(defaultStockIns);
  saveData();
}

async function apiRequest(path, options) {
  options = options || {};
  const headers = { "Content-Type": "application/json" };
  if (state.token) {
    headers.Authorization = "Bearer " + state.token;
  }
  const response = await fetch("/api" + path, {
    method: options.method || "GET",
    headers: headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  if (response.status === 204) {
    return null;
  }
  const data = await response.json().catch(function () {
    return null;
  });
  if (!response.ok) {
    throw new Error((data && data.error) || "เรียก API ไม่สำเร็จ (" + response.status + ")");
  }
  return data;
}

function mapProduct(row, index) {
  const category = row.category_name || "";
  return {
    id: String(row.id),
    code: row.code,
    name: row.name,
    image: row.image_url ? String(row.image_url) : "",
    category: category,
    categoryId: Number(row.category_id),
    desc: row.description || "",
    cost: Number(row.cost_price_satang) / 100,
    price: Number(row.sale_price_satang) / 100,
    stock: Number(row.stock),
    lowStock: Number(row.low_stock),
    reviewCount: Number(row.review_count || 0),
    reviewAverage: row.review_average === null || row.review_average === undefined ? null : Number(row.review_average),
    tone: tones[index % tones.length],
    icon: categoryIcons[category] || "i-box"
  };
}

async function loadProducts() {
  const rows = await apiRequest("/products");
  state.products = (Array.isArray(rows) ? rows : []).map(mapProduct);
}

async function loadCategories() {
  const rows = await apiRequest("/categories");
  state.categories = Array.isArray(rows) ? rows : [];
  renderCategoryOptions();
}

async function refreshData() {
  try {
    await Promise.all([loadProducts(), loadCategories()]);
  } catch (error) {
    showNotice("ดึงข้อมูลสินค้าจากฐานข้อมูลไม่สำเร็จ: " + error.message, "error");
  }
  if (state.products.length && !findProduct(state.detailId)) {
    state.detailId = state.products[0].id;
  }
  renderAll();
}

function renderCategoryOptions() {
  if (el.productCategory) {
    const current = el.productCategory.value;
    el.productCategory.innerHTML =
      '<option value="">เลือกหมวดหมู่</option>' +
      state.categories
        .map(function (category) {
          return '<option value="' + category.id + '">' + escapeHtml(category.name) + "</option>";
        })
        .join("");
    if (current && state.categories.some(function (category) {
      return String(category.id) === current;
    })) {
      el.productCategory.value = current;
    }
  }

  if (el.adminProductCategory) {
    const current = el.adminProductCategory.value;
    el.adminProductCategory.innerHTML =
      '<option value="">ทุกหมวดหมู่</option>' +
      state.categories
        .map(function (category) {
          return '<option value="' + category.id + '">' + escapeHtml(category.name) + "</option>";
        })
        .join("");
    if (current && state.categories.some(function (category) {
      return String(category.id) === current;
    })) {
      el.adminProductCategory.value = current;
    }
  }
}

const roleNames = { customer: "ผู้ซื้อ", seller: "ผู้ขาย", admin: "ผู้ดูแล" };
const roleOptions = [
  { value: "customer", label: "ผู้ซื้อ" },
  { value: "seller", label: "ผู้ขาย" },
  { value: "admin", label: "ผู้ดูแล" }
];

function isSellerRole() {
  return Boolean(state.user && (state.user.role === "seller" || state.user.role === "admin"));
}

function isAdminRole() {
  return Boolean(state.user && state.user.role === "admin");
}

function renderSellerBox() {
  if (el.sellerInfo) {
    el.sellerInfo.classList.toggle("is-hidden", !isSellerRole());
  }
  if (el.sellerWho && state.user) {
    el.sellerWho.textContent = state.user.full_name + " (" + (roleNames[state.user.role] || state.user.role) + ")";
  }
}

function renderAuthState() {
  renderSellerBox();

  if (el.accountBarName && state.user) {
    el.accountBarName.textContent = state.user.full_name;
  }
  if (el.accountBarRole && state.user) {
    el.accountBarRole.textContent = roleNames[state.user.role] || state.user.role;
  }
  if (el.usersTabLabel) {
    el.usersTabLabel.classList.toggle("is-hidden", !isAdminRole());
  }
  if (el.sellerEntry) {
    el.sellerEntry.classList.toggle("is-hidden", Boolean(state.user) && !isSellerRole());
  }
  if (el.myOrdersLink) {
    el.myOrdersLink.classList.toggle("is-hidden", isSellerRole());
  }
}

async function handleLogin() {
  const email = el.buyerEmail ? el.buyerEmail.value.trim() : "";
  const password = el.buyerPassword ? el.buyerPassword.value : "";
  if (!email || !password) {
    showStoreNotice("กรอกอีเมลและรหัสผ่านก่อนเข้าสู่ระบบ", "error");
    return;
  }
  try {
    const data = await apiRequest("/auth/login", { method: "POST", body: { email: email, password: password } });
    if (data.user.role !== "customer") {
      state.token = "";
      state.user = null;
      renderAuthState();
      showStoreNotice("บัญชีนี้เป็น \"ผู้ขาย/ผู้ดูแล\" กรุณาใช้หน้าเข้าสู่ระบบผู้ขายของร้าน", "error");
      showStoreView("seller-login");
      return;
    }
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem(TOKEN_KEY, state.token);
    renderAuthState();
    showStoreNotice("เข้าสู่ระบบผู้ซื้อสำเร็จ ยินดีต้อนรับ " + data.user.full_name, "success");
    openMyOrders();
  } catch (error) {
    showStoreNotice(error.message, "error");
  }
}

async function handleOwnerRegister() {
  const full_name = el.ownerName ? el.ownerName.value.trim() : "";
  const email = el.ownerEmail ? el.ownerEmail.value.trim() : "";
  const password = el.ownerPassword ? el.ownerPassword.value : "";
  if (!full_name || !email || password.length < 6) {
    showStoreNotice("กรอกชื่อ อีเมล และรหัสผ่านอย่างน้อย 6 ตัวอักษร", "error");
    return;
  }
  try {
    const created = await apiRequest("/auth/register-seller", {
      method: "POST",
      body: { full_name: full_name, email: email, password: password }
    });
    const data = await apiRequest("/auth/login", { method: "POST", body: { email: email, password: password } });
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem(TOKEN_KEY, state.token);
    renderAuthState();
    showNotice("สมัครเจ้าของร้านสำเร็จ ยินดีต้อนรับ " + created.full_name, "success");
    refreshFirstRunStatus();
    switchView("admin");
  } catch (error) {
    showStoreNotice(error.message, "error");
    refreshFirstRunStatus();
  }
}

async function refreshFirstRunStatus() {
  if (!el.firstOwnerBox && !el.toSellerLinkBox) {
    return;
  }
  try {
    const status = await apiRequest("/auth/first-run");
    if (el.firstOwnerBox) {
      el.firstOwnerBox.classList.toggle("is-hidden", !status.open);
    }
    if (el.toSellerLinkBox) {
      el.toSellerLinkBox.classList.toggle("is-hidden", !status.open);
    }
  } catch (error) {
    if (el.firstOwnerBox) {
      el.firstOwnerBox.classList.add("is-hidden");
    }
    if (el.toSellerLinkBox) {
      el.toSellerLinkBox.classList.add("is-hidden");
    }
  }
}

async function handleSellerLogin() {
  const email = el.sellerEmail ? el.sellerEmail.value.trim() : "";
  const password = el.sellerPassword ? el.sellerPassword.value : "";
  if (!email || !password) {
    showStoreNotice("กรอกอีเมลและรหัสผ่านบัญชีผู้ขายก่อนเข้าสู่ระบบ", "error");
    return;
  }
  try {
    const data = await apiRequest("/auth/login", { method: "POST", body: { email: email, password: password } });
    if (data.user.role === "customer") {
      state.token = "";
      state.user = null;
      renderAuthState();
      showStoreNotice("บัญชีนี้เป็น \"ผู้ซื้อ\" ไม่มีสิทธิ์เข้าหลังบ้านผู้ขาย แม้รหัสผ่านจะถูกต้อง", "error");
      return;
    }
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem(TOKEN_KEY, state.token);
    renderAuthState();
    showNotice(
      "เข้าสู่ระบบ" + (data.user.role === "admin" ? "ผู้ดูแล" : "ผู้ขาย") + "สำเร็จ ยินดีต้อนรับ " + data.user.full_name,
      "success"
    );
    switchView("admin");
  } catch (error) {
    showStoreNotice(error.message, "error");
  }
}

async function handleBuyerRegister() {
  const full_name = el.buyerName ? el.buyerName.value.trim() : "";
  const email = el.buyerEmail ? el.buyerEmail.value.trim() : "";
  const password = el.buyerPassword ? el.buyerPassword.value : "";
  if (!full_name || !email || password.length < 6) {
    showStoreNotice("กรอกชื่อ อีเมล และรหัสผ่านอย่างน้อย 6 ตัวอักษร", "error");
    return;
  }
  try {
    await apiRequest("/auth/register", {
      method: "POST",
      body: { full_name: full_name, email: email, password: password }
    });
    const data = await apiRequest("/auth/login", { method: "POST", body: { email: email, password: password } });
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem(TOKEN_KEY, state.token);
    renderAuthState();
    showStoreNotice("สมัครสมาชิกผู้ซื้อสำเร็จ บัญชีใหม่เป็น \"ผู้ซื้อ\" อัตโนมัติ และประวัติคำสั่งซื้อจะถูกเก็บในบัญชีของคุณ", "success");
    openMyOrders();
  } catch (error) {
    showStoreNotice(error.message, "error");
  }
}

function handleLogout() {
  const wasAdminView = el.viewAdmin && el.viewAdmin.checked;
  state.token = "";
  state.user = null;
  state.apiOrders = [];
  state.users = [];
  localStorage.removeItem(TOKEN_KEY);
  renderAuthState();
  if (el.myOrderDetail) {
    el.myOrderDetail.classList.add("is-hidden");
    el.myOrderDetail.innerHTML = "";
  }
  if (wasAdminView && el.viewStore) {
    el.viewStore.checked = true;
  }
  showStoreView(wasAdminView ? "seller-login" : "account");
  showStoreNotice("ออกจากระบบแล้ว", "success");
  showNotice("ออกจากระบบแล้ว", "success");
}

async function restoreSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    return;
  }
  state.token = token;
  try {
    state.user = await apiRequest("/auth/me");
  } catch (error) {
    state.token = "";
    state.user = null;
    localStorage.removeItem(TOKEN_KEY);
  }
  renderAuthState();
}

function cacheElements() {
  el = {
    store: byId("store"),
    admin: byId("admin"),
    notice: byId("notice"),
    storeNotice: byId("store-notice"),
    searchInput: byId("search-input"),
    searchBtn: byId("search-btn"),
    featuredGrid: byId("featured-grid"),
    allGrid: byId("all-grid"),
    resultCount: byId("result-count"),
    detailImage: byId("detail-image"),
    detailTag: byId("detail-tag"),
    detailRating: byId("detail-rating"),
    detailReviewSummary: byId("detail-review-summary"),
    detailReviewCount: byId("detail-review-count"),
    detailReviewList: byId("detail-review-list"),
    detailName: byId("detail-name"),
    detailPrice: byId("detail-price"),
    detailStock: byId("detail-stock"),
    detailDesc: byId("detail-desc"),
    detailQty: byId("detail-qty"),
    detailMinus: byId("detail-minus"),
    detailPlus: byId("detail-plus"),
    detailAdd: byId("detail-add"),
    cartBody: byId("cart-body"),
    cartCount: byId("cart-count"),
    cartTotal: byId("cart-total"),
    cartHint: byId("cart-hint"),
    checkoutBtn: byId("checkout-btn"),
    checkoutForm: byId("checkout-form"),
    checkoutName: byId("checkout-name"),
    checkoutPhone: byId("checkout-phone"),
    checkoutAddress: byId("checkout-address"),
    checkoutNote: byId("checkout-note"),
    checkoutSummary: byId("checkout-summary"),
    checkoutTotal: byId("checkout-total"),
    successOrderId: byId("success-order-id"),
    successDetail: byId("success-detail"),
    buyerEntry: byId("buyer-entry"),
    buyerName: byId("buyer-name"),
    buyerEmail: byId("buyer-email"),
    buyerPassword: byId("buyer-password"),
    buyerLoginBtn: byId("buyer-login-btn"),
    buyerRegisterBtn: byId("buyer-register-btn"),
    accountBarName: byId("account-bar-name"),
    accountBarRole: byId("account-bar-role"),
    accountLogout: byId("account-logout"),
    myOrdersCount: byId("my-orders-count"),
    myOrderList: byId("my-order-list"),
    myOrderDetail: byId("my-order-detail"),
    myOrdersLink: byId("my-orders-link"),
    pageTitle: byId("page-title"),
    menuToggle: byId("menu-toggle"),
    sidebarBackdrop: byId("sidebar-backdrop"),
    viewStore: byId("view-store"),
    viewAdmin: byId("view-admin"),
    statTotalProducts: byId("stat-total-products"),
    statInStock: byId("stat-in-stock"),
    lowStockList: byId("low-stock-list"),
    categoryGrid: document.querySelector("#categories .category-grid"),
    productAdd: byId("product-add"),
    productForm: byId("product-form"),
    productCode: byId("product-code"),
    productName: byId("product-name"),
    productImage: byId("product-image"),
    productCategory: byId("product-category"),
    productDesc: byId("product-desc"),
    productCost: byId("product-cost"),
    productPrice: byId("product-price"),
    productStock: byId("product-stock"),
    productLow: byId("product-low"),
    productSave: byId("product-save"),
    productCancel: byId("product-cancel"),
    adminProductSearch: byId("admin-product-search"),
    adminProductCategory: byId("admin-product-category"),
    adminProductCount: byId("admin-product-count"),
    adminProductBody: byId("admin-product-body"),
    sellerEntry: byId("seller-entry"),
    sellerEmail: byId("seller-email"),
    sellerPassword: byId("seller-password"),
    sellerLoginBtn: byId("seller-login-btn"),
    firstOwnerBox: byId("first-owner-box"),
    toSellerLinkBox: byId("to-seller-link-box"),
    ownerName: byId("owner-name"),
    ownerEmail: byId("owner-email"),
    ownerPassword: byId("owner-password"),
    ownerRegisterBtn: byId("owner-register-btn"),
    sellerInfo: byId("seller-info"),
    sellerWho: byId("seller-who"),
    sellerLogout: byId("seller-logout"),
    adminStockBody: byId("admin-stock-body"),
    stockForm: byId("stock-form"),
    stockProduct: byId("stock-product"),
    stockQty: byId("stock-qty"),
    stockCost: byId("stock-cost"),
    stockDate: byId("stock-date"),
    stockNote: byId("stock-note"),
    stockSearch: byId("stock-search"),
    stockHistoryBody: byId("stock-history-body"),
    adminOrderSearch: byId("admin-order-search"),
    adminOrderBody: byId("admin-order-body"),
    orderDetail: byId("order-detail"),
    usersTabLabel: byId("users-tab-label"),
    adminUserBody: byId("admin-user-body"),
    userCount: byId("user-count")
  };
}

function thumbInner(product, mini) {
  const image = product.image ? String(product.image).trim() : "";
  if (image) {
    return '<img class="product-img" src="' + escapeHtml(image) + '" alt="' + escapeHtml(product.name) + '" loading="lazy" data-fallback="' + (product.icon || "i-box") + '">';
  }
  return '<svg class="icon"><use href="#' + product.icon + '"></use></svg>' + (mini ? "" : '<span class="thumb-label">รูปสินค้า</span>');
}

function createProductCard(product) {
  const soldOut = product.stock <= 0;
  const stock = getStockStatus(product);

  return (
    '<article class="product-card" data-product="' + product.id + '">' +
      '<div class="product-thumb ' + product.tone + '">' + thumbInner(product, false) +
        (soldOut ? '<span class="thumb-badge">หมดสินค้า</span>' : "") +
      "</div>" +
      '<div class="product-body">' +
        '<span class="product-cat">' + escapeHtml(product.category) + "</span>" +
        "<h3>" + escapeHtml(product.name) + "</h3>" +
        '<p class="product-price">' + formatPrice(product.price) + "</p>" +
        '<p class="product-rating">' + ratingSummary(product.reviewAverage, product.reviewCount) + "</p>" +
        '<p class="product-stock"><span class="status ' + stock.cls + '">' + stock.label + "</span> คงเหลือ " + product.stock + " ชิ้น</p>" +
        '<div class="product-actions">' +
          '<button class="btn btn--primary btn--small" type="button" data-detail="' + product.id + '">ดูรายละเอียด</button>' +
          '<button class="btn btn--outline btn--small" type="button" data-add="' + product.id + '"' + (soldOut ? " disabled" : "") + ">เพิ่มลงตะกร้า</button>" +
        "</div>" +
      "</div>" +
    "</article>"
  );
}

function getVisibleProducts() {
  const query = state.search.trim().toLowerCase();
  return state.products.filter(function (product) {
    const matchCategory = !state.category || product.category === state.category;
    const matchSearch = !query || product.name.toLowerCase().indexOf(query) !== -1;
    return matchCategory && matchSearch;
  });
}

function renderCategoryGrid() {
  if (!el.categoryGrid) {
    return;
  }

  if (!state.categories.length) {
    el.categoryGrid.innerHTML = '<p class="empty-state">ยังไม่มีหมวดหมู่ในร้าน</p>';
    return;
  }

  el.categoryGrid.innerHTML = state.categories
    .map(function (category, index) {
      const count = state.products.filter(function (product) {
        return product.categoryId === Number(category.id);
      }).length;
      const icon = categoryIcons[category.name] || "i-box";
      return (
        '<a class="category-card" href="#products" data-category="' + escapeHtml(category.name) + '">' +
          '<span class="cat-icon ' + categoryTones[index % categoryTones.length] + '"><svg class="icon"><use href="#' + icon + '"></use></svg></span>' +
          "<strong>" + escapeHtml(category.name) + "</strong>" +
          "<small>" + count + " สินค้า</small>" +
        "</a>"
      );
    })
    .join("");
}

function renderProducts() {
  const visible = getVisibleProducts();

  if (el.featuredGrid) {
    const featured = state.products
      .filter(function (product) {
        return product.stock > 0;
      })
      .slice(0, 4);
    el.featuredGrid.innerHTML = featured.length
      ? featured.map(createProductCard).join("")
      : '<p class="empty-state">ยังไม่มีสินค้าแนะนำ</p>';
  }

  if (el.allGrid) {
    el.allGrid.innerHTML = visible.length
      ? visible.map(createProductCard).join("")
      : '<p class="empty-state">ไม่พบสินค้า</p>';
  }

  if (el.resultCount) {
    el.resultCount.textContent = "พบ " + visible.length + " สินค้า";
  }
}

function showStoreView(view, skipScroll) {
  const targets = storeViews[view] || storeViews.home;
  const managed = ["home", "features", "categories", "featured", "about", "account", "seller-login", "my-orders", "products", "product-detail", "cart-area", "checkout", "order-success"];
  const changed = state.storeView !== view;

  managed.forEach(function (id) {
    const node = byId(id);
    if (node) {
      node.classList.toggle("is-hidden", targets.indexOf(id) === -1);
    }
  });

  state.storeView = view;

  if (view === "cart-area") {
    renderCart();
  }

  if (view === "seller-login" || view === "account") {
    refreshFirstRunStatus();
  }

  if (changed && !skipScroll) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function handleStoreLink(event) {
  const link = event.target.closest('a[href^="#"]');
  if (!link || link.hasAttribute("data-category")) {
    return;
  }

  const view = link.getAttribute("href").slice(1);
  if (!storeViews[view]) {
    return;
  }

  event.preventDefault();

  if (view === "my-orders") {
    openMyOrders();
    return;
  }

  if (view === "account" && state.user && !isSellerRole()) {
    openMyOrders();
    return;
  }

  if (view === "home" || view === "products") {
    state.search = "";
    state.category = "";
    if (el.searchInput) {
      el.searchInput.value = "";
    }
    renderProducts();
  }

  showStoreView(view);
}

function handleCategoryClick(event) {
  const card = event.target.closest("[data-category]");
  if (!card) {
    return;
  }

  event.preventDefault();
  state.category = card.getAttribute("data-category") || "";
  state.search = "";

  if (el.searchInput) {
    el.searchInput.value = "";
  }

  renderProducts();
  showStoreView("categories");
}

function handleSearch() {
  state.search = el.searchInput ? el.searchInput.value : "";
  state.category = "";
  renderProducts();
  showStoreView("products", true);
}

function handleGridClick(event) {
  const addBtn = event.target.closest("[data-add]");
  if (addBtn) {
    addToCart(addBtn.getAttribute("data-add"), 1);
    return;
  }

  const detailBtn = event.target.closest("[data-detail]");
  if (detailBtn) {
    openProductDetail(detailBtn.getAttribute("data-detail"));
    return;
  }

  const card = event.target.closest("[data-product]");
  if (card) {
    openProductDetail(card.getAttribute("data-product"));
  }
}

function setDisabled(element, disabled) {
  if (element) {
    element.disabled = disabled;
  }
}

function openProductDetail(id) {
  const product = findProduct(id);
  if (!product) {
    return;
  }

  state.detailId = id;
  state.detailQty = 1;

  if (el.detailImage) {
    el.detailImage.className = "detail-image " + product.tone;
    el.detailImage.innerHTML = thumbInner(product, false);
  }

  if (el.detailTag) {
    el.detailTag.textContent = product.stock <= 0 ? "สินค้าหมด" : product.category;
    el.detailTag.className = product.stock <= 0 ? "pill pill--out" : "pill";
  }

  if (el.detailRating) {
    el.detailRating.innerHTML = ratingSummary(product.reviewAverage, product.reviewCount);
  }

  loadDetailReviews(id);

  if (el.detailName) {
    el.detailName.textContent = product.name;
  }

  if (el.detailPrice) {
    el.detailPrice.textContent = formatPrice(product.price);
  }

  if (el.detailStock) {
    el.detailStock.textContent = "คงเหลือ " + product.stock + " ชิ้น";
  }

  if (el.detailDesc) {
    el.detailDesc.textContent = product.desc;
  }

  if (el.detailQty) {
    el.detailQty.textContent = state.detailQty;
  }

  setDisabled(el.detailAdd, product.stock <= 0);
  setDisabled(el.detailMinus, product.stock <= 0);
  setDisabled(el.detailPlus, product.stock <= 0);

  showStoreView("product-detail");
}

async function loadDetailReviews(id) {
  let data = { items: [], count: 0, average: null };
  try {
    const fetched = await apiRequest("/products/" + id + "/reviews");
    if (fetched && Array.isArray(fetched.items)) {
      data = fetched;
    }
  } catch (error) {
    data = { items: [], count: 0, average: null };
  }

  if (el.detailReviewSummary) {
    el.detailReviewSummary.innerHTML = ratingSummary(
      data.average === undefined ? null : data.average,
      Number(data.count || 0)
    );
  }

  if (el.detailReviewCount) {
    el.detailReviewCount.textContent = Number(data.count || 0) + " รีวิว";
  }

  if (el.detailReviewList) {
    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length) {
      el.detailReviewList.innerHTML =
        '<p class="empty-state">ยังไม่มีรีวิว — คะแนนจะแสดงเฉพาะจากผู้ซื้อที่สั่งซื้อสินค้านี้จริงเท่านั้น</p>';
    } else {
      el.detailReviewList.innerHTML = items
        .map(function (review) {
          return (
            '<article class="review-item">' +
              '<div class="review-head">' + starsHtml(Number(review.rating)) +
                "<small>" + escapeHtml(formatOrderDate(review.created_at)) + "</small>" +
              "</div>" +
              (review.comment ? "<p>" + escapeHtml(review.comment) + "</p>" : "") +
            "</article>"
          );
        })
        .join("");
    }
  }
}

function updateDetailQty(delta) {
  const product = findProduct(state.detailId);
  const max = product ? Math.max(1, product.stock) : 99;
  state.detailQty = Math.min(max, Math.max(1, state.detailQty + delta));

  if (el.detailQty) {
    el.detailQty.textContent = state.detailQty;
  }
}

function saveCart() {
  saveData();
  renderCart();
}

function addToCart(id, quantity) {
  const product = findProduct(id);
  if (!product || product.stock <= 0) {
    return;
  }

  const line = state.cart.find(function (item) {
    return item.id === id;
  });

  if (line) {
    line.qty = Math.min(product.stock, line.qty + quantity);
  } else {
    state.cart.push({ id: id, qty: Math.min(product.stock, quantity) });
  }

  saveCart();
}

function handleCartClick(event) {
  const btn = event.target.closest("[data-cart]");
  if (!btn) {
    return;
  }

  const id = btn.getAttribute("data-cart");
  const action = btn.getAttribute("data-action");
  const product = findProduct(id);
  const line = state.cart.find(function (item) {
    return item.id === id;
  });

  if (!product || !line) {
    return;
  }

  if (action === "inc") {
    line.qty = Math.min(product.stock, line.qty + 1);
  } else if (action === "dec") {
    line.qty -= 1;
    if (line.qty < 1) {
      state.cart = state.cart.filter(function (item) {
        return item.id !== id;
      });
    }
  } else if (action === "remove") {
    state.cart = state.cart.filter(function (item) {
      return item.id !== id;
    });
  }

  saveCart();
}

function updateCartSummary() {
  let count = 0;
  let total = 0;

  state.cart.forEach(function (item) {
    const product = findProduct(item.id);
    if (!product) {
      return;
    }
    count += item.qty;
    total += product.price * item.qty;
  });

  if (el.cartCount) {
    el.cartCount.textContent = count;
  }

  if (el.cartTotal) {
    el.cartTotal.textContent = formatPrice(total);
  }
}

function renderCart() {
  if (!el.cartBody) {
    return;
  }

  if (!state.cart.length) {
    el.cartBody.innerHTML = '<tr><td colspan="6" class="empty-state">ตะกร้าสินค้าว่าง</td></tr>';
    if (el.cartHint) {
      el.cartHint.textContent = "เพิ่มสินค้าลงตะกร้าได้จากหน้ารายการสินค้า";
    }
  } else {
    el.cartBody.innerHTML = state.cart
      .map(function (item) {
        const product = findProduct(item.id);
        if (!product) {
          return "";
        }
        return (
          "<tr>" +
            '<td><span class="mini-thumb ' + product.tone + '">' + thumbInner(product, true) + "</span></td>" +
            "<td>" + escapeHtml(product.name) + "</td>" +
            "<td>" + formatPrice(product.price) + "</td>" +
            "<td>" +
              '<div class="quantity quantity--small">' +
                '<button type="button" data-cart="' + item.id + '" data-action="dec" aria-label="ลดจำนวน">−</button>' +
                "<span>" + item.qty + "</span>" +
                '<button type="button" data-cart="' + item.id + '" data-action="inc" aria-label="เพิ่มจำนวน">+</button>' +
              "</div>" +
            "</td>" +
            "<td>" + formatPrice(product.price * item.qty) + "</td>" +
            "<td>" +
              '<button class="icon-btn icon-btn--danger" type="button" data-cart="' + item.id + '" data-action="remove" aria-label="ลบ">' +
                '<svg class="icon"><use href="#i-trash"></use></svg>' +
              "</button>" +
            "</td>" +
          "</tr>"
        );
      })
      .join("");

    if (el.cartHint) {
      el.cartHint.textContent = "ระบบสั่งซื้อจะพัฒนาในขั้นตอนถัดไป";
    }
  }

  updateCartSummary();
}

function hasCartStockIssue() {
  return state.cart.some(function (item) {
    const product = findProduct(item.id);
    return !product || product.stock <= 0 || item.qty > product.stock;
  });
}

function validateCartStock(showMessage) {
  if (!state.cart.length) {
    if (showMessage) {
      showStoreNotice("ตะกร้าสินค้าว่าง กรุณาเลือกสินค้าก่อน", "error");
    }
    return false;
  }

  let adjusted = false;
  state.cart.forEach(function (item) {
    const product = findProduct(item.id);
    if (!product || product.stock <= 0) {
      item.qty = 0;
      adjusted = true;
    } else if (item.qty > product.stock) {
      item.qty = product.stock;
      adjusted = true;
    }
  });

  if (adjusted) {
    state.cart = state.cart.filter(function (item) {
      return item.qty > 0;
    });
    saveCart();
    if (showMessage) {
      showStoreNotice("สต็อกบางรายการเปลี่ยนแปลง ได้ปรับจำนวนในตะกร้าให้แล้ว กรุณาตรวจสอบอีกครั้ง", "error");
    }
    return false;
  }

  return true;
}

function cartItems() {
  return state.cart
    .map(function (item) {
      const product = findProduct(item.id);
      return { product: product, qty: item.qty, lineTotal: product ? product.price * item.qty : 0 };
    })
    .filter(function (line) {
      return Boolean(line.product);
    });
}

function renderCheckoutSummary() {
  if (!el.checkoutSummary) {
    return;
  }

  const lines = cartItems();
  const total = lines.reduce(function (sum, line) {
    return sum + line.lineTotal;
  }, 0);

  if (!lines.length) {
    el.checkoutSummary.innerHTML = '<p class="empty-state">ไม่มีสินค้าในตะกร้า</p>';
  } else {
    el.checkoutSummary.innerHTML = lines
      .map(function (line) {
        return (
          '<div class="checkout-row">' +
            '<span class="mini-thumb ' + line.product.tone + '">' + thumbInner(line.product, true) + "</span>" +
            "<div><strong>" + escapeHtml(line.product.name) + "</strong>" +
            "<small>" + line.qty + " × " + formatPrice(line.product.price) + "</small></div>" +
            "<strong>" + formatPrice(line.lineTotal) + "</strong>" +
          "</div>"
        );
      })
      .join("");
  }

  if (el.checkoutTotal) {
    el.checkoutTotal.textContent = formatPrice(total);
  }
}

function openCheckout() {
  if (!validateCartStock(true)) {
    return;
  }
  if (!state.token) {
    showStoreNotice("กรุณาเข้าสู่ระบบก่อนดำเนินการสั่งซื้อ เพื่อบันทึกคำสั่งซื้อเข้าบัญชีของคุณ", "error");
    showStoreView("account");
    return;
  }
  renderCheckoutSummary();
  showStoreView("checkout");
}

function formatOrderDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  const pad = function (number) {
    return String(number).padStart(2, "0");
  };
  return pad(date.getDate()) + "/" + pad(date.getMonth() + 1) + "/" + date.getFullYear() +
    " " + pad(date.getHours()) + ":" + pad(date.getMinutes());
}

function apiDate(value) {
  const raw = String(value || "");
  if (!raw) {
    return null;
  }
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)) {
    return new Date(raw.replace(" ", "T") + "Z");
  }
  return new Date(raw);
}

function mapOrder(row) {
  return {
    id: String(row.id),
    orderNo: row.order_no,
    buyerName: row.buyer_name,
    buyerPhone: row.buyer_phone,
    buyerAddress: row.buyer_address,
    note: row.note || "",
    status: row.status,
    total: Number(row.total_amount_satang) / 100,
    stockDeducted: Number(row.stock_deducted) === 1,
    stockRestored: Number(row.stock_restored) === 1,
    createdAt: row.created_at,
    items: (Array.isArray(row.items) ? row.items : []).map(function (item) {
      return {
        productId: String(item.product_id),
        code: item.product_code,
        name: item.product_name,
        qty: Number(item.quantity),
        price: Number(item.unit_price_satang) / 100,
        lineTotal: Number(item.line_total_satang) / 100,
        image: item.image_url ? String(item.image_url) : ""
      };
    })
  };
}

async function loadOrders() {
  const rows = await apiRequest("/orders");
  state.apiOrders = (Array.isArray(rows) ? rows : []).map(mapOrder);
}

function orderThumb(item) {
  if (item.image) {
    return '<img class="product-img" src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.name) + '" loading="lazy" data-fallback="i-box">';
  }
  return '<svg class="icon"><use href="#i-box"></use></svg>';
}

function statusTrackerHtml(status) {
  if (status === "ยกเลิก") {
    return (
      '<div class="order-track order-track--cancel">' +
        '<span class="status status--cancel">ยกเลิกแล้ว</span>' +
        "<small>คำสั่งซื้อนี้ถูกยกเลิก สินค้าถูกคืนเข้าสต็อกของร้านแล้ว</small>" +
      "</div>"
    );
  }
  const steps = [
    { key: "รอตรวจสอบ", icon: "i-receipt", label: "รอตรวจสอบ" },
    { key: "กำลังดำเนินการ", icon: "i-box", label: "กำลังเตรียมสินค้า" },
    { key: "สำเร็จ", icon: "i-shield", label: "สำเร็จ" }
  ];
  const activeIndex = steps.findIndex(function (step) {
    return step.key === status;
  });
  let html = '<div class="order-track">';
  steps.forEach(function (step, index) {
    if (index > 0) {
      html += '<span class="track-line' + (index <= activeIndex ? " track-line--done" : "") + '"></span>';
    }
    html += '<div class="track-step' + (index <= activeIndex ? " track-step--done" : "") + '">' +
      '<svg class="icon"><use href="#' + step.icon + '"></use></svg>' +
      "<span>" + step.label + "</span>" +
    "</div>";
  });
  return html + "</div>";
}

function orderCardHtml(order, index) {
  const items = order.items
    .map(function (item, itemIndex) {
      return (
        '<div class="order-item-row">' +
          '<span class="mini-thumb ' + tones[(index + itemIndex) % tones.length] + '">' + orderThumb(item) + "</span>" +
          '<div class="order-item-info"><strong>' + escapeHtml(item.name) + "</strong>" +
            "<small>" + item.qty + " ชิ้น × " + formatPrice(item.price) + "</small></div>" +
          "<span>" + formatPrice(item.lineTotal) + "</span>" +
        "</div>"
      );
    })
    .join("");

  return (
    '<article class="order-card">' +
      '<div class="order-card-head">' +
        "<div><small>เลขที่ " + escapeHtml(order.orderNo) + "</small>" +
        "<small>" + escapeHtml(formatOrderDate(apiDate(order.createdAt))) + "</small></div>" +
        '<span class="status ' + statusClasses[order.status] + '">' + escapeHtml(order.status) + "</span>" +
      "</div>" +
      items +
      '<div class="order-card-foot">' +
        "<span>ยอดรวมทั้งหมด</span>" +
        "<strong>" + formatPrice(order.total) + "</strong>" +
        '<button class="btn btn--outline btn--small" type="button" data-my-order="' + order.id + '">ดูรายละเอียด</button>' +
      "</div>" +
    "</article>"
  );
}

function renderMyOrders() {
  if (!el.myOrderList) {
    return;
  }

  renderAuthState();
  const list = state.apiOrders;

  if (el.myOrdersCount) {
    el.myOrdersCount.textContent = list.length ? list.length + " รายการ" : "";
  }

  if (!list.length) {
    el.myOrderList.innerHTML = '<p class="empty-state">ยังไม่มีคำสั่งซื้อ — ประวัติจะปรากฏที่นี่เมื่อคุณสั่งซื้อ</p>';
    return;
  }

  el.myOrderList.innerHTML = list.map(orderCardHtml).join("");
}

function renderMyOrderDetail(order) {
  if (!el.myOrderDetail) {
    return;
  }

  el.myOrderDetail.classList.remove("is-hidden");
  el.myOrderDetail.innerHTML =
    '<div class="panel-head"><div><h2>คำสั่งซื้อเลขที่ ' + escapeHtml(order.orderNo) + "</h2>" +
      "<p>สั่งซื้อเมื่อ " + escapeHtml(formatOrderDate(apiDate(order.createdAt))) + "</p></div>" +
      '<button class="btn btn--outline btn--small" type="button" data-close-my-order>ปิด</button></div>' +
    statusTrackerHtml(order.status) +
    '<div class="detail-grid order-detail-grid">' +
      "<div><h3>ข้อมูลการจัดส่ง</h3>" +
        "<p>ชื่อผู้รับ: " + escapeHtml(order.buyerName) + "</p>" +
        "<p>โทรศัพท์: " + escapeHtml(order.buyerPhone) + "</p>" +
        "<p>ที่อยู่: " + escapeHtml(order.buyerAddress) + "</p>" +
        (order.note ? "<p>หมายเหตุ: " + escapeHtml(order.note) + "</p>" : "") +
      "</div>" +
      "<div><h3>รายการสินค้า</h3>" +
        order.items
          .map(function (item, itemIndex) {
            return (
              '<div class="order-item-row">' +
                '<span class="mini-thumb ' + tones[itemIndex % tones.length] + '">' + orderThumb(item) + "</span>" +
                '<div class="order-item-info"><strong>' + escapeHtml(item.name) + "</strong>" +
                  "<small>" + item.qty + " ชิ้น × " + formatPrice(item.price) + "</small></div>" +
                "<span>" + formatPrice(item.lineTotal) + "</span>" +
              "</div>"
            );
          })
          .join("") +
        '<div class="checkout-total"><span>ยอดรวมที่ต้องชำระ</span><strong>' + formatPrice(order.total) + "</strong></div>" +
      "</div>" +
    "</div>";
}

function handleMyOrderClick(event) {
  if (!el.myOrderDetail) {
    return;
  }

  if (event.target.closest("[data-close-my-order]")) {
    el.myOrderDetail.classList.add("is-hidden");
    el.myOrderDetail.innerHTML = "";
    return;
  }

  const btn = event.target.closest("[data-my-order]");
  if (!btn) {
    return;
  }

  const order = state.apiOrders.find(function (item) {
    return item.id === btn.getAttribute("data-my-order");
  });
  if (order) {
    renderMyOrderDetail(order);
  }
}

async function openMyOrders() {
  if (isSellerRole()) {
    showStoreNotice("ผู้ขาย/ผู้ดูแลดูคำสั่งซื้อได้ที่หลังบ้าน (แท็บคำสั่งซื้อ)", "success");
    switchView("admin");
    const tab = byId("tab-orders");
    if (tab) {
      tab.checked = true;
    }
    syncAdminTab();
    return;
  }
  if (!state.user) {
    showStoreView("account");
    showStoreNotice("กรุณาเข้าสู่ระบบเพื่อดูคำสั่งซื้อของคุณ", "error");
    if (el.buyerEmail) {
      el.buyerEmail.focus();
    }
    return;
  }

  showStoreView("my-orders");
  if (el.myOrderDetail) {
    el.myOrderDetail.classList.add("is-hidden");
    el.myOrderDetail.innerHTML = "";
  }
  if (el.myOrderList) {
    el.myOrderList.innerHTML = '<p class="empty-state">กำลังโหลดคำสั่งซื้อ...</p>';
  }

  try {
    await loadOrders();
  } catch (error) {
    state.apiOrders = [];
    showStoreNotice("ดึงข้อมูลคำสั่งซื้อไม่สำเร็จ: " + error.message, "error");
  }
  renderMyOrders();
}

function renderSuccessApi(order, detail) {
  if (!order || !el.successDetail) {
    return;
  }

  if (el.successOrderId) {
    el.successOrderId.textContent = order.order_no;
  }

  const items = detail && Array.isArray(detail.items) ? detail.items : [];
  el.successDetail.innerHTML =
    "<p>วันที่สั่งซื้อ: " + escapeHtml(formatOrderDate(apiDate(order.created_at))) + "</p>" +
    "<p>ผู้รับ: " + escapeHtml(order.buyer_name) + " (" + escapeHtml(order.buyer_phone) + ")</p>" +
    "<p>ที่อยู่จัดส่ง: " + escapeHtml(order.buyer_address) + "</p>" +
    (order.note ? "<p>หมายเหตุ: " + escapeHtml(order.note) + "</p>" : "") +
    '<div class="table-wrap"><table class="data-table">' +
      "<thead><tr><th>สินค้า</th><th>จำนวน</th><th>ราคา/หน่วย</th><th>ยอดรวม</th></tr></thead><tbody>" +
      items
        .map(function (item) {
          return "<tr><td>" + escapeHtml(item.product_name) + "</td><td>" + item.quantity + "</td><td>" +
            formatPrice(item.unit_price_satang / 100) + "</td><td>" + formatPrice(item.line_total_satang / 100) + "</td></tr>";
        })
        .join("") +
    "</tbody></table></div>" +
    '<div class="checkout-total"><span>ยอดรวมทั้งสิ้น</span><strong>' + formatPrice(order.total_amount_satang / 100) + "</strong></div>" +
    '<p class="hint">สถานะปัจจุบัน: ' + escapeHtml(order.status) + " — ติดตามได้ที่เมนู คำสั่งซื้อของฉัน</p>";
}

async function handleCheckoutSubmit(event) {
  event.preventDefault();

  const name = el.checkoutName ? el.checkoutName.value.trim() : "";
  const phone = el.checkoutPhone ? el.checkoutPhone.value.trim() : "";
  const address = el.checkoutAddress ? el.checkoutAddress.value.trim() : "";
  const note = el.checkoutNote ? el.checkoutNote.value.trim() : "";

  if (!name || !phone || !address) {
    showStoreNotice("กรุณากรอกชื่อ เบอร์โทรศัพท์ และที่อยู่จัดส่งให้ครบ", "error");
    return;
  }

  if (!/^0\d{8,9}$/.test(phone.replace(/[-\s]/g, ""))) {
    showStoreNotice("รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง", "error");
    return;
  }

  if (!state.cart.length) {
    showStoreNotice("ตะกร้าสินค้าว่าง กรุณาเลือกสินค้าก่อน", "error");
    return;
  }

  if (!state.token) {
    showStoreNotice("กรุณาเข้าสู่ระบบก่อนยืนยันคำสั่งซื้อ เพื่อบันทึกคำสั่งซื้อเข้าบัญชีของคุณ", "error");
    showStoreView("account");
    return;
  }

  if (hasCartStockIssue()) {
    validateCartStock(true);
    return;
  }

  const items = cartItems().map(function (line) {
    return { product_id: Number(line.product.id), quantity: line.qty };
  });

  try {
    const order = await apiRequest("/orders", {
      method: "POST",
      body: {
        buyer_name: name,
        buyer_phone: phone,
        buyer_address: address,
        note: note || undefined,
        items: items
      }
    });

    state.cart = [];
    if (el.checkoutForm) {
      el.checkoutForm.reset();
    }
    saveCart();

    let detail = null;
    try {
      detail = await apiRequest("/orders/" + order.id);
    } catch (detailError) {
      detail = null;
    }

    renderSuccessApi(order, detail);
    await refreshData();
    showStoreView("order-success");
    showStoreNotice("สั่งซื้อสำเร็จ เลขที่คำสั่งซื้อ " + order.order_no, "success");
  } catch (error) {
    showStoreNotice(error.message, "error");
    await refreshData();
  }
}

function renderAdminOrders() {
  if (!el.adminOrderBody) {
    return;
  }

  if (!state.token) {
    el.adminOrderBody.innerHTML = '<tr><td colspan="7" class="empty-state">เข้าสู่ระบบบัญชีผู้ขายเพื่อดูคำสั่งซื้อจากฐานข้อมูลของร้าน</td></tr>';
    return;
  }

  const query = state.orderSearch.trim().toLowerCase();
  const list = state.apiOrders.filter(function (order) {
    return !query || order.orderNo.toLowerCase().indexOf(query) !== -1 || order.buyerName.toLowerCase().indexOf(query) !== -1;
  });

  if (!list.length) {
    el.adminOrderBody.innerHTML = '<tr><td colspan="7" class="empty-state">ไม่มีคำสั่งซื้อ</td></tr>';
    return;
  }

  el.adminOrderBody.innerHTML = list
    .map(function (order) {
      const summary = order.items.map(function (item) {
        return item.name + " × " + item.qty;
      }).join(", ");
      return (
        "<tr>" +
          "<td>" + escapeHtml(order.orderNo) + "</td>" +
          "<td>" + escapeHtml(formatOrderDate(apiDate(order.createdAt))) + "</td>" +
          "<td>" + escapeHtml(order.buyerName) + "</td>" +
          "<td>" + escapeHtml(summary) + "</td>" +
          "<td>" + formatPrice(order.total) + "</td>" +
          '<td><span class="status ' + statusClasses[order.status] + '">' + escapeHtml(order.status) + "</span></td>" +
          '<td><button class="btn btn--outline btn--small" type="button" data-order="' + order.id + '">ดูรายละเอียด</button></td>' +
        "</tr>"
      );
    })
    .join("");
}

async function setOrderStatus(id, status) {
  const order = state.apiOrders.find(function (item) {
    return item.id === id;
  });
  if (!order || orderStatuses.indexOf(status) === -1) {
    return;
  }

  if (order.status === status) {
    showNotice("สถานะไม่เปลี่ยนแปลง", "error");
    return;
  }

  try {
    if (status === "ยกเลิก") {
      await apiRequest("/orders/" + id + "/cancel", { method: "POST" });
    } else {
      await apiRequest("/orders/" + id, { method: "PUT", body: { status: status } });
    }
    showNotice("อัปเดตสถานะคำสั่งซื้อเรียบร้อยแล้ว", "success");
    await refreshData();
    await loadOrders();
    renderAll();
  } catch (error) {
    showNotice(error.message, "error");
  }
}

function renderOrderDetail() {
  if (!el.orderDetail) {
    return;
  }

  const order = state.apiOrders.find(function (item) {
    return item.id === state.selectedOrderId;
  });
  if (!order) {
    el.orderDetail.classList.add("is-hidden");
    el.orderDetail.innerHTML = "";
    return;
  }

  el.orderDetail.classList.remove("is-hidden");
  el.orderDetail.innerHTML =
    '<div class="panel-head"><div><h2>รายละเอียดคำสั่งซื้อ ' + escapeHtml(order.orderNo) + "</h2>" +
      "<p>วันที่สั่งซื้อ " + escapeHtml(formatOrderDate(apiDate(order.createdAt))) + "</p></div>" +
      '<button class="btn btn--outline btn--small" type="button" data-close-order>ปิด</button></div>' +
    '<div class="detail-grid">' +
      "<div><h3>ข้อมูลผู้ซื้อ</h3>" +
        "<p>ชื่อ: " + escapeHtml(order.buyerName) + "</p>" +
        "<p>โทรศัพท์: " + escapeHtml(order.buyerPhone) + "</p>" +
        "<p>ที่อยู่: " + escapeHtml(order.buyerAddress) + "</p>" +
        (order.note ? "<p>หมายเหตุ: " + escapeHtml(order.note) + "</p>" : "") +
        "<p>ตัดสต็อกแล้ว: " + (order.stockDeducted ? "ใช่" : "ไม่ใช่") + "</p>" +
        "<p>คืนสต็อกแล้ว: " + (order.stockRestored ? "ใช่" : "ไม่ใช่") + "</p>" +
      "</div>" +
      "<div><h3>รายการสินค้า</h3>" +
        '<div class="table-wrap"><table class="data-table">' +
          "<thead><tr><th>สินค้า</th><th>จำนวน</th><th>ราคา/หน่วย</th><th>ยอดรวม</th></tr></thead><tbody>" +
          order.items
            .map(function (item) {
              return "<tr><td>" + escapeHtml(item.name) + "</td><td>" + item.qty + "</td><td>" +
                formatPrice(item.price) + "</td><td>" + formatPrice(item.lineTotal) + "</td></tr>";
            })
            .join("") +
        "</tbody></table></div>" +
        '<div class="checkout-total"><span>ยอดรวมทั้งสิ้น</span><strong>' + formatPrice(order.total) + "</strong></div>" +
      "</div>" +
    "</div>" +
    '<div class="form-actions">' +
      '<select data-order-status-select>' +
        orderStatuses
          .map(function (status) {
            return '<option value="' + status + '"' + (status === order.status ? " selected" : "") + ">" + status + "</option>";
          })
          .join("") +
      "</select>" +
      '<button class="btn btn--primary btn--small" type="button" data-save-status="' + order.id + '">บันทึกสถานะ</button>' +
    "</div>";
}

function handleAdminOrderClick(event) {
  if (!el.orderDetail) {
    return;
  }

  const detailBtn = event.target.closest("[data-order]");
  if (detailBtn) {
    state.selectedOrderId = detailBtn.getAttribute("data-order");
    renderOrderDetail();
    return;
  }

  if (event.target.closest("[data-close-order]")) {
    state.selectedOrderId = "";
    el.orderDetail.classList.add("is-hidden");
    return;
  }

  const saveBtn = event.target.closest("[data-save-status]");
  if (saveBtn) {
    const select = el.orderDetail.querySelector("[data-order-status-select]");
    if (select) {
      setOrderStatus(saveBtn.getAttribute("data-save-status"), select.value);
    }
  }
}

function handleOrderSearch() {
  state.orderSearch = el.adminOrderSearch ? el.adminOrderSearch.value : "";
  renderAdminOrders();
}

function getAdminProducts() {
  const query = state.adminSearch.trim().toLowerCase();
  return state.products.filter(function (product) {
    const matchCategory = !state.adminCategory || String(product.categoryId) === state.adminCategory;
    const matchQuery = !query || product.name.toLowerCase().indexOf(query) !== -1 || product.code.toLowerCase().indexOf(query) !== -1;
    return matchCategory && matchQuery;
  });
}

function renderAdminProducts() {
  if (!el.adminProductBody) {
    return;
  }

  const list = getAdminProducts();

  if (!list.length) {
    el.adminProductBody.innerHTML = '<tr><td colspan="8" class="empty-state">ไม่พบสินค้า</td></tr>';
  } else {
    el.adminProductBody.innerHTML = list
      .map(function (product) {
        const status = getStockStatus(product);
        return (
          "<tr>" +
            '<td><span class="mini-thumb ' + product.tone + '">' + thumbInner(product, true) + "</span></td>" +
            "<td>" + escapeHtml(product.code) + "</td>" +
            "<td>" + escapeHtml(product.name) + "</td>" +
            "<td>" + formatPrice(product.cost) + "</td>" +
            "<td>" + formatPrice(product.price) + "</td>" +
            "<td>" + product.stock + "</td>" +
            '<td><span class="status ' + status.cls + '">' + status.label + "</span></td>" +
            "<td>" +
              '<div class="row-actions">' +
                '<button class="icon-btn" type="button" data-edit="' + product.id + '" title="แก้ไข"><svg class="icon"><use href="#i-edit"></use></svg></button>' +
                '<button class="icon-btn icon-btn--danger" type="button" data-delete="' + product.id + '" title="ลบ"><svg class="icon"><use href="#i-trash"></use></svg></button>' +
              "</div>" +
            "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  if (el.adminProductCount) {
    el.adminProductCount.textContent = "พบ " + list.length + " รายการ";
  }
}

function renderAdminStock() {
  if (!el.adminStockBody) {
    return;
  }

  if (!state.products.length) {
    el.adminStockBody.innerHTML = '<tr><td colspan="5" class="empty-state">ไม่มีสินค้าในคลัง</td></tr>';
    return;
  }

  el.adminStockBody.innerHTML = state.products
    .map(function (product) {
      const status = getStockStatus(product);
      return (
        "<tr>" +
          "<td>" + escapeHtml(product.code) + "</td>" +
          "<td>" + escapeHtml(product.name) + "</td>" +
          "<td>" + product.stock + "</td>" +
          "<td>" + product.lowStock + "</td>" +
          '<td><span class="status ' + status.cls + '">' + status.label + "</span></td>" +
        "</tr>"
      );
    })
    .join("");
}

function renderLowStock() {
  if (!el.lowStockList) {
    return;
  }

  const list = state.products.filter(function (product) {
    return product.stock <= product.lowStock;
  });

  if (!list.length) {
    el.lowStockList.innerHTML = '<p class="empty-state">ไม่มีสินค้าใกล้หมด</p>';
    return;
  }

  el.lowStockList.innerHTML = list
    .map(function (product) {
      const status = getStockStatus(product);
      return (
        '<div class="low-item">' +
          '<span class="mini-thumb ' + product.tone + '">' + thumbInner(product, true) + "</span>" +
          "<div>" +
            "<strong>" + escapeHtml(product.name) + "</strong>" +
            "<small>คงเหลือ " + product.stock + " ชิ้น · แจ้งเตือนที่ " + product.lowStock + " ชิ้น</small>" +
          "</div>" +
          '<span class="status ' + status.cls + '">' + status.label + "</span>" +
        "</div>"
      );
    })
    .join("");
}

function renderStockSelect() {
  if (!el.stockProduct) {
    return;
  }

  const current = el.stockProduct.value;
  el.stockProduct.innerHTML =
    '<option value="">เลือกสินค้า</option>' +
    state.products
      .map(function (product) {
        return '<option value="' + product.id + '">' + escapeHtml(product.code + " - " + product.name) + "</option>";
      })
      .join("");

  if (current && findProduct(current)) {
    el.stockProduct.value = current;
  }
}

function renderStockHistory() {
  if (!el.stockHistoryBody) {
    return;
  }

  const query = state.stockSearch.trim().toLowerCase();
  const list = state.stockIns.filter(function (record) {
    const text = [record.code, record.name, record.note, record.date].join(" ").toLowerCase();
    return !query || text.indexOf(query) !== -1;
  });

  if (!list.length) {
    el.stockHistoryBody.innerHTML = '<tr><td colspan="6" class="empty-state">ไม่พบประวัติการรับสินค้า</td></tr>';
    return;
  }

  el.stockHistoryBody.innerHTML = list
    .map(function (record) {
      return (
        "<tr>" +
          "<td>" + escapeHtml(record.date) + "</td>" +
          "<td>" + escapeHtml(record.code) + "</td>" +
          "<td>" + escapeHtml(record.name) + "</td>" +
          "<td>+" + record.qty + "</td>" +
          "<td>" + formatPrice(record.cost) + "</td>" +
          "<td>" + (record.note ? escapeHtml(record.note) : "—") + "</td>" +
        "</tr>"
      );
    })
    .join("");
}

function renderDashboardStats() {
  if (el.statTotalProducts) {
    el.statTotalProducts.textContent = state.products.length;
  }

  if (el.statInStock) {
    el.statInStock.textContent = state.products.filter(function (product) {
      return product.stock > 0;
    }).length;
  }
}

function renderAll() {
  renderCategoryGrid();
  renderProducts();
  renderAdminProducts();
  renderAdminStock();
  renderLowStock();
  renderStockSelect();
  renderStockHistory();
  renderDashboardStats();
  renderCart();
  renderAdminOrders();
  renderOrderDetail();
}

function commit(message) {
  saveData();
  renderAll();
  showNotice(message, "success");
}

function readProductForm() {
  return {
    code: el.productCode ? el.productCode.value.trim() : "",
    name: el.productName ? el.productName.value.trim() : "",
    image: el.productImage ? el.productImage.value.trim() : "",
    category: el.productCategory ? el.productCategory.value : "",
    desc: el.productDesc ? el.productDesc.value.trim() : "",
    cost: Number(el.productCost ? el.productCost.value : ""),
    price: Number(el.productPrice ? el.productPrice.value : ""),
    stock: Number(el.productStock ? el.productStock.value : ""),
    lowStock: Number(el.productLow ? el.productLow.value : "")
  };
}

function validateProduct(data) {
  if (!isSellerRole()) {
    return "จัดการสินค้าได้เฉพาะบัญชีผู้ขายหรือผู้ดูแลเท่านั้น";
  }
  if (!data.code) {
    return "กรุณากรอกรหัสสินค้า";
  }
  if (!data.name) {
    return "กรุณากรอกชื่อสินค้า";
  }
  if (!data.category) {
    return "กรุณาเลือกหมวดหมู่";
  }

  const numbers = [data.cost, data.price, data.stock, data.lowStock];
  if (numbers.some(function (value) {
    return !Number.isFinite(value);
  })) {
    return "กรุณากรอกตัวเลขให้ครบทุกช่อง";
  }
  if (numbers.some(function (value) {
    return value < 0;
  })) {
    return "ราคาและจำนวนต้องไม่ติดลบ";
  }
  if (!Number.isInteger(data.stock) || !Number.isInteger(data.lowStock)) {
    return "จำนวนสินค้าต้องเป็นเลขเต็ม";
  }

  const duplicate = state.products.some(function (product) {
    return product.id !== state.editingId && product.code.toLowerCase() === data.code.toLowerCase();
  });
  if (duplicate) {
    return "รหัสสินค้านี้มีอยู่แล้ว";
  }

  return "";
}

function closeProductForm() {
  if (!el.productForm) {
    return;
  }
  el.productForm.classList.add("is-hidden");
  el.productForm.reset();
  if (el.productStock) {
    el.productStock.disabled = false;
  }
  state.editingId = "";
  if (el.productSave) {
    el.productSave.textContent = "เพิ่มสินค้า";
  }
}

function openProductForm(id) {
  if (!el.productForm) {
    return;
  }

  const product = id ? findProduct(id) : null;
  state.editingId = product ? product.id : "";

  if (el.productCode) el.productCode.value = product ? product.code : "";
  if (el.productName) el.productName.value = product ? product.name : "";
  if (el.productImage) el.productImage.value = product ? product.image : "";
  if (el.productCategory) el.productCategory.value = product ? String(product.categoryId) : "";
  if (el.productDesc) el.productDesc.value = product ? product.desc : "";
  if (el.productCost) el.productCost.value = product ? product.cost : "";
  if (el.productPrice) el.productPrice.value = product ? product.price : "";
  if (el.productStock) {
    el.productStock.disabled = Boolean(product);
    el.productStock.value = product ? product.stock : "";
  }
  if (el.productLow) el.productLow.value = product ? product.lowStock : "";
  if (el.productSave) el.productSave.textContent = product ? "บันทึกการแก้ไข" : "เพิ่มสินค้า";

  el.productForm.classList.remove("is-hidden");
  if (el.productCode) {
    el.productCode.focus();
  }
}

async function handleProductSubmit(event) {
  event.preventDefault();

  const data = readProductForm();
  const error = validateProduct(data);
  if (error) {
    showNotice(error, "error");
    return;
  }

  const payload = {
    code: data.code,
    name: data.name,
    image_url: data.image,
    category_id: Number(data.category),
    description: data.desc,
    cost_price_satang: Math.round(data.cost * 100),
    sale_price_satang: Math.round(data.price * 100),
    low_stock: data.lowStock
  };

  try {
    if (state.editingId) {
      await apiRequest("/products/" + state.editingId, { method: "PUT", body: payload });
      closeProductForm();
      await refreshData();
      showNotice("แก้ไขสินค้าเรียบร้อยแล้ว", "success");
    } else {
      await apiRequest("/products", { method: "POST", body: Object.assign({ stock: data.stock }, payload) });
      closeProductForm();
      await refreshData();
      showNotice("เพิ่มสินค้าเรียบร้อยแล้ว", "success");
    }
  } catch (requestError) {
    showNotice(requestError.message, "error");
  }
}

async function handleAdminProductAction(event) {
  const editBtn = event.target.closest("[data-edit]");
  if (editBtn) {
    openProductForm(editBtn.getAttribute("data-edit"));
    return;
  }

  const deleteBtn = event.target.closest("[data-delete]");
  if (!deleteBtn) {
    return;
  }

  const id = deleteBtn.getAttribute("data-delete");
  const product = findProduct(id);
  if (!product) {
    return;
  }

  if (!window.confirm("ลบสินค้า " + product.name + " ใช่หรือไม่?")) {
    return;
  }

  try {
    await apiRequest("/products/" + id, { method: "DELETE" });
    state.products = state.products.filter(function (item) {
      return item.id !== id;
    });
    state.cart = state.cart.filter(function (item) {
      return item.id !== id;
    });

    if (state.detailId === id) {
      state.detailId = state.products.length ? state.products[0].id : "";
    }
    if (state.editingId === id) {
      closeProductForm();
    }

    commit("ลบสินค้าเรียบร้อยแล้ว");
  } catch (error) {
    showNotice(error.message, "error");
  }
}

function handleStockSubmit(event) {
  event.preventDefault();

  const product = el.stockProduct ? findProduct(el.stockProduct.value) : null;
  if (!product) {
    showNotice("กรุณาเลือกสินค้า", "error");
    return;
  }

  const qty = Number(el.stockQty ? el.stockQty.value : "");
  const cost = Number(el.stockCost ? el.stockCost.value : "");
  const date = el.stockDate ? el.stockDate.value : "";

  if (!Number.isFinite(qty) || qty <= 0) {
    showNotice("จำนวนที่รับเข้าต้องมากกว่า 0", "error");
    return;
  }
  if (!Number.isInteger(qty)) {
    showNotice("จำนวนที่รับเข้าต้องเป็นเลขเต็ม", "error");
    return;
  }
  if (!Number.isFinite(cost) || cost < 0) {
    showNotice("ต้นทุนต่อหน่วยต้องไม่ติดลบ", "error");
    return;
  }
  if (!date) {
    showNotice("กรุณาเลือกวันที่รับสินค้า", "error");
    return;
  }

  product.stock += qty;
  state.stockIns.unshift({
    id: "SI-" + Date.now(),
    productId: product.id,
    code: product.code,
    name: product.name,
    qty: qty,
    cost: cost,
    date: date,
    note: el.stockNote ? el.stockNote.value.trim() : ""
  });

  if (el.stockForm) {
    el.stockForm.reset();
  }
  commit("รับสินค้าเข้าคลังเรียบร้อยแล้ว");
}

async function loadUsers() {
  const rows = await apiRequest("/users");
  state.users = Array.isArray(rows) ? rows : [];
}

function renderUsers() {
  if (!el.adminUserBody) {
    return;
  }

  if (!isAdminRole()) {
    el.adminUserBody.innerHTML = '<tr><td colspan="5" class="empty-state">เฉพาะบัญชีผู้ดูแลเท่านั้นที่จัดการผู้ใช้ได้</td></tr>';
    return;
  }

  if (!state.users.length) {
    el.adminUserBody.innerHTML = '<tr><td colspan="5" class="empty-state">ไม่พบผู้ใช้</td></tr>';
    return;
  }

  el.adminUserBody.innerHTML = state.users
    .map(function (user) {
      const isSelf = state.user && Number(user.id) === Number(state.user.id);
      const roleBadge = '<span class="status status--' +
        (user.role === "admin" ? "ship" : user.role === "seller" ? "done" : "wait") + '">' +
        escapeHtml(roleNames[user.role] || user.role) + "</span>";

      const select = isSelf
        ? '<span class="result-count">บัญชีของตัวเอง (เปลี่ยนไม่ได้)</span>'
        : '<select data-user-role="' + user.id + '">' +
          roleOptions
            .map(function (option) {
              return '<option value="' + option.value + '"' + (option.value === user.role ? " selected" : "") + ">" + option.label + "</option>";
            })
            .join("") +
          "</select>";

      const saveButton = isSelf
        ? ""
        : '<button class="btn btn--primary btn--small" type="button" data-user-save="' + user.id + '">บันทึกบทบาท</button>';

      return (
        "<tr>" +
          "<td>" + escapeHtml(user.full_name) + "</td>" +
          "<td>" + escapeHtml(user.email) + "</td>" +
          "<td>" + roleBadge + "</td>" +
          "<td>" + select + "</td>" +
          "<td>" + saveButton + "</td>" +
        "</tr>"
      );
    })
    .join("");

  if (el.userCount) {
    el.userCount.textContent = state.users.length + " บัญชี";
  }
}

async function handleUserRoleClick(event) {
  const saveBtn = event.target.closest("[data-user-save]");
  if (!saveBtn || !el.adminUserBody) {
    return;
  }

  const id = saveBtn.getAttribute("data-user-save");
  const select = el.adminUserBody.querySelector('[data-user-role="' + id + '"]');
  if (!select) {
    return;
  }

  try {
    const user = await apiRequest("/users/" + id + "/role", { method: "PUT", body: { role: select.value } });
    showNotice("เปลี่ยนบทบาท " + user.full_name + " เป็น " + (roleNames[user.role] || user.role) + " แล้ว", "success");
    await loadUsers();
    renderUsers();
  } catch (error) {
    showNotice(error.message, "error");
  }
}

function syncAdminTab() {
  const radios = document.querySelectorAll('input[name="admin-tab"]');
  let active = null;

  radios.forEach(function (radio) {
    if (radio.checked) {
      active = radio;
    }
  });

  if (!active) {
    return;
  }

  if (el.pageTitle) {
    el.pageTitle.textContent = adminTitles[active.id] || "Dashboard";
  }

  document.querySelectorAll(".sidebar-link").forEach(function (link) {
    link.classList.toggle("is-active", link.getAttribute("for") === active.id);
  });
}

function closeSidebar() {
  if (!el.admin) {
    return;
  }

  el.admin.classList.remove("sidebar-open");

  if (el.menuToggle) {
    el.menuToggle.setAttribute("aria-expanded", "false");
    el.menuToggle.setAttribute("aria-label", "เปิดเมนู");
  }
}

function toggleSidebar() {
  if (!el.admin) {
    return;
  }

  const open = !el.admin.classList.contains("sidebar-open");
  el.admin.classList.toggle("sidebar-open", open);

  if (el.menuToggle) {
    el.menuToggle.setAttribute("aria-expanded", String(open));
    el.menuToggle.setAttribute("aria-label", open ? "ปิดเมนู" : "เปิดเมนู");
  }
}

function switchView(view) {
  if (view === "admin" && !isSellerRole()) {
    if (el.viewStore) {
      el.viewStore.checked = true;
    }
    closeSidebar();
    if (state.user) {
      showStoreNotice("บัญชีผู้ซื้อเข้าถึงหลังบ้านไม่ได้ กรุณาใช้บัญชีผู้ขายหรือผู้ดูแล", "error");
    } else {
      showStoreView("seller-login");
      showStoreNotice("กรุณาเข้าสู่ระบบด้วยบัญชีผู้ขายหรือผู้ดูแลก่อนเข้าหลังบ้าน", "error");
    }
    return;
  }

  const radio = view === "admin" ? el.viewAdmin : el.viewStore;
  if (radio) {
    radio.checked = true;
  }

  closeSidebar();

  if (view === "admin") {
    syncAdminTab();
    loadOrders()
      .then(renderAll)
      .catch(function () {});
  }
}

function handleSellerEntry() {
  if (isSellerRole()) {
    switchView("admin");
    return;
  }
  if (el.viewStore) {
    el.viewStore.checked = true;
  }
  closeSidebar();
  showStoreView("seller-login");
}

function handleViewChange() {
  closeSidebar();
  syncAdminTab();
  if (el.viewAdmin && el.viewAdmin.checked && !isSellerRole()) {
    if (el.viewStore) {
      el.viewStore.checked = true;
    }
    if (state.user) {
      showStoreNotice("บัญชีผู้ซื้อเข้าถึงหลังบ้านไม่ได้", "error");
    } else {
      showStoreView("seller-login");
      showStoreNotice("กรุณาเข้าสู่ระบบผู้ขายก่อนเข้าหลังบ้าน", "error");
    }
  }
}

function bindEvents() {
  if (el.store) {
    el.store.addEventListener("click", handleStoreLink);
  }

  if (el.searchInput) {
    el.searchInput.addEventListener("input", handleSearch);
  }

  if (el.searchBtn) {
    el.searchBtn.addEventListener("click", handleSearch);
  }

  if (el.categoryGrid) {
    el.categoryGrid.addEventListener("click", handleCategoryClick);
  }

  [el.featuredGrid, el.allGrid].forEach(function (grid) {
    if (grid) {
      grid.addEventListener("click", handleGridClick);
    }
  });

  if (el.cartBody) {
    el.cartBody.addEventListener("click", handleCartClick);
  }

  if (el.detailMinus) {
    el.detailMinus.addEventListener("click", function () {
      updateDetailQty(-1);
    });
  }

  if (el.detailPlus) {
    el.detailPlus.addEventListener("click", function () {
      updateDetailQty(1);
    });
  }

  if (el.detailAdd) {
    el.detailAdd.addEventListener("click", function () {
      addToCart(state.detailId, state.detailQty);
    });
  }

  if (el.checkoutBtn) {
    el.checkoutBtn.addEventListener("click", openCheckout);
  }

  if (el.checkoutForm) {
    el.checkoutForm.addEventListener("submit", handleCheckoutSubmit);
  }

  if (el.productAdd) {
    el.productAdd.addEventListener("click", function () {
      openProductForm("");
    });
  }

  if (el.productForm) {
    el.productForm.addEventListener("submit", handleProductSubmit);
  }

  if (el.productCancel) {
    el.productCancel.addEventListener("click", closeProductForm);
  }

  if (el.adminProductBody) {
    el.adminProductBody.addEventListener("click", handleAdminProductAction);
  }

  if (el.adminProductSearch) {
    el.adminProductSearch.addEventListener("input", function () {
      state.adminSearch = el.adminProductSearch.value;
      renderAdminProducts();
    });
  }

  if (el.adminProductCategory) {
    el.adminProductCategory.addEventListener("change", function () {
      state.adminCategory = el.adminProductCategory.value;
      renderAdminProducts();
    });
  }

  if (el.sellerLoginBtn) {
    el.sellerLoginBtn.addEventListener("click", handleSellerLogin);
  }

  if (el.ownerRegisterBtn) {
    el.ownerRegisterBtn.addEventListener("click", handleOwnerRegister);
  }

  if (el.sellerLogout) {
    el.sellerLogout.addEventListener("click", handleLogout);
  }

  if (el.buyerLoginBtn) {
    el.buyerLoginBtn.addEventListener("click", handleLogin);
  }

  if (el.buyerRegisterBtn) {
    el.buyerRegisterBtn.addEventListener("click", handleBuyerRegister);
  }

  if (el.accountLogout) {
    el.accountLogout.addEventListener("click", handleLogout);
  }

  if (el.myOrderList) {
    el.myOrderList.addEventListener("click", handleMyOrderClick);
  }

  if (el.myOrderDetail) {
    el.myOrderDetail.addEventListener("click", handleMyOrderClick);
  }

  if (el.stockForm) {
    el.stockForm.addEventListener("submit", handleStockSubmit);
  }

  if (el.stockSearch) {
    el.stockSearch.addEventListener("input", function () {
      state.stockSearch = el.stockSearch.value;
      renderStockHistory();
    });
  }

  if (el.adminOrderSearch) {
    el.adminOrderSearch.addEventListener("input", handleOrderSearch);
  }

  if (el.adminOrderBody) {
    el.adminOrderBody.addEventListener("click", handleAdminOrderClick);
  }

  if (el.orderDetail) {
    el.orderDetail.addEventListener("click", handleAdminOrderClick);
  }

  if (el.adminUserBody) {
    el.adminUserBody.addEventListener("click", handleUserRoleClick);
  }

  document.querySelectorAll('label[for^="tab-"]').forEach(function (label) {
    label.addEventListener("click", function () {
      const radio = byId(label.getAttribute("for"));
      if (radio) {
        radio.checked = true;
      }
      syncAdminTab();
      closeSidebar();
      const tab = label.getAttribute("for");
      if (tab === "tab-users") {
        if (!isAdminRole()) {
          const dashboard = byId("tab-dashboard");
          if (dashboard) {
            dashboard.checked = true;
          }
          syncAdminTab();
          showNotice("จัดการผู้ใช้และบทบาทได้เฉพาะบัญชีผู้ดูแลเท่านั้น", "error");
          return;
        }
        loadUsers()
          .then(renderUsers)
          .catch(function (error) {
            showNotice("ดึงรายชื่อผู้ใช้ไม่สำเร็จ: " + error.message, "error");
          });
        return;
      }
      if (tab === "tab-orders" && state.token) {
        loadOrders()
          .then(renderAll)
          .catch(function (error) {
            showNotice("ดึงคำสั่งซื้อไม่สำเร็จ: " + error.message, "error");
          });
      }
    });
  });

  document.querySelectorAll('label[for="view-admin"]').forEach(function (label) {
    label.addEventListener("click", function () {
      handleSellerEntry();
    });
  });

  document.querySelectorAll('label[for="view-store"]').forEach(function (label) {
    label.addEventListener("click", function () {
      switchView("store");
    });
  });

  [el.viewStore, el.viewAdmin].forEach(function (radio) {
    if (radio) {
      radio.addEventListener("change", handleViewChange);
    }
  });

  if (el.menuToggle) {
    el.menuToggle.addEventListener("click", toggleSidebar);
  }

  if (el.sidebarBackdrop) {
    el.sidebarBackdrop.addEventListener("click", closeSidebar);
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeSidebar();
    }
  });

  document.addEventListener("error", function (event) {
    const img = event.target;
    if (!img || img.tagName !== "IMG" || !img.classList.contains("product-img")) {
      return;
    }
    img.outerHTML = '<svg class="icon"><use href="#' + (img.getAttribute("data-fallback") || "i-box") + '"></use></svg>';
  }, true);
}

async function initApp() {
  if (started) {
    return;
  }
  started = true;

  cacheElements();
  loadData();
  bindEvents();
  renderAll();
  showStoreView("home", true);
  syncAdminTab();
  await restoreSession();
  await refreshData();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
