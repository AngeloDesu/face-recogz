// ========================================
// TALABUKAS UTILITIES - SHARED FUNCTIONS
// ========================================

// Notification System
const NotificationManager = {
    queue: [],
    isShowing: false,

    show(message, type = 'info', duration = 4000) {
        this.queue.push({ message, type, duration });
        if (!this.isShowing) {
            this.displayNext();
        }
    },

    displayNext() {
        if (this.queue.length === 0) {
            this.isShowing = false;
            return;
        }

        this.isShowing = true;
        const { message, type, duration } = this.queue.shift();

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
            </div>
        `;

        // Add to DOM
        let container = document.getElementById('notification-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'notification-container';
            document.body.appendChild(container);
        }
        container.appendChild(notification);

        // Animate in
        setTimeout(() => notification.classList.add('show'), 10);

        // Auto remove
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
                this.displayNext();
            }, 300);
        }, duration);
    }
};

// Shortcut function
function showNotification(message, type = 'info', duration = 4000) {
    NotificationManager.show(message, type, duration);
}

// Data Export Utilities
const ExportManager = {
    exportToJSON(data, filename = 'export.json') {
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        this.downloadFile(blob, filename);
    },

    exportToCSV(data, filename = 'export.csv') {
        if (!Array.isArray(data) || data.length === 0) {
            showNotification('No data to export', 'warning');
            return;
        }

        // Get headers
        const headers = Object.keys(data[0]);
        const csv = [
            headers.join(','),
            ...data.map(row => 
                headers.map(header => {
                    const value = row[header];
                    const escaped = String(value).replace(/"/g, '""');
                    return `"${escaped}"`;
                }).join(',')
            )
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        this.downloadFile(blob, filename);
    },

    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showNotification(`✅ File exported: ${filename}`, 'success');
    },

    backupAllData() {
        const backup = {
            timestamp: new Date().toISOString(),
            users: JSON.parse(localStorage.getItem('talabukas_users') || '[]'),
            members: JSON.parse(localStorage.getItem('talabukas_members') || '[]'),
            loans: JSON.parse(localStorage.getItem('talabukas_loans') || '[]'),
            payments: JSON.parse(localStorage.getItem('talabukas_payments') || '[]')
        };
        this.exportToJSON(backup, `talabukas_backup_${new Date().toISOString().split('T')[0]}.json`);
    }
};

// Data Validation Utilities
const Validators = {
    isEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    isPhone(phone) {
        return /^09\d{9}$/.test(phone);
    },

    isValidId(id) {
        return id && id.trim().length > 0;
    },

    isValidAmount(amount) {
        const num = parseFloat(amount);
        return !isNaN(num) && num > 0;
    },

    getPasswordStrength(password) {
        let strength = 0;
        if (password.length >= 6) strength++;
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;
        
        if (strength <= 2) return { score: 'weak', color: '#ef4444' };
        if (strength <= 4) return { score: 'medium', color: '#f59e0b' };
        return { score: 'strong', color: '#10b981' };
    }
};

// Input Sanitization
function sanitizeInput(input) {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
}

// String Utilities
const StringUtils = {
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    truncate(str, length = 50) {
        return str.length > length ? str.substring(0, length) + '...' : str;
    },

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP'
        }).format(amount);
    },

    formatDate(date) {
        return new Intl.DateTimeFormat('en-PH').format(new Date(date));
    }
};

// ID Generation
function generateId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Array Utilities
const ArrayUtils = {
    sortBy(array, key, direction = 'asc') {
        return [...array].sort((a, b) => {
            const aVal = a[key];
            const bVal = b[key];
            return direction === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
        });
    },

    filterBy(array, key, value) {
        return array.filter(item => item[key] === value);
    },

    groupBy(array, key) {
        return array.reduce((result, item) => {
            const group = item[key];
            if (!result[group]) result[group] = [];
            result[group].push(item);
            return result;
        }, {});
    },

    unique(array, key) {
        return [...new Map(array.map(item => [item[key], item])).values()];
    }
};

// Local Storage Utilities
const StorageUtils = {
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error(`Error reading from storage: ${key}`, error);
            return defaultValue;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error writing to storage: ${key}`, error);
            showNotification('Storage error: Unable to save data', 'error');
            return false;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing from storage: ${key}`, error);
            return false;
        }
    },

    clear() {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            try {
                localStorage.clear();
                showNotification('All data cleared', 'success');
                return true;
            } catch (error) {
                console.error('Error clearing storage', error);
                return false;
            }
        }
        return false;
    }
};

// Keyboard shortcuts
const KeyboardManager = {
    shortcuts: {},

    register(key, callback) {
        this.shortcuts[key] = callback;
    },

    init() {
        document.addEventListener('keydown', (e) => {
            const key = `${e.ctrlKey ? 'ctrl+' : ''}${e.key.toLowerCase()}`;
            if (this.shortcuts[key]) {
                e.preventDefault();
                this.shortcuts[key]();
            }
        });
    }
};

// Performance monitoring
const PerformanceMonitor = {
    marks: {},

    mark(name) {
        this.marks[name] = performance.now();
    },

    measure(name) {
        if (!this.marks[name]) return;
        const duration = performance.now() - this.marks[name];
        console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`);
        delete this.marks[name];
    }
};

// Initialize keyboard shortcuts on page load
document.addEventListener('DOMContentLoaded', () => {
    // Create notification styles if not exists
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.innerHTML = `
            #notification-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                max-width: 400px;
            }
            
            .notification {
                background: rgba(255, 255, 255, 0.95);
                border-radius: 12px;
                padding: 16px 20px;
                margin-bottom: 10px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
                backdrop-filter: blur(10px);
                display: flex;
                align-items: center;
                gap: 12px;
                opacity: 0;
                transform: translateX(400px);
                transition: all 0.3s ease;
            }
            
            .notification.show {
                opacity: 1;
                transform: translateX(0);
            }
            
            .notification-info {
                background: rgba(99, 102, 241, 0.1);
                border-left: 4px solid #6366f1;
                color: #6366f1;
            }
            
            .notification-success {
                background: rgba(16, 185, 129, 0.1);
                border-left: 4px solid #10b981;
                color: #10b981;
            }
            
            .notification-warning {
                background: rgba(245, 158, 11, 0.1);
                border-left: 4px solid #f59e0b;
                color: #f59e0b;
            }
            
            .notification-error {
                background: rgba(239, 68, 68, 0.1);
                border-left: 4px solid #ef4444;
                color: #ef4444;
            }
            
            .notification-content {
                display: flex;
                justify-content: space-between;
                align-items: center;
                width: 100%;
            }
            
            .notification-close {
                background: none;
                border: none;
                font-size: 20px;
                cursor: pointer;
                opacity: 0.6;
                transition: opacity 0.2s;
            }
            
            .notification-close:hover {
                opacity: 1;
            }
        `;
        document.head.appendChild(style);
    }
});

console.log('%c✅ Utils.js Loaded', 'color: #10b981; font-size: 14px; font-weight: bold;');
