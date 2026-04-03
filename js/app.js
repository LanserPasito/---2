/**
 * AUTO PRO — ENTRY POINT (app.js)
 * Инициализация приложения, глобальные слушатели и поиск.
 */

const App = {
    // Настройки приложения
    config: {
        currency: "₽",
        searchMinLength: 2
    },

    // Запуск при загрузке страницы
    init() {
        console.log("🚀 AutoPro Engine запущен...");
        this.bindEvents();
        this.renderInitialData();
    },

    // Глобальные обработчики событий
    bindEvents() {
        // Слушатель для строки поиска (если она есть в HTML)
        const searchInput = document.getElementById("global-search");
        if (searchInput) {
            searchInput.addEventListener("input", (e) => this.handleSearch(e.target.value));
        }

        // Закрытие модалок по кнопке Esc
        window.addEventListener("keydown", (e) => {
            if (e.key === "Escape") hideDetailModal();
        });
    },

    // Первичная отрисовка данных
    renderInitialData() {
        // Проверяем счетчики из LocalStorage
        if (typeof updateHeaderCounts === "function") {
            updateHeaderCounts();
        }
    },

    // Логика живого поиска
    handleSearch(query) {
        const term = query.toLowerCase().trim();
        
        if (term.length < this.config.searchMinLength) {
            // Если поиск пустой, возвращаем обычный каталог
            if (currentPage === "catalog") renderCatalog();
            return;
        }

        const results = SHOP_DATA.products.filter(product => 
            product.name.toLowerCase().includes(term) || 
            product.brand.toLowerCase().includes(term) ||
            product.category.toLowerCase().includes(term)
        );

        // Переключаем на страницу каталога для отображения результатов
        if (typeof changePage === "function") {
            // Чтобы не прыгать по страницам, если пользователь просто печатает, 
            // проверяем, не в каталоге ли мы уже
            const catalogPage = document.getElementById("page-catalog");
            if (catalogPage && catalogPage.classList.contains("hidden")) {
                changePage('catalog');
            }
        }

        // Рендерим результаты в сетку каталога
        if (typeof renderProductGrid === "function") {
            renderProductGrid("catalog-grid", results);
        }
    }
};

// Запуск приложения
document.addEventListener("DOMContentLoaded", () => App.init());