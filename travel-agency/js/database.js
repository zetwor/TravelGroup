class TravelDatabase {
    constructor() {
        this.currentId = {
            tours: 0,
            bookings: 0
        };
        this.initDatabase();
    }

    initDatabase() {
        if (!localStorage.getItem('travelDB_initialized')) {
            this.resetDatabase();
            localStorage.setItem('travelDB_initialized', 'true');
        }
        this.updateCurrentIds();
    }

    resetDatabase() {
        const defaultTours = [
            {
                id: 1,
                title: 'Париж - місто кохання',
                description: 'Романтична подорож до столиці Франції з відвідуванням Ейфелевої вежі, Лувру та Монмартру. Проживання в центральному готелі.',
                price: 15000,
                duration: '5 днів',
                location: 'Франція',
                transport: 'літак',
                image: 'https://images.unsplash.com/photo-1584960668866-d883e90cbb99?w=400&h=300&fit=crop&auto=format&q=80',
                availableSpots: 12,
                featured: true,
                type: 'aviation',
                category: 'city',
                difficulty: 'легкий',
                createdAt: new Date('2024-01-15').getTime(),
                itinerary: [
                    'День 1: Прибуття в Париж, трансфер в готель, вечірня прогулянка',
                    'День 2: Ейфелева вежа, річка Сена, Лувр',
                    'День 3: Версаль, Монмартр',
                    'День 4: Нотр-Дам, Латинський квартал',
                    'День 5: Вільний день, виліт'
                ],
                included: ['Переліт', 'Готель', 'Сніданки', 'Екскурсії', 'Трансфер'],
                notIncluded: ['Обіди та вечері', 'Особисті витрати'],
                mapStops: ['Аеропорт Шарль де Голль', 'Готель', 'Ейфелева вежа', 'Лувр', 'Монмартр'],
                rating: 4.8,
                reviews: 127
            },
            {
                id: 2,
                title: 'Рим - вічне місто',
                description: 'Історична подорож до Італії з відвідуванням Колізею, Ватикану та античних пам\'яток.',
                price: 14000,
                duration: '6 днів',
                location: 'Італія',
                transport: 'літак',
                image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400&h=300&fit=crop',
                availableSpots: 15,
                featured: true,
                type: 'aviation',
                category: 'historical',
                difficulty: 'легкий',
                createdAt: new Date('2024-01-20').getTime(),
                rating: 4.7,
                reviews: 98
            },
            {
                id: 3,
                title: 'Барселона - місто Гауді',
                description: 'Подорож до Іспанії з відвідуванням Саграда Фамілія, парку Гуель та Готичного кварталу.',
                price: 12000,
                duration: '5 днів',
                location: 'Іспанія',
                transport: 'літак',
                image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=400&h=300&fit=crop',
                availableSpots: 18,
                featured: false,
                type: 'aviation',
                category: 'city',
                difficulty: 'легкий',
                createdAt: new Date('2024-02-01').getTime(),
                rating: 4.6,
                reviews: 85
            },
            {
                id: 4,
                title: 'Лісабон - на краю Європи',
                description: 'Подорож до Португалії з відвідуванням старовинних трамваїв, замків та океанічного узбережжя.',
                price: 11000,
                duration: '5 днів',
                location: 'Португалія',
                transport: 'літак',
                image: 'https://images.unsplash.com/photo-1585208798174-6cedd86e019a?w=400&h=300&fit=crop',
                availableSpots: 10,
                featured: false,
                type: 'aviation',
                category: 'city',
                difficulty: 'легкий',
                createdAt: new Date('2024-01-18').getTime(),
                rating: 4.5,
                reviews: 67
            },
            {
                id: 5,
                title: 'Афіни - колиска демократії',
                description: 'Історичний тур до Греції з відвідуванням Акрополя, Парфенона та античних храмів.',
                price: 13000,
                duration: '6 днів',
                location: 'Греція',
                transport: 'літак',
                image: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=400&h=300&fit=crop',
                availableSpots: 14,
                featured: true,
                type: 'aviation',
                category: 'historical',
                difficulty: 'легкий',
                createdAt: new Date('2024-02-05').getTime(),
                rating: 4.7,
                reviews: 112
            },
            {
                id: 6,
                title: 'Стамбул - місто на двох континентах',
                description: 'Подорож до Туреччини з відвідуванням Айя-Софії, Голубої мечеті та Босфору.',
                price: 9000,
                duration: '4 дні',
                location: 'Туреччина',
                transport: 'літак',
                image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=400&h=300&fit=crop',
                availableSpots: 20,
                featured: false,
                type: 'aviation',
                category: 'historical',
                difficulty: 'легкий',
                createdAt: new Date('2024-01-22').getTime(),
                rating: 4.4,
                reviews: 89
            },
            {
                id: 7,
                title: 'Дубай - місто майбутнього',
                description: 'Розкішна подорож до ОАЕ з відвідуванням Бурдж-Халіфа, пальмових островів та пустелі.',
                price: 25000,
                duration: '7 днів',
                location: 'ОАЕ',
                transport: 'літак',
                image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&h=300&fit=crop',
                availableSpots: 8,
                featured: true,
                type: 'aviation',
                category: 'luxury',
                difficulty: 'легкий',
                createdAt: new Date('2024-02-12').getTime(),
                rating: 4.9,
                reviews: 156
            },
            {
                id: 8,
                title: 'Токіо - технології та традиції',
                description: 'Подорож до Японії з відвідуванням сучасних районів, стародавніх храмів та гір Фудзі.',
                price: 30000,
                duration: '8 днів',
                location: 'Японія',
                transport: 'літак',
                image: 'https://images.unsplash.com/photo-1596713109885-c94bdfd7f19d?w=400&h=300&fit=crop&auto=format&q=80',
                availableSpots: 10,
                featured: true,
                type: 'aviation',
                category: 'city',
                difficulty: 'легкий',
                createdAt: new Date('2024-02-08').getTime(),
                rating: 4.8,
                reviews: 134
            },
            {
                id: 9,
                title: 'Бангкок - таїландські пригоди',
                description: 'Екзотична подорож до Таїланду з відвідуванням храмів, плавучих ринків та палаців.',
                price: 18000,
                duration: '7 днів',
                location: 'Таїланд',
                transport: 'літак',
                image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=400&h=300&fit=crop',
                availableSpots: 16,
                featured: false,
                type: 'aviation',
                category: 'adventure',
                difficulty: 'легкий',
                createdAt: new Date('2024-01-28').getTime(),
                rating: 4.6,
                reviews: 98
            },
            {
                id: 10,
                title: 'Нью-Йорк - місто, що ніколи не спить',
                description: 'Подорож до США з відвідуванням Таймс-сквер, Статуї Свободи та Центрального парку.',
                price: 35000,
                duration: '9 днів',
                location: 'США',
                transport: 'літак',
                image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400&h=300&fit=crop',
                availableSpots: 8,
                featured: true,
                type: 'aviation',
                category: 'city',
                difficulty: 'легкий',
                createdAt: new Date('2024-02-15').getTime(),
                rating: 4.9,
                reviews: 178
            },
            {
                id: 11,
                title: 'Прага - золоте місто',
                description: 'Подорож до Чехії поїздом з відвідуванням Празького Граду, Карлового Мосту та Староміської площі.',
                price: 8500,
                duration: '4 дні',
                location: 'Чехія',
                transport: 'поїзд',
                image: 'https://images.unsplash.com/photo-1600623471616-8c1966c91ff6?w=400&h=300&fit=crop&auto=format&q=80',
                availableSpots: 20,
                featured: true,
                type: 'train',
                category: 'city',
                difficulty: 'легкий',
                createdAt: new Date('2024-01-25').getTime(),
                rating: 4.7,
                reviews: 203
            },
            {
                id: 12,
                title: 'Будапешт - перлина Дунаю',
                description: 'Подорож до Угорщини поїздом з відвідуванням Будайської фортеці, термальних лазень та парламенту.',
                price: 7500,
                duration: '4 дні',
                location: 'Угорщина',
                transport: 'поїзд',
                image: 'https://images.unsplash.com/photo-1541343672885-9be56236302a?w=400&h=300&fit=crop&auto=format&q=80',
                availableSpots: 18,
                featured: false,
                type: 'train',
                category: 'city',
                difficulty: 'легкий',
                createdAt: new Date('2024-02-03').getTime(),
                rating: 4.5,
                reviews: 145
            },
            {
                id: 13,
                title: 'Відень - імперська столиця',
                description: 'Подорож до Австрії поїздом з відвідуванням палацу Шенбрунн, опери та музею історії мистецтв.',
                price: 9000,
                duration: '5 днів',
                location: 'Австрія',
                transport: 'поїзд',
                image: 'https://images.unsplash.com/photo-1516550893923-42d28e5677af?w=400&h=300&fit=crop',
                availableSpots: 15,
                featured: true,
                type: 'train',
                category: 'city',
                difficulty: 'легкий',
                createdAt: new Date('2024-02-10').getTime(),
                rating: 4.8,
                reviews: 167
            },
            {
                id: 14,
                title: 'Карпати - зимова казка',
                description: 'Гірськолижний відпочинок у мальовничих Карпатах з проживанням у затишних котеджах та сніжними трасами.',
                price: 4500,
                duration: '7 днів',
                location: 'Україна',
                transport: 'автобус',
                image: 'https://images.unsplash.com/photo-1572017208526-bb8241c17409?w=400&h=300&fit=crop&auto=format&q=80',
                availableSpots: 15,
                featured: true,
                type: 'bus',
                category: 'mountain',
                difficulty: 'середній',
                createdAt: new Date('2024-01-30').getTime(),
                rating: 4.7,
                reviews: 234
            },
            {
                id: 15,
                title: 'Одеса - перлина Чорного моря',
                description: 'Пляжний відпочинок в Одесі з відвідуванням Потьомкінських сходів, опери та Дерибасівської.',
                price: 3800,
                duration: '5 днів',
                location: 'Україна',
                transport: 'автобус',
                image: 'https://images.unsplash.com/photo-1620380593388-b36ea64e19ba?w=400&h=300&fit=crop&auto=format&q=80',
                availableSpots: 25,
                featured: false,
                type: 'bus',
                category: 'beach',
                difficulty: 'легкий',
                createdAt: new Date('2024-02-07').getTime(),
                rating: 4.4,
                reviews: 189
            }
        ];

        const defaultBookings = [
            {
                id: 1,
                tourId: 1,
                tourTitle: 'Париж - місто кохання',
                firstName: 'Марія',
                lastName: 'Коваленко',
                email: 'maria.kovalenko@example.com',
                phone: '+380501234567',
                participants: 2,
                totalPrice: 30000,
                bookingDate: new Date('2024-02-20').toISOString(),
                tourDate: new Date('2024-04-15').toISOString(),
                status: 'confirmed',
                comments: 'Хотіли б номер з видом на Ейфелеву вежу'
            },
            {
                id: 2,
                tourId: 14,
                tourTitle: 'Карпати - зимова казка',
                firstName: 'Олександр',
                lastName: 'Петренко',
                email: 'olexander.petrenko@example.com',
                phone: '+380671234567',
                participants: 4,
                totalPrice: 18000,
                bookingDate: new Date('2024-02-18').toISOString(),
                tourDate: new Date('2024-03-10').toISOString(),
                status: 'pending',
                comments: 'Потрібні два суміжні номери'
            },
            {
                id: 3,
                tourId: 11,
                tourTitle: 'Прага - золоте місто',
                firstName: 'Анна',
                lastName: 'Шевченко',
                email: 'anna.shevchenko@example.com',
                phone: '+380631234567',
                participants: 1,
                totalPrice: 8500,
                bookingDate: new Date('2024-02-22').toISOString(),
                tourDate: new Date('2024-03-05').toISOString(),
                status: 'completed',
                comments: ''
            },
            {
                id: 4,
                tourId: 7,
                tourTitle: 'Дубай - місто майбутнього',
                firstName: 'Іван',
                lastName: 'Сидоренко',
                email: 'ivan.sydorenko@example.com',
                phone: '+380991234567',
                participants: 2,
                totalPrice: 50000,
                bookingDate: new Date('2024-02-19').toISOString(),
                tourDate: new Date('2024-05-20').toISOString(),
                status: 'confirmed',
                comments: 'Святкування весілля'
            },
            {
                id: 5,
                tourId: 3,
                tourTitle: 'Барселона - місто Гауді',
                firstName: 'Ольга',
                lastName: 'Мельник',
                email: 'olga.melnyk@example.com',
                phone: '+380501234568',
                participants: 3,
                totalPrice: 36000,
                bookingDate: new Date('2024-02-21').toISOString(),
                tourDate: new Date('2024-04-10').toISOString(),
                status: 'pending',
                comments: 'Подорож з дітьми'
            }
        ];

        localStorage.setItem('tours', JSON.stringify(defaultTours));
        localStorage.setItem('bookings', JSON.stringify(defaultBookings));
        localStorage.setItem('travelDB_version', '2.0');
    }

    updateCurrentIds() {
        const tours = this.getAllTours();
        const bookings = this.getAllBookings();
        
        this.currentId.tours = tours.length > 0 ? Math.max(...tours.map(t => t.id)) : 0;
        this.currentId.bookings = bookings.length > 0 ? Math.max(...bookings.map(b => b.id)) : 0;
    }
    getAllTours() {
        try {
            return JSON.parse(localStorage.getItem('tours') || '[]');
        } catch (error) {
            console.error('Помилка завантаження турів:', error);
            return [];
        }
    }

    getToursByTransport(transport) {
        const tours = this.getAllTours();
        return tours.filter(tour => tour.transport === transport);
    }
    getTourById(id) {
        const tours = this.getAllTours();
        return tours.find(tour => tour.id === parseInt(id));
    }

    getFeaturedTours() {
        const tours = this.getAllTours();
        return tours.filter(tour => tour.featured);
    }

    getNewTours() {
        const tours = this.getAllTours();
        const thirtyDaysAgo = new Date().getTime() - (30 * 24 * 60 * 60 * 1000);
        return tours.filter(tour => tour.createdAt && tour.createdAt > thirtyDaysAgo);
    }

    getToursByCategory(category) {
        const tours = this.getAllTours();
        return tours.filter(tour => tour.category === category);
    }

    getAvailableTours() {
        const tours = this.getAllTours();
        return tours.filter(tour => tour.availableSpots > 0);
    }

    addTour(tour) {
        try {
            const tours = this.getAllTours();
            this.currentId.tours++;
            const newTour = {
                ...tour,
                id: this.currentId.tours,
                createdAt: new Date().getTime(),
                rating: tour.rating || 0,
                reviews: tour.reviews || 0,
                availableSpots: tour.availableSpots || 0,
                featured: tour.featured || false,
                category: tour.category || 'general',
                difficulty: tour.difficulty || 'легкий'
            };
            tours.push(newTour);
            localStorage.setItem('tours', JSON.stringify(tours));
            return newTour;
        } catch (error) {
            console.error('Помилка додавання туру:', error);
            throw error;
        }
    }

    updateTour(updatedTour) {
        try {
            const tours = this.getAllTours();
            const index = tours.findIndex(tour => tour.id === updatedTour.id);
            if (index !== -1) {
                tours[index] = { ...tours[index], ...updatedTour };
                localStorage.setItem('tours', JSON.stringify(tours));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Помилка оновлення туру:', error);
            throw error;
        }
    }

    deleteTour(id) {
        try {
            const tours = this.getAllTours();
            const filteredTours = tours.filter(tour => tour.id !== parseInt(id));
            localStorage.setItem('tours', JSON.stringify(filteredTours));
            return true;
        } catch (error) {
            console.error('Помилка видалення туру:', error);
            throw error;
        }
    }

    addBooking(booking) {
        try {
            const bookings = this.getAllBookings();
            this.currentId.bookings++;
            const newBooking = {
                ...booking,
                id: this.currentId.bookings,
                bookingDate: new Date().toISOString(),
                status: 'pending'
            };
            bookings.push(newBooking);
            localStorage.setItem('bookings', JSON.stringify(bookings));
            return newBooking;
        } catch (error) {
            console.error('Помилка додавання бронювання:', error);
            throw error;
        }
    }

    getAllBookings() {
        try {
            return JSON.parse(localStorage.getItem('bookings') || '[]');
        } catch (error) {
            console.error('Помилка завантаження бронювань:', error);
            return [];
        }
    }

    getBookingsByTourId(tourId) {
        const bookings = this.getAllBookings();
        return bookings.filter(booking => booking.tourId === parseInt(tourId));
    }

    getBookingById(id) {
        const bookings = this.getAllBookings();
        return bookings.find(booking => booking.id === parseInt(id));
    }

    updateBookingStatus(bookingId, status) {
        try {
            const bookings = this.getAllBookings();
            const bookingIndex = bookings.findIndex(b => b.id === parseInt(bookingId));
            if (bookingIndex !== -1) {
                bookings[bookingIndex].status = status;
                localStorage.setItem('bookings', JSON.stringify(bookings));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Помилка оновлення статусу бронювання:', error);
            throw error;
        }
    }

    deleteBooking(bookingId) {
        try {
            const bookings = this.getAllBookings();
            const filteredBookings = bookings.filter(b => b.id !== parseInt(bookingId));
            localStorage.setItem('bookings', JSON.stringify(filteredBookings));
            return true;
        } catch (error) {
            console.error('Помилка видалення бронювання:', error);
            throw error;
        }
    }
    getBookingsByStatus(status) {
        const bookings = this.getAllBookings();
        return bookings.filter(booking => booking.status === status);
    }
    getStats() {
        const tours = this.getAllTours();
        const bookings = this.getAllBookings();
        const pendingBookings = this.getBookingsByStatus('pending');
        const confirmedBookings = this.getBookingsByStatus('confirmed');
        const completedBookings = this.getBookingsByStatus('completed');
        const revenue = bookings.reduce((sum, booking) => sum + (booking.totalPrice || 0), 0);

        return {
            totalTours: tours.length,
            totalBookings: bookings.length,
            pendingBookings: pendingBookings.length,
            confirmedBookings: confirmedBookings.length,
            completedBookings: completedBookings.length,
            revenue: revenue
        };
    }
    searchTours(query) {
        const tours = this.getAllTours();
        const searchTerm = query.toLowerCase();

        return tours.filter(tour =>
            tour.title.toLowerCase().includes(searchTerm) ||
            tour.location.toLowerCase().includes(searchTerm) ||
            tour.description.toLowerCase().includes(searchTerm) ||
            tour.transport.toLowerCase().includes(searchTerm) ||
            (tour.category && tour.category.toLowerCase().includes(searchTerm))
        );
    }
    searchBookings(query) {
        const bookings = this.getAllBookings();
        const searchTerm = query.toLowerCase();

        return bookings.filter(booking =>
            booking.firstName.toLowerCase().includes(searchTerm) ||
            booking.lastName.toLowerCase().includes(searchTerm) ||
            booking.tourTitle.toLowerCase().includes(searchTerm) ||
            booking.email.toLowerCase().includes(searchTerm) ||
            booking.phone.toLowerCase().includes(searchTerm)
        );
    }
    getPopularTours(limit = 5) {
        const tours = this.getAllTours();
        const bookings = this.getAllBookings();
        
        const tourPopularity = {};
        bookings.forEach(booking => {
            tourPopularity[booking.tourId] = (tourPopularity[booking.tourId] || 0) + 1;
        });

        return tours
            .sort((a, b) => (tourPopularity[b.id] || 0) - (tourPopularity[a.id] || 0))
            .slice(0, limit);
    }
    updateTourSpots(tourId, spotsChange) {
        try {
            const tour = this.getTourById(tourId);
            if (tour) {
                tour.availableSpots += spotsChange;
                this.updateTour(tour);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Помилка оновлення місць:', error);
            throw error;
        }
    }
    getToursByPriceRange(minPrice, maxPrice) {
        const tours = this.getAllTours();
        return tours.filter(tour => tour.price >= minPrice && tour.price <= maxPrice);
    }
    getBestDeals() {
        const tours = this.getAllTours();
        return tours
            .filter(tour => tour.featured || tour.availableSpots < 5)
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 6);
    }
    clearAllData() {
        try {
            localStorage.removeItem('tours');
            localStorage.removeItem('bookings');
            localStorage.removeItem('travelDB_initialized');
            localStorage.removeItem('travelDB_version');
            this.currentId = { tours: 0, bookings: 0 };
            return true;
        } catch (error) {
            console.error('Помилка очищення даних:', error);
            throw error;
        }
    }
    exportData() {
        try {
            return {
                tours: this.getAllTours(),
                bookings: this.getAllBookings(),
                exportDate: new Date().toISOString(),
                version: localStorage.getItem('travelDB_version') || '2.0'
            };
        } catch (error) {
            console.error('Помилка експорту даних:', error);
            throw error;
        }
    }
    importData(data) {
        try {
            if (data.tours) {
                localStorage.setItem('tours', JSON.stringify(data.tours));
            }
            if (data.bookings) {
                localStorage.setItem('bookings', JSON.stringify(data.bookings));
            }
            this.updateCurrentIds();
            return true;
        } catch (error) {
            console.error('Помилка імпорту даних:', error);
            throw error;
        }
    }
    validateData() {
        try {
            const tours = this.getAllTours();
            const bookings = this.getAllBookings();
            
            const errors = [];
            tours.forEach((tour, index) => {
                if (!tour.id || !tour.title || !tour.price) {
                    errors.push(`Некоректний тур з індексом ${index}`);
                }
            });
            bookings.forEach((booking, index) => {
                if (!booking.id || !booking.tourId || !booking.firstName) {
                    errors.push(`Некоректне бронювання з індексом ${index}`);
                }
            });

            return {
                isValid: errors.length === 0,
                errors: errors,
                toursCount: tours.length,
                bookingsCount: bookings.length
            };
        } catch (error) {
            console.error('Помилка валідації даних:', error);
            return {
                isValid: false,
                errors: ['Помилка валідації даних'],
                toursCount: 0,
                bookingsCount: 0
            };
        }
    }
    getDatabaseInfo() {
        const tours = this.getAllTours();
        const bookings = this.getAllBookings();
        const stats = this.getStats();

        return {
            version: localStorage.getItem('travelDB_version') || '2.0',
            initialized: localStorage.getItem('travelDB_initialized') || 'false',
            totalTours: tours.length,
            totalBookings: bookings.length,
            featuredTours: tours.filter(t => t.featured).length,
            availableTours: tours.filter(t => t.availableSpots > 0).length,
            revenue: stats.revenue,
            lastUpdate: new Date().toISOString()
        };
    }
}

const travelDB = new TravelDatabase();