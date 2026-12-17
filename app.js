import { supabase } from "./supabase-client.js";

const demoProducts = [
  { name: "Premium prayer mat", detail: "Navy · Turkish style", category: "Prayer mats", sku: "PM-018", price: 1800, qty: 18, type: "mat" },
  { name: "White embroidered cap", detail: "Premium · Size 58", category: "Caps", sku: "CP-042", price: 650, qty: 3, type: "cap" },
  { name: "Musk Al Tahara", detail: "Attar · 12 ml", category: "Fragrance", sku: "AT-012", price: 1200, qty: 2, type: "attar" },
  { name: "Digital tasbeeh counter", detail: "Black", category: "Tasbeeh", sku: "TS-031", price: 450, qty: 0, type: "tasbeeh" },
  { name: "The Noble Quran", detail: "15-line · Large", category: "Qurans & books", sku: "QB-105", price: 2400, qty: 26, type: "book" },
  { name: "Ihram cotton set", detail: "Premium · Adult", category: "Umrah essentials", sku: "UM-022", price: 3200, qty: 14, type: "ihram" },
];

let products = [...demoProducts];
let categories = [
  { name: "Qurans & books", description: "Qurans, Dars-e-Nizami and Islamic books", symbol: "▥", products: 34, pieces: 326, active: true },
  { name: "Prayer mats", description: "All qualities, sizes and designs", symbol: "◇", products: 18, pieces: 184, active: true },
  { name: "Attar & perfume", description: "Ready-made attar and custom fragrances", symbol: "♢", products: 22, pieces: 112, active: true },
  { name: "Caps & topis", description: "Light, mesh, stiff and embroidered styles", symbol: "⌒", products: 17, pieces: 93, active: true },
  { name: "Tasbeeh", description: "Beaded tasbeeh and digital counters", symbol: "◌", products: 11, pieces: 41, active: true },
  { name: "Umrah essentials", description: "Ihram, belts, bags and travel supplies", symbol: "▱", products: 19, pieces: 86, active: true },
  { name: "Rumal & scarves", description: "Plain, light and embroidered styles", symbol: "⌁", products: 7, pieces: 48, active: true },
];

let sales = [];
let saleCart = [];

const state = { view: "dashboard", filter: "all", query: "", language: "en", user: null, databaseReady: false };
let installPrompt = null;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const urdu = {
  "Overview": "جائزہ", "Inventory": "سامان", "Categories": "اقسام", "Sales": "فروخت", "Stock in": "نیا اسٹاک",
  "Ask Mizan": "میزان سے پوچھیں", "Find anything in your shop": "دکان میں کوئی بھی چیز تلاش کریں", "Shop owner": "دکان کا مالک",
  "Search stock": "اسٹاک تلاش کریں", "Assalamu alaikum, Ahmad": "السلام علیکم، احمد",
  "Your shop, at a glance": "آپ کی دکان، ایک نظر میں", "Everything that moved today, and what needs attention.": "آج کی آمد و فروخت اور توجہ طلب سامان۔",
  "Record stock": "اسٹاک درج کریں", "New sale": "نئی فروخت", "In your shop": "آپ کی دکان میں", "pieces in stock": "اشیاء موجود ہیں",
  "Available products": "دستیاب مصنوعات", "Need attention": "توجہ درکار", "Today’s movement": "آج کی نقل و حرکت",
  "Live from your stock ledger": "اسٹاک رجسٹر سے براہ راست", "View history": "تاریخ دیکھیں", "27 items sold": "27 اشیاء فروخت ہوئیں",
  "Across 9 receipts": "9 رسیدوں میں", "40 items received": "40 اشیاء موصول ہوئیں", "Prayer mats and caps": "جائے نماز اور ٹوپیاں",
  "1 stock correction": "1 اسٹاک کی درستگی", "Tasbeeh counter, black": "تسبیح کاؤنٹر، سیاہ", "All sales are balanced": "تمام فروخت درست ہے",
  "No missing stock movements today.": "آج اسٹاک میں کوئی کمی نہیں۔", "Needs attention": "توجہ طلب سامان", "Restock these soon": "جلد دوبارہ منگوائیں",
  "See all 12": "تمام 12 دیکھیں", "Product": "مصنوعات", "Category": "قسم", "Left": "باقی", "Status": "حالت",
  "Low stock": "کم اسٹاک", "Sold out": "ختم ہو گیا", "In stock": "دستیاب", "Stock by category": "قسم کے لحاظ سے اسٹاک",
  "128 product lines": "128 مصنوعات", "Qurans & books": "قرآن اور کتابیں", "Prayer mats": "جائے نماز",
  "Attar & perfume": "عطر اور پرفیوم", "Umrah essentials": "عمرہ کا سامان", "Caps & tasbeeh": "ٹوپیاں اور تسبیح",
  "Caps & topis": "ٹوپیاں", "Tasbeeh": "تسبیح", "Rumal & scarves": "رومال اور اسکارف", "Fragrance": "خوشبو", "Caps": "ٹوپیاں",
  "Search, check availability, and update your stock.": "سامان تلاش کریں، دستیابی دیکھیں اور اسٹاک اپ ڈیٹ کریں۔",
  "Manage categories": "اقسام سنبھالیں", "Add stock": "اسٹاک شامل کریں", "All stock": "تمام اسٹاک", "Products": "مصنوعات", "Stock": "اسٹاک",
  "Shape the way products are organised without changing the rest of your shop.": "دکان کے باقی نظام کو بدلے بغیر مصنوعات کو منظم کریں۔",
  "New category": "نئی قسم", "active": "فعال", "A place for everything you sell": "ہر چیز کے لیے اپنی جگہ",
  "New categories appear automatically in inventory filters, stock entry, reports, and Ask Mizan. Existing sales stay unchanged.": "نئی اقسام خودکار طور پر اسٹاک، رپورٹس اور میزان میں شامل ہو جاتی ہیں۔ پرانی فروخت تبدیل نہیں ہوتی۔",
  "Add another": "مزید شامل کریں", "Pieces": "تعداد", "Availability": "دستیابی", "Active": "فعال", "Archived": "محفوظ شدہ",
  "Order controls the menus.": "ترتیب مینو کو کنٹرول کرتی ہے۔", "Move a category up or down to change where it appears throughout the app.": "قسم کو اوپر یا نیچے کر کے ایپ میں اس کی جگہ بدلیں۔",
  "Sales history": "فروخت کی تاریخ", "Receipts and stock movements from your counter.": "رسیدیں اور کاؤنٹر کی اسٹاک سرگرمی۔",
  "Today": "آج", "This week": "اس ہفتے", "Items sold": "فروخت شدہ اشیاء", "receipts": "رسیدیں", "Recent receipts": "حالیہ رسیدیں",
  "Select one to view its details": "تفصیلات دیکھنے کے لیے منتخب کریں", "Cash": "نقد", "Bank transfer": "بینک ٹرانسفر",
  "Your inventory assistant": "آپ کا اسٹاک اسسٹنٹ", "What would you like to find?": "آپ کیا تلاش کرنا چاہتے ہیں؟",
  "I can check stock, find products, and summarize recent sales.": "میں اسٹاک، مصنوعات اور حالیہ فروخت دیکھ سکتا ہوں۔",
  "How many prayer mats do we have?": "کتنی جائے نماز موجود ہیں؟", "What is low in stock?": "کون سا سامان کم ہے؟",
  "Do we have embroidered white caps?": "کیا کڑھائی والی سفید ٹوپیاں موجود ہیں؟", "Mizan only reads your inventory. It cannot change stock.": "میزان صرف اسٹاک پڑھتا ہے، اسے تبدیل نہیں کر سکتا۔",
  "Record incoming stock": "آنے والا اسٹاک درج کریں", "Add items that have arrived at the shop": "دکان پر آنے والی اشیاء شامل کریں",
  "Quantity received": "موصولہ تعداد", "Cost per item": "فی شے لاگت", "Supplier or note": "سپلائر یا نوٹ", "Optional": "اختیاری",
  "Create a new product…": "نئی مصنوعات بنائیں…", "Product name": "مصنوعات کا نام", "Selling price": "فروخت کی قیمت", "Variation or details": "قسم یا تفصیل",
  "Stock after this entry": "اندراج کے بعد اسٹاک", "pieces": "اشیاء", "Cancel": "منسوخ کریں", "Save stock entry": "اسٹاک محفوظ کریں",
  "Add another item": "مزید شے شامل کریں", "Total": "کل", "Payment": "ادائیگی", "Save for later": "بعد کے لیے محفوظ کریں",
  "Save sale": "فروخت محفوظ کریں", "Create a category": "نئی قسم بنائیں", "It will be available everywhere in the app": "یہ پوری ایپ میں دستیاب ہوگی",
  "Category name": "قسم کا نام", "Symbol": "علامت", "Display position": "دکھانے کی جگہ", "At the end": "آخر میں", "At the beginning": "شروع میں",
  "Description": "تفصیل", "Ask Mizan and all inventory reports will recognise this category automatically.": "میزان اور تمام رپورٹس اس قسم کو خود پہچان لیں گی۔",
  "Create category": "قسم بنائیں", "Choose the app colours": "ایپ کے رنگ منتخب کریں", "Four quiet, contemporary directions": "چار سادہ اور جدید انتخاب",
  "Lapis & brass": "لاجورد اور پیتل", "Aubergine & copper": "جامنی اور تانبا", "Slate & saffron": "سلیٹ اور زعفران", "Indigo & rose": "نیلا اور گلابی",
  "The selected colours apply to every screen.": "منتخب رنگ ہر اسکرین پر لاگو ہوں گے۔", "Use this palette": "یہ رنگ استعمال کریں",
  "White embroidered cap": "کڑھائی والی سفید ٹوپی", "Musk Al Tahara": "مسک الطہارہ", "Digital tasbeeh counter": "ڈیجیٹل تسبیح کاؤنٹر",
  "Premium prayer mat": "اعلیٰ جائے نماز", "The Noble Quran": "قرآن مجید", "Ihram cotton set": "سوتی احرام سیٹ",
  "No matching products": "کوئی مصنوعات نہیں ملیں", "Try a different name, category, or stock filter.": "کوئی دوسرا نام، قسم یا فلٹر آزمائیں۔"
};

const placeholderUrdu = {
  "Search by name, category or variation…": "نام، قسم یا خصوصیت سے تلاش کریں…",
  "Ask about your shop…": "اپنی دکان کے بارے میں پوچھیں…",
  "Search or scan a product…": "مصنوعات تلاش یا اسکین کریں…",
  "For example: Islamic gifts": "مثلاً: اسلامی تحائف",
  "For example: Black prayer cap": "مثلاً: سیاہ نماز کی ٹوپی",
  "Optional code": "اختیاری کوڈ",
  "For example: Size 58 · Cotton": "مثلاً: سائز 58 · سوتی",
  "Optional note about what belongs here": "اس قسم کے بارے میں اختیاری نوٹ"
};
const originalTexts = new WeakMap();

function t(text) { return state.language === "ur" ? (urdu[text] || text) : text; }

function translateDOM(root = document.body) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (["SCRIPT", "STYLE"].includes(node.parentElement?.tagName) || node.parentElement?.id === "languageToggle") continue;
    if (!originalTexts.has(node)) originalTexts.set(node, node.nodeValue);
    const original = originalTexts.get(node);
    const key = original.trim();
    if (!key) continue;
    node.nodeValue = original.replace(key, state.language === "ur" ? (urdu[key] || key) : key);
  }
  $$("input[placeholder]").forEach((input) => {
    if (!input.dataset.englishPlaceholder) input.dataset.englishPlaceholder = input.placeholder;
    input.placeholder = state.language === "ur" ? (placeholderUrdu[input.dataset.englishPlaceholder] || input.dataset.englishPlaceholder) : input.dataset.englishPlaceholder;
  });
}

function updateDate() {
  const locale = state.language === "ur" ? "ur-PK" : "en-PK";
  $("#todayDate").textContent = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(new Date());
}

function setLanguage(language) {
  state.language = language;
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
  translateDOM();
  updateDate();
  const toggle = $("#languageToggle");
  toggle.textContent = language === "ur" ? "English" : "اردو";
  toggle.setAttribute("aria-label", language === "ur" ? "Switch to English" : "Switch to Urdu");
  try { localStorage.setItem("mizan-language", language); } catch {}
}

function formatRupees(value) {
  return `Rs ${value.toLocaleString("en-PK")}`;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character]);
}

function productSymbol(product) {
  return { mat: "◇", cap: "⌒", attar: "◒", tasbeeh: "◉", book: "▥", ihram: "▱" }[product.type] || "◇";
}

function productStatus(qty) {
  if (qty === 0) return ["out", "Sold out"];
  if (qty <= 3) return ["low", "Low stock"];
  return ["ok", "In stock"];
}

function renderInventory() {
  const list = $("#inventoryList");
  const query = state.query.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchesQuery = `${p.name} ${p.detail} ${p.category} ${p.sku}`.toLowerCase().includes(query);
    const matchesFilter = state.filter === "all" || (state.filter === "low" && p.qty > 0 && p.qty <= 3) || (state.filter === "out" && p.qty === 0);
    return matchesQuery && matchesFilter;
  });

  $("#resultCount").textContent = state.language === "ur" ? `${filtered.length} مصنوعات` : `${filtered.length} product${filtered.length === 1 ? "" : "s"}`;
  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state"><strong>${t("No matching products")}</strong><span>${t("Try a different name, category, or stock filter.")}</span></div>`;
    return;
  }

  list.innerHTML = `
    <div class="inventory-list-header"><span>Product</span><span>Category</span><span>SKU</span><span>Stock</span><span>Status</span><span></span></div>
    ${filtered.map((p) => {
      const [statusClass, statusText] = productStatus(p.qty);
      const symbol = { mat: "◇", cap: "⌒", attar: "◒", tasbeeh: "◉", book: "▥", ihram: "▱" }[p.type];
      return `<div class="inventory-list-row">
        <span class="product-cell"><i class="product-thumb ${p.type}">${symbol}</i><span><strong>${p.name}</strong><small>${p.detail} · ${formatRupees(p.price)}</small></span></span>
        <span>${p.category}</span><span>${p.sku}</span><span class="quantity">${p.qty}</span><span class="status ${statusClass}">${statusText}</span><button class="row-menu" data-product-menu="${p.name}" aria-label="Options for ${p.name}">•••</button>
      </div>`;
    }).join("")}`;
  if (state.language === "ur") translateDOM(list);
}

function renderCategories() {
  const list = $("#categoryList");
  list.innerHTML = categories.map((category, index) => `
    <div class="category-manager-row">
      <span class="category-identity"><i>${category.symbol}</i><span><strong>${category.name}</strong><small>${category.description || "New shop category"}</small></span></span>
      <span class="category-number">${category.products}</span>
      <span class="category-number">${category.pieces}</span>
      <span class="status ${category.active ? "ok" : "out"}">${category.active ? "Active" : "Archived"}</span>
      <span class="category-actions"><button data-category-move="up" data-index="${index}" aria-label="Move ${category.name} up">↑</button><button data-category-move="down" data-index="${index}" aria-label="Move ${category.name} down">↓</button><button data-category-menu="${category.name}" aria-label="More options for ${category.name}">•••</button></span>
    </div>`).join("");
  $("#categoryNavCount").textContent = categories.filter((c) => c.active).length;
  $(".category-explainer-mark span").textContent = categories.filter((c) => c.active).length;
  $$('[data-category-move]').forEach((button) => button.addEventListener("click", () => {
    const from = Number(button.dataset.index);
    const to = button.dataset.categoryMove === "up" ? from - 1 : from + 1;
    if (to < 0 || to >= categories.length) return;
    [categories[from], categories[to]] = [categories[to], categories[from]];
    renderCategories();
  }));
  if (state.language === "ur") translateDOM(list);
}

function switchView(view, options = {}) {
  state.view = view;
  $$(".view").forEach((el) => el.classList.toggle("is-visible", el.id === `${view}View`));
  $$('[data-view]').forEach((el) => el.classList.toggle("is-active", el.dataset.view === view));
  $$(".mobile-nav [data-view]").forEach((el) => el.classList.toggle("is-active", el.dataset.view === view || (view === "categories" && el.dataset.view === "inventory")));
  if (view === "inventory") {
    if (options.filter) {
      state.filter = options.filter;
      $$('[data-stock-filter]').forEach((el) => el.classList.toggle("is-active", el.dataset.stockFilter === state.filter));
    }
    renderInventory();
    if (options.focus) setTimeout(() => $("#inventorySearch").focus(), 80);
  }
  if (view === "categories") renderCategories();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openPanel(id) {
  $("#overlay").classList.add("is-open");
  const panel = $(id);
  panel.classList.add("is-open");
  panel.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => $("input, select, button", panel)?.focus(), 120);
}

function closePanels() {
  $("#overlay").classList.remove("is-open");
  $$(".modal.is-open, .assistant-drawer.is-open").forEach((el) => {
    if (el.id === "authModal" && !state.user) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
  });
  if (!state.user && $("#authModal").classList.contains("is-open")) $("#overlay").classList.add("is-open");
  document.body.style.overflow = "";
}

let toastTimer;
function showToast(title, message) {
  $("#toastTitle").textContent = title;
  $("#toastMessage").textContent = message;
  $("#toast").classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("is-visible"), 3300);
}

function productType(name = "") {
  const value = name.toLowerCase();
  if (value.includes("mat")) return "mat";
  if (value.includes("cap")) return "cap";
  if (value.includes("musk") || value.includes("attar")) return "attar";
  if (value.includes("tasbeeh")) return "tasbeeh";
  if (value.includes("quran") || value.includes("book")) return "book";
  return "ihram";
}

function populateStockProducts() {
  const select = $("#stockProduct");
  const saved = select.value;
  select.innerHTML = `${products.map((product) => `<option value="${product.id || ""}">${escapeHTML(product.name)} — ${escapeHTML(product.detail)}</option>`).join("")}<option value="__new__">＋ ${t("Create a new product…")}</option>`;
  if (saved === "__new__" || products.some((product) => product.id === saved)) select.value = saved;
  const categorySelect = $("#newProductCategory");
  const savedCategory = categorySelect.value;
  categorySelect.innerHTML = categories.filter((category) => category.active).map((category) => `<option value="${category.id}">${escapeHTML(category.name)}</option>`).join("");
  if (categories.some((category) => category.id === savedCategory)) categorySelect.value = savedCategory;
  updateStockAfter();
}

function updateStockAfter() {
  const creatingProduct = $("#stockProduct").value === "__new__";
  $("#newProductFields").hidden = !creatingProduct;
  const product = products.find((item) => item.id === $("#stockProduct").value);
  const quantity = Math.max(0, Number($("#stockQuantity").value) || 0);
  $("#stockAfter").textContent = creatingProduct ? `${quantity} pieces` : product ? `${product.qty + quantity} pieces` : "—";
  if (product && document.activeElement !== $("#stockCost")) $("#stockCost").value = product.buyingPrice || 0;
  if (creatingProduct) $("#newProductName").focus();
}

function renderSaleSuggestions(query = "") {
  const suggestionBox = $("#saleSuggestions");
  const clean = query.trim().toLowerCase();
  const matches = products.filter((product) => product.qty > 0 && (!clean || `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(clean))).slice(0, 6);
  suggestionBox.innerHTML = matches.length ? matches.map((product) => `
    <button type="button" data-sale-product="${product.id}">
      <span><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.sku)} · ${product.qty} in stock</small></span>
      <b>${formatRupees(product.price)}</b>
    </button>`).join("") : `<div class="receipt-list-empty">No available product matches that search.</div>`;
  suggestionBox.hidden = false;
}

function renderSaleCart() {
  saleCart = saleCart.filter((item) => products.some((product) => product.id === item.variantId));
  const cart = $("#saleCart");
  if (!saleCart.length) {
    cart.innerHTML = `<div class="empty-cart">Search for a product above and add it to this sale.</div>`;
  } else {
    cart.innerHTML = saleCart.map((item) => {
      const product = products.find((candidate) => candidate.id === item.variantId);
      return `<div class="cart-row" data-cart-row="${product.id}">
        <span class="product-thumb ${product.type}">${productSymbol(product)}</span>
        <span class="cart-product"><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.detail)} · ${product.qty} available</small></span>
        <label class="sale-price-field"><small>Unit price</small><span><b>Rs</b><input type="number" min="0" step="1" value="${item.unitPrice}" data-sale-price="${product.id}" aria-label="Selling price for ${escapeHTML(product.name)}" /></span></label>
        <div class="quantity-control"><small>Quantity</small><span class="quantity-stepper"><button type="button" data-sale-qty="minus" data-variant-id="${product.id}" aria-label="Reduce quantity">−</button><input value="${item.quantity}" readonly aria-label="Quantity" /><button type="button" data-sale-qty="plus" data-variant-id="${product.id}" aria-label="Increase quantity" ${item.quantity >= product.qty ? "disabled" : ""}>＋</button></span></div>
        <strong class="cart-line-total" data-line-total>${formatRupees(item.unitPrice * item.quantity)}</strong>
        <button type="button" class="remove-cart-item" data-remove-sale-item="${product.id}" aria-label="Remove ${escapeHTML(product.name)}">×</button>
      </div>`;
    }).join("");
  }
  const total = saleCart.reduce((sum, item) => {
    return sum + item.unitPrice * item.quantity;
  }, 0);
  $("#saleTotal").textContent = formatRupees(total);
  $("#completeSaleButton").disabled = !saleCart.length;
}

function addProductToSale(variantId) {
  const product = products.find((item) => item.id === variantId || item.name === variantId);
  if (!product) return;
  if (product.qty < 1) { showToast("Product is sold out", `${product.name} has no stock available.`); return; }
  const existing = saleCart.find((item) => item.variantId === product.id);
  if (existing) {
    if (existing.quantity >= product.qty) { showToast("Stock limit reached", `Only ${product.qty} ${product.qty === 1 ? "piece is" : "pieces are"} available.`); return; }
    existing.quantity += 1;
  } else {
    saleCart.push({ variantId: product.id, quantity: 1, unitPrice: product.price });
  }
  $("#saleSearch").value = "";
  $("#saleSuggestions").hidden = true;
  renderSaleCart();
}

function startSale(productName = "") {
  if (!state.user || !state.databaseReady) { openPanel("#authModal"); return; }
  saleCart = [];
  $("#saleSearch").value = "";
  $("#saleSuggestions").hidden = true;
  $("#saleReceiptLabel").textContent = "A receipt number will be created when saved";
  if (productName) addProductToSale(productName);
  else renderSaleCart();
  openPanel("#saleModal");
}

function paymentLabel(method) {
  return method === "bank_transfer" ? "Bank transfer" : method === "other" ? "Other" : "Cash";
}

function renderSales() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfToday.getDate() - ((startOfToday.getDay() + 6) % 7));
  const todaySales = sales.filter((sale) => new Date(sale.created_at) >= startOfToday);
  const weekSales = sales.filter((sale) => new Date(sale.created_at) >= startOfWeek);
  const totalOf = (rows) => rows.reduce((sum, sale) => sum + Number(sale.total), 0);
  const itemsOf = (rows) => rows.reduce((sum, sale) => sum + (sale.sale_items || []).reduce((itemSum, item) => itemSum + item.quantity, 0), 0);
  $("#todaySalesTotal").textContent = formatRupees(totalOf(todaySales));
  $("#todayReceiptCount").textContent = `${todaySales.length} ${todaySales.length === 1 ? "receipt" : "receipts"}`;
  $("#weekSalesTotal").textContent = formatRupees(totalOf(weekSales));
  $("#weekReceiptCount").textContent = `${weekSales.length} ${weekSales.length === 1 ? "receipt" : "receipts"}`;
  $("#weekItemsSold").textContent = itemsOf(weekSales);
  $("#receiptList").innerHTML = sales.length ? sales.map((sale) => {
    const itemCount = itemsOf([sale]);
    const created = new Intl.DateTimeFormat(state.language === "ur" ? "ur-PK" : "en-PK", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(sale.created_at));
    return `<button data-receipt="${sale.receipt_number}" data-items="${itemCount} ${itemCount === 1 ? "item" : "items"}" data-payment="${paymentLabel(sale.payment_method)}" data-total="${formatRupees(Number(sale.total))}"><span class="receipt-number">#${sale.receipt_number}</span><span><strong>${itemCount} ${itemCount === 1 ? "item" : "items"}</strong><small>${created}</small></span><span>${paymentLabel(sale.payment_method)}</span><strong>${formatRupees(Number(sale.total))}</strong><i>›</i></button>`;
  }).join("") : `<div class="receipt-list-empty">Complete a sale to create your first receipt.</div>`;
}

async function loadRecentSales() {
  const { data, error } = await supabase.from("sales").select("id, receipt_number, payment_method, total, status, created_at, sale_items(quantity)").eq("status", "completed").order("created_at", { ascending: false }).limit(50);
  if (error) throw error;
  sales = data || [];
  renderSales();
}

async function seedStarterInventory() {
  const ownerId = state.user.id;
  const categoryDetails = {
    "Prayer mats": ["◇", "All qualities, sizes and designs"], Caps: ["⌒", "Light, mesh, stiff and embroidered styles"],
    Fragrance: ["♢", "Attar and fragrance products"], Tasbeeh: ["◌", "Beaded tasbeeh and digital counters"],
    "Qurans & books": ["▥", "Qurans and Islamic books"], "Umrah essentials": ["▱", "Ihram and travel supplies"]
  };
  const categoryRows = Object.entries(categoryDetails).map(([name, [symbol, description]], index) => ({ owner_id: ownerId, name, symbol, description, display_order: index }));
  const { data: savedCategories, error: categoryError } = await supabase.from("categories").upsert(categoryRows, { onConflict: "owner_id,name" }).select();
  if (categoryError) throw categoryError;
  const categoryIds = Object.fromEntries(savedCategories.map((category) => [category.name, category.id]));
  for (const item of demoProducts) {
    const { data: product, error: productError } = await supabase.from("products").insert({ owner_id: ownerId, category_id: categoryIds[item.category], name: item.name, description: item.detail }).select().single();
    if (productError) throw productError;
    const { error: variantError } = await supabase.from("product_variants").insert({ owner_id: ownerId, product_id: product.id, sku: item.sku, attributes: { detail: item.detail, type: item.type }, selling_price: item.price, current_quantity: item.qty, low_stock_threshold: 3 });
    if (variantError) throw variantError;
  }
}

async function loadShopData({ allowSeed = true } = {}) {
  const { data: variantRows, error: variantError } = await supabase.from("product_variants").select("id, sku, attributes, buying_price, selling_price, current_quantity, low_stock_threshold, products!inner(id, name, description, categories(name))").order("created_at");
  if (variantError) throw variantError;
  if (!variantRows.length && allowSeed) {
    const { count } = await supabase.from("products").select("id", { count: "exact", head: true });
    if (!count) { await seedStarterInventory(); return loadShopData({ allowSeed: false }); }
  }
  products = variantRows.map((variant) => {
    const product = variant.products;
    const detail = variant.attributes?.detail || product.description || "Standard";
    return { id: variant.id, productId: product.id, name: product.name, detail, category: product.categories?.name || "Uncategorised", sku: variant.sku || "—", price: Number(variant.selling_price), buyingPrice: Number(variant.buying_price), qty: variant.current_quantity, lowStockThreshold: variant.low_stock_threshold, type: variant.attributes?.type || productType(product.name) };
  });
  const { data: categoryRows, error: categoryError } = await supabase.from("categories").select("id, name, description, symbol, is_active, display_order").order("display_order");
  if (categoryError) throw categoryError;
  categories = categoryRows.map((category) => {
    const members = products.filter((product) => product.category === category.name);
    return { id: category.id, name: category.name, description: category.description, symbol: category.symbol, products: members.length, pieces: members.reduce((sum, product) => sum + product.qty, 0), active: category.is_active };
  });
  state.databaseReady = true;
  renderInventory();
  renderCategories();
  populateStockProducts();
}

async function finishSignIn(user) {
  state.user = user;
  closePanels();
  try {
    await loadShopData();
    await loadRecentSales();
    showToast("Inventory connected", "Live stock is now loading from Supabase.");
  } catch (error) {
    showToast("Database setup needed", error.message || "Run the supplied schema in Supabase SQL Editor.");
  }
}

async function authenticate(mode) {
  const email = $("#authEmail").value.trim();
  const password = $("#authPassword").value;
  const message = $("#authMessage");
  message.classList.remove("is-error");
  message.textContent = mode === "signup" ? "Creating the owner account…" : "Signing in…";
  const result = mode === "signup" ? await supabase.auth.signUp({ email, password }) : await supabase.auth.signInWithPassword({ email, password });
  if (result.error) { message.classList.add("is-error"); message.textContent = result.error.message; return; }
  if (result.data.session) await finishSignIn(result.data.user);
  else message.textContent = "Account created. Confirm the email from Supabase, then sign in.";
}

async function initializeSupabase() {
  if (!supabase) { showToast("Supabase not configured", "Add the two VITE_SUPABASE variables and redeploy."); return; }
  const { data } = await supabase.auth.getSession();
  if (data.session?.user) await finishSignIn(data.session.user);
  else openPanel("#authModal");
}

function showAction({ symbol = "◇", title, subtitle, content, footer = "" }) {
  $("#actionSymbol").textContent = symbol;
  $("#actionTitle").textContent = title;
  $("#actionSubtitle").textContent = subtitle;
  $("#actionContent").innerHTML = content;
  $("#actionFooter").innerHTML = footer;
  openPanel("#actionModal");
}

function showProduct(name) {
  const product = products.find((item) => item.name === name);
  if (!product) return;
  const [, status] = productStatus(product.qty);
  showAction({
    symbol: { mat: "◇", cap: "⌒", attar: "◒", tasbeeh: "◉", book: "▥", ihram: "▱" }[product.type],
    title: product.name,
    subtitle: `${product.sku} · ${product.category}`,
    content: `<div class="detail-pair"><span>Available</span><strong>${product.qty} pieces</strong></div><div class="detail-pair"><span>Status</span><strong>${status}</strong></div><div class="detail-pair"><span>Selling price</span><strong>${formatRupees(product.price)}</strong></div><p class="action-note">${product.detail}</p>`,
    footer: `<button class="button secondary" data-modal-action="stock" data-product-name="${escapeHTML(product.name)}">Record stock</button><button class="button primary" data-modal-action="sale" data-product-name="${escapeHTML(product.name)}">Add to sale</button>`
  });
}

function assistantReply(query) {
  const q = query.toLowerCase();
  if (state.language === "ur") {
    if (q.includes("prayer") || q.includes("جائے")) return `آپ کے پاس 14 اقسام میں <strong>184 جائے نماز</strong> موجود ہیں۔ اعلیٰ نیوی جائے نماز کی 18 اشیاء دستیاب ہیں۔`;
    if (q.includes("low") || q.includes("کم")) return `<strong>12 مصنوعات پر توجہ درکار ہے۔</strong> ڈیجیٹل تسبیح ختم ہو گئی، مسک الطہارہ 2 اور سفید ٹوپیاں 3 باقی ہیں۔`;
    if (q.includes("cap") || q.includes("ٹوپ")) return `جی ہاں۔ <strong>کڑھائی والی سفید ٹوپی، سائز 58</strong> موجود ہے، لیکن صرف 3 باقی ہیں۔ قیمت 650 روپے ہے۔`;
    return `میں نے آپ کے اسٹاک میں 6 متعلقہ نتائج تلاش کیے ہیں۔ مصنوعات، قسم، مقدار یا آج کی فروخت کے بارے میں پوچھیں۔`;
  }
  if (q.includes("prayer mat")) return `You have <strong>184 prayer mats</strong> across 14 product variations. The Premium Navy mat has 18 pieces available.`;
  if (q.includes("low") || q.includes("restock")) return `<strong>12 products need attention.</strong> The most urgent are Digital tasbeeh counter (sold out), Musk Al Tahara (2 left), and White embroidered cap, size 58 (3 left).`;
  if (q.includes("cap") || q.includes("embroidered")) return `Yes. <strong>White embroidered cap, size 58</strong> is available, but only 3 pieces remain. Selling price is Rs 650 each.`;
  if (q.includes("sold") || q.includes("sale")) return `Today you sold <strong>27 items across 9 receipts</strong>, totaling Rs 18,450.`;
  return `I found 6 close matches in your inventory. Try asking for a product name, category, current quantity, or today’s sales.`;
}

function askAssistant(query) {
  const clean = query.trim();
  if (!clean) return;
  const body = $("#assistantMessages");
  $(".assistant-intro", body)?.remove();
  $(".prompt-list", body)?.remove();
  body.insertAdjacentHTML("beforeend", `<div class="chat-user">${clean.replace(/[<>]/g, "")}</div><div class="chat-assistant">${assistantReply(clean)}</div>`);
  body.scrollTop = body.scrollHeight;
  $("#assistantQuery").value = "";
}

$$('[data-view]').forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view, { filter: button.dataset.filter, focus: button.classList.contains("search-trigger") })));
$$('[data-action="stock"]').forEach((button) => button.addEventListener("click", () => state.user ? openPanel("#stockModal") : openPanel("#authModal")));
$$('[data-action="sale"]').forEach((button) => button.addEventListener("click", () => startSale()));
$$('[data-action="assistant"]').forEach((button) => button.addEventListener("click", () => openPanel("#assistantDrawer")));
$$('[data-action="category"]').forEach((button) => button.addEventListener("click", () => openPanel("#categoryModal")));
$$('[data-action="theme"]').forEach((button) => button.addEventListener("click", () => openPanel("#themeModal")));
$("#languageToggle").addEventListener("click", () => setLanguage(state.language === "en" ? "ur" : "en"));
$$('[data-close]').forEach((button) => button.addEventListener("click", closePanels));
$("#overlay").addEventListener("click", closePanels);
$("#mobileHomeButton").addEventListener("click", () => switchView("dashboard"));
$("#inventoryOptionsButton").addEventListener("click", () => switchView("inventory"));
$("#notificationButton").addEventListener("click", () => {
  const alerts = products.filter((product) => product.qty <= (product.lowStockThreshold ?? 3));
  showAction({
    symbol: "◉", title: "Stock alerts", subtitle: alerts.length ? `${alerts.length} ${alerts.length === 1 ? "product needs" : "products need"} attention` : "Stock levels look healthy",
    content: alerts.length ? alerts.map((product) => `<button class="action-list-item" data-open-product="${product.name}"><span><strong>${product.name}</strong><small>${product.qty === 0 ? "Sold out · restock now" : `Only ${product.qty} pieces left`}</small></span><b>${product.qty}</b></button>`).join("") : `<p class="action-note">There are no low-stock products right now.</p>`,
    footer: `<button class="button primary" data-modal-action="low-stock">View low stock</button>`
  });
});
$("#settingsButton").addEventListener("click", () => showAction({
  symbol: "◐", title: "Shop settings", subtitle: state.user?.email || "Mizan Inventory",
  content: `<div class="detail-pair"><span>Language</span><strong>${state.language === "ur" ? "اردو" : "English"}</strong></div><div class="detail-pair"><span>Receipt printing</span><strong>Coming later</strong></div><div class="detail-pair"><span>Database</span><strong>${state.databaseReady ? "Supabase connected" : "Sign-in required"}</strong></div><p class="action-note">${state.databaseReady ? "Stock changes are saved to your protected shop database." : "Sign in with the shop owner account to use live inventory."}</p>`,
  footer: `<button class="button secondary" data-modal-action="theme">Change colours</button><button class="button secondary" data-modal-action="language">Switch language</button>${state.user ? '<button class="button secondary" data-modal-action="signout">Sign out</button>' : ''}<button class="button primary" data-modal-action="install">Install app</button>`
}));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePanels();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); switchView("inventory", { focus: true }); }
});

document.addEventListener("click", async (event) => {
  if (event.target.closest("[data-close]")) { closePanels(); return; }
  const productButton = event.target.closest("[data-product-menu], [data-open-product], .product-row[data-product]");
  if (productButton) { showProduct(productButton.dataset.productMenu || productButton.dataset.openProduct || productButton.dataset.product); return; }
  const categoryButton = event.target.closest("[data-category-menu]");
  if (categoryButton) {
    const category = categories.find((item) => item.name === categoryButton.dataset.categoryMenu);
    if (category) showAction({ symbol: category.symbol, title: category.name, subtitle: category.description, content: `<div class="detail-pair"><span>Products</span><strong>${category.products}</strong></div><div class="detail-pair"><span>Pieces</span><strong>${category.pieces}</strong></div><div class="detail-pair"><span>Availability</span><strong>${category.active ? "Active" : "Archived"}</strong></div>`, footer: `<button class="button primary" data-modal-action="category-filter" data-category-name="${category.name}">View products</button>` });
    return;
  }
  const receipt = event.target.closest("[data-receipt]");
  if (receipt) {
    showAction({ symbol: "▤", title: `Receipt #${receipt.dataset.receipt}`, subtitle: "Completed sale", content: `<div class="detail-pair"><span>Items</span><strong>${receipt.dataset.items}</strong></div><div class="detail-pair"><span>Payment</span><strong>${receipt.dataset.payment}</strong></div><div class="receipt-total"><span>Total paid</span><strong>${receipt.dataset.total}</strong></div>`, footer: `<button class="button primary" data-close>Close</button>` });
    return;
  }
  const action = event.target.closest("[data-modal-action]");
  if (!action) return;
  if (action.dataset.modalAction === "stock") { closePanels(); if (!state.user) { openPanel("#authModal"); return; } const option = [...$("#stockProduct").options].find((item) => item.textContent.startsWith(action.dataset.productName)); if (option) $("#stockProduct").value = option.value; updateStockAfter(); openPanel("#stockModal"); }
  if (action.dataset.modalAction === "sale") { closePanels(); startSale(action.dataset.productName || ""); }
  if (action.dataset.modalAction === "low-stock") { closePanels(); switchView("inventory", { filter: "low" }); }
  if (action.dataset.modalAction === "theme") { closePanels(); openPanel("#themeModal"); }
  if (action.dataset.modalAction === "language") { closePanels(); setLanguage(state.language === "en" ? "ur" : "en"); showToast("Language changed", state.language === "ur" ? "اردو فعال ہے۔" : "English is active."); }
  if (action.dataset.modalAction === "signout") { closePanels(); await supabase.auth.signOut(); state.user = null; state.databaseReady = false; openPanel("#authModal"); }
  if (action.dataset.modalAction === "install") {
    closePanels();
    if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) {
      showToast("Already installed", "Mizan is already running as an app.");
    } else if (installPrompt) {
      installPrompt.prompt();
      installPrompt.userChoice.finally(() => { installPrompt = null; });
    } else if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
      showToast("Install on iPhone", "Tap Share, then choose Add to Home Screen.");
    } else {
      showToast("Install Mizan", "Open your browser menu and choose Install app or Add to Home screen.");
    }
  }
  if (action.dataset.modalAction === "category-filter") { closePanels(); state.query = action.dataset.categoryName; $("#inventorySearch").value = state.query; switchView("inventory"); }
});

$("#inventorySearch").addEventListener("input", (event) => { state.query = event.target.value; renderInventory(); });
$$('[data-stock-filter]').forEach((button) => button.addEventListener("click", () => {
  state.filter = button.dataset.stockFilter;
  $$('[data-stock-filter]').forEach((el) => el.classList.toggle("is-active", el === button));
  renderInventory();
}));
$$('[data-category]').forEach((button) => button.addEventListener("click", () => {
  state.query = button.dataset.category;
  $("#inventorySearch").value = state.query;
  switchView("inventory");
}));
$$('[data-prompt]').forEach((button) => button.addEventListener("click", () => askAssistant(button.dataset.prompt)));
$("#assistantForm").addEventListener("submit", (event) => { event.preventDefault(); askAssistant($("#assistantQuery").value); });
$("#stockProduct").addEventListener("change", updateStockAfter);
$("#stockQuantity").addEventListener("input", updateStockAfter);
$("#stockForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!state.user || !state.databaseReady) { closePanels(); openPanel("#authModal"); return; }
  const selectedProductId = $("#stockProduct").value;
  const creatingProduct = selectedProductId === "__new__";
  const product = products.find((item) => item.id === selectedProductId);
  const quantity = Math.max(1, Number($("#stockQuantity").value) || 1);
  const buyingPrice = Math.max(0, Number($("#stockCost").value) || 0);
  const note = $("#stockNote").value.trim();
  if (!creatingProduct && !product) { showToast("Choose a product", "Select the item that arrived before saving."); return; }

  const newProductName = $("#newProductName").value.trim();
  const newProductCategoryId = $("#newProductCategory").value;
  if (creatingProduct && !newProductName) { showToast("Product name needed", "Enter a name for the new product."); $("#newProductName").focus(); return; }
  if (creatingProduct && !newProductCategoryId) { showToast("Category needed", "Choose where this product belongs."); return; }

  const submit = $("#stockForm button[type='submit']");
  submit.disabled = true;
  submit.textContent = "Saving…";
  let createdProductId = null;
  try {
    if (creatingProduct) {
      const detail = $("#newProductDetail").value.trim() || "Standard";
      const sku = $("#newProductSku").value.trim() || null;
      const sellingPrice = Math.max(0, Number($("#newProductPrice").value) || 0);
      const { data: createdProduct, error: productError } = await supabase.from("products").insert({ owner_id: state.user.id, category_id: newProductCategoryId, name: newProductName, description: detail }).select("id").single();
      if (productError) throw productError;
      createdProductId = createdProduct.id;
      const { data: createdVariant, error: variantError } = await supabase.from("product_variants").insert({ owner_id: state.user.id, product_id: createdProductId, sku, attributes: { detail, type: productType(newProductName) }, buying_price: buyingPrice, selling_price: sellingPrice, current_quantity: quantity, low_stock_threshold: 3 }).select("id").single();
      if (variantError) throw variantError;
      const { error: movementError } = await supabase.from("stock_movements").insert({ owner_id: state.user.id, variant_id: createdVariant.id, quantity_delta: quantity, movement_type: "stock_in", note: note || "Opening stock" });
      if (movementError) throw movementError;
      createdProductId = null;
      await loadShopData({ allowSeed: false });
      event.target.reset();
      populateStockProducts();
      closePanels();
      showToast("Product and stock saved", `${newProductName} was created with ${quantity} ${quantity === 1 ? "piece" : "pieces"} in stock.`);
      return;
    }

    const newQuantity = product.qty + quantity;
    const { error: updateError } = await supabase.from("product_variants").update({ current_quantity: newQuantity, buying_price: buyingPrice, updated_at: new Date().toISOString() }).eq("id", product.id);
    if (updateError) throw updateError;
    const { error: movementError } = await supabase.from("stock_movements").insert({ owner_id: state.user.id, variant_id: product.id, quantity_delta: quantity, movement_type: "stock_in", note: note || null });
    if (movementError) {
      await supabase.from("product_variants").update({ current_quantity: product.qty }).eq("id", product.id);
      throw movementError;
    }
    await loadShopData({ allowSeed: false });
    $("#stockNote").value = "";
    closePanels();
    showToast("Stock entry saved", `${quantity} ${quantity === 1 ? "piece was" : "pieces were"} added to ${product.name}. New stock: ${newQuantity}.`);
  } catch (error) {
    if (createdProductId) await supabase.from("products").delete().eq("id", createdProductId);
    showToast("Stock was not saved", error.message || "Please try again.");
  } finally {
    submit.disabled = false;
    submit.textContent = "Save stock entry";
  }
});
$("#authForm").addEventListener("submit", (event) => { event.preventDefault(); authenticate("signin"); });
$("#signUpButton").addEventListener("click", () => authenticate("signup"));
$("#saleSearch").addEventListener("focus", (event) => renderSaleSuggestions(event.target.value));
$("#saleSearch").addEventListener("input", (event) => renderSaleSuggestions(event.target.value));
$("#saleSearch").addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  const firstMatch = $("#saleSuggestions [data-sale-product]");
  if (firstMatch) addProductToSale(firstMatch.dataset.saleProduct);
});
$(".add-another").addEventListener("click", () => { $("#saleSearch").focus(); renderSaleSuggestions($("#saleSearch").value); });
$("#saleModal").addEventListener("input", (event) => {
  const priceInput = event.target.closest("[data-sale-price]");
  if (!priceInput) return;
  const cartItem = saleCart.find((item) => item.variantId === priceInput.dataset.salePrice);
  if (!cartItem) return;
  cartItem.unitPrice = Math.max(0, Number(priceInput.value) || 0);
  const row = priceInput.closest("[data-cart-row]");
  $("[data-line-total]", row).textContent = formatRupees(cartItem.unitPrice * cartItem.quantity);
  const total = saleCart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  $("#saleTotal").textContent = formatRupees(total);
});
$("#saleModal").addEventListener("click", (event) => {
  const suggestion = event.target.closest("[data-sale-product]");
  if (suggestion) { addProductToSale(suggestion.dataset.saleProduct); return; }
  const remove = event.target.closest("[data-remove-sale-item]");
  if (remove) { saleCart = saleCart.filter((item) => item.variantId !== remove.dataset.removeSaleItem); renderSaleCart(); return; }
  const quantityButton = event.target.closest("[data-sale-qty]");
  if (!quantityButton) return;
  const cartItem = saleCart.find((item) => item.variantId === quantityButton.dataset.variantId);
  const product = products.find((item) => item.id === quantityButton.dataset.variantId);
  if (!cartItem || !product) return;
  if (quantityButton.dataset.saleQty === "plus") {
    if (cartItem.quantity >= product.qty) { showToast("Stock limit reached", `Only ${product.qty} ${product.qty === 1 ? "piece is" : "pieces are"} available.`); return; }
    cartItem.quantity += 1;
  } else if (cartItem.quantity > 1) {
    cartItem.quantity -= 1;
  } else {
    saleCart = saleCart.filter((item) => item !== cartItem);
  }
  renderSaleCart();
});
$("#saleForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!state.user || !state.databaseReady) { closePanels(); openPanel("#authModal"); return; }
  if (!saleCart.length) { showToast("Sale is empty", "Add at least one product before completing the sale."); return; }

  const submit = $("#completeSaleButton");
  submit.disabled = true;
  submit.textContent = "Saving sale…";
  let saleId = null;
  const changedVariants = [];
  try {
    const variantIds = saleCart.map((item) => item.variantId);
    const { data: liveVariants, error: liveError } = await supabase.from("product_variants").select("id, current_quantity").in("id", variantIds);
    if (liveError) throw liveError;
    const liveQuantity = new Map((liveVariants || []).map((variant) => [variant.id, variant.current_quantity]));
    const saleItems = saleCart.map((cartItem) => {
      const product = products.find((item) => item.id === cartItem.variantId);
      const available = liveQuantity.get(cartItem.variantId);
      if (!product || available === undefined) throw new Error("One of the selected products is no longer available.");
      if (cartItem.quantity > available) throw new Error(`${product.name} only has ${available} in stock now.`);
      const unitPrice = Number(cartItem.unitPrice);
      if (!Number.isFinite(unitPrice) || unitPrice < 0) throw new Error(`Enter a valid selling price for ${product.name}.`);
      return { product, quantity: cartItem.quantity, available, unitPrice, lineTotal: unitPrice * cartItem.quantity };
    });
    const total = saleItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const paymentMethod = $("input[name='payment']:checked").value;
    const { data: savedSale, error: saleError } = await supabase.from("sales").insert({ owner_id: state.user.id, payment_method: paymentMethod, subtotal: total, total, status: "completed" }).select("id, receipt_number").single();
    if (saleError) throw saleError;
    saleId = savedSale.id;

    const { error: itemsError } = await supabase.from("sale_items").insert(saleItems.map((item) => ({ owner_id: state.user.id, sale_id: saleId, variant_id: item.product.id, quantity: item.quantity, unit_price: item.unitPrice, line_total: item.lineTotal })));
    if (itemsError) throw itemsError;

    for (const item of saleItems) {
      const nextQuantity = item.available - item.quantity;
      const { data: updated, error: updateError } = await supabase.from("product_variants").update({ current_quantity: nextQuantity, updated_at: new Date().toISOString() }).eq("id", item.product.id).eq("current_quantity", item.available).select("id");
      if (updateError) throw updateError;
      if (!updated?.length) throw new Error(`${item.product.name} stock changed while the sale was being saved. Please try again.`);
      changedVariants.push({ id: item.product.id, quantity: item.available });
    }

    const { error: movementError } = await supabase.from("stock_movements").insert(saleItems.map((item) => ({ owner_id: state.user.id, variant_id: item.product.id, sale_id: saleId, quantity_delta: -item.quantity, movement_type: "sale", note: `Receipt #${savedSale.receipt_number}` })));
    if (movementError) throw movementError;

    await loadShopData({ allowSeed: false });
    await loadRecentSales();
    saleCart = [];
    renderSaleCart();
    $("#saleReceiptLabel").textContent = `Receipt #${savedSale.receipt_number}`;
    closePanels();
    showToast("Sale completed", `Receipt #${savedSale.receipt_number} saved. Stock has been updated.`);
  } catch (error) {
    for (const variant of changedVariants.reverse()) await supabase.from("product_variants").update({ current_quantity: variant.quantity }).eq("id", variant.id);
    if (saleId) {
      await supabase.from("stock_movements").delete().eq("sale_id", saleId);
      await supabase.from("sales").delete().eq("id", saleId);
    }
    showToast("Sale was not saved", error.message || "Please try again.");
  } finally {
    submit.disabled = !saleCart.length;
    submit.textContent = "Save sale";
  }
});
$("#categoryForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = $("#categoryName").value.trim();
  if (!name) return;
  if (!state.user || !state.databaseReady) { closePanels(); openPanel("#authModal"); return; }
  const description = $("#categoryDescription").value.trim();
  const symbol = $("#categorySymbol").value;
  const { error } = await supabase.from("categories").insert({ owner_id: state.user.id, name, description: description || null, symbol, display_order: categories.length });
  if (error) { showToast("Category was not created", error.message); return; }
  event.target.reset();
  await loadShopData({ allowSeed: false });
  closePanels();
  switchView("categories");
  showToast("Category created", `${name} is now available throughout the app.`);
});
$$('[data-theme-choice]').forEach((button) => button.addEventListener("click", () => {
  const theme = button.dataset.themeChoice;
  document.body.dataset.theme = theme === "lapis" ? "" : theme;
  $$('[data-theme-choice]').forEach((option) => option.classList.toggle("is-selected", option === button));
  try { localStorage.setItem("mizan-theme", theme); } catch {}
}));
$$('[data-qty]').forEach((button) => button.addEventListener("click", () => {
  const input = $("input", button.parentElement);
  const next = Math.max(1, Number(input.value) + (button.dataset.qty === "plus" ? 1 : -1));
  input.value = next;
}));

try {
  const savedTheme = localStorage.getItem("mizan-theme") || "lapis";
  document.body.dataset.theme = savedTheme === "lapis" ? "" : savedTheme;
  $$('[data-theme-choice]').forEach((option) => option.classList.toggle("is-selected", option.dataset.themeChoice === savedTheme));
} catch {}
renderInventory();
renderCategories();
let savedLanguage = "en";
try { savedLanguage = localStorage.getItem("mizan-language") || "en"; } catch {}
setLanguage(savedLanguage);

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  showToast("Mizan installed", "The app is now available from your home screen.");
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}
initializeSupabase();
