const STORAGE_KEY = "smileshop.data.v2";

const defaultProducts = [
  { id: "PD-001", code: "PD-001", name: "เสื้อยืดคอกลมผ้าคอตตอน", image: "", category: "เสื้อผ้า", desc: "เนื้อผ้านุ่ม ระบายอากาศดี ตัดเย็บเรียบร้อย เหมาะสำหรับใส่ทุกวัน มีหลายไซส์ให้เลือก", cost: 150, price: 290, initialStock: 24, stock: 24, lowStock: 5, tag: "แนะนำ", tone: "thumb--a", icon: "i-box" },
  { id: "PD-002", code: "PD-002", name: "หูฟังบลูทูธแบบไร้สาย", image: "", category: "อิเล็กทรอนิกส์", desc: "เสียงชัดเจน แบตเตอรี่ใช้งานได้นาน เชื่อมต่อเร็ว รองรับทุกอุปกรณ์", cost: 750, price: 1290, initialStock: 12, stock: 12, lowStock: 5, tag: "ขายดี", tone: "thumb--b", icon: "i-layers" },
  { id: "PD-003", code: "PD-003", name: "ชุดแก้วน้ำสไตล์มินิมอล", image: "", category: "ของใช้ในบ้าน", desc: "แก้ว ceramic ผิวด้าน รูปทรงเรียบง่าย เหมาะกับทุกสไตล์การตกแต่งบ้าน", cost: 250, price: 450, initialStock: 30, stock: 30, lowStock: 8, tag: "ใหม่", tone: "thumb--c", icon: "i-home" },
  { id: "PD-004", code: "PD-004", name: "โลชั่นบำรุงผิวสูตรธรรมชาติ", image: "", category: "ความงาม", desc: "สูตรอ่อนโยน ไม่มีแอลกอฮอล์ ให้ความชุ่มชื้นยาวนาน เหมาะกับทุกสภาพผิว", cost: 200, price: 390, initialStock: 8, stock: 8, lowStock: 10, tag: "โปรโมชัน", tone: "thumb--d", icon: "i-star" },
  { id: "PD-005", code: "PD-005", name: "กระเป๋าผ้าใส่ของได้หลายใบ", image: "", category: "เสื้อผ้า", desc: "ผ้าหนาทน ใส่ของได้เยอะ มีช่องซิปด้านใน พกพาสะดวกทุกวัน", cost: 180, price: 350, initialStock: 16, stock: 16, lowStock: 5, tag: "", tone: "thumb--e", icon: "i-box" },
  { id: "PD-006", code: "PD-006", name: "สายชาร์จ TYPE-C ความยาว 1.5 ม.", image: "", category: "อิเล็กทรอนิกส์", desc: "ชาร์จเร็ว รองรับกำลังไฟสูง ความยาวกำลังดี ใช้งานได้ทุกอุปกรณ์", cost: 90, price: 199, initialStock: 42, stock: 42, lowStock: 10, tag: "", tone: "thumb--f", icon: "i-layers" },
  { id: "PD-007", code: "PD-007", name: "ปลอกหมอนผ้าฝ้าย 2 ชิ้น", image: "", category: "ของใช้ในบ้าน", desc: "ผ้าฝ้าย 100% นุ่มสบาย ซักง่าย ไม่ยุบตัว แถมมา 2 ชิ้นในชุดเดียว", cost: 160, price: 299, initialStock: 0, stock: 0, lowStock: 5, tag: "", tone: "thumb--g", icon: "i-home" },
  { id: "PD-008", code: "PD-008", name: "ชุดสติกเกอร์ของขวัญลายน่ารัก", image: "", category: "ของขวัญ", desc: "สติกเกอร์ลายการ์ตูนน่ารัก แกะง่าย ติดแน่น เหมาะสำหรับห่อของขวัญ", cost: 50, price: 120, initialStock: 55, stock: 55, lowStock: 10, tag: "", tone: "thumb--h", icon: "i-star" }
];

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
  "tab-reports": "รายงาน"
};

const storeViews = {
  home: ["home", "features", "categories", "featured"],
  products: ["products"],
  categories: ["categories", "products"],
  featured: ["featured"],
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

const state = {
  products: [],
  stockIns: [],
  cart: [],
  orders: [],
  currentOrderId: "",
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
      products: state.products,
      stockIns: state.stockIns,
      cart: state.cart,
      orders: state.orders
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
      state.products = Array.isArray(data.products) ? data.products : [];
      state.stockIns = Array.isArray(data.stockIns) ? data.stockIns : [];
      state.cart = Array.isArray(data.cart) ? data.cart : [];
      state.orders = Array.isArray(data.orders) ? data.orders : [];
      return;
    }
  } catch (error) {
    showNotice("อ่านข้อมูลในเบราว์เซอร์ไม่ได้ จึงใช้ข้อมูลตัวอย่าง", "error");
  }

  state.products = clone(defaultProducts);
  state.stockIns = clone(defaultStockIns);
  saveData();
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
    resetData: byId("reset-data"),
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
    orderDetail: byId("order-detail")
  };
}

function thumbInner(product, mini) {
  const image = product.image ? String(product.image).trim() : "";
  if (image) {
    return '<img class="product-img" src="' + escapeHtml(image) + '" alt="' + escapeHtml(product.name) + '">';
  }
  return '<svg class="icon"><use href="#' + product.icon + '"></use></svg>' + (mini ? "" : '<span class="thumb-label">รูปสินค้า</span>');
}

function createProductCard(product) {
  const soldOut = product.stock <= 0;
  const badge = soldOut
    ? '<span class="pill pill--out">สินค้าหมด</span>'
    : (product.tag ? '<span class="pill">' + escapeHtml(product.tag) + "</span>" : "");

  return (
    '<article class="product-card" data-product="' + product.id + '">' +
      '<div class="product-thumb ' + product.tone + '">' + thumbInner(product, false) + "</div>" +
      '<div class="product-body">' +
        badge +
        "<h3>" + escapeHtml(product.name) + "</h3>" +
        '<p class="product-price">' + formatPrice(product.price) + "</p>" +
        '<p class="product-stock">คงเหลือ ' + product.stock + " ชิ้น</p>" +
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

function updateCategoryCounts() {
  document.querySelectorAll("[data-category]").forEach(function (card) {
    const category = card.getAttribute("data-category");
    const count = state.products.filter(function (product) {
      return product.category === category;
    }).length;
    const label = card.querySelector("small");
    if (label) {
      label.textContent = count + " สินค้า";
    }
  });
}

function renderProducts() {
  const visible = getVisibleProducts();

  if (el.featuredGrid) {
    el.featuredGrid.innerHTML = state.products
      .filter(function (product) {
        return Boolean(product.tag);
      })
      .map(createProductCard)
      .join("");
  }

  if (el.allGrid) {
    el.allGrid.innerHTML = visible.length
      ? visible.map(createProductCard).join("")
      : '<p class="empty-state">ไม่พบสินค้า</p>';
  }

  if (el.resultCount) {
    el.resultCount.textContent = "พบ " + visible.length + " สินค้า";
  }

  updateCategoryCounts();
}

function showStoreView(view, skipScroll) {
  const targets = storeViews[view] || storeViews.home;
  const managed = ["home", "features", "categories", "featured", "products", "product-detail", "cart-area", "checkout", "order-success"];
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
    el.detailTag.textContent = product.stock <= 0 ? "สินค้าหมด" : (product.tag || "สินค้า");
    el.detailTag.className = product.stock <= 0 ? "pill pill--out" : "pill";
  }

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
  renderCheckoutSummary();
  showStoreView("checkout");
}

function findOrder(id) {
  return state.orders.find(function (order) {
    return order.id === id;
  });
}

function generateOrderId() {
  let number = 1001;
  while (state.orders.some(function (order) {
    return order.id === "ORD-" + number;
  })) {
    number += 1;
  }
  return "ORD-" + number;
}

function formatOrderDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  const pad = function (number) {
    return String(number).padStart(2, "0");
  };
  return pad(date.getDate()) + "/" + pad(date.getMonth() + 1) + "/" + date.getFullYear() +
    " " + pad(date.getHours()) + ":" + pad(date.getMinutes());
}

function renderSuccess(order) {
  if (!order || !el.successDetail) {
    return;
  }

  if (el.successOrderId) {
    el.successOrderId.textContent = order.id;
  }

  el.successDetail.innerHTML =
    "<p>วันที่สั่งซื้อ: " + escapeHtml(formatOrderDate(order.createdAt)) + "</p>" +
    "<p>ผู้ซื้อ: " + escapeHtml(order.buyer.name) + " (" + escapeHtml(order.buyer.phone) + ")</p>" +
    "<p>ที่อยู่จัดส่ง: " + escapeHtml(order.buyer.address) + "</p>" +
    (order.buyer.note ? "<p>หมายเหตุ: " + escapeHtml(order.buyer.note) + "</p>" : "") +
    '<div class="table-wrap"><table class="data-table">' +
      "<thead><tr><th>สินค้า</th><th>จำนวน</th><th>ราคา/หน่วย</th><th>ยอดรวม</th></tr></thead><tbody>" +
      order.items.map(function (item) {
        return "<tr><td>" + escapeHtml(item.name) + "</td><td>" + item.qty + "</td><td>" +
          formatPrice(item.price) + "</td><td>" + formatPrice(item.lineTotal) + "</td></tr>";
      }).join("") +
    "</tbody></table></div>" +
    '<div class="checkout-total"><span>ยอดรวมทั้งสิ้น</span><strong>' + formatPrice(order.total) + "</strong></div>";
}

function handleCheckoutSubmit(event) {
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

  if (hasCartStockIssue()) {
    validateCartStock(true);
    return;
  }

  const items = cartItems().map(function (line) {
    return {
      productId: line.product.id,
      code: line.product.code,
      name: line.product.name,
      qty: line.qty,
      price: line.product.price,
      lineTotal: line.lineTotal
    };
  });

  const order = {
    id: generateOrderId(),
    createdAt: new Date().toISOString(),
    buyer: { name: name, phone: phone, address: address, note: note },
    items: items,
    total: items.reduce(function (sum, item) {
      return sum + item.lineTotal;
    }, 0),
    status: "รอตรวจสอบ",
    stockDeducted: true,
    stockRestored: false
  };

  items.forEach(function (item) {
    const product = findProduct(item.productId);
    if (product) {
      product.stock -= item.qty;
    }
  });

  state.orders.unshift(order);
  state.cart = [];
  state.currentOrderId = order.id;
  state.selectedOrderId = order.id;

  if (el.checkoutForm) {
    el.checkoutForm.reset();
  }

  saveData();
  renderAll();
  renderSuccess(order);
  showStoreView("order-success");
  showStoreNotice("สั่งซื้อสำเร็จ หมายเลขคำสั่งซื้อ " + order.id, "success");
}

function renderAdminOrders() {
  if (!el.adminOrderBody) {
    return;
  }

  const query = state.orderSearch.trim().toLowerCase();
  const list = state.orders.filter(function (order) {
    return !query || order.id.toLowerCase().indexOf(query) !== -1 || order.buyer.name.toLowerCase().indexOf(query) !== -1;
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
          "<td>" + escapeHtml(order.id) + "</td>" +
          "<td>" + escapeHtml(formatOrderDate(order.createdAt)) + "</td>" +
          "<td>" + escapeHtml(order.buyer.name) + "</td>" +
          "<td>" + escapeHtml(summary) + "</td>" +
          "<td>" + formatPrice(order.total) + "</td>" +
          '<td><span class="status ' + statusClasses[order.status] + '">' + escapeHtml(order.status) + "</span></td>" +
          '<td><button class="btn btn--outline btn--small" type="button" data-order="' + order.id + '">ดูรายละเอียด</button></td>' +
        "</tr>"
      );
    })
    .join("");
}

function orderHasEnoughStock(order) {
  return order.items.every(function (item) {
    const product = findProduct(item.productId);
    return Boolean(product) && product.stock >= item.qty;
  });
}

function setOrderStatus(id, status) {
  const order = findOrder(id);
  if (!order || orderStatuses.indexOf(status) === -1) {
    return;
  }

  if (order.status === status) {
    showNotice("สถานะไม่เปลี่ยนแปลง", "error");
    return;
  }

  const previous = order.status;

  if (status === "ยกเลิก") {
    if (order.stockDeducted && !order.stockRestored) {
      order.items.forEach(function (item) {
        const product = findProduct(item.productId);
        if (product) {
          product.stock += item.qty;
        }
      });
      order.stockRestored = true;
    }
  } else if (previous === "ยกเลิก" && order.stockRestored) {
    if (!orderHasEnoughStock(order)) {
      showNotice("สต็อกไม่เพียงพอ จึงเปลี่ยนสถานะไม่ได้", "error");
      return;
    }
    order.items.forEach(function (item) {
      const product = findProduct(item.productId);
      if (product) {
        product.stock -= item.qty;
      }
    });
    order.stockRestored = false;
    order.stockDeducted = true;
  }

  order.status = status;
  commit("อัปเดตสถานะคำสั่งซื้อเรียบร้อยแล้ว");
}

function renderOrderDetail() {
  if (!el.orderDetail) {
    return;
  }

  const order = findOrder(state.selectedOrderId);
  if (!order) {
    el.orderDetail.classList.add("is-hidden");
    el.orderDetail.innerHTML = "";
    return;
  }

  el.orderDetail.classList.remove("is-hidden");
  el.orderDetail.innerHTML =
    '<div class="panel-head"><div><h2>รายละเอียดคำสั่งซื้อ ' + escapeHtml(order.id) + "</h2>" +
      "<p>วันที่สั่งซื้อ " + escapeHtml(formatOrderDate(order.createdAt)) + "</p></div>" +
      '<button class="btn btn--outline btn--small" type="button" data-close-order>ปิด</button></div>' +
    '<div class="detail-grid">' +
      "<div><h3>ข้อมูลผู้ซื้อ</h3>" +
        "<p>ชื่อ: " + escapeHtml(order.buyer.name) + "</p>" +
        "<p>โทรศัพท์: " + escapeHtml(order.buyer.phone) + "</p>" +
        "<p>ที่อยู่: " + escapeHtml(order.buyer.address) + "</p>" +
        (order.buyer.note ? "<p>หมายเหตุ: " + escapeHtml(order.buyer.note) + "</p>" : "") +
        "<p>ตัดสต็อกแล้ว: " + (order.stockDeducted ? "ใช่" : "ไม่ใช่") + "</p>" +
        "<p>คืนสต็อกแล้ว: " + (order.stockRestored ? "ใช่" : "ไม่ใช่") + "</p>" +
      "</div>" +
      "<div><h3>รายการสินค้า</h3>" +
        '<div class="table-wrap"><table class="data-table">' +
          "<thead><tr><th>สินค้า</th><th>จำนวน</th><th>ราคา/หน่วย</th><th>ยอดรวม</th></tr></thead><tbody>" +
          order.items.map(function (item) {
            return "<tr><td>" + escapeHtml(item.name) + "</td><td>" + item.qty + "</td><td>" +
              formatPrice(item.price) + "</td><td>" + formatPrice(item.lineTotal) + "</td></tr>";
          }).join("") +
        "</tbody></table></div>" +
        '<div class="checkout-total"><span>ยอดรวมทั้งสิ้น</span><strong>' + formatPrice(order.total) + "</strong></div>" +
      "</div>" +
    "</div>" +
    '<div class="form-actions">' +
      '<select data-order-status-select>' +
        orderStatuses.map(function (status) {
          return '<option value="' + status + '"' + (status === order.status ? " selected" : "") + ">" + status + "</option>";
        }).join("") +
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
      renderOrderDetail();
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
    const matchCategory = !state.adminCategory || product.category === state.adminCategory;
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

function generateProductId() {
  let number = 1;
  while (state.products.some(function (product) {
    return product.id === "PD-" + String(number).padStart(3, "0");
  })) {
    number += 1;
  }
  return "PD-" + String(number).padStart(3, "0");
}

function closeProductForm() {
  if (!el.productForm) {
    return;
  }
  el.productForm.classList.add("is-hidden");
  el.productForm.reset();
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
  if (el.productCategory) el.productCategory.value = product ? product.category : "";
  if (el.productDesc) el.productDesc.value = product ? product.desc : "";
  if (el.productCost) el.productCost.value = product ? product.cost : "";
  if (el.productPrice) el.productPrice.value = product ? product.price : "";
  if (el.productStock) el.productStock.value = product ? product.stock : "";
  if (el.productLow) el.productLow.value = product ? product.lowStock : "";
  if (el.productSave) el.productSave.textContent = product ? "บันทึกการแก้ไข" : "เพิ่มสินค้า";

  el.productForm.classList.remove("is-hidden");
  if (el.productCode) {
    el.productCode.focus();
  }
}

function handleProductSubmit(event) {
  event.preventDefault();

  const data = readProductForm();
  const error = validateProduct(data);
  if (error) {
    showNotice(error, "error");
    return;
  }

  if (state.editingId) {
    const product = findProduct(state.editingId);
    if (!product) {
      showNotice("ไม่พบสินค้าที่ต้องการแก้ไข", "error");
      return;
    }
    Object.assign(product, data);
    closeProductForm();
    commit("แก้ไขสินค้าเรียบร้อยแล้ว");
    return;
  }

  state.products.push({
    id: generateProductId(),
    code: data.code,
    name: data.name,
    image: data.image,
    category: data.category,
    desc: data.desc,
    cost: data.cost,
    price: data.price,
    initialStock: data.stock,
    stock: data.stock,
    lowStock: data.lowStock,
    tag: "",
    tone: tones[state.products.length % tones.length],
    icon: categoryIcons[data.category] || "i-box"
  });

  closeProductForm();
  commit("เพิ่มสินค้าเรียบร้อยแล้ว");
}

function handleAdminProductAction(event) {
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
}

function handleReset() {
  if (!window.confirm("รีเซ็ตข้อมูลตัวอย่างและลบสินค้า สต็อก ตะกร้า และคำสั่งซื้อทั้งหมด ใช่หรือไม่?")) {
    return;
  }

  state.products = clone(defaultProducts);
  state.stockIns = clone(defaultStockIns);
  state.cart = [];
  state.orders = [];
  state.currentOrderId = "";
  state.selectedOrderId = "";
  state.adminSearch = "";
  state.adminCategory = "";
  state.stockSearch = "";
  state.orderSearch = "";
  if (el.adminProductSearch) el.adminProductSearch.value = "";
  if (el.adminProductCategory) el.adminProductCategory.value = "";
  if (el.stockSearch) el.stockSearch.value = "";
  if (el.adminOrderSearch) el.adminOrderSearch.value = "";
  state.detailId = state.products[0] ? state.products[0].id : "";
  closeProductForm();
  commit("รีเซ็ตข้อมูลตัวอย่างเรียบร้อยแล้ว");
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
  const radio = view === "admin" ? el.viewAdmin : el.viewStore;
  if (radio) {
    radio.checked = true;
  }

  closeSidebar();

  if (view === "admin") {
    syncAdminTab();
  }
}

function handleViewChange() {
  closeSidebar();
  syncAdminTab();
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

  if (el.resetData) {
    el.resetData.addEventListener("click", handleReset);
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

  document.querySelectorAll('label[for^="tab-"]').forEach(function (label) {
    label.addEventListener("click", function () {
      const radio = byId(label.getAttribute("for"));
      if (radio) {
        radio.checked = true;
      }
      syncAdminTab();
      closeSidebar();
    });
  });

  document.querySelectorAll('label[for="view-admin"]').forEach(function (label) {
    label.addEventListener("click", function () {
      switchView("admin");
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
}

function initApp() {
  if (started) {
    return;
  }
  started = true;

  cacheElements();
  loadData();
  state.detailId = state.products.length ? state.products[0].id : "";
  bindEvents();
  renderAll();
  showStoreView("home", true);
  syncAdminTab();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
