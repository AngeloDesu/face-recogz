
// ========================================
// TALABUKAS AUTHENTICATION - ENHANCED VERSION
// ========================================

// Storage key
const STORAGE_KEYS = {
    USERS: 'talabukas_users',
    ACTIVE_USER: 'talabukas_active_user',
    LOGIN_ATTEMPTS: 'talabukas_login_attempts'
};

// Security constants
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

// Initialize - Create default admin account if none exists
document.addEventListener('DOMContentLoaded', function() {
    initializeSystem();
    setupFormListeners();
});

function initializeSystem() {
    let users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    
    // Create default admin if no users exist
    if (users.length === 0) {
        const defaultAdmin = {
            email: 'admin@talabukas.com',
            password: 'admin123',
            createdAt: new Date().toISOString(),
            role: 'admin'
        };
        users.push(defaultAdmin);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        console.log('✅ Default admin created: admin@talabukas.com / admin123');
    }
}

// Setup form listeners
function setupFormListeners() {
    // Enter key to submit
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const form = this.closest('[id$="-form"]');
                if (form?.id === 'login-form') {
                    login();
                } else if (form?.id === 'signup-form') {
                    signUp();
                } else if (form?.id === 'forgot-password-form') {
                    resetPassword();
                }
            }
        });
    });
}

// Form transitions
function showSignUp() {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('forgot-password-form').style.display = 'none';
    document.getElementById('signup-form').style.display = 'block';
    clearErrors();
}

function showLogin() {
    document.getElementById('signup-form').style.display = 'none';
    document.getElementById('forgot-password-form').style.display = 'none';
    document.getElementById('login-form').style.display = 'block';
    clearErrors();
}

function showForgotPassword() {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('signup-form').style.display = 'none';
    document.getElementById('forgot-password-form').style.display = 'block';
    clearErrors();
}

// Clear errors
function clearErrors() {
    document.querySelectorAll('.error-message').forEach(el => el.innerText = '');
    document.querySelectorAll('.input-field').forEach(field => {
        field.classList.remove('error', 'success');
    });
}

// Validation helpers
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function checkPasswordStrength(password) {
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    return strength;
}

// Input sanitization
function sanitizeInput(input) {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
}

// Check login attempts
function checkLoginAttempts(email) {
    const attempts = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGIN_ATTEMPTS) || '{}');
    const key = `${email}_attempts`;
    const lockoutKey = `${email}_lockout`;
    
    if (attempts[lockoutKey] && new Date().getTime() < attempts[lockoutKey]) {
        const remainingTime = Math.ceil((attempts[lockoutKey] - new Date().getTime()) / 1000 / 60);
        throw new Error(`Account temporarily locked. Try again in ${remainingTime} minutes.`);
    }
    
    if (attempts[key] >= MAX_LOGIN_ATTEMPTS) {
        attempts[lockoutKey] = new Date().getTime() + LOCKOUT_DURATION;
        localStorage.setItem(STORAGE_KEYS.LOGIN_ATTEMPTS, JSON.stringify(attempts));
        throw new Error('Too many failed attempts. Account locked for 15 minutes.');
    }
}

// Record login attempt
function recordLoginAttempt(email, success) {
    const attempts = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGIN_ATTEMPTS) || '{}');
    const key = `${email}_attempts`;
    
    if (success) {
        attempts[key] = 0;
    } else {
        attempts[key] = (attempts[key] || 0) + 1;
    }
    
    localStorage.setItem(STORAGE_KEYS.LOGIN_ATTEMPTS, JSON.stringify(attempts));
}

// System notifications
function showNotification(message, type = 'info', duration = 4000) {
    if (typeof NotificationManager !== 'undefined') {
        NotificationManager.show(message, type, duration);
    } else {
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
}

/* ==================== LOGIN ==================== */
function login() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');

    // Clear previous errors
    clearErrors();
    errorDiv.innerText = '';

    // Validate inputs
    if (!username || !password) {
        errorDiv.innerText = '⚠️ Please fill in all fields.';
        return;
    }

    try {
        // Check login attempts
        checkLoginAttempts(username);
        
        // Get users from storage
        let users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        
        // Find matching user
        let user = users.find(u => 
            u.email.toLowerCase() === username.toLowerCase() && 
            u.password === password
        );

        if (user) {
            // Update last login
            user.lastLogin = new Date().toISOString();
            
            // Update users array
            const userIndex = users.findIndex(u => u.email === user.email);
            users[userIndex] = user;
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
            
            // Save active user session
            localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, JSON.stringify(user));
            
            // Record successful attempt
            recordLoginAttempt(username, true);
            
            console.log('✅ Login successful:', user.email);
            
            // Show success message
            errorDiv.style.color = '#10b981';
            errorDiv.innerText = '✅ Login successful! Redirecting...';
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 500);
            
        } else {
            // Record failed attempt
            recordLoginAttempt(username, false);
            errorDiv.innerText = '❌ Invalid username or password.';
            console.log('❌ Login failed');
        }
    } catch (error) {
        errorDiv.innerText = `❌ ${error.message}`;
        console.error('Login error:', error);
    }
}

/* ==================== SIGN UP ==================== */
function signUp() {
    const username = document.getElementById('signup-username').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;

    clearErrors();
    let hasErrors = false;

    // Validate username/email
    if (!username) {
        document.getElementById('signup-username-error').innerText = '⚠️ Email is required';
        hasErrors = true;
    } else if (!Validators.isEmail(username)) {
        document.getElementById('signup-username-error').innerText = '⚠️ Invalid email format';
        hasErrors = true;
    }

    // Validate password
    if (!password) {
        document.getElementById('signup-password-error').innerText = '⚠️ Password is required';
        hasErrors = true;
    } else if (password.length < 6) {
        document.getElementById('signup-password-error').innerText = '⚠️ Password must be at least 6 characters';
        hasErrors = true;
    } else {
        const strength = Validators.getPasswordStrength(password);
        if (strength.score === 'weak') {
            document.getElementById('signup-password-error').innerText = '⚠️ Password too weak. Add uppercase, numbers, or symbols';
            hasErrors = true;
        }
    }

    // Validate confirm password
    if (password !== confirmPassword) {
        document.getElementById('signup-confirm-password-error').innerText = '⚠️ Passwords do not match';
        hasErrors = true;
    }

    if (hasErrors) return;

    // Check if user already exists
    let users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    if (users.some(u => u.email.toLowerCase() === username.toLowerCase())) {
        document.getElementById('signup-username-error').innerText = '⚠️ Email already registered';
        return;
    }

    // Create new user
    const newUser = {
        email: username,
        password: password,
        createdAt: new Date().toISOString(),
        lastLogin: null,
        role: 'user'
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    console.log('✅ Sign up successful:', newUser.email);
    
    showNotification('✅ Account created successfully! You can now log in.', 'success', 3000);
    setTimeout(() => showLogin(), 1500);
}

/* ==================== RESET PASSWORD ==================== */
function resetPassword() {
    const email = document.getElementById("fp-email").value.trim();
    const newPass = document.getElementById("fp-new-password").value;
    const confirmPass = document.getElementById("fp-confirm-password").value;

    clearErrors();
    let hasErrors = false;

    // Validate email
    if (!email) {
        document.getElementById('fp-email-error').innerText = '⚠️ Email is required';
        hasErrors = true;
    } else if (!Validators.isEmail(email)) {
        document.getElementById('fp-email-error').innerText = '⚠️ Invalid email format';
        hasErrors = true;
    }

    // Validate new password
    if (!newPass) {
        document.getElementById('fp-new-password-error').innerText = '⚠️ New password is required';
        hasErrors = true;
    } else if (newPass.length < 6) {
        document.getElementById('fp-new-password-error').innerText = '⚠️ Password must be at least 6 characters';
        hasErrors = true;
    }

    // Validate confirm password
    if (newPass !== confirmPass) {
        document.getElementById('fp-confirm-password-error').innerText = '⚠️ Passwords do not match';
        hasErrors = true;
    }

    if (hasErrors) return;

    // Find and update user
    let users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    let userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());

    if (userIndex === -1) {
        document.getElementById('fp-email-error').innerText = '⚠️ Email not found';
        return;
    }

    users[userIndex].password = newPass;
    users[userIndex].passwordResetAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    console.log('✅ Password reset successful:', email);
    
    showNotification('✅ Password reset successful! You can now log in with your new password.', 'success', 3000);
    setTimeout(() => showLogin(), 1500);
}

// Reset all system data (for development/testing)
function resetAllData() {
    if (!confirm('⚠️ WARNING: This will delete ALL data (users, members, loans, payments)!\n\nAre you sure you want to reset everything?\n\n(You can only press OK once more to confirm)')) {
        return;
    }
    
    if (!confirm('🚨 FINAL WARNING: This action CANNOT be undone!\n\nPress OK to permanently delete all data and reset to default.')) {
        return;
    }
    
    try {
        // Clear all data
        localStorage.removeItem(STORAGE_KEYS.USERS);
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_USER);
        localStorage.removeItem(STORAGE_KEYS.LOGIN_ATTEMPTS);
        localStorage.removeItem('talabukas_members');
        localStorage.removeItem('talabukas_loans');
        localStorage.removeItem('talabukas_payments');
        localStorage.removeItem('talabukas_config');
        
        console.log('✅ All data cleared');
        
        // Reinitialize system
        initializeSystem();
        
        showNotification('✅ All data has been reset! Page will reload...', 'success', 2000);
        
        setTimeout(() => {
            location.reload();
        }, 2000);
    } catch (error) {
        console.error('Error resetting data:', error);
        showNotification('❌ Error resetting data', 'error', 3000);
    }
}

// Log system info
console.log('%c🏦 TALABUKAS AUTHENTICATION SYSTEM', 'color: #6366f1; font-size: 18px; font-weight: bold;');
console.log('%c✅ System Ready', 'color: #10b981; font-size: 14px;');
console.log('%cℹ️ Default Admin: admin@talabukas.com / admin123', 'color: #f59e0b; font-size: 12px;');