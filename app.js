const tg = window.Telegram.WebApp;
tg.ready();
tg.expand();

tg.setHeaderColor('#000000');
tg.setBackgroundColor('#000000');

function refreshIcons() {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    } else {
        setTimeout(refreshIcons, 50);
    }
}

document.addEventListener('DOMContentLoaded', refreshIcons);
refreshIcons();

// ИНТЕГРАЦИЯ С ТГ ДАННЫМИ
if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
    const user = tg.initDataUnsafe.user;
    document.getElementById('user-name').innerText = user.first_name;
    if (user.is_premium) {
        document.getElementById('user-status').innerText = '🔥 PREMIUM';
        document.getElementById('user-status').style.color = '#af52de';
    }
}

let isHapticEnabled = true;

function triggerVibration() {
    if (isHapticEnabled && tg.HapticFeedback) {
        tg.HapticFeedback.impactOccurred('light');
    }
}

// НАВИГАЦИЯ + УПРАВЛЕНИЕ iOS ИНДИКАТОРОМ СТРАНИЦ
const navItems = document.querySelectorAll('.nav-item');
const screens = document.querySelectorAll('.content-screen');
const indicator = document.getElementById('page-indicator');

navItems.forEach((item, index) => {
    item.addEventListener('click', () => {
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        const targetTab = item.getAttribute('data-tab');
        screens.forEach(screen => {
            screen.classList.remove('active');
            if (screen.id === `screen-${targetTab}`) {
                screen.classList.add('active');
            }
        });

        // Смещаем индикатор страниц (0% для Главной, 100% для Плагинов, 200% для Настроек)
        if (indicator) {
            indicator.style.transform = `translateX(${index * 100}%)`;
        }

        triggerVibration();
        refreshIcons();
    });
});

// FAQ
const faqQuestions = document.querySelectorAll('.faq-question');
faqQuestions.forEach(q => {
    q.addEventListener('click', () => {
        const item = q.parentElement;
        const answer = item.querySelector('.faq-answer');
        
        triggerVibration();

        if (item.classList.contains('open')) {
            answer.style.maxHeight = '0px';
            item.classList.remove('open');
        } else {
            item.classList.add('open');
            answer.style.maxHeight = answer.scrollHeight + 'px';
        }
    });
});

// ПОИСК ПЛАГИНОВ
const searchInput = document.getElementById('plugin-search');
const pluginItems = document.querySelectorAll('.plugin-item');

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const value = e.target.value.toLowerCase().trim();
        pluginItems.forEach(item => {
            const searchName = item.getAttribute('data-name');
            if (searchName.includes(value)) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    });
}

// НАСТРОЙКИ (ИСПРАВЛЕННЫЙ ФИДБЭК)
const hapticToggle = document.getElementById('toggle-haptic');
if (hapticToggle) {
    hapticToggle.addEventListener('change', (e) => {
        isHapticEnabled = e.target.checked;
        if (isHapticEnabled && tg.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred('success');
        }
    });
}

const notifToggle = document.getElementById('toggle-notifications');
if (notifToggle) {
    notifToggle.addEventListener('change', (e) => {
        triggerVibration();
        tg.showPopup({
            title: 'Уведомления',
            message: e.target.checked ? 'Уведомления успешно включены!' : 'Уведомления отключены.',
            buttons: [{type: 'ok'}]
        });
    });
}

const cacheBtn = document.getElementById('btn-clear-cache');
if (cacheBtn) {
    cacheBtn.addEventListener('click', () => {
        triggerVibration();
        document.getElementById('cache-status').innerText = 'Занято кэшем: 0 MB';
        tg.showPopup({
            title: 'Кэш очищен',
            message: 'Внутренний кэш плагинов успешно сброшен.',
            buttons: [{type: 'ok'}]
        });
    });
}