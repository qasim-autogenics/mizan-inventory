const products = [
  { name: "Premium prayer mat", detail: "Navy · Turkish style", category: "Prayer mats", sku: "PM-018", price: 1800, qty: 18, type: "mat" },
  { name: "White embroidered cap", detail: "Premium · Size 58", category: "Caps", sku: "CP-042", price: 650, qty: 3, type: "cap" },
  { name: "Musk Al Tahara", detail: "Attar · 12 ml", category: "Fragrance", sku: "AT-012", price: 1200, qty: 2, type: "attar" },
  { name: "Digital tasbeeh counter", detail: "Black", category: "Tasbeeh", sku: "TS-031", price: 450, qty: 0, type: "tasbeeh" },
  { name: "The Noble Quran", detail: "15-line · Large", category: "Qurans & books", sku: "QB-105", price: 2400, qty: 26, type: "book" },
  { name: "Ihram cotton set", detail: "Premium · Adult", category: "Umrah essentials", sku: "UM-022", price: 3200, qty: 14, type: "ihram" },
];

const categories = [
  { name: "Qurans & books", description: "Qurans, Dars-e-Nizami and Islamic books", symbol: "▥", products: 34, pieces: 326, active: true },
  { name: "Prayer mats", description: "All qualities, sizes and designs", symbol: "◇", products: 18, pieces: 184, active: true },
  { name: "Attar & perfume", description: "Ready-made attar and custom fragrances", symbol: "♢", products: 22, pieces: 112, active: true },
  { name: "Caps & topis", description: "Light, mesh, stiff and embroidered styles", symbol: "⌒", products: 17, pieces: 93, active: true },
  { name: "Tasbeeh", description: "Beaded tasbeeh and digital counters", symbol: "◌", products: 11, pieces: 41, active: true },
  { name: "Umrah essentials", description: "Ihram, belts, bags and travel supplies", symbol: "▱", products: 19, pieces: 86, active: true },
  { name: "Rumal & scarves", description: "Plain, light and embroidered styles", symbol: "⌁", products: 7, pieces: 48, active: true },
];

const state = { view: "dashboard", filter: "all", query: "", language: "en" };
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
  "Select one to view or print it again": "دیکھنے یا دوبارہ پرنٹ کرنے کے لیے منتخب کریں", "Cash": "نقد", "Bank transfer": "بینک ٹرانسفر",
  "Your inventory assistant": "آپ کا اسٹاک اسسٹنٹ", "What would you like to find?": "آپ کیا تلاش کرنا چاہتے ہیں؟",
  "I can check stock, find products, and summarize recent sales.": "میں اسٹاک، مصنوعات اور حالیہ فروخت دیکھ سکتا ہوں۔",
  "How many prayer mats do we have?": "کتنی جائے نماز موجود ہیں؟", "What is low in stock?": "کون سا سامان کم ہے؟",
  "Do we have embroidered white caps?": "کیا کڑھائی والی سفید ٹوپیاں موجود ہیں؟", "Mizan only reads your inventory. It cannot change stock.": "میزان صرف اسٹاک پڑھتا ہے، اسے تبدیل نہیں کر سکتا۔",
  "Record incoming stock": "آنے والا اسٹاک درج کریں", "Add items that have arrived at the shop": "دکان پر آنے والی اشیاء شامل کریں",
  "Quantity received": "موصولہ تعداد", "Cost per item": "فی شے لاگت", "Supplier or note": "سپلائر یا نوٹ", "Optional": "اختیاری",
  "Stock after this entry": "اندراج کے بعد اسٹاک", "pieces": "اشیاء", "Cancel": "منسوخ کریں", "Save stock entry": "اسٹاک محفوظ کریں",
  "Add another item": "مزید شے شامل کریں", "Total": "کل", "Payment": "ادائیگی", "Save for later": "بعد کے لیے محفوظ کریں",
  "Complete & print": "مکمل کریں اور پرنٹ کریں", "Create a category": "نئی قسم بنائیں", "It will be available everywhere in the app": "یہ پوری ایپ میں دستیاب ہوگی",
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
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
  });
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
    footer: `<button class="button secondary" data-modal-action="stock" data-product-name="${product.name}">Record stock</button><button class="button primary" data-modal-action="sale">Add to sale</button>`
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
$$('[data-action="stock"]').forEach((button) => button.addEventListener("click", () => openPanel("#stockModal")));
$$('[data-action="sale"]').forEach((button) => button.addEventListener("click", () => openPanel("#saleModal")));
$$('[data-action="assistant"]').forEach((button) => button.addEventListener("click", () => openPanel("#assistantDrawer")));
$$('[data-action="category"]').forEach((button) => button.addEventListener("click", () => openPanel("#categoryModal")));
$$('[data-action="theme"]').forEach((button) => button.addEventListener("click", () => openPanel("#themeModal")));
$("#languageToggle").addEventListener("click", () => setLanguage(state.language === "en" ? "ur" : "en"));
$$('[data-close]').forEach((button) => button.addEventListener("click", closePanels));
$("#overlay").addEventListener("click", closePanels);
$("#mobileHomeButton").addEventListener("click", () => switchView("dashboard"));
$("#inventoryOptionsButton").addEventListener("click", () => switchView("inventory"));
$("#notificationButton").addEventListener("click", () => showAction({
  symbol: "◉", title: "Stock alerts", subtitle: "Two products need attention",
  content: `<button class="action-list-item" data-open-product="Digital tasbeeh counter"><span><strong>Digital tasbeeh counter</strong><small>Sold out · restock now</small></span><b>0</b></button><button class="action-list-item" data-open-product="Musk Al Tahara"><span><strong>Musk Al Tahara</strong><small>Only 2 pieces left</small></span><b>2</b></button>`,
  footer: `<button class="button primary" data-modal-action="low-stock">View all low stock</button>`
}));
$("#settingsButton").addEventListener("click", () => showAction({
  symbol: "◐", title: "Shop settings", subtitle: "Mizan Inventory · local preview",
  content: `<div class="detail-pair"><span>Language</span><strong>${state.language === "ur" ? "اردو" : "English"}</strong></div><div class="detail-pair"><span>Receipt printer</span><strong>Not connected</strong></div><div class="detail-pair"><span>Database</span><strong>Demo data</strong></div><p class="action-note">Connect Supabase before using this app with live shop stock.</p>`,
  footer: `<button class="button secondary" data-modal-action="theme">Change colours</button><button class="button secondary" data-modal-action="language">Switch language</button><button class="button primary" data-modal-action="install">Install app</button>`
}));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePanels();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); switchView("inventory", { focus: true }); }
});

document.addEventListener("click", (event) => {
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
    showAction({ symbol: "▤", title: `Receipt #${receipt.dataset.receipt}`, subtitle: "Today · completed sale", content: `<div class="detail-pair"><span>Items</span><strong>${receipt.dataset.items}</strong></div><div class="detail-pair"><span>Payment</span><strong>${receipt.dataset.payment}</strong></div><div class="receipt-total"><span>Total paid</span><strong>${receipt.dataset.total}</strong></div>`, footer: `<button class="button secondary" data-close>Close</button><button class="button primary" data-modal-action="print" data-receipt-number="${receipt.dataset.receipt}">Print receipt</button>` });
    return;
  }
  const action = event.target.closest("[data-modal-action]");
  if (!action) return;
  if (action.dataset.modalAction === "stock") { closePanels(); const option = [...$("#stockProduct").options].find((item) => item.textContent.startsWith(action.dataset.productName)); if (option) $("#stockProduct").value = option.value; openPanel("#stockModal"); }
  if (action.dataset.modalAction === "sale") { closePanels(); openPanel("#saleModal"); }
  if (action.dataset.modalAction === "low-stock") { closePanels(); switchView("inventory", { filter: "low" }); }
  if (action.dataset.modalAction === "theme") { closePanels(); openPanel("#themeModal"); }
  if (action.dataset.modalAction === "language") { closePanels(); setLanguage(state.language === "en" ? "ur" : "en"); showToast("Language changed", state.language === "ur" ? "اردو فعال ہے۔" : "English is active."); }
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
  if (action.dataset.modalAction === "print") { closePanels(); showToast("Receipt ready", `Receipt #${action.dataset.receiptNumber} was sent to the print dialog.`); window.print(); }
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
$("#stockForm").addEventListener("submit", (event) => { event.preventDefault(); closePanels(); showToast("Stock entry saved", "10 pieces were added to Premium prayer mat."); });
$("#saleForm").addEventListener("submit", (event) => { event.preventDefault(); closePanels(); showToast("Sale completed", "Receipt #1049 is ready to print."); });
$(".add-another").addEventListener("click", () => { const input = $(".sale-search input"); input.focus(); showToast("Add another item", "Type a product name or scan its barcode."); });
$("#categoryForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("#categoryName").value.trim();
  if (!name) return;
  categories.push({ name, description: $("#categoryDescription").value.trim(), symbol: $("#categorySymbol").value, products: 0, pieces: 0, active: true });
  event.target.reset();
  renderCategories();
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
