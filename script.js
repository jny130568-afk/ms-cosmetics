const DEFAULT_SETTINGS = {
  storeName: "ℳ & 𝒮",
  currency: "ج.م",
  whatsappNumber: "201127608308",
  adminPassword: "1234"
};

const DEFAULT_PRODUCTS = [
  {
    id: "mk-1",
    name: "ليب جلوس بينك لامع",
    category: "makeup",
    categoryLabel: "ميكب",
    price: 180,
    thumb: "💄",
    desc: "لمعة بينك جذابة وترطيب ناعم."
  },
  {
    id: "mk-2",
    name: "بلاشر وردي مبهج",
    category: "makeup",
    categoryLabel: "ميكب",
    price: 220,
    thumb: "✨",
    desc: "لون مشرق يندمج بسهولة."
  },
  {
    id: "sk-1",
    name: "سيروم ترطيب عميق",
    category: "skincare",
    categoryLabel: "سكين كير",
    price: 340,
    thumb: "💧",
    desc: "نضارة وترطيب للبشرة طوال اليوم."
  },
  {
    id: "sk-2",
    name: "غسول لطيف يومي",
    category: "skincare",
    categoryLabel: "سكين كير",
    price: 250,
    thumb: "🧴",
    desc: "ينظف بلطف دون جفاف."
  },
  {
    id: "ac-1",
    name: "طقم إكسسوارات وحلق",
    category: "accessories",
    categoryLabel: "إكسسوارات",
    price: 190,
    thumb: "💎",
    desc: "لمسة أنثوية للخروجات والمناسبات."
  },
  {
    id: "bg-1",
    name: "شنطة يد بينك أنيقة",
    category: "bags",
    categoryLabel: "شنط",
    price: 540,
    thumb: "👜",
    desc: "عملية وشيك للاستخدام اليومي."
  },
  {
    id: "sl-1",
    name: "سليبر بيتي مريح",
    category: "slippers",
    categoryLabel: "سليبرز",
    price: 290,
    thumb: "🥿",
    desc: "خامة ناعمة جداً لراحة القدمين."
  }
];

const CATEGORY_LABELS = {
  makeup: "ميكب",
  skincare: "سكين كير",
  accessories: "إكسسوارات",
  bags: "شنط",
  slippers: "سليبرز"
};

let settings = JSON.parse(localStorage.getItem("ms_settings")) || { ...DEFAULT_SETTINGS };
let products = JSON.parse(localStorage.getItem("ms_products")) || [...DEFAULT_PRODUCTS];
let cart = JSON.parse(localStorage.getItem("ms_cart")) || [];
let favorites = JSON.parse(localStorage.getItem("ms_favorites")) || [];
let isAdminUnlocked = false;
let activeCategory = "all";
let logoTapCount = 0;
let logoTapTimer = null;
let uploadedImageDataUrl = "";

const productsGrid = document.getElementById("productsGrid");
const filterBar = document.getElementById("filterBar");
const drawerOverlay = document.getElementById("drawerOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const favDrawer = document.getElementById("favDrawer");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const openFavBtn = document.getElementById("openFavBtn");
const heroFavBtn = document.getElementById("heroFavBtn");
const closeFavBtn = document.getElementById("closeFavBtn");
const cartItemsEl = document.getElementById("cartItems");
const favItemsEl = document.getElementById("favItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");
const favCountEl = document.getElementById("favCount");
const checkoutBtn = document.getElementById("checkoutBtn");
const customerNameInput = document.getElementById("customerName");
const customerNoteInput = document.getElementById("customerNote");
const toastEl = document.getElementById("toast");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

const brandLogo = document.getElementById("brandLogo");
const openAdminPanelBtn = document.getElementById("openAdminPanelBtn");
const loginModal = document.getElementById("loginModal");
const closeLoginModal = document.getElementById("closeLoginModal");
const loginForm = document.getElementById("loginForm");
const adminPasswordInput = document.getElementById("adminPasswordInput");
const loginError = document.getElementById("loginError");
const adminModal = document.getElementById("adminModal");
const closeAdminModal = document.getElementById("closeAdminModal");
const lockAdminBtn = document.getElementById("lockAdminBtn");
const addProductForm = document.getElementById("addProductForm");
const newProdEmojiInput = document.getElementById("newProdEmoji");
const newProdFileInput = document.getElementById("newProdFile");
const imagePreviewBox = document.getElementById("imagePreviewBox");
const imagePreviewImg = document.getElementById("imagePreviewImg");
const clearImageBtn = document.getElementById("clearImageBtn");
const adminProductsList = document.getElementById("adminProductsList");
const settingsForm = document.getElementById("settingsForm");
const settingStoreName = document.getElementById("settingStoreName");
const settingWhatsapp = document.getElementById("settingWhatsapp");
const settingPassword = document.getElementById("settingPassword");
const resetProductsBtn = document.getElementById("resetProductsBtn");

function saveAll() {
  try {
    localStorage.setItem("ms_settings", JSON.stringify(settings));
    localStorage.setItem("ms_products", JSON.stringify(products));
    localStorage.setItem("ms_cart", JSON.stringify(cart));
    localStorage.setItem("ms_favorites", JSON.stringify(favorites));
  } catch (err) {
    showToast("حجم الصورة كبير، جربي صورة أصغر أو حطيها في فولدر images");
  }
}

function showToast(message = "تم التحديث بنجاح 🌸") {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function applyStoreSettings() {
  document.title = `${settings.storeName} | جمال، عناية، وستايل`;
  document.querySelectorAll(".logo").forEach((el) => {
    el.textContent = settings.storeName;
  });
  document.querySelectorAll(".inline-brand").forEach((el) => {
    el.textContent = settings.storeName;
  });
  document.querySelectorAll(".copyright").forEach((el) => {
    el.textContent = `© 2026 ${settings.storeName} — جميع الحقوق محفوظة.`;
  });

  settingStoreName.value = settings.storeName;
  settingWhatsapp.value = settings.whatsappNumber;
  settingPassword.value = settings.adminPassword;
}

function renderThumb(thumb) {
  if (!thumb) return "🌸";
  if (
    thumb.startsWith("data:image/") ||
    thumb.startsWith("http://") ||
    thumb.startsWith("https://") ||
    thumb.includes("/")
  ) {
    return `<img src="${thumb}" alt="صورة المنتج" />`;
  }
  return thumb;
}

function clearUploadedImage() {
  uploadedImageDataUrl = "";
  newProdFileInput.value = "";
  imagePreviewImg.removeAttribute("src");
  imagePreviewBox.classList.add("hidden");
}

function renderProducts() {
  const filtered =
    activeCategory === "all"
      ? products
      : products.filter((item) => item.category === activeCategory);

  if (filtered.length === 0) {
    productsGrid.innerHTML = `<p class="empty-msg">مفيش منتجات في الفئة دي حالياً.</p>`;
    return;
  }

  productsGrid.innerHTML = filtered
    .map((item) => {
      const isFav = favorites.includes(item.id);
      return `
        <article class="product-card">
          <button class="fav-heart-btn ${isFav ? "active" : ""}"
                  data-fav-id="${item.id}"
                  aria-label="إضافة للمفضلة"
                  title="المفضلة">
            ♥
          </button>
          <div>
            <div class="product-thumb">${renderThumb(item.thumb)}</div>
            <div class="product-cat">${item.categoryLabel || CATEGORY_LABELS[item.category] || item.category}</div>
            <h3 class="product-title">${item.name}</h3>
            <p class="product-desc">${item.desc}</p>
          </div>
          <div class="product-bottom">
            <span class="product-price">${item.price} ${settings.currency}</span>
            <button class="btn btn-primary add-btn add-to-cart-btn"
                    data-id="${item.id}"
                    data-name="${item.name}"
                    data-price="${item.price}">
              أضف للسلة
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function toggleFavorite(productId) {
  if (favorites.includes(productId)) {
    favorites = favorites.filter((id) => id !== productId);
    showToast("تمت الإزالة من المفضلة");
  } else {
    favorites.push(productId);
    showToast("تمت الإضافة للمفضلة ♥");
  }
  saveAll();
  renderProducts();
  renderFavoritesUI();
}

function renderFavoritesUI() {
  favCountEl.textContent = favorites.length;
  const favProducts = products.filter((p) => favorites.includes(p.id));

  if (favProducts.length === 0) {
    favItemsEl.innerHTML = `<p class="empty-msg">لسه مفيش منتجات في المفضلة — دوسي ♥ على أي منتج يعجبك.</p>`;
    return;
  }

  favItemsEl.innerHTML = favProducts
    .map(
      (item) => `
      <div class="drawer-item">
        <div class="drawer-item-info">
          <h4>${item.name}</h4>
          <span>${item.price} ${settings.currency}</span>
        </div>
        <div class="qty-controls">
          <button class="btn btn-primary small-btn add-to-cart-btn"
                  data-id="${item.id}"
                  data-name="${item.name}"
                  data-price="${item.price}">
            للسلة
          </button>
          <button class="qty-btn" onclick="toggleFavorite('${item.id}')" title="حذف">✕</button>
        </div>
      </div>
    `
    )
    .join("");
}

function addToCart(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveAll();
  updateCartUI();
  showToast(`تمت إضافة "${product.name}" للسلة 🌸`);
}

function updateQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  saveAll();
  updateCartUI();
}

function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalCount;
  cartTotalEl.textContent = `${totalPrice} ${settings.currency}`;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p class="empty-msg">السلة فاضية حالياً — اختاري حاجة تدلعي بيها نفسك ✨</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="drawer-item">
        <div class="drawer-item-info">
          <h4>${item.name}</h4>
          <span>${item.price * item.qty} ${settings.currency}</span>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateQty('${item.id}', -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

function closeAllDrawers() {
  cartDrawer.classList.remove("open");
  favDrawer.classList.remove("open");
  drawerOverlay.classList.remove("open");
}

function openCart() {
  closeAllDrawers();
  cartDrawer.classList.add("open");
  drawerOverlay.classList.add("open");
}

function openFav() {
  closeAllDrawers();
  favDrawer.classList.add("open");
  drawerOverlay.classList.add("open");
}

function sendOrderToWhatsApp() {
  if (cart.length === 0) {
    showToast("ضيفي منتجات الأول قبل إرسال الطلب");
    return;
  }

  const cleanPhone = (settings.whatsappNumber || "").replace(/\D/g, "");
  if (!cleanPhone) {
    showToast("حددي رقم الواتساب أولاً من الإعدادات");
    return;
  }

  const customerName = customerNameInput.value.trim();
  const customerNote = customerNoteInput.value.trim();
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const itemsLines = cart
    .map(
      (item, index) =>
        `${index + 1}. ${item.name} × ${item.qty} = ${item.price * item.qty} ${settings.currency}`
    )
    .join("\n");

  let message = `مرحباً ${settings.storeName} 🌸\nأرغب في تأكيد الطلب التالي:\n\n${itemsLines}\n\nالإجمالي: ${totalPrice} ${settings.currency}`;

  if (customerName) {
    message += `\nالاسم: ${customerName}`;
  }
  if (customerNote) {
    message += `\nملاحظات/مقاسات: ${customerNote}`;
  }

  const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function promptAdminLogin() {
  if (isAdminUnlocked) {
    openAdminPanel();
    return;
  }
  loginError.classList.add("hidden");
  adminPasswordInput.value = "";
  loginModal.classList.remove("hidden");
  adminPasswordInput.focus();
}

function openAdminPanel() {
  renderAdminProductsList();
  applyStoreSettings();
  adminModal.classList.remove("hidden");
}

function lockAdmin() {
  isAdminUnlocked = false;
  openAdminPanelBtn.classList.add("hidden");
  adminModal.classList.add("hidden");
  showToast("تم قفل لوحة الإدارة 🔒");
}

function renderAdminProductsList() {
  adminProductsList.innerHTML = products
    .map(
      (item) => `
      <div class="admin-prod-row">
        <div>
          <div class="admin-prod-title">${item.name}</div>
          <small style="color: var(--text-muted)">${item.categoryLabel || CATEGORY_LABELS[item.category]}</small>
        </div>
        <div class="admin-prod-actions">
          <input type="number"
                 class="price-edit-input"
                 id="price-${item.id}"
                 value="${item.price}"
                 min="1" />
          <button type="button" class="btn btn-outline small-btn" onclick="updateProductPrice('${item.id}')">
            حفظ السعر
          </button>
          <button type="button" class="delete-btn" onclick="deleteProduct('${item.id}')">
            حذف
          </button>
        </div>
      </div>
    `
    )
    .join("");
}

function updateProductPrice(id) {
  const inputEl = document.getElementById(`price-${id}`);
  const newPrice = Number(inputEl.value);
  if (!newPrice || newPrice <= 0) {
    showToast("اكتبي سعراً صحيحاً");
    return;
  }
  const prod = products.find((p) => p.id === id);
  if (prod) {
    prod.price = newPrice;
    saveAll();
    renderProducts();
    renderFavoritesUI();
    showToast("تم تحديث السعر بنجاح");
  }
}

function deleteProduct(id) {
  products = products.filter((p) => p.id !== id);
  favorites = favorites.filter((favId) => favId !== id);
  saveAll();
  renderProducts();
  renderFavoritesUI();
  renderAdminProductsList();
  showToast("تم حذف المنتج");
}

newProdFileInput.addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    uploadedImageDataUrl = String(reader.result || "");
    imagePreviewImg.src = uploadedImageDataUrl;
    imagePreviewBox.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

clearImageBtn.addEventListener("click", clearUploadedImage);

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
    e.preventDefault();
    promptAdminLogin();
  }
});

brandLogo.addEventListener("click", (e) => {
  e.preventDefault();
  logoTapCount += 1;
  clearTimeout(logoTapTimer);
  logoTapTimer = setTimeout(() => {
    logoTapCount = 0;
  }, 1500);

  if (logoTapCount >= 5) {
    logoTapCount = 0;
    promptAdminLogin();
  }
});

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (adminPasswordInput.value === settings.adminPassword) {
    isAdminUnlocked = true;
    openAdminPanelBtn.classList.remove("hidden");
    loginModal.classList.add("hidden");
    openAdminPanel();
  } else {
    loginError.classList.remove("hidden");
  }
});

closeLoginModal.addEventListener("click", () => loginModal.classList.add("hidden"));
closeAdminModal.addEventListener("click", () => adminModal.classList.add("hidden"));
openAdminPanelBtn.addEventListener("click", openAdminPanel);
lockAdminBtn.addEventListener("click", lockAdmin);

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

addProductForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("newProdName").value.trim();
  const category = document.getElementById("newProdCategory").value;
  const price = Number(document.getElementById("newProdPrice").value);
  const manualThumb = newProdEmojiInput.value.trim();
  const desc = document.getElementById("newProdDesc").value.trim();

  if (!name || !price || !desc) return;

  const finalThumb = uploadedImageDataUrl || manualThumb || "🌸";

  const newProduct = {
    id: `prod-${Date.now()}`,
    name,
    category,
    categoryLabel: CATEGORY_LABELS[category] || category,
    price,
    thumb: finalThumb,
    desc
  };

  products.unshift(newProduct);
  saveAll();
  renderProducts();
  renderAdminProductsList();
  addProductForm.reset();
  clearUploadedImage();
  showToast(`تمت إضافة "${name}" بنجاح 🌸`);
});

settingsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  settings.storeName = settingStoreName.value.trim() || "ℳ & 𝒮";
  settings.whatsappNumber = settingWhatsapp.value.replace(/\D/g, "") || "201127608308";
  settings.adminPassword = settingPassword.value.trim() || "1234";

  saveAll();
  applyStoreSettings();
  renderProducts();
  renderFavoritesUI();
  updateCartUI();
  showToast("تم حفظ الإعدادات بنجاح ✨");
});

resetProductsBtn.addEventListener("click", () => {
  products = [...DEFAULT_PRODUCTS];
  saveAll();
  renderProducts();
  renderAdminProductsList();
  showToast("تمت استعادة المنتجات الأصلية");
});

filterBar.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  activeCategory = btn.dataset.category;
  renderProducts();
});

document.addEventListener("click", (e) => {
  const favBtn = e.target.closest(".fav-heart-btn");
  if (favBtn) {
    toggleFavorite(favBtn.dataset.favId);
    return;
  }

  const addBtn = e.target.closest(".add-to-cart-btn");
  if (addBtn) {
    addToCart({
      id: addBtn.dataset.id,
      name: addBtn.dataset.name,
      price: Number(addBtn.dataset.price)
    });
  }
});

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeAllDrawers);
openFavBtn.addEventListener("click", openFav);
heroFavBtn.addEventListener("click", openFav);
closeFavBtn.addEventListener("click", closeAllDrawers);
drawerOverlay.addEventListener("click", closeAllDrawers);
checkoutBtn.addEventListener("click", sendOrderToWhatsApp);

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

applyStoreSettings();
renderProducts();
renderFavoritesUI();
updateCartUI();