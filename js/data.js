/**
 * AUTO PRO — БАЗА ДАННЫХ ТОВАРОВ (v2.0)
 * Этот файл содержит все характеристики товаров и настройки брендов.
 */

const SHOP_DATA = {
    // Список доступных брендов для фильтрации и отображения
    brands: [
        "Bosch", "Mobil", "KYB", "NGK", "Brembo", "Varta", 
        "Shell", "Hella", "TRW", "Mann-Filter", "Gates", 
        "Lemförder", "Denso", "Eibach", "Goodridge", "Valeo", 
        "SKF", "ATE", "Nissens", "Wahler", "Febi", "Purflux", 
        "Iwis", "Exide", "Moog", "Ferodo"
    ],
    
    // Категории товаров (для будущих фильтров)
    categories: {
        brakes: "Тормозная система",
        oil: "Масла и фильтры",
        suspension: "Подвеска",
        engine: "Двигатель",
        electrical: "Электрика"
    },

    // Твой полный список из 30 товаров
    products: [
        {
            id: 1,
            name: "Тормозные колодки Bosch передние",
            price: 3490,
            category: "brakes",
            brand: "Bosch",
            rating: 4.9,
            stock: true,
            image: "/img/1.webp",
        },
        {
            id: 2,
            name: "Моторное масло Mobil 1 5W-30 4л",
            price: 1890,
            category: "oil",
            brand: "Mobil",
            rating: 5,
            stock: true,
            image: "/img/2.webp",
        },
        {
            id: 3,
            name: "Амортизатор KYB задний",
            price: 4590,
            category: "suspension",
            brand: "KYB",
            rating: 4.8,
            stock: false,
            image: "/img/3.webp",
        },
        {
            id: 4,
            name: "Свечи зажигания NGK (4 шт)",
            price: 1290,
            category: "engine",
            brand: "NGK",
            rating: 4.7,
            stock: true,
            image: "/img/4.webp",
        },
        {
            id: 5,
            name: "Диск тормозной Brembo 320мм",
            price: 3190,
            category: "brakes",
            brand: "Brembo",
            rating: 5,
            stock: true,
            image: "/img/5.webp",
        },
        {
            id: 6,
            name: "Фильтр воздушный Mann-Filter",
            price: 890,
            category: "oil",
            brand: "Mann-Filter",
            rating: 4.9,
            stock: true,
            image: "/img/6.webp",
        },
        {
            id: 7,
            name: "Ремень ГРМ Gates комплект",
            price: 2490,
            category: "engine",
            brand: "Gates",
            rating: 4.6,
            stock: true,
            image: "/img/7.webp",
        },
        {
            id: 8,
            name: "Аккумулятор Varta 60Ah",
            price: 5990,
            category: "electrical",
            brand: "Varta",
            rating: 5,
            stock: true,
            image: "/img/8.webp",
        },
    ]
};