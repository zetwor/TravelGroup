class AdminPanel {
    constructor() {
        this.currentTab = 'bookings';
        this.isLoading = false;
        this.init();
    }

    init() {
        if (!authService.requireAuth()) return;
        
        this.displayStats();
        this.displayTours();
        this.displayBookings();
        this.setupEventListeners();
        this.setupTabs();
        this.setupSearch();
        this.setupRealTimeUpdates();
    }

    async displayStats() {
        try {
            this.showLoading('stats');
            const tours = travelDB.getAllTours();
            const bookings = travelDB.getAllBookings();
            const pendingBookings = bookings.filter(b => b.status === 'pending');
            const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
            const revenue = bookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
            this.animateValue('totalTours', 0, tours.length, 1000);
            this.animateValue('totalBookings', 0, bookings.length, 1000);
            this.animateValue('pendingBookings', 0, pendingBookings.length, 1000);
            this.animateValue('revenue', 0, revenue, 1000);
            
        } catch (error) {
            this.showMessage('Помилка завантаження статистики', 'error');
        } finally {
            this.hideLoading('stats');
        }
    }

    animateValue(elementId, start, end, duration) {
        const element = document.getElementById(elementId);
        if (!element) return;

        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const value = Math.floor(progress * (end - start) + start);
            element.textContent = elementId === 'revenue' ? `${value} грн` : value;
            
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    displayTours() {
        const tours = travelDB.getAllTours();
        const toursContainer = document.getElementById('adminTours');
        
        if (!toursContainer) return;

        if (tours.length === 0) {
            toursContainer.innerHTML = `
                <div class="empty-state">
                    <i>🏔️</i>
                    <p>Тури відсутні</p>
                    <p>Створіть перший тур для початку роботи</p>
                    <button onclick="adminPanel.showTourModal()" class="btn-add">
                        <i>➕</i> Додати тур
                    </button>
                </div>
            `;
            return;
        }

        toursContainer.innerHTML = tours.map(tour => `
            <div class="admin-item" data-tour-id="${tour.id}">
                <div class="item-info">
                    <div class="item-header">
                        <h4>${this.escapeHtml(tour.title)}</h4>
                        <span class="badge ${tour.featured ? 'badge-featured' : 'badge-standard'}">
                            ${tour.featured ? 'Рекомендований' : 'Стандартний'}
                        </span>
                    </div>
                    <p><strong>📍 Локація:</strong> ${this.escapeHtml(tour.location)}</p>
                    <p><strong>⏱️ Тривалість:</strong> ${this.escapeHtml(tour.duration)}</p>
                    <p><strong>💵 Ціна:</strong> ${tour.price} грн</p>
                    <p><strong>🎫 Вільних місць:</strong> 
                        <span class="${tour.availableSpots < 5 ? 'text-warning' : ''}">
                            ${tour.availableSpots}
                        </span>
                    </p>
                    <p class="tour-description">${this.escapeHtml(tour.description)}</p>
                </div>
                <div class="item-meta">
                    <div class="status-badge status-${tour.availableSpots > 0 ? 'active' : 'inactive'}">
                        ${tour.availableSpots > 0 ? 'Активний' : 'Немає місць'}
                    </div>
                </div>
                <div class="item-actions">
                    <button onclick="adminPanel.editTour(${tour.id})" class="btn btn-edit btn-sm">
                        <i>✏️</i> Редагувати
                    </button>
                    <button onclick="adminPanel.toggleTourFeatured(${tour.id})" class="btn ${tour.featured ? 'btn-warning' : 'btn-info'} btn-sm">
                        <i>${tour.featured ? '⭐' : '☆'}</i> ${tour.featured ? 'Зняти' : 'Рекомендувати'}
                    </button>
                    <button onclick="adminPanel.deleteTour(${tour.id})" class="btn btn-delete btn-sm">
                        <i>🗑️</i> Видалити
                    </button>
                </div>
            </div>
        `).join('');
    }

    displayBookings() {
        const bookings = travelDB.getAllBookings();
        const bookingsContainer = document.getElementById('adminBookings');
        
        if (!bookingsContainer) return;

        if (bookings.length === 0) {
            bookingsContainer.innerHTML = `
                <div class="empty-state">
                    <i>📋</i>
                    <p>Бронювання відсутні</p>
                    <p>Тут будуть відображатися всі бронювання клієнтів</p>
                </div>
            `;
            return;
        }

        const sortedBookings = bookings.sort((a, b) => {
            const statusOrder = { 'pending': 0, 'confirmed': 1, 'completed': 2, 'cancelled': 3 };
            return statusOrder[a.status] - statusOrder[b.status];
        });

        bookingsContainer.innerHTML = sortedBookings.map(booking => `
            <div class="admin-item ${booking.status === 'pending' ? 'highlight' : ''}" data-booking-id="${booking.id}">
                <div class="item-info">
                    <div class="item-header">
                        <h4>🛎️ Бронювання #${booking.id}</h4>
                        <span class="booking-tour">${this.escapeHtml(booking.tourTitle)}</span>
                    </div>
                    <p><strong>👤 Клієнт:</strong> ${this.escapeHtml(booking.firstName)} ${this.escapeHtml(booking.lastName)}</p>
                    <p><strong>📧 Email:</strong> ${this.escapeHtml(booking.email)}</p>
                    <p><strong>📞 Телефон:</strong> ${this.escapeHtml(booking.phone)}</p>
                    <p><strong>👥 Учасників:</strong> ${booking.participants}</p>
                    <p><strong>💰 Сума:</strong> <span class="text-price">${booking.totalPrice} грн</span></p>
                    
                    <div class="booking-details">
                        <p><strong>📅 Дата бронювання:</strong> ${new Date(booking.bookingDate).toLocaleDateString('uk-UA')}</p>
                        ${booking.tourDate ? `<p><strong>🗓️ Дата туру:</strong> ${new Date(booking.tourDate).toLocaleDateString('uk-UA')}</p>` : ''}
                        ${booking.comments ? `<p><strong>💬 Коментар:</strong> ${this.escapeHtml(booking.comments)}</p>` : ''}
                    </div>
                </div>
                <div class="item-meta">
                    <select onchange="adminPanel.updateBookingStatus(${booking.id}, this.value)" 
                            class="status-select status-${booking.status}">
                        <option value="pending" ${booking.status === 'pending' ? 'selected' : ''}>⏳ Очікує</option>
                        <option value="confirmed" ${booking.status === 'confirmed' ? 'selected' : ''}>✅ Підтверджено</option>
                        <option value="completed" ${booking.status === 'completed' ? 'selected' : ''}>🎉 Завершено</option>
                        <option value="cancelled" ${booking.status === 'cancelled' ? 'selected' : ''}>❌ Скасовано</option>
                    </select>
                    
                    <div class="booking-actions">
                        <button onclick="adminPanel.sendNotification(${booking.id})" class="btn btn-info btn-sm">
                            <i>✉️</i> Сповістити
                        </button>
                        <button onclick="adminPanel.viewBookingDetails(${booking.id})" class="btn btn-edit btn-sm">
                            <i>👁️</i> Деталі
                        </button>
                        <button onclick="adminPanel.deleteBooking(${booking.id})" class="btn btn-delete btn-sm">
                            <i>🗑️</i> Видалити
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    getStatusText(status) {
        const statusMap = {
            'pending': '⏳ Очікує підтвердження',
            'confirmed': '✅ Підтверджено',
            'cancelled': '❌ Скасовано',
            'completed': '🎉 Завершено'
        };
        return statusMap[status] || status;
    }

    async updateBookingStatus(bookingId, status) {
        try {
            this.showLoading(`booking-${bookingId}`);
            
            if (travelDB.updateBookingStatus(bookingId, status)) {
                const bookingElement = document.querySelector(`[data-booking-id="${bookingId}"]`);
                if (bookingElement) {
                    bookingElement.classList.add('updating');
                    setTimeout(() => {
                        bookingElement.classList.remove('updating');
                        this.displayBookings();
                        this.displayStats();
                        this.showMessage(`Статус бронювання #${bookingId} оновлено на "${this.getStatusText(status)}"`, 'success');
                    }, 500);
                }
            }
        } catch (error) {
            this.showMessage('Помилка оновлення статусу', 'error');
        } finally {
            this.hideLoading(`booking-${bookingId}`);
        }
    }

    async deleteTour(tourId) {
        if (!await this.showConfirmation('Ви впевнені, що хочете видалити цей тур?', 'warning')) {
            return;
        }

        try {
            this.showLoading(`tour-${tourId}`);
            
            if (travelDB.deleteTour(tourId)) {
                this.displayTours();
                this.displayStats();
                this.showMessage('Тур успішно видалено', 'success');
            }
        } catch (error) {
            this.showMessage('Помилка видалення туру', 'error');
        } finally {
            this.hideLoading(`tour-${tourId}`);
        }
    }

    async deleteBooking(bookingId) {
        if (!await this.showConfirmation('Ви впевнені, що хочете видалити це бронювання?', 'warning')) {
            return;
        }

        try {
            this.showLoading(`booking-${bookingId}`);
            
            if (travelDB.deleteBooking(bookingId)) {
                this.displayBookings();
                this.displayStats();
                this.showMessage('Бронювання успішно видалено', 'success');
            }
        } catch (error) {
            this.showMessage('Помилка видалення бронювання', 'error');
        } finally {
            this.hideLoading(`booking-${bookingId}`);
        }
    }

    showTourModal(tour = null) {
        const isEdit = !!tour;
        const modalHtml = `
            <div class="modal-overlay" id="tourModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>${isEdit ? 'Редагування туру' : 'Додати новий тур'}</h3>
                        <button onclick="adminPanel.closeModal()" class="btn-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="tourForm" onsubmit="adminPanel.handleTourSubmit(event)">
                            <div class="form-group">
                                <label>Назва туру *</label>
                                <input type="text" name="title" value="${tour?.title || ''}" required>
                            </div>
                            <div class="form-group">
                                <label>Опис туру *</label>
                                <textarea name="description" required>${tour?.description || ''}</textarea>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Ціна (грн) *</label>
                                    <input type="number" name="price" value="${tour?.price || ''}" required>
                                </div>
                                <div class="form-group">
                                    <label>Тривалість *</label>
                                    <input type="text" name="duration" value="${tour?.duration || ''}" placeholder="7 днів" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Локація *</label>
                                    <input type="text" name="location" value="${tour?.location || ''}" required>
                                </div>
                                <div class="form-group">
                                    <label>Вільних місць *</label>
                                    <input type="number" name="availableSpots" value="${tour?.availableSpots || ''}" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Зображення URL</label>
                                <input type="url" name="image" value="${tour?.image || ''}" placeholder="https://example.com/image.jpg">
                            </div>
                            <div class="form-checkbox">
                                <input type="checkbox" name="featured" id="featured" ${tour?.featured ? 'checked' : ''}>
                                <label for="featured">Рекомендований тур</label>
                            </div>
                            <input type="hidden" name="id" value="${tour?.id || ''}">
                            <div class="modal-actions">
                                <button type="button" onclick="adminPanel.closeModal()" class="btn btn-secondary">Скасувати</button>
                                <button type="submit" class="btn btn-primary">
                                    ${isEdit ? 'Оновити' : 'Створити'} тур
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    async handleTourSubmit(event) {
        event.preventDefault();
        const formData = new FormData(event.target);
        const tourData = Object.fromEntries(formData.entries());

        try {
            if (tourData.id) {
                const tour = travelDB.getTourById(parseInt(tourData.id));
                if (tour) {
                    Object.assign(tour, {
                        title: tourData.title,
                        description: tourData.description,
                        price: parseInt(tourData.price),
                        duration: tourData.duration,
                        location: tourData.location,
                        availableSpots: parseInt(tourData.availableSpots),
                        image: tourData.image || tour.image,
                        featured: tourData.featured === 'on'
                    });
                    
                    if (travelDB.updateTour(tour)) {
                        this.showMessage('Тур успішно оновлено', 'success');
                        this.closeModal();
                        this.displayTours();
                    }
                }
            } else {
                const newTour = {
                    id: Date.now(),
                    title: tourData.title,
                    description: tourData.description,
                    price: parseInt(tourData.price),
                    duration: tourData.duration,
                    location: tourData.location,
                    availableSpots: parseInt(tourData.availableSpots),
                    image: tourData.image || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop',
                    featured: tourData.featured === 'on'
                };

                travelDB.addTour(newTour);
                this.showMessage('Тур успішно створено', 'success');
                this.closeModal();
                this.displayTours();
                this.displayStats();
            }
        } catch (error) {
            this.showMessage('Помилка збереження туру', 'error');
        }
    }

    editTour(tourId) {
        const tour = travelDB.getTourById(tourId);
        if (tour) {
            this.showTourModal(tour);
        }
    }

    toggleTourFeatured(tourId) {
        const tour = travelDB.getTourById(tourId);
        if (tour) {
            tour.featured = !tour.featured;
            travelDB.updateTour(tour);
            this.displayTours();
            this.showMessage(`Тур ${tour.featured ? 'додано до рекомендованих' : 'видалено з рекомендованих'}`, 'success');
        }
    }

    setupTabs() {
        const tabs = document.querySelectorAll('.admin-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.getAttribute('data-tab');
                this.switchTab(tabName);
            });
        });
    }

    switchTab(tabName) {
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}Tab`).classList.add('active');
        
        this.currentTab = tabName;
        
        if (tabName === 'tours') {
            this.displayTours();
        } else if (tabName === 'bookings') {
            this.displayBookings();
        }
    }

    setupSearch() {
        const searchInputs = {
            tours: document.getElementById('tourSearch'),
            bookings: document.getElementById('bookingSearch')
        };

        Object.entries(searchInputs).forEach(([type, input]) => {
            if (input) {
                let searchTimeout;
                input.addEventListener('input', (e) => {
                    clearTimeout(searchTimeout);
                    searchTimeout = setTimeout(() => {
                        if (type === 'tours') {
                            this.searchTours(e.target.value);
                        } else {
                            this.searchBookings(e.target.value);
                        }
                    }, 300);
                });
            }
        });
    }

    setupEventListeners() {
        const addTourBtn = document.getElementById('addTourBtn');
        if (addTourBtn) {
            addTourBtn.addEventListener('click', () => this.showTourModal());
        }

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                if (confirm('Ви впевнені, що хочете вийти?')) {
                    authService.logout();
                    window.location.href = 'admin-login.html';
                }
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    setupRealTimeUpdates() {
        setInterval(() => {
            if (this.currentTab === 'bookings') {
                this.displayStats();
            }
        }, 30000); 
    }

    searchTours(query) {
        const tours = travelDB.getAllTours();
        const filteredTours = tours.filter(tour => 
            tour.title.toLowerCase().includes(query.toLowerCase()) ||
            tour.location.toLowerCase().includes(query.toLowerCase()) ||
            tour.description.toLowerCase().includes(query.toLowerCase())
        );
        
        this.displayFilteredTours(filteredTours);
    }

    searchBookings(query) {
        const bookings = travelDB.getAllBookings();
        const filteredBookings = bookings.filter(booking => 
            booking.firstName.toLowerCase().includes(query.toLowerCase()) ||
            booking.lastName.toLowerCase().includes(query.toLowerCase()) ||
            booking.tourTitle.toLowerCase().includes(query.toLowerCase()) ||
            booking.email.toLowerCase().includes(query.toLowerCase()) ||
            booking.phone.includes(query)
        );
        
        this.displayFilteredBookings(filteredBookings);
    }
    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    showLoading(elementId = 'global') {
        const element = document.getElementById(elementId) || document.body;
        element.classList.add('loading');
    }

    hideLoading(elementId = 'global') {
        const element = document.getElementById(elementId) || document.body;
        element.classList.remove('loading');
    }

    async showConfirmation(message, type = 'warning') {
        return new Promise((resolve) => {
            resolve(confirm(message));
        });
    }

    showMessage(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${this.getMessageIcon(type)}</span>
                <span class="notification-text">${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="notification-close">&times;</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    getMessageIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || '💡';
    }

    closeModal() {
        const modal = document.getElementById('tourModal');
        if (modal) {
            modal.remove();
        }
    }

    viewBookingDetails(bookingId) {
        const booking = travelDB.getBookingById(bookingId);
        if (booking) {
            alert(`
Деталі бронювання #${booking.id}:
Тур: ${booking.tourTitle}
Клієнт: ${booking.firstName} ${booking.lastName}
Email: ${booking.email}
Телефон: ${booking.phone}
Учасників: ${booking.participants}
Сума: ${booking.totalPrice} грн
Статус: ${this.getStatusText(booking.status)}
Дата бронювання: ${new Date(booking.bookingDate).toLocaleDateString('uk-UA')}
${booking.comments ? `Коментар: ${booking.comments}` : ''}
            `);
        }
    }

    sendNotification(bookingId) {
        const booking = travelDB.getBookingById(bookingId);
        if (booking) {
            this.showMessage(`Сповіщення відправлено клієнту ${booking.email}`, 'success');
        }
    }
}

const adminPanel = new AdminPanel();