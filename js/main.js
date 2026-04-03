/**
 * AUTO PRO ENGINE — Глобальная логика (v4.3)
 * Функционал: Умная авторизация без повторного входа, Корзина, Избранное
 */

// --- 1. СОСТОЯНИЕ ПРИЛОЖЕНИЯ ---
let cart = JSON.parse(localStorage.getItem("autopro_cart")) || [];
let favorites = JSON.parse(localStorage.getItem("autopro_favorites")) || [];
let orders = JSON.parse(localStorage.getItem("autopro_orders")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;



// Пробуем взять данные из хранилища
let allProducts = JSON.parse(localStorage.getItem("products_db"));

// Если данных НЕТ или массив пустой — принудительно берем из SHOP_DATA
if (!allProducts || allProducts.length === 0) {
    console.log("База пуста, загружаю начальные данные...");
    
    // Проверяем, подключен ли файл data.js и есть ли там данные
    if (typeof SHOP_DATA !== "undefined" && SHOP_DATA.products) {
        allProducts = [...SHOP_DATA.products];
        // Сохраняем, чтобы админка их увидела
        localStorage.setItem("products_db", JSON.stringify(allProducts));
    } else {
        console.error("Ошибка: Файл data.js не найден или SHOP_DATA пуст!");
        allProducts = []; 
    }
}

const USERS_DB = [
  { login: "admin", pass: "1234", role: "admin", name: "Администратор" },
  { login: "manager", pass: "777", role: "manager", name: "Менеджер" },
  { login: "guest", pass: "0000", role: "user", name: "Гость" },
];

// --- 2. СИСТЕМНЫЕ ФУНКЦИИ ---
function saveData() {
  localStorage.setItem("autopro_cart", JSON.stringify(cart));
  localStorage.setItem("autopro_favorites", JSON.stringify(favorites));
  updateHeaderCounts();
}

function updateHeaderCounts() {
  const cartCount = document.getElementById("cart-count-header");
  const favCount = document.getElementById("fav-count-header");
  if (cartCount) {
    const totalQty = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    cartCount.innerText = totalQty;
    totalQty > 0
      ? cartCount.classList.remove("opacity-0", "scale-50")
      : cartCount.classList.add("opacity-0", "scale-50");
  }
  if (favCount) {
    favCount.innerText = favorites.length;
    favorites.length > 0
      ? favCount.classList.remove("opacity-0", "scale-50")
      : favCount.classList.add("opacity-0", "scale-50");
  }
}

function showToast(msg) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className =
    "bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl animate-bounce-in font-bold text-sm mb-2 border border-white/10";
  toast.innerHTML = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// --- 3. УМНАЯ АВТОРИЗАЦИЯ И РОЛИ ---

// Вызывай эту функцию при клике на иконку личного кабинета в HTML
function handleAccountClick() {
  const user = JSON.parse(localStorage.getItem("currentUser"));

  if (user && user.isLoggedIn) {
    // Если уже в системе — сразу в кабинет без пароля
    if (user.role === "admin") window.location.href = "admin.html";
    else if (user.role === "manager") window.location.href = "manager.html";
    else window.location.href = "profile.html";
  } else {
    // Если не в системе — открываем модалку
    showLoginModal();
  }
}

function showLoginModal() {
  document.getElementById("login-modal")?.classList.remove("hidden");
}
function hideLoginModal() {
  document.getElementById("login-modal")?.classList.add("hidden");
}

document.addEventListener("submit", function (e) {
  if (e.target && e.target.id === "auth-form") {
    e.preventDefault();
    const lInp = document.getElementById("login-input").value;
    const pInp = document.getElementById("password-input").value;
    const user = USERS_DB.find((u) => u.login === lInp && u.pass === pInp);

    if (user) {
      // Сохраняем состояние входа
      const userData = {
        login: user.login,
        role: user.role,
        name: user.name,
        isLoggedIn: true,
      };
      localStorage.setItem("currentUser", JSON.stringify(userData));
      hideLoginModal();

      if (user.role === "admin") window.location.href = "admin.html";
      else if (user.role === "manager") window.location.href = "manager.html";
      else window.location.href = "profile.html";
    } else {
      showToast("❌ Ошибка: Неверный логин или пароль");
    }
  }
});

function updateUIForRole() {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  const nav = document.getElementById("main-nav");
  if (!user || !user.isLoggedIn || !nav) return;

  if (!document.getElementById("role-nav-link")) {
    const btn = document.createElement("button");
    btn.id = "role-nav-link";
    btn.className =
      "px-4 py-2 text-white rounded-xl font-bold text-xs transition ml-4 shadow-lg";

    if (user.role === "admin") {
      btn.classList.add("bg-orange-500", "hover:bg-orange-600");
      btn.innerHTML = '<i class="fa-solid fa-gauge mr-2"></i>Админ';
      btn.onclick = () => (window.location.href = "admin.html");
    } else if (user.role === "manager") {
      btn.classList.add("bg-indigo-600", "hover:bg-indigo-700");
      btn.innerHTML = '<i class="fa-solid fa-clipboard-list mr-2"></i>Заказы';
      btn.onclick = () => (window.location.href = "manager.html");
    } else {
      btn.classList.add("bg-slate-800", "hover:bg-slate-900");
      btn.innerHTML = '<i class="fa-solid fa-user-circle mr-2"></i>Кабинет';
      btn.onclick = () => (window.location.href = "profile.html");
    }
    nav.appendChild(btn);

    // Кнопка выхода — полностью сбрасывает isLoggedIn
    const logoutBtn = document.createElement("button");
    logoutBtn.className = "ml-4 text-slate-400 hover:text-red-500 transition";
    logoutBtn.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i>';
    logoutBtn.onclick = () => {
      localStorage.removeItem("currentUser"); // Удаляем юзера совсем
      location.href = "index.html"; // Рефреш на главную
    };
    nav.appendChild(logoutBtn);
  }
}

// --- 4. КОРЗИНА И ЗАКАЗЫ ---
function addToCart(id) {
  const prod = allProducts.find((p) => p.id === id);
  if (!prod) return;
  const existing = cart.find((i) => i.id === id);
  if (existing) existing.quantity++;
  else cart.push({ ...prod, quantity: 1 });
  saveData();
  showToast(`📦 ${prod.name} добавлен`);
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  saveData();
  renderCartPage();
}

function checkout() {
  if (cart.length === 0) return showToast("⚠️ Корзина пуста");
  const user = JSON.parse(localStorage.getItem("currentUser"));
  const newOrder = {
    id: Math.floor(Math.random() * 9000) + 1000,
    date: new Date().toLocaleString("ru-RU"),
    customer: user ? user.name : "Гость",
    items: [...cart],
    total: cart.reduce((s, i) => s + i.price * i.quantity, 0),
    status: "Новый",
  };
  orders.push(newOrder);
  localStorage.setItem("autopro_orders", JSON.stringify(orders));
  cart = [];
  saveData();
  renderCartPage();
  showToast("✅ Заказ оформлен успешно!");
}

function renderCartPage() {
  const container = document.getElementById("cart-container");
  if (!container) return;
  if (cart.length === 0) {
    container.innerHTML = `<div class="text-center py-20 bg-slate-50 rounded-3xl"><p class="text-slate-400 font-bold">Корзина пуста</p></div>`;
    return;
  }
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  container.innerHTML = `
        <div class="space-y-4">
            ${cart
              .map(
                (i) => `
                <div class="flex items-center justify-between bg-slate-50 p-6 rounded-3xl border border-slate-100">
                    <div class="flex items-center gap-4">
                        <img src="${i.image}" class="w-16 h-16 rounded-2xl object-cover">
                        <div><p class="font-black text-slate-800">${i.name}</p><p class="text-[10px] font-bold text-orange-500 uppercase">${i.brand}</p></div>
                    </div>
                    <div class="flex items-center gap-8">
                        <div class="text-right">
                            <p class="text-[10px] font-bold text-slate-400 uppercase">Цена</p>
                            <span class="font-black text-slate-900">${(i.price * i.quantity).toLocaleString()} ₽</span>
                        </div>
                        <button onclick="removeFromCart(${i.id})" class="w-10 h-10 flex items-center justify-center rounded-xl bg-white text-red-400 hover:bg-red-50 transition"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>`,
              )
              .join("")}
            <div class="pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
                <div><p class="text-slate-400 font-bold uppercase text-[10px]">Итого</p><span class="text-4xl font-black text-slate-900">${total.toLocaleString()} ₽</span></div>
                <button onclick="checkout()" class="w-full md:w-auto px-12 py-5 bg-orange-500 text-white rounded-[24px] font-black shadow-lg">Оформить заказ</button>
            </div>
        </div>`;
}

// --- 5. РЕНДЕР ТОВАРОВ ---
function renderProductGrid(id, list) {
  const container = document.getElementById(id);
  if (!container) return;
  if (list.length === 0) {
    container.innerHTML = `<p class="col-span-full text-center py-10 text-slate-400">Список пуст</p>`;
    return;
  }
  container.innerHTML = list
    .map(
      (p) => `
        <div class="product-card bg-white rounded-[32px] p-5 border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
            <div class="relative rounded-2xl overflow-hidden h-48 bg-slate-50">
                <img src="${p.image}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                <button onclick="toggleFavorite(${p.id})" class="absolute top-3 right-3 w-10 h-10 rounded-xl bg-white/80 backdrop-blur-md flex items-center justify-center text-slate-400 hover:text-red-500">
                    <i class="${favorites.find((f) => f.id === p.id) ? "fa-solid fa-heart text-red-500" : "fa-regular fa-heart"}"></i>
                </button>
            </div>
            <div class="mt-5">
                <span class="text-[10px] text-orange-500 font-black uppercase">${p.brand}</span>
                <h4 class="font-bold text-slate-800 h-12 mt-1 leading-tight">${p.name}</h4>
                <div class="flex justify-between items-center mt-4">
                    <span class="text-2xl font-black text-slate-900">${p.price.toLocaleString()} ₽</span>
                    <button onclick="addToCart(${p.id})" class="bg-slate-900 text-white w-12 h-12 rounded-2xl hover:bg-orange-500 transition-all"><i class="fa-solid fa-cart-plus"></i></button>
                </div>
            </div>
        </div>`,
    )
    .join("");
}

function renderCatalog() {
  renderProductGrid("catalog-grid", allProducts);
}

function toggleFavorite(id) {
  const idx = favorites.findIndex((f) => f.id === id);
  if (idx > -1) favorites.splice(idx, 1);
  else {
    const p = allProducts.find((x) => x.id === id);
    if (p) favorites.push(p);
  }
  saveData();
  const favGrid = document.getElementById("favorites-grid");
  if (favGrid && !favGrid.classList.contains("hidden"))
    renderProductGrid("favorites-grid", favorites);
  else renderCatalog();
}

// --- 6. НАВИГАЦИЯ МЕЖДУ СТРАНИЦАМИ ---
function changePage(page) {
  const pages = document.querySelectorAll(".page");
  if (pages.length > 0) {
    pages.forEach((p) => p.classList.add("hidden"));
    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) targetPage.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (page === "catalog") renderCatalog();
  if (page === "cart") renderCartPage();
  if (page === "favorites") renderProductGrid("favorites-grid", favorites);
}
function renderBrands() {
    const container = document.getElementById("brands-grid");
    if (!container) return;

    // Выбираем все уникальные названия брендов из товаров
    const uniqueBrands = [...new Set(allProducts.map(p => p.brand))];

    if (uniqueBrands.length === 0) {
        container.innerHTML = `<p class="col-span-full text-center py-10 text-slate-400">Бренды появятся, когда вы добавите товары</p>`;
        return;
    }

    container.innerHTML = uniqueBrands.map(brand => `
        <div class="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-xl transition-all text-center group cursor-pointer">
            <div class="w-16 h-16 bg-slate-50 rounded-2xl mx-auto flex items-center justify-center mb-4 group-hover:bg-orange-50 transition-colors">
                <i class="fa-solid fa-tag text-slate-300 group-hover:text-orange-500 text-2xl"></i>
            </div>
            <h3 class="font-black text-slate-800 uppercase tracking-tighter text-xl">${brand}</h3>
            <p class="text-[10px] font-bold text-slate-400 mt-2 uppercase">Оригинальные детали</p>
        </div>
    `).join("");
}


window.onload = () => {
    updateHeaderCounts();
    updateUIForRole();
    
    // Рендерим популярные товары
    renderProductGrid("home-popular-grid", allProducts.slice(0, 4));
    
    // Рендерим бренды
    renderBrands(); 
    
    // Если мы на странице каталога, рендерим его
    if (document.getElementById("catalog-grid")) {
        renderCatalog();
    }
};
window.filterByBrand = function(brandName) {
    // 1. Переключаемся на страницу каталога
    changePage('catalog');
    
    // 2. Фильтруем товары (allProducts уже должен быть объявлен в начале файла)
    const filtered = allProducts.filter(p => p.brand.toLowerCase() === brandName.toLowerCase());
    
    // 3. Рисуем отфильтрованные товары в сетку каталога
    renderProductGrid("catalog-grid", filtered);
    
    // 4. Скроллим вверх
    window.scrollTo({ top: 0, behavior: "smooth" });
    
    showToast(`🔍 Запчасти для ${brandName}`);
};