// Глобальный массив для хранения данных
let allItems = [];
async function loadItems() {
    try {
        const response = await fetch('/api/items');
        allItems = await response.json();
        renderItems(allItems);
    } catch (error) {
        console.error('Ошибка при загрузке:', error);
    }
}

// 2. Отрисовка карточек
function renderItems(itemsToRender) {
    const grid = document.getElementById('items-grid');
    if (!grid) return;
    grid.innerHTML = ''; // Очищаем сетку

    if (itemsToRender.length === 0) {
        grid.innerHTML = '<p class="empty-msg">Ничего не найдено 😔</p>';
        return;
    }

    // Запасная картинка, если основная не загрузится или не указана
    const fallbackImage = 'https://placehold.co';

    itemsToRender.forEach(item => {
        const imageSrc = item.image_url && item.image_url.trim() !== '' ? item.image_url : fallbackImage;

        const cardHTML = `
            <a href="/item/${item.id}" class="card" style="text-decoration:none; color:inherit;">
                <img src="${imageSrc}" 
                     alt="${item.title}" 
                     referrerpolicy="no-referrer"
                     onerror="this.onerror=null; this.src='${fallbackImage}';">
                <div class="card-content">
                    <h3 class="card-title">${item.title}</h3>
                    <p class="card-meta">${item.year} • ${item.genre}</p>
                    <p class="card-meta-desc">${item.description}</p>
                </div>
            </a> 
        `;
        grid.innerHTML += cardHTML;
    });

    // Возвращаем анимацию появления
    const newCards = grid.querySelectorAll('.card');
    newCards.forEach((card, index) => {
        setTimeout(() => card.classList.add('visible'), index * 100);
    });
}
// Возвращаем анимацию появления
const newCards = grid.querySelectorAll('.card');
newCards.forEach((card, index) => {
    setTimeout(() => card.classList.add('visible'), index * 100);
});



// 3. Фильтрация и поиск
function filterItems() {
    const searchInput = document.getElementById('search');
    const genreSelect = document.getElementById('filter');
    if (!searchInput || !genreSelect) return;

    const query = searchInput.value.toLowerCase().trim();
    const genre = genreSelect.value;

    const filtered = allItems.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(query);

        // Разбиваем жанры по запятой для точного поиска
        const itemGenres = item.genre ? item.genre.split(',').map(g => g.toLowerCase().trim()) : [];
        const matchesGenre = genre === '' || itemGenres.includes(genre.toLowerCase().trim());

        return matchesSearch && matchesGenre;
    });

    renderItems(filtered);
}

// 4. Запуск при загрузке страницы
document.addEventListener('DOMContentLoaded', function () {
    loadItems();
    const searchInput = document.getElementById('search');
    if (searchInput) {
        searchInput.addEventListener('input', filterItems);
    }


    const genreSelect = document.getElementById('filter');
    if (genreSelect) {
        genreSelect.addEventListener('change', filterItems);
    }
});
// Добавление картинок
const genreImages = {
    'экшен': '/static/images/action.jpg',
    'стратегии': '/static/images/strategy.jpg',
    'песочница': '/static/images/pesochnisa.jpg',
    'симулятор': '/static/images/simulator.jpg',
    
};

const defaultImage = '/static/images/default.jpg';

function getGenreImage(genreText) {
    if (!genreText) return defaultImage;
    const firstGenre = genreText.split(',')[0].toLowerCase().trim();
    return genreImages[firstGenre] || defaultImage;
}
if (
    imageUrlInput.value &&
    !/^(https?:\/\/|\/static\/)/.test(imageUrlInput.value.trim())
) {
    showError(imageUrlInput, 'Ссылка должна начинаться с http://, https:// или /static/');
    isValid = false;
}

// 1. Функция показа ошибки в текстовом поле span
function showError(fieldElement, message) {
    const parent = fieldElement.parentElement;
    const errorSpan = parent.querySelector('.error-message');

    if (errorSpan) {
        errorSpan.textContent = message;
        errorSpan.classList.add('visible');
    }
}

// 2. Функция показа очистки текстового поля
function clearErrors() {
    document.querySelectorAll('.error-message').forEach(span => {
        span.textContent = '';
        span.classList.remove('visible');
    });
}

// 3. Получение данных с формы, обработка ошибок ввода
const form = document.getElementById('add-form');

// Проверяем, существует ли форма (чтобы не было ошибок на других страницах, где формы нет)
if (form) {
    // Вешаем слушатель на событие отправки
    form.addEventListener('submit', function (event) {
        // Отменяем стандартное поведение браузера (мгновенную перезагрузку)
        event.preventDefault();

        // Очищаем старые ошибки перед новой проверкой
        clearErrors();

        // Получаем значения полей
        const titleInput = document.getElementById('title');
        const yearInput = document.getElementById('year');
        const genreInput = document.getElementById('genre');
        const imageUrlInput = document.getElementById('image_url');
        const descriptionInput = document.getElementById('description');

        let isValid = true; // Флаг: считаем, что форма валидна, пока не найдена ошибка

        // --- ПРОВЕРКИ ---

        if (titleInput.value.trim().length < 3) {
            showError(titleInput, 'Название должно содержать минимум 3 символа');
            isValid = false;
        }

        // Проверка года: ровно 4 цифры (используются регулярные выражения)
        if (!/^\d{4}$/.test(yearInput.value) || Number(yearInput.value) < 1950 || Number(yearInput.value) > 2027) {
            showError(yearInput, 'Год должен состоять ровно из 4 цифр (от 1950 до 2027)');
            isValid = false;
        }

        if (!genreInput.value) {
            showError(genreInput, 'Выберите жанр из списка');
            isValid = false;
        }

        if (imageUrlInput.value && !/^https?:\/\//.test(imageUrlInput.value)) {
            showError(imageUrlInput, 'Ссылка должна начинаться с http:// или https://');
            isValid = false;
        }

        if (descriptionInput.value.trim().length < 20) {
            showError(descriptionInput, 'Описание должно содержать минимум 20 символов');
            isValid = false;
        }

        // 4. Если все проверки пройдены — реально отправляем форму на сервер
        if (isValid) {
            console.log('Форма валидна, данные готовы к отправке на сервер');
            form.submit(); // Этот метод отправляет форму, НЕ вызывая текущий обработчик submit снова
        }
    });
}
