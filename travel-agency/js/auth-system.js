class AuthService {
    constructor() {
        this.adminUsername = 'admin';
        this.adminPassword = 'admin123';
        this.sessionDuration = 8 * 60 * 60 * 1000; 
        this.failedAttempts = this.getStoredFailedAttempts();
        this.lockUntil = this.getStoredLockTime();
        this.init();
    }

    init() {
        this.isLoggedIn = this.checkStoredAuth();
        this.currentUser = this.getStoredUser();
        this.cleanExpiredSessions();
    }

    getStoredFailedAttempts() {
        try {
            return parseInt(localStorage.getItem('failedLoginAttempts') || '0');
        } catch {
            return 0;
        }
    }

    getStoredLockTime() {
        try {
            const lockTime = localStorage.getItem('accountLockedUntil');
            return lockTime ? parseInt(lockTime) : null;
        } catch {
            return null;
        }
    }

    checkStoredAuth() {
        try {
            const loginTime = localStorage.getItem('adminLoginTime');
            if (!loginTime) return false;

            const currentTime = new Date().getTime();
            const sessionAge = currentTime - parseInt(loginTime);

            if (sessionAge > this.sessionDuration) {
                this.logout();
                return false;
            }

            return localStorage.getItem('adminLoggedIn') === 'true';
        } catch (error) {
            console.error('Помилка перевірки збереженої авторизації:', error);
            return false;
        }
    }

    getStoredUser() {
        try {
            return localStorage.getItem('adminUser');
        } catch {
            return null;
        }
    }

    isAccountLocked() {
        if (!this.lockUntil) return false;
        
        const currentTime = new Date().getTime();
        if (currentTime < this.lockUntil) {
            return true;
        } else {
            this.resetSecurityCounters();
            return false;
        }
    }

    resetSecurityCounters() {
        this.failedAttempts = 0;
        this.lockUntil = null;
        localStorage.removeItem('failedLoginAttempts');
        localStorage.removeItem('accountLockedUntil');
    }

    recordFailedAttempt() {
        this.failedAttempts++;
        localStorage.setItem('failedLoginAttempts', this.failedAttempts.toString());
        if (this.failedAttempts >= 5) {
            const lockTime = new Date().getTime() + (15 * 60 * 1000);
            this.lockUntil = lockTime;
            localStorage.setItem('accountLockedUntil', lockTime.toString());
        }
    }

    validateInput(username, password) {
        const errors = [];

        if (!username || !username.trim()) {
            errors.push('Логін обов\'язковий');
        }

        if (!password) {
            errors.push('Пароль обов\'язковий');
        }

        if (username && username.length > 50) {
            errors.push('Логін занадто довгий');
        }

        if (password && password.length > 100) {
            errors.push('Пароль занадто довгий');
        }

        return errors;
    }

    async login(username, password) {
        try {
            if (this.isAccountLocked()) {
                const remainingTime = Math.ceil((this.lockUntil - new Date().getTime()) / 60000);
                throw new Error(`Акаунт заблоковано. Спробуйте через ${remainingTime} хвилин`);
            }

            const validationErrors = this.validateInput(username, password);
            if (validationErrors.length > 0) {
                throw new Error(validationErrors.join(', '));
            }

            const cleanUsername = username.trim().toLowerCase();
            const cleanPassword = password.trim();

            if (cleanUsername === this.adminUsername.toLowerCase() && cleanPassword === this.adminPassword) {
                this.isLoggedIn = true;
                this.currentUser = username;
                this.resetSecurityCounters();
                const loginTime = new Date().getTime();
                localStorage.setItem('adminLoggedIn', 'true');
                localStorage.setItem('adminUser', username);
                localStorage.setItem('adminLoginTime', loginTime.toString());
                localStorage.setItem('sessionId', this.generateSessionId());
                this.logSecurityEvent('successful_login', { username: cleanUsername });

                return {
                    success: true,
                    message: 'Успішна авторизація'
                };
            } else {
                this.recordFailedAttempt();
                const remainingAttempts = 5 - this.failedAttempts;
                this.logSecurityEvent('failed_login', { 
                    username: cleanUsername,
                    attempts: this.failedAttempts 
                });

                if (this.failedAttempts >= 5) {
                    throw new Error('Забагато невдалих спроб. Акаунт заблоковано на 15 хвилин');
                }

                throw new Error(`Невірний логін або пароль. Залишилось спроб: ${remainingAttempts}`);
            }
        } catch (error) {
            console.error('Помилка авторизації:', error);
            return {
                success: false,
                message: error.message || 'Помилка авторизації'
            };
        }
    }

    logout() {
        try {
            this.logSecurityEvent('logout', { username: this.currentUser });
            this.isLoggedIn = false;
            this.currentUser = null;
            localStorage.removeItem('adminLoggedIn');
            localStorage.removeItem('adminUser');
            localStorage.removeItem('adminLoginTime');
            localStorage.removeItem('sessionId');

            return {
                success: true,
                message: 'Успішний вихід'
            };
        } catch (error) {
            console.error('Помилка виходу:', error);
            return {
                success: false,
                message: 'Помилка під час виходу'
            };
        }
    }

    checkAuth() {
        try {
            if (!this.isLoggedIn) return false;

            const loginTime = localStorage.getItem('adminLoginTime');
            if (!loginTime) {
                this.logout();
                return false;
            }

            const currentTime = new Date().getTime();
            const sessionAge = currentTime - parseInt(loginTime);

            if (sessionAge > this.sessionDuration) {
                this.logout();
                return false;
            }

            if (sessionAge > this.sessionDuration / 2) {
                localStorage.setItem('adminLoginTime', currentTime.toString());
            }

            return true;
        } catch (error) {
            console.error('Помилка перевірки авторизації:', error);
            return false;
        }
    }

    requireAuth() {
        if (!this.checkAuth()) {
            sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
            window.location.href = 'admin-login.html';
            return false;
        }
        return true;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getSessionInfo() {
        try {
            const loginTime = localStorage.getItem('adminLoginTime');
            if (!loginTime) return null;

            const sessionStart = new Date(parseInt(loginTime));
            const sessionEnd = new Date(parseInt(loginTime) + this.sessionDuration);
            const currentTime = new Date();
            const remainingTime = sessionEnd - currentTime;

            return {
                username: this.currentUser,
                sessionStart: sessionStart,
                sessionEnd: sessionEnd,
                remainingMinutes: Math.max(0, Math.ceil(remainingTime / 60000)),
                isActive: remainingTime > 0
            };
        } catch (error) {
            console.error('Помилка отримання інформації сесії:', error);
            return null;
        }
    }

    generateSessionId() {
        return 'session_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now().toString(36);
    }

    logSecurityEvent(eventType, details) {
        try {
            const eventLog = {
                timestamp: new Date().toISOString(),
                event: eventType,
                user: details.username || this.currentUser || 'unknown',
                userAgent: navigator.userAgent,
                ip: 'client-side', 
                ...details
            };

            const securityLogs = JSON.parse(localStorage.getItem('securityLogs') || '[]');
            securityLogs.unshift(eventLog);
            
            if (securityLogs.length > 100) {
                securityLogs.pop();
            }
            
            localStorage.setItem('securityLogs', JSON.stringify(securityLogs));
        } catch (error) {
            console.error('Помилка логування події безпеки:', error);
        }
    }

    cleanExpiredSessions() {
        try {
            const loginTime = localStorage.getItem('adminLoginTime');
            if (loginTime) {
                const sessionAge = new Date().getTime() - parseInt(loginTime);
                if (sessionAge > this.sessionDuration) {
                    this.logout();
                }
            }
        } catch (error) {
            console.error('Помилка очищення сесій:', error);
        }
    }

    changePassword(oldPassword, newPassword) {
        try {
            if (oldPassword !== this.adminPassword) {
                throw new Error('Поточний пароль невірний');
            }

            if (newPassword.length < 6) {
                throw new Error('Новий пароль має містити щонайменше 6 символів');
            }

            this.adminPassword = newPassword;
            this.logSecurityEvent('password_changed', { username: this.currentUser });

            return {
                success: true,
                message: 'Пароль успішно змінено'
            };
        } catch (error) {
            console.error('Помилка зміни пароля:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }
}

const authService = new AuthService();