const KEYS = {
    USERS: 'korochki_users',
    REQUESTS: 'korochki_requests',
    REVIEWS: 'korochki_reviews',
    CURRENT_USER: 'korochki_current_user'
};

function initData() {
    if (!localStorage.getItem(KEYS.USERS)) {
        const users = [
            { login: 'user123', password: '123456', fullName: 'Анна Петрова', phone: '8(999)123-45-67', email: 'anna@test.ru' },
            { login: 'Admin', password: 'KorokNET', fullName: 'Администратор', phone: '8(999)000-00-00', email: 'admin@koroknet.ru' }
        ];
        localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    }

    if (!localStorage.getItem(KEYS.REQUESTS)) {
        const requests = [
            { id: 1, userLogin: 'user123', courseName: 'Python для начинающих', startDate: '2026-07-15', paymentMethod: 'Наличными', status: 'Новая', createdAt: '2026-06-20' },
            { id: 2, userLogin: 'user123', courseName: 'Веб-разработка на JavaScript', startDate: '2026-08-01', paymentMethod: 'Перевод по номеру телефона', status: 'Идет обучение', createdAt: '2026-06-25' },
            { id: 3, userLogin: 'user123', courseName: 'Базы данных SQL', startDate: '2026-05-01', paymentMethod: 'Наличными', status: 'Обучение завершено', createdAt: '2026-04-15' }
        ];
        localStorage.setItem(KEYS.REQUESTS, JSON.stringify(requests));
    }

    if (!localStorage.getItem(KEYS.REVIEWS)) {
        localStorage.setItem(KEYS.REVIEWS, JSON.stringify([]));
    }
}

function getUsers() { return JSON.parse(localStorage.getItem(KEYS.USERS)) || []; }
function saveUsers(u) { localStorage.setItem(KEYS.USERS, JSON.stringify(u)); }
function getRequests() { return JSON.parse(localStorage.getItem(KEYS.REQUESTS)) || []; }
function saveRequests(r) { localStorage.setItem(KEYS.REQUESTS, JSON.stringify(r)); }
function getReviews() { return JSON.parse(localStorage.getItem(KEYS.REVIEWS)) || []; }
function saveReviews(r) { localStorage.setItem(KEYS.REVIEWS, JSON.stringify(r)); }
function getCurrentUser() {
    const login = localStorage.getItem(KEYS.CURRENT_USER);
    if (!login) return null;
    return getUsers().find(u => u.login === login) || null;
}
function setCurrentUser(login) { localStorage.setItem(KEYS.CURRENT_USER, login); }
function clearCurrentUser() { localStorage.removeItem(KEYS.CURRENT_USER); }
function generateId() { return Date.now() + Math.floor(Math.random() * 1000); }

function showToast(msg, type = 'success') {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast ' + type + '-toast show';
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 3000);
}


function validLogin(s) { return /^[a-zA-Z0-9]{6,}$/.test(s); }
function validPassword(s) { return s.length >= 8; }
function validFullName(s) { return /^[А-ЯЁа-яё\s-]+$/.test(s.trim()) && s.trim().length > 0; }
function validPhone(s) { return /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/.test(s); }
function validEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s); }

// РЕГИСТРАЦИЯ
if (document.getElementById('registerForm')) {
    document.getElementById('registerForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const err = document.getElementById('regError');
        err.className = 'error';
        err.textContent = '';

        const login = document.getElementById('regLogin').value.trim();
        const password = document.getElementById('regPassword').value;
        const fullName = document.getElementById('regFullName').value.trim();
        const phone = document.getElementById('regPhone').value.trim();
        const email = document.getElementById('regEmail').value.trim();

        if (!validLogin(login)) { err.textContent = 'Логин: латиница+цифры, ≥6 символов.'; err.className = 'error show'; return; }
        if (!validPassword(password)) { err.textContent = 'Пароль: минимум 8 символов.'; err.className = 'error show'; return; }
        if (!validFullName(fullName)) { err.textContent = 'ФИО: только кириллица.'; err.className = 'error show'; return; }
        if (!validPhone(phone)) { err.textContent = 'Телефон в формате 8(999)123-45-67.'; err.className = 'error show'; return; }
        if (!validEmail(email)) { err.textContent = 'Некорректный email.'; err.className = 'error show'; return; }

        const users = getUsers();
        if (users.some(u => u.login === login)) {
            err.textContent = 'Логин уже занят.';
            err.className = 'error show';
            return;
        }

        users.push({ login, password, fullName, phone, email });
        saveUsers(users);
        showToast('Регистрация успешна!', 'success');
        setTimeout(() => window.location.href = 'login.html', 1000);
    });
}

// ВХОД 
if (document.getElementById('loginForm')) {

    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const err = document.getElementById('errorMessage');
        err.className = 'error';
        err.textContent = '';

        const login = document.getElementById('login').value.trim();
        const password = document.getElementById('password').value;

        const users = getUsers();
        const user = users.find(u => u.login === login && u.password === password);

        if (!user) {
            err.textContent = 'Неверный логин или пароль.';
            err.className = 'error show';
            return;
        }

        setCurrentUser(user.login);
        showToast('Добро пожаловать, ' + user.fullName, 'success');
        setTimeout(() => {
            window.location.href = user.login === 'Admin' ? 'admin.html' : 'dashboard.html';
        }, 500);
    });
}

// ЛИЧНЫЙ КАБИНЕТ 
if (document.getElementById('requestsList')) {
    const user = getCurrentUser();
    if (!user) { window.location.href = 'login.html'; }

    document.getElementById('userDisplay').textContent = user.fullName;

    function loadRequests() {
        const all = getRequests();
        const mine = all.filter(r => r.userLogin === user.login);
        const container = document.getElementById('requestsList');
        if (mine.length === 0) {
            container.innerHTML = '<p>У вас пока нет заявок. <a href="create-request.html">Создать</a></p>';
            return;
        }
        container.innerHTML = mine.map(r => `
            <div class="request-card">
                <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:5px;">
                    <h3>${r.courseName}</h3>
                    <span class="status status-${r.status === 'Новая' ? 'new' : r.status === 'Идет обучение' ? 'learning' : 'completed'}">${r.status}</span>
                </div>
                <div class="meta">${r.startDate} &nbsp;|&nbsp; ${r.paymentMethod} &nbsp;|&nbsp; ${r.createdAt}</div>
            </div>
        `).join('');
    }
    loadRequests();

    document.getElementById('logoutBtn').addEventListener('click', function() {
        clearCurrentUser();
        showToast('До свидания!', 'success');
        setTimeout(() => window.location.href = 'login.html', 500);
    });

    function loadReviews() {
        const list = document.getElementById('reviewList');
        const allReviews = getReviews();
        const myReviews = allReviews.filter(r => r.userLogin === user.login);
        if (myReviews.length === 0) {
            list.innerHTML = '<p style="color:#888; font-size:13px;">Вы ещё не оставили отзывов.</p>';
            return;
        }
        list.innerHTML = myReviews.map(r => `
            <div class="review-item">
                <div class="review-author">${r.fullName}</div>
                <p style="margin:2px 0;">${r.text}</p>
                <div class="review-date">${r.date}</div>
            </div>
        `).join('');
    }
    loadReviews();

    document.getElementById('reviewForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const text = document.getElementById('reviewText').value.trim();
        if (!text) { showToast('Напишите отзыв.', 'error'); return; }
        const reviews = getReviews();
        reviews.push({ userLogin: user.login, fullName: user.fullName, text, date: new Date().toISOString().slice(0,10) });
        saveReviews(reviews);
        document.getElementById('reviewText').value = '';
        showToast('Спасибо за отзыв!', 'success');
        loadReviews(); // Обновляем список только своих отзывов
    });
}

// СОЗДАНИЕ ЗАЯВКИ 
if (document.getElementById('requestForm')) {
    const user = getCurrentUser();
    if (!user) { 
        window.location.href = 'login.html';
    }

    const dateInput = document.getElementById('startDate');
    if (dateInput) {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        dateInput.value = d.toISOString().slice(0,10);
    }

    document.getElementById('requestForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const err = document.getElementById('requestError');
        err.className = 'error';
        err.textContent = '';

        const course = document.getElementById('courseName').value.trim();
        const date = document.getElementById('startDate').value;
        const payment = document.querySelector('input[name="payment"]:checked').value;

        if (!course) { err.textContent = '❌ Введите название курса.'; err.className = 'error show'; return; }
        if (!date) { err.textContent = '❌ Выберите дату.'; err.className = 'error show'; return; }

        const requests = getRequests();
        requests.push({
            id: generateId(),
            userLogin: user.login,
            courseName: course,
            startDate: date,
            paymentMethod: payment,
            status: 'Новая',
            createdAt: new Date().toISOString().slice(0,10)
        });
        saveRequests(requests);
        showToast('Заявка создана!', 'success');
        setTimeout(() => window.location.href = 'dashboard.html', 800);
    });
}

// АДМИН-ПАНЕЛЬ 
if (document.getElementById('adminRequestsList')) {
    const user = getCurrentUser();
    if (!user || user.login !== 'Admin') { window.location.href = 'login.html'; }

    function loadAdmin() {
        const all = getRequests();
        const container = document.getElementById('adminRequestsList');

        // Статистика
        const stats = {
            total: all.length,
            new: all.filter(r => r.status === 'Новая').length,
            learning: all.filter(r => r.status === 'Идет обучение').length,
            completed: all.filter(r => r.status === 'Обучение завершено').length
        };
        document.getElementById('statTotal').textContent = stats.total;
        document.getElementById('statNew').textContent = stats.new;
        document.getElementById('statLearning').textContent = stats.learning;
        document.getElementById('statCompleted').textContent = stats.completed;

        if (all.length === 0) {
            container.innerHTML = '<p>Нет заявок.</p>';
            return;
        }

        container.innerHTML = all.map(r => `
            <div class="request-card" data-id="${r.id}">
                <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:5px;">
                    <h3>${r.courseName}</h3>
                    <span class="status status-${r.status === 'Новая' ? 'new' : r.status === 'Идет обучение' ? 'learning' : 'completed'}">${r.status}</span>
                </div>
                <div class="meta">${r.userLogin} &nbsp;|&nbsp; ${r.startDate} &nbsp;|&nbsp; ${r.paymentMethod}</div>
                <div class="actions">
                    ${r.status !== 'Идет обучение' ? `<button class="btn btn-sm btn-secondary" onclick="changeStatus(${r.id}, 'Идет обучение')">Начать</button>` : ''}
                    ${r.status !== 'Обучение завершено' ? `<button class="btn btn-sm btn-success" onclick="changeStatus(${r.id}, 'Обучение завершено')">Завершить</button>` : ''}
                </div>
            </div>
        `).join('');

        
        const reviews = getReviews();
        const reviewContainer = document.getElementById('adminReviewsList');
        if (reviews.length === 0) {
            reviewContainer.innerHTML = '<p>Нет отзывов.</p>';
        } else {
            reviewContainer.innerHTML = reviews.map(r => `
                <div class="review-item">
                    <div class="review-author">${r.fullName}</div>
                    <p>${r.text}</p>
                    <div class="review-date">${r.date}</div>
                </div>
            `).join('');
        }
    }

    window.changeStatus = function(id, newStatus) {
        const requests = getRequests();
        const req = requests.find(r => r.id === id);
        if (req) {
            req.status = newStatus;
            saveRequests(requests);
            showToast('Статус изменён', 'success');
            loadAdmin();
        }
    };

    loadAdmin();

    document.getElementById('adminLogoutBtn').addEventListener('click', function() {
        clearCurrentUser();
        showToast('До свидания!', 'success');
        setTimeout(() => window.location.href = 'login.html', 500);
    });
}


initData();


(function initSlider() {
    var track = document.getElementById('sliderTrack');
    var dots = document.querySelectorAll('.slider-dot');
    var prevBtn = document.getElementById('sliderPrev');
    var nextBtn = document.getElementById('sliderNext');
    if (!track || !dots.length) return;

    var current = 0;
    var total = dots.length;
    var interval;

    function goTo(index) {
        if (index < 0) index = total - 1;
        if (index >= total) index = 0;
        current = index;
        track.style.transform = 'translateX(-' + (current * 100) + '%)';
        dots.forEach(function(d, i) {
            d.classList.toggle('active', i === current);
        });
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    // Кнопки
    if (prevBtn) prevBtn.addEventListener('click', function() {
        clearInterval(interval);
        prev();
        interval = setInterval(next, 4000);
    });
    if (nextBtn) nextBtn.addEventListener('click', function() {
        clearInterval(interval);
        next();
        interval = setInterval(next, 4000);
    });

    // Точки
    dots.forEach(function(dot, i) {
        dot.addEventListener('click', function() {
            clearInterval(interval);
            goTo(i);
            interval = setInterval(next, 4000);
        });
    });

    // Автоматическая смена
    interval = setInterval(next, 4000);


    var container = document.querySelector('.slider-container');
    if (container) {
        container.addEventListener('mouseenter', function() { clearInterval(interval); });
        container.addEventListener('mouseleave', function() {
            interval = setInterval(next, 4000);
        });
    }
})();

document.querySelectorAll('#logoutBtnNav, #adminLogoutBtnNav').forEach(btn => {
    if (btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            clearCurrentUser();
            showToast('До свидания!', 'success');
            setTimeout(() => window.location.href = 'login.html', 500);
        });
    }
});

const oldLogout = document.getElementById('logoutBtn');
if (oldLogout) {
    oldLogout.addEventListener('click', function() {
        clearCurrentUser();
        showToast('До свидания!', 'success');
        setTimeout(() => window.location.href = 'login.html', 500);
    });
}
const oldAdminLogout = document.getElementById('adminLogoutBtn');
if (oldAdminLogout) {
    oldAdminLogout.addEventListener('click', function() {
        clearCurrentUser();
        showToast('До свидания!', 'success');
        setTimeout(() => window.location.href = 'login.html', 500);
    });
}