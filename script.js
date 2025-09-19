// Основной JavaScript файл
class RosatomAIAgent {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'dashboard';
        this.chatMessages = [];
        this.isTyping = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuth();
        this.loadDashboardData();
    }

    setupEventListeners() {
        // Авторизация
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Выход
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }

        // Навигация
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Чат
        const messageInput = document.getElementById('messageInput');
        const sendMessage = document.getElementById('sendMessage');
        
        if (messageInput) {
            messageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendChatMessage();
                }
            });
        }

        if (sendMessage) {
            sendMessage.addEventListener('click', () => this.sendChatMessage());
        }

        // Быстрые действия в чате
        const quickBtns = document.querySelectorAll('.quick-btn');
        quickBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const message = e.target.getAttribute('data-message');
                if (message) {
                    this.sendQuickMessage(message);
                }
            });
        });
    }

    checkAuth() {
        const isLoggedIn = localStorage.getItem('rosatom_logged_in');
        if (isLoggedIn === 'true') {
            this.showApp();
        } else {
            this.showLogin();
        }
    }

    handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        // Простая проверка логина/пароля
        if (username === 'admin' && password === '123') {
            localStorage.setItem('rosatom_logged_in', 'true');
            localStorage.setItem('rosatom_user', JSON.stringify({
                username: 'admin',
                name: 'Администратор',
                role: 'Оператор'
            }));
            
            this.currentUser = { username: 'admin', name: 'Администратор', role: 'Оператор' };
            this.showApp();
            
            // Показываем уведомление об успешном входе
            this.showNotification('Добро пожаловать в систему!', 'success');
        } else {
            this.showNotification('Неверный логин или пароль', 'error');
        }
    }

    handleLogout() {
        localStorage.removeItem('rosatom_logged_in');
        localStorage.removeItem('rosatom_user');
        this.currentUser = null;
        this.showLogin();
        this.showNotification('Вы вышли из системы', 'info');
    }

    showLogin() {
        document.getElementById('loginPage').classList.remove('hidden');
        document.getElementById('app').classList.add('hidden');
    }

    showApp() {
        document.getElementById('loginPage').classList.add('hidden');
        document.getElementById('app').classList.remove('hidden');
        this.loadUserData();
    }

    loadUserData() {
        const userData = localStorage.getItem('rosatom_user');
        if (userData) {
            this.currentUser = JSON.parse(userData);
        }
    }

    handleNavigation(e) {
        e.preventDefault();
        
        const targetPage = e.currentTarget.getAttribute('data-page');
        if (targetPage) {
            this.navigateToPage(targetPage);
        }
    }

    navigateToPage(page) {
        // Обновляем активную навигацию
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-page="${page}"]`).classList.add('active');

        // Показываем нужную страницу
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });
        document.getElementById(page).classList.add('active');

        this.currentPage = page;

        // Загружаем данные для страницы
        if (page === 'chat') {
            this.loadChatData();
        } else if (page === 'tickets') {
            this.loadTicketsData();
        } else if (page === 'analytics') {
            this.loadAnalyticsData();
        }
    }

    loadDashboardData() {
        // Симуляция загрузки данных дашборда
        this.updateStats();
        this.createCharts();
    }

    updateStats() {
        // Обновляем статистику с анимацией
        const statValues = document.querySelectorAll('.stat-content h3');
        statValues.forEach((stat, index) => {
            const finalValue = stat.textContent;
            const numericValue = parseInt(finalValue.replace(/\D/g, ''));
            
            if (!isNaN(numericValue)) {
                this.animateNumber(stat, 0, numericValue, 1000, finalValue);
            }
        });
    }

    animateNumber(element, start, end, duration, suffix = '') {
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const current = Math.floor(start + (end - start) * progress);
            element.textContent = current + suffix;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    createCharts() {
        // Создаем простые графики с Canvas
        this.createCategoryChart();
        this.createResponseTimeChart();
    }

    createCategoryChart() {
        const canvas = document.getElementById('categoryChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const data = [
            { label: 'Техническая', value: 35, color: '#3b82f6' },
            { label: 'Документация', value: 25, color: '#10b981' },
            { label: 'Доступ', value: 20, color: '#f59e0b' },
            { label: 'Прочее', value: 20, color: '#ef4444' }
        ];

        this.drawPieChart(ctx, data, canvas.width, canvas.height);
    }

    createResponseTimeChart() {
        const canvas = document.getElementById('responseTimeChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const data = [2.1, 2.3, 2.0, 2.5, 2.2, 2.4, 2.3];
        
        this.drawLineChart(ctx, data, canvas.width, canvas.height);
    }

    drawPieChart(ctx, data, width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 20;

        let currentAngle = 0;
        const total = data.reduce((sum, item) => sum + item.value, 0);

        data.forEach(item => {
            const sliceAngle = (item.value / total) * 2 * Math.PI;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = item.color;
            ctx.fill();
            
            currentAngle += sliceAngle;
        });
    }

    drawLineChart(ctx, data, width, height) {
        const padding = 40;
        const chartWidth = width - 2 * padding;
        const chartHeight = height - 2 * padding;
        
        const maxValue = Math.max(...data);
        const minValue = Math.min(...data);
        const valueRange = maxValue - minValue;

        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;
        ctx.beginPath();

        data.forEach((value, index) => {
            const x = padding + (index / (data.length - 1)) * chartWidth;
            const y = padding + ((maxValue - value) / valueRange) * chartHeight;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();
    }

    loadChatData() {
        // Загружаем историю чата
        if (this.chatMessages.length === 0) {
            this.addChatMessage('ai', 'Привет! Я ИИ-агент техподдержки РОСАТОМ. Чем могу помочь?');
        }
    }

    sendChatMessage() {
        const input = document.getElementById('messageInput');
        const message = input.value.trim();
        
        if (message) {
            this.addChatMessage('user', message);
            input.value = '';
            
            // Симулируем ответ ИИ
            setTimeout(() => {
                this.simulateAIResponse(message);
            }, 1000);
        }
    }

    sendQuickMessage(message) {
        this.addChatMessage('user', message);
        
        setTimeout(() => {
            this.simulateAIResponse(message);
        }, 1000);
    }

    addChatMessage(sender, text) {
        const messagesContainer = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = sender === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
        
        const content = document.createElement('div');
        content.className = 'message-content';
        content.innerHTML = `
            <p>${text}</p>
            <span class="message-time">${new Date().toLocaleTimeString()}</span>
        `;
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        messagesContainer.appendChild(messageDiv);
        
        // Прокручиваем к последнему сообщению
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        this.chatMessages.push({ sender, text, time: new Date() });
    }

    simulateAIResponse(userMessage) {
        // Простая логика ответов ИИ
        const responses = {
            'проблема с доступом': 'Понимаю, у вас проблема с доступом. Давайте проверим несколько моментов:\n\n1. Проверьте правильность логина и пароля\n2. Убедитесь, что Caps Lock выключен\n3. Попробуйте очистить кэш браузера\n\nЕсли проблема не решается, создам тикет для технической поддержки.',
            'документация': 'Я помогу вам с документацией. У нас есть обширная база знаний:\n\n• Руководство пользователя\n• Техническая документация\n• Часто задаваемые вопросы\n• Видео-инструкции\n\nКакой именно раздел вас интересует?',
            'техподдержка': 'Служба технической поддержки готова помочь! Я могу:\n\n• Автоматически решить большинство вопросов\n• Создать тикет для оператора\n• Предоставить справочную информацию\n• Направить к нужному специалисту\n\nОпишите вашу проблему подробнее.',
            'default': 'Спасибо за обращение! Я проанализировал ваш запрос и готов помочь. Для более точного решения уточните, пожалуйста:\n\n• Какая именно проблема возникла?\n• Когда это произошло?\n• Какие действия вы уже предпринимали?\n\nИли воспользуйтесь быстрыми действиями ниже.'
        };

        const lowerMessage = userMessage.toLowerCase();
        let response = responses.default;

        for (const [key, value] of Object.entries(responses)) {
            if (lowerMessage.includes(key)) {
                response = value;
                break;
            }
        }

        this.addChatMessage('ai', response);
    }

    loadTicketsData() {
        // Загружаем данные тикетов
        console.log('Loading tickets data...');
    }

    loadAnalyticsData() {
        // Загружаем аналитические данные
        console.log('Loading analytics data...');
    }

    showNotification(message, type = 'info') {
        // Создаем уведомление
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;

        // Добавляем стили для уведомления
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            animation: slideIn 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        // Удаляем уведомление через 3 секунды
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Добавляем CSS для анимаций уведомлений
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Инициализируем приложение
document.addEventListener('DOMContentLoaded', () => {
    new RosatomAIAgent();
});

// Дополнительные утилиты
function formatTime(date) {
    return date.toLocaleTimeString('ru-RU', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

function formatDate(date) {
    return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// Экспорт для использования в других модулях
window.RosatomAIAgent = RosatomAIAgent;
