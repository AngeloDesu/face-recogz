
// ========================================
// TALABUKAS DASHBOARD - FIXED AUTH CHECK
// ========================================

const STORAGE_KEYS = {
    USERS: 'talabukas_users',
    MEMBERS: 'talabukas_members',
    LOANS: 'talabukas_loans',
    PAYMENTS: 'talabukas_payments',
    ACTIVE_USER: 'talabukas_active_user',
    SYSTEM_CONFIG: 'talabukas_config'
};

// Check authentication - FIXED
const activeUserStr = localStorage.getItem(STORAGE_KEYS.ACTIVE_USER);
console.log('🔍 Checking authentication...');
console.log('Active user data:', activeUserStr);

if (!activeUserStr) {
    console.log('❌ No active user found. Redirecting to login...');
    alert('Please log in to access the dashboard.');
    window.location.href = "index.html";
} else {
    console.log('✅ User authenticated');
    try {
        const activeUser = JSON.parse(activeUserStr);
        console.log('✅ User email:', activeUser.email);
    } catch (e) {
        console.error('❌ Error parsing user data:', e);
        window.location.href = "index.html";
    }
}

// Initialize system on load
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Dashboard initializing...');
    initializeDashboardSystem();
    createParticles();
    updateDateTime();
    setInterval(updateDateTime, 1000);
    checkModuleStatus();
    updateDashboardStats();
    displayWelcomeMessage();
});

// Initialize System
function initializeDashboardSystem() {
    // Initialize storage if empty
    if (!localStorage.getItem(STORAGE_KEYS.MEMBERS)) {
        localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.LOANS)) {
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PAYMENTS)) {
        localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify([]));
    }
    
    console.log('%c🏦 TalaBukas System Initialized', 'color: #6366f1; font-size: 18px; font-weight: bold;');
}

// Get Data from Storage
function getMembers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS) || '[]');
}

function getLoans() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.LOANS) || '[]');
}

function getPayments() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');
}

// Update Date & Time
function updateDateTime() {
    const now = new Date();
    
    const dateOptions = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    const formattedDate = now.toLocaleDateString("en-US", dateOptions);
    
    const timeOptions = { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit',
        hour12: true 
    };
    const formattedTime = now.toLocaleTimeString("en-US", timeOptions);
    
    const dateElement = document.getElementById('current-date');
    const timeElement = document.getElementById('current-time');
    
    if (dateElement) dateElement.textContent = formattedDate;
    if (timeElement) timeElement.textContent = formattedTime;
}

// Display Welcome Message
function displayWelcomeMessage() {
    try {
        const activeUserStr = localStorage.getItem(STORAGE_KEYS.ACTIVE_USER);
        const user = JSON.parse(activeUserStr);
        const adminNameEl = document.getElementById('adminName');
        if (adminNameEl && user.email) {
            const name = user.email.split('@')[0];
            adminNameEl.textContent = name.charAt(0).toUpperCase() + name.slice(1);
        }
        
        // Show greeting notification
        const hour = new Date().getHours();
        let greeting = hour < 12 ? '🌅 Good Morning' : hour < 18 ? '☀️ Good Afternoon' : '🌙 Good Evening';
        
        setTimeout(() => {
            showNotification(`${greeting}, Admin! Welcome to TalaBukas.`, 'success');
        }, 1000);
    } catch (e) {
        console.error('Error displaying welcome message:', e);
    }
}

// Update Dashboard Statistics
function updateDashboardStats() {
    const members = getMembers();
    const loans = getLoans();
    const payments = getPayments();
    
    // Count active members
    const activeMembers = members.filter(m => m.status === 'Active').length;
    
    // Count pending loans (only status === 'Pending', not approved or released)
    const pendingLoans = loans.filter(l => l.status === 'Pending').length;
    
    // Count overdue payments
    const today = new Date();
    const overdueLoans = loans.filter(l => {
        if (l.status === 'Released' && l.paymentStatus !== 'Fully Paid') {
            const dueDate = new Date(l.dueDate);
            return today > dueDate;
        }
        return false;
    }).length;
    
    // Update UI
    animateValue('activeMembersCount', activeMembers);
    animateValue('pendingLoansCount', pendingLoans);
    animateValue('overduePaymentsCount', overdueLoans);
    
    // Update module stats
    const memberCountEl = document.getElementById('memberCount');
    const loanCountEl = document.getElementById('loanCount');
    const paymentCountEl = document.getElementById('paymentCount');
    
    if (memberCountEl) memberCountEl.textContent = members.length;
    if (loanCountEl) loanCountEl.textContent = loans.length;
    if (paymentCountEl) paymentCountEl.textContent = payments.length;
}

// Animate Counter
function animateValue(elementId, targetValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const duration = 1000;
    const start = parseInt(element.textContent) || 0;
    const range = targetValue - start;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const current = Math.floor(start + (range * progress));
        
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Check Module Status and Enable/Disable
function checkModuleStatus() {
    const members = getMembers();
    const loans = getLoans();
    
    const activeMembers = members.filter(m => m.status === 'Active');
    const approvedLoans = loans.filter(l => l.status === 'Approved' || l.status === 'Released');
    
    // Update Module 2: Loan Application Status
    const loanModule = document.querySelector('[data-module="loan-application"]');
    const loanStatus = document.getElementById('status-loan');
    
    if (activeMembers.length === 0) {
        loanModule?.classList.add('disabled');
        if (loanStatus) {
            loanStatus.textContent = '⏳ Requires Members';
            loanStatus.style.background = 'rgba(239, 68, 68, 0.2)';
            loanStatus.style.color = '#ef4444';
        }
    } else {
        loanModule?.classList.remove('disabled');
        if (loanStatus) {
            loanStatus.textContent = '✓ Ready';
            loanStatus.style.background = 'rgba(16, 185, 129, 0.2)';
            loanStatus.style.color = '#10b981';
        }
    }
    
    // Update Module 3: Payment Transaction Status
    const paymentModule = document.querySelector('[data-module="payment-transaction"]');
    const paymentStatus = document.getElementById('status-payment');
    
    if (approvedLoans.length === 0) {
        paymentModule?.classList.add('disabled');
        if (paymentStatus) {
            paymentStatus.textContent = '⏳ Requires Loans';
            paymentStatus.style.background = 'rgba(239, 68, 68, 0.2)';
            paymentStatus.style.color = '#ef4444';
        }
    } else {
        paymentModule?.classList.remove('disabled');
        if (paymentStatus) {
            paymentStatus.textContent = '✓ Ready';
            paymentStatus.style.background = 'rgba(16, 185, 129, 0.2)';
            paymentStatus.style.color = '#10b981';
        }
    }
}

// Navigate to Module with Validation
function navigateToModule(moduleName) {
    const members = getMembers();
    const loans = getLoans();
    
    const activeMembers = members.filter(m => m.status === 'Active');
    const approvedLoans = loans.filter(l => l.status === 'Approved' || l.status === 'Released');
    
    // Validate dependencies
    if (moduleName === 'loan-application') {
        if (activeMembers.length === 0) {
            showNotification('⚠️ No active members found. Please register members first.', 'warning');
            highlightModule('member-registration');
            return;
        }
    }
    
    if (moduleName === 'payment-transaction') {
        if (approvedLoans.length === 0) {
            showNotification('⚠️ No approved loans found. Please process loan applications first.', 'warning');
            highlightModule('loan-application');
            return;
        }
    }
    
    // Navigate based on module
    switch(moduleName) {
        case 'member-registration':
            window.location.href = 'Member-Registration.html';
            break;
        case 'loan-application':
            window.location.href = 'Loan-Application.html';
            break;
        case 'payment-transaction':
            window.location.href = 'Payment-Transaction.html';
            break;
        case 'statistics':
            window.location.href = 'Statistics.html';
            break;
        default:
            showNotification('Module not found.', 'error');
    }
}

// Highlight Module
function highlightModule(moduleName) {
    const module = document.querySelector(`[data-module="${moduleName}"]`);
    if (module) {
        module.style.animation = 'none';
        setTimeout(() => {
            module.style.animation = 'pulse 1s ease-in-out 3';
        }, 10);
    }
}

// Quick Actions
function viewOverdueLoans() {
    const loans = getLoans();
    const today = new Date();
    
    const overdueLoans = loans.filter(l => {
        if (l.status === 'Released' && l.paymentStatus !== 'Fully Paid') {
            const dueDate = new Date(l.dueDate);
            return today > dueDate;
        }
        return false;
    });
    
    if (overdueLoans.length === 0) {
        showNotification('✅ No overdue loans found!', 'success');
    } else {
        let message = `⚠️ ${overdueLoans.length} Overdue Loan(s):\n\n`;
        overdueLoans.forEach(loan => {
            message += `• ${loan.loanId} - ${loan.memberName} (Due: ${new Date(loan.dueDate).toLocaleDateString()})\n`;
        });
        alert(message);
    }
}

function generateReport() {
    const members = getMembers();
    const loans = getLoans();
    const payments = getPayments();
    
    const totalLoanAmount = loans.reduce((sum, l) => sum + (parseFloat(l.totalAmount) || 0), 0);
    const totalPayments = payments.reduce((sum, p) => sum + (parseFloat(p.amountPaid) || 0), 0);
    const outstanding = totalLoanAmount - totalPayments;
    
    const report = `
📊 TALABUKAS FINANCIAL REPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👥 Total Members: ${members.length}
💰 Total Loans: ${loans.length}
💳 Total Payments: ${payments.length}

💵 Loan Amount Released: ₱${totalLoanAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
✅ Total Collected: ₱${totalPayments.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
⏳ Outstanding Balance: ₱${outstanding.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}

Generated: ${new Date().toLocaleString()}
    `;
    
    alert(report);
    console.log(report);
}

// Logout Function
function logout() {
    if (confirm('🚪 Are you sure you want to logout?')) {
        console.log('👋 Logging out...');
        
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_USER);
        
        showNotification('👋 Logged out successfully', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 500);
    }
}

// Create Particles
function createParticles() {
    const particlesContainer = document.querySelector('.particles');
    if (!particlesContainer) return;
    
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 4 + 2}px;
            height: ${Math.random() * 4 + 2}px;
            background: ${['#6366f1', '#ec4899', '#14b8a6'][Math.floor(Math.random() * 3)]};
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            opacity: 0.6;
            animation: float ${Math.random() * 10 + 15}s infinite ease-in-out;
            animation-delay: ${Math.random() * 5}s;
            box-shadow: 0 0 10px currentColor;
        `;
        particlesContainer.appendChild(particle);
    }
}

// Notification System
function showNotification(message, type = 'info') {
    NotificationManager.show(message, type, 4000);
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes float {
        0%, 100% { transform: translate(0, 0) rotate(0deg); }
        25% { transform: translate(100px, -100px) rotate(90deg); }
        50% { transform: translate(200px, 0) rotate(180deg); }
        75% { transform: translate(100px, 100px) rotate(270deg); }
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes fadeOut {
        to {
            opacity: 0;
            transform: translateX(400px);
        }
    }
    
    @keyframes pulse {
        0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.7);
        }
        50% {
            transform: scale(1.05);
            box-shadow: 0 0 0 20px rgba(99, 102, 241, 0);
        }
    }
`;
document.head.appendChild(style);

// Refresh data periodically
setInterval(() => {
    checkModuleStatus();
    updateDashboardStats();
}, 5000);

// Export functions
window.dashboardUtils = {
    getMembers,
    getLoans,
    getPayments,
    showNotification,
    navigateToModule,
    updateDashboardStats,
    checkModuleStatus,
    resetAllData
};

// Reset all system data (for development/testing)
function resetAllData() {
    if (!confirm('⚠️ WARNING: This will delete ALL data (users, members, loans, payments)!\n\nAre you sure you want to reset everything?\n\n(You can only press OK once more to confirm)')) {
        return;
    }
    
    if (!confirm('🚨 FINAL WARNING: This action CANNOT be undone!\n\nPress OK to permanently delete all data and reset to default.')) {
        return;
    }
    
    try {
        // Clear all data from localStorage
        localStorage.removeItem(STORAGE_KEYS.MEMBERS);
        localStorage.removeItem(STORAGE_KEYS.LOANS);
        localStorage.removeItem(STORAGE_KEYS.PAYMENTS);
        localStorage.removeItem(STORAGE_KEYS.SYSTEM_CONFIG);
        localStorage.removeItem('talabukas_config');
        localStorage.removeItem('talabukas_login_attempts');
        
        console.log('✅ All data cleared');
        
        // Reinitialize dashboard storage
        initializeDashboardSystem();
        
        alert('✅ All data has been reset! Page will reload...');
        
        setTimeout(() => {
            location.reload();
        }, 1000);
    } catch (error) {
        console.error('Error resetting data:', error);
        alert('❌ Error resetting data: ' + error.message);
    }
}

console.log('%c✅ Dashboard Ready', 'color: #10b981; font-size: 16px; font-weight: bold;');