class TravelApp {
    constructor() {
        this.currentTours = [];
        this.isLoading = false;
        this.observers = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadFeaturedTours();
        this.displayBenefits();
        this.initScrollAnimations();
        this.setupErrorHandling();
        this.setupPerformanceMonitoring();
    }

    setupEventListeners() {
        document.addEventListener('error', (e) => {
            if (e.target.tagName === 'IMG') {
                this.handleImageError(e.target);
            }
        }, true);

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.refreshDataIfNeeded();
            }
        });

        window.addEventListener('online', () => this.handleOnlineStatus());
        window.addEventListener('offline', () => this.handleOfflineStatus());
    }

    async loadFeaturedTours() {
        if (this.isLoading) return;

        try {
            this.isLoading = true;
            this.showLoadingState('featuredTours');

            const tours = travelDB.getFeaturedTours();
            this.currentTours = tours;
            
            await this.displayFeaturedTours(tours);
            this.notifyObservers('toursLoaded', tours);

        } catch (error) {
            console.error('Помилка завантаження турів:', error);
            this.showErrorState('featuredTours', 'Не вдалося завантажити тури');
            this.notifyObservers('toursLoadError', error);
        } finally {
            this.isLoading = false;
            this.hideLoadingState('featuredTours');
        }
    }

    async displayFeaturedTours(tours = null) {
        const featuredToursContainer = document.getElementById('featuredTours');
        if (!featuredToursContainer) return;

        const toursToDisplay = tours || this.currentTours;

        try {
            if (!toursToDisplay || toursToDisplay.length === 0) {
                featuredToursContainer.innerHTML = this.createEmptyState(
                    '🏔️',
                    'Наразі немає популярних турів',
                    'Перевірте пізніше або зверніться до менеджера'
                );
                return;
            }

            featuredToursContainer.innerHTML = toursToDisplay.map(tour => 
                this.createTourCard(tour)
            ).join('');
            this.initTourCardAnimations();

        } catch (error) {
            console.error('Помилка відображення турів:', error);
            featuredToursContainer.innerHTML = this.createErrorState(
                'Помилка завантаження турів'
            );
        }
    }

    createTourCard(tour) {
        const isLowAvailability = tour.availableSpots < 3;
        const isNew = this.isNewTour(tour);
        
        return `
            <div class="tour-card" data-tour-id="${tour.id}" data-category="${tour.category || 'general'}">
                <div class="tour-image">
                    <img src="${this.getOptimizedImageUrl(tour.image)}" 
                         alt="${this.escapeHtml(tour.title)}" 
                         loading="lazy"
                         onerror="travelApp.handleImageError(this)">
                    ${isNew ? '<div class="tour-badge tour-badge-new">Новинка</div>' : ''}
                    ${isLowAvailability ? '<div class="tour-badge tour-badge-warning">Майже немає</div>' : ''}
                    <div class="tour-type">${this.getTransportIcon(tour.transport)} ${tour.transport}</div>
                </div>
                <div class="tour-info">
                    <h3>${this.escapeHtml(tour.title)}</h3>
                    <p class="tour-description">${this.escapeHtml(tour.description)}</p>
                    
                    <div class="tour-price-section">
                        <div class="tour-price">${tour.price.toLocaleString('uk-UA')} грн</div>
                        <div class="tour-price-note">за особу</div>
                    </div>
                    
                    <div class="tour-details">
                        <span class="tour-detail-item">
                            <i>🕒</i>
                            ${tour.duration}
                        </span>
                        <span class="tour-detail-item">
                            <i>📍</i>
                            ${this.escapeHtml(tour.location)}
                        </span>
                        <span class="tour-detail-item ${isLowAvailability ? 'text-warning' : ''}">
                            <i>👥</i>
                            ${tour.availableSpots} місць
                        </span>
                    </div>
                    
                    <div class="tour-actions">
                        <button class="btn-secondary" onclick="travelApp.viewTourDetails(${tour.id})">
                            <i>👁️</i> Деталі
                        </button>
                        <button class="btn-primary book-button" 
                                onclick="travelApp.bookTour(${tour.id})"
                                ${tour.availableSpots === 0 ? 'disabled' : ''}>
                            <i>🎫</i> ${tour.availableSpots === 0 ? 'Немає місць' : 'Забронювати'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    createEmptyState(icon, title, description) {
        return `
            <div class="empty-state">
                <div class="empty-state-icon">${icon}</div>
                <h3 class="empty-state-title">${title}</h3>
                <p class="empty-state-description">${description}</p>
                <button class="btn-primary" onclick="travelApp.loadFeaturedTours()">
                    <i>🔄</i> Спробувати ще раз
                </button>
            </div>
        `;
    }

    createErrorState(message) {
        return `
            <div class="error-state">
                <div class="error-state-icon">❌</div>
                <h3 class="error-state-title">Помилка</h3>
                <p class="error-state-description">${message}</p>
                <button class="btn-primary" onclick="travelApp.loadFeaturedTours()">
                    <i>🔄</i> Спробувати ще раз
                </button>
            </div>
        `;
    }

    displayBenefits() {
        const benefitsContainer = document.getElementById('benefits');
        if (!benefitsContainer) return;

        const benefits = [
            {
                icon: '🏆',
                title: 'Професійні гіди',
                description: 'Досвідчені гіди з ліцензіями та знанням місцевих особливостей'
            },
            {
                icon: '💰',
                title: 'Найкращі ціни',
                description: 'Гарантуємо найнижчі ціни на ринку завдяки прямим контрактам'
            },
            {
                icon: '🛡️',
                title: 'Безпека',
                description: 'Повне страхування та підтримка 24/7 протягом усієї подорожі'
            },
            {
                icon: '⭐',
                title: 'Відгуки',
                description: 'Понад 5000 задоволених клієнтів та 98% позитивних відгуків'
            },
            {
                icon: '🚀',
                title: 'Швидке бронювання',
                description: 'Миттєве підтвердження бронювання онлайн'
            },
            {
                icon: '🌍',
                title: 'Глобальне покриття',
                description: 'Тури в 50+ країнах світу'
            }
        ];

        benefitsContainer.innerHTML = benefits.map((benefit, index) => `
            <div class="benefit-card" data-aos="fade-up" data-aos-delay="${index * 100}">
                <div class="benefit-icon">${benefit.icon}</div>
                <h3>${benefit.title}</h3>
                <p>${benefit.description}</p>
            </div>
        `).join('');
    }

    bookTour(tourId) {
        try {
            const tour = travelDB.getTourById(tourId);
            if (!tour) {
                this.showMessage('Тур не знайдено', 'error');
                return;
            }

            if (tour.availableSpots === 0) {
                this.showMessage('На жаль, вільних місць не залишилось', 'warning');
                return;
            }
            this.animateButton(`[data-tour-id="${tourId}"] .book-button`);
            
            setTimeout(() => {
                window.location.href = `booking.html?tourId=${tourId}`;
            }, 500);

        } catch (error) {
            console.error('Помилка бронювання:', error);
            this.showMessage('Помилка при переході до бронювання', 'error');
        }
    }

    viewTourDetails(tourId) {
        const tour = travelDB.getTourById(tourId);
        if (tour) {
            alert(`
Деталі туру: ${tour.title}

📖 Опис: ${tour.description}
💰 Ціна: ${tour.price.toLocaleString()} грн
🕒 Тривалість: ${tour.duration}
📍 Локація: ${tour.location}
👥 Вільних місць: ${tour.availableSpots}
🚗 Транспорт: ${tour.transport}
            `);
        }
    }
    getTransportIcon(transport) {
        const icons = {
            'літак': '✈️',
            'поїзд': '🚆',
            'автобус': '🚌',
            'автомобіль': '🚗',
            'корабель': '🚢'
        };
        return icons[transport] || '🚗';
    }

    escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    getOptimizedImageUrl(url) {
        if (!url || url.includes('unsplash.com')) {
            return url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop';
        }
        return url;
    }

    handleImageError(imgElement) {
        imgElement.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop';
        imgElement.alt = 'Зображення туру';
        imgElement.classList.add('image-fallback');
    }

    isNewTour(tour) {
        const oneWeekAgo = new Date().getTime() - (7 * 24 * 60 * 60 * 1000);
        return tour.createdAt && tour.createdAt > oneWeekAgo;
    }

    animateButton(selector) {
        const button = document.querySelector(selector);
        if (button) {
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = 'scale(1)';
            }, 150);
        }
    }

    showLoadingState(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.classList.add('loading');
        }
    }

    hideLoadingState(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.classList.remove('loading');
        }
    }

    showErrorState(elementId, message) {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = this.createErrorState(message);
        }
    }

    showMessage(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️'}</span>
                <span class="notification-text">${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    initScrollAnimations() {
        if (typeof AOS !== 'undefined') {
            AOS.init({
                duration: 800,
                once: true,
                offset: 100
            });
        } else {
            this.initFallbackAnimations();
        }
    }

    initFallbackAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        document.querySelectorAll('.benefit-card, .tour-card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }

    initTourCardAnimations() {
        document.querySelectorAll('.tour-card').forEach(card => {
            card.addEventListener('mouseenter', this.handleCardHover);
            card.addEventListener('mouseleave', this.handleCardLeave);
        });
    }

    handleCardHover(e) {
        const card = e.currentTarget;
        card.style.transform = 'translateY(-10px)';
    }

    handleCardLeave(e) {
        const card = e.currentTarget;
        card.style.transform = 'translateY(0)';
    }

    setupErrorHandling() {
        window.addEventListener('error', (e) => {
            console.error('Глобальна помилка:', e.error);
            this.logError(e.error);
        });

        window.addEventListener('unhandledrejection', (e) => {
            console.error('Необроблена проміс-помилка:', e.reason);
            this.logError(e.reason);
            e.preventDefault();
        });
    }

    logError(error) {
        console.error('Логування помилки:', error);
    }

    setupPerformanceMonitoring() {
        if ('performance' in window) {
            window.addEventListener('load', () => {
                const perfData = performance.timing;
                const loadTime = perfData.loadEventEnd - perfData.navigationStart;
                console.log(`Час завантаження сторінки: ${loadTime}ms`);
            });
        }
    }

    refreshDataIfNeeded() {
        const lastUpdate = parseInt(sessionStorage.getItem('lastToursUpdate') || '0');
        const currentTime = new Date().getTime();
        
        if (currentTime - lastUpdate > 5 * 60 * 1000) { 
            this.loadFeaturedTours();
            sessionStorage.setItem('lastToursUpdate', currentTime.toString());
        }
    }

    handleOnlineStatus() {
        this.showMessage('Зʼєднання відновлено', 'success');
        this.loadFeaturedTours();
    }

    handleOfflineStatus() {
        this.showMessage('Втрачено зʼєднання з інтернетом', 'warning');
    }

    addObserver(observer) {
        this.observers.push(observer);
    }

    removeObserver(observer) {
        this.observers = this.observers.filter(obs => obs !== observer);
    }

    notifyObservers(event, data) {
        this.observers.forEach(observer => {
            if (typeof observer === 'function') {
                observer(event, data);
            }
        });
    }

    searchTours(query) {
        const filteredTours = this.currentTours.filter(tour =>
            tour.title.toLowerCase().includes(query.toLowerCase()) ||
            tour.location.toLowerCase().includes(query.toLowerCase()) ||
            tour.description.toLowerCase().includes(query.toLowerCase())
        );
        
        this.displayFeaturedTours(filteredTours);
    }

    filterToursByPrice(minPrice, maxPrice) {
        const filteredTours = this.currentTours.filter(tour =>
            tour.price >= minPrice && tour.price <= maxPrice
        );
        
        this.displayFeaturedTours(filteredTours);
    }
}
const travelApp = new TravelApp();

function bookTour(tourId) {
    travelApp.bookTour(tourId);
}

function getTransportIcon(transport) {
    return travelApp.getTransportIcon(transport);
}

document.addEventListener('DOMContentLoaded', function() {

});