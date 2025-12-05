
// ========================================
// TALABUKAS STATISTICS MODULE (TFC-UC04)
// Complete Analytics & Reporting System
// ========================================

const STORAGE_KEYS = {
    MEMBERS: 'talabukas_members',
    LOANS: 'talabukas_loans',
    PAYMENTS: 'talabukas_payments'
};

let chartInstances = {};
let currentPeriod = 'month';
let currentStatus = 'all';

// Initialize on load
document.addEventListener('DOMContentLoaded', function() {
    try {
        loadAllData();
        setupCharts();
    } catch (error) {
        console.error('Error initializing Statistics:', error);
        showEmptyState();
    }
});

// Get data from storage
function getMembers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS) || '[]');
}

function getLoans() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.LOANS) || '[]');
}

function getPayments() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');
}

// Load all data and update dashboard
function loadAllData() {
    const members = getMembers();
    const loans = getLoans();
    const payments = getPayments();
    
    // Update summary cards
    updateSummaryCards(members, loans, payments);
    
    // Update charts
    updateAllCharts(members, loans, payments);
    
    // Update tables
    updateRecentTransactions(loans, payments);
    updateMonthlySummary(loans, payments);
    updateTopBorrowers(loans, payments, members);
}

// Update summary cards
function updateSummaryCards(members, loans, payments) {
    // Total Members
    const totalMembers = members.length;
    const activeMembers = members.filter(m => m.status === 'Active').length;
    animateValue('totalMembers', totalMembers);
    document.getElementById('membersChange').innerHTML = `<span>↑</span> <span>${activeMembers} active</span>`;
    
    // Total Loans Released
    const totalLoanAmount = loans.reduce((sum, l) => sum + (l.totalAmount || 0), 0);
    animateValue('totalLoans', totalLoanAmount, true);
    document.getElementById('loansChange').innerHTML = `<span>↑</span> <span>${loans.length} applications</span>`;
    
    // Total Collected
    const totalCollected = payments.reduce((sum, p) => sum + (p.amountPaid || 0), 0);
    animateValue('totalCollected', totalCollected, true);
    document.getElementById('collectedChange').innerHTML = `<span>↑</span> <span>${payments.length} payments</span>`;
    document.getElementById('collectedChange').className = 'card-change positive';
    
    // Outstanding Balance
    const totalOutstanding = loans.reduce((sum, l) => sum + (l.remainingBalance || 0), 0);
    animateValue('totalOutstanding', totalOutstanding, true);
    const pendingLoans = loans.filter(l => l.paymentStatus !== 'Fully Paid').length;
    document.getElementById('outstandingChange').innerHTML = `<span>—</span> <span>${pendingLoans} pending loans</span>`;
}

// Animate counter values
function animateValue(elementId, endValue, isCurrency = false) {
    const element = document.getElementById(elementId);
    const duration = 1500;
    const start = 0;
    const range = endValue - start;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = start + (range * easeOut);
        
        if (isCurrency) {
            element.textContent = '₱' + Math.floor(current).toLocaleString();
        } else {
            element.textContent = Math.floor(current);
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            if (isCurrency) {
                element.textContent = '₱' + endValue.toLocaleString();
            } else {
                element.textContent = endValue;
            }
        }
    }
    
    requestAnimationFrame(update);
}

// Show empty state message
function showEmptyState() {
    const container = document.querySelector('.container');
    if (container) {
        const message = document.createElement('div');
        message.style.cssText = 'text-align:center;padding:40px;background:var(--card-glass);border-radius:20px;margin-top:20px;';
        message.innerHTML = '<h2>📊 No Data Yet</h2><p style="margin-top:10px;color:var(--text-muted);">Start by registering members and processing loans to see statistics and reports.</p>';
        container.appendChild(message);
    }
}

// Setup and update all charts
function setupCharts() {
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';
    Chart.defaults.font.family = 'Poppins';
}

function updateAllCharts(members, loans, payments) {
    try {
        updateLoanTrendsChart(loans);
        updateLoanStatusChart(loans);
        updatePaymentComparisonChart(loans, payments);
        updatePaymentTrendsChart(payments);
    } catch (error) {
        console.error('Error updating charts:', error);
    }
}

// Loan Trends Chart
function updateLoanTrendsChart(loans) {
    try {
        const ctx = document.getElementById('loanTrendsChart');
        if (!ctx) return;
        
        // Destroy existing chart
        if (chartInstances.loanTrends) {
            chartInstances.loanTrends.destroy();
        }
        
        // Group by month
        const monthlyData = getMonthlyLoanData(loans);
        
    chartInstances.loanTrends = new Chart(ctx, {
        type: 'line',
        data: {
            labels: monthlyData.labels,
            datasets: [{
                label: 'Loan Amount Released',
                data: monthlyData.amounts,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 6,
                pointHoverRadius: 8
            }, {
                label: 'Number of Loans',
                data: monthlyData.counts,
                borderColor: '#ec4899',
                backgroundColor: 'rgba(236, 72, 153, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        padding: 15,
                        font: { size: 12, weight: '600' }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    padding: 12,
                    titleFont: { size: 14, weight: '700' },
                    bodyFont: { size: 13 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
    } catch (error) {
        console.error('Error updating loan trends chart:', error);
    }
}

// Loan Status Chart
function updateLoanStatusChart(loans) {
    try {
        const ctx = document.getElementById('loanStatusChart');
        if (!ctx) return;
        
        if (chartInstances.loanStatus) {
            chartInstances.loanStatus.destroy();
        }
        
        const statusCounts = {
            'Pending': loans.filter(l => l.status === 'Pending').length,
            'Approved': loans.filter(l => l.status === 'Approved').length,
            'Released': loans.filter(l => l.status === 'Released').length,
            'Declined': loans.filter(l => l.status === 'Declined').length
        };
        
        chartInstances.loanStatus = new Chart(ctx, {
            type: 'doughnut',
        data: {
            labels: Object.keys(statusCounts),
            datasets: [{
                data: Object.values(statusCounts),
                backgroundColor: [
                    '#f59e0b',
                    '#10b981',
                    '#6366f1',
                    '#ef4444'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: { size: 12, weight: '600' }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    padding: 12
                }
            }
        }
    });
    } catch (error) {
        console.error('Error updating loan status chart:', error);
    }
}

// Payment Comparison Chart
function updatePaymentComparisonChart(loans, payments) {
    try {
        const ctx = document.getElementById('paymentComparisonChart');
        if (!ctx) return;
        
        if (chartInstances.paymentComparison) {
            chartInstances.paymentComparison.destroy();
        }
        
        const totalLoanAmount = loans.reduce((sum, l) => sum + (l.totalAmount || 0), 0);
        const totalPaid = payments.reduce((sum, p) => sum + (p.amountPaid || 0), 0);
        const totalOutstanding = loans.reduce((sum, l) => sum + (l.remainingBalance || 0), 0);
        
        chartInstances.paymentComparison = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Total Loans', 'Collected', 'Outstanding'],
                datasets: [{
                label: 'Amount (₱)',
                data: [totalLoanAmount, totalPaid, totalOutstanding],
                backgroundColor: [
                    'rgba(99, 102, 241, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)'
                ],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return '₱' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: {
                        callback: function(value) {
                            return '₱' + value.toLocaleString();
                        }
                    }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
    } catch (error) {
        console.error('Error updating payment comparison chart:', error);
    }
}

// Payment Trends Chart
function updatePaymentTrendsChart(payments) {
    try {
        const ctx = document.getElementById('paymentTrendsChart');
        if (!ctx) return;
        
        if (chartInstances.paymentTrends) {
        chartInstances.paymentTrends.destroy();
    }
    
    const monthlyPayments = getMonthlyPaymentData(payments);
    
    chartInstances.paymentTrends = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthlyPayments.labels,
            datasets: [{
                label: 'Payments Collected',
                data: monthlyPayments.amounts,
                backgroundColor: 'rgba(16, 185, 129, 0.8)',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return '₱' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: {
                        callback: function(value) {
                            return '₱' + value.toLocaleString();
                        }
                    }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
    } catch (error) {
        console.error('Error updating payment trends chart:', error);
    }
}

// Get monthly loan data
function getMonthlyLoanData(loans) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    const monthlyAmounts = new Array(12).fill(0);
    const monthlyCounts = new Array(12).fill(0);
    
    loans.forEach(loan => {
        const date = new Date(loan.applicationDate);
        if (date.getFullYear() === currentYear) {
            const month = date.getMonth();
            monthlyAmounts[month] += loan.totalAmount || 0;
            monthlyCounts[month]++;
        }
    });
    
    return {
        labels: months,
        amounts: monthlyAmounts,
        counts: monthlyCounts
    };
}

// Get monthly payment data
function getMonthlyPaymentData(payments) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    const monthlyAmounts = new Array(12).fill(0);
    
    payments.forEach(payment => {
        const date = new Date(payment.paymentDate);
        if (date.getFullYear() === currentYear) {
            const month = date.getMonth();
            monthlyAmounts[month] += payment.amountPaid || 0;
        }
    });
    
    return {
        labels: months,
        amounts: monthlyAmounts
    };
}

// Update recent transactions
function updateRecentTransactions(loans, payments) {
    const tbody = document.getElementById('recentTransactions');
    
    // Combine loans and payments
    const transactions = [];
    
    loans.forEach(loan => {
        transactions.push({
            date: new Date(loan.applicationDate),
            type: 'Loan',
            id: loan.loanId,
            member: loan.memberName,
            amount: loan.totalAmount,
            status: loan.status
        });
    });
    
    payments.forEach(payment => {
        transactions.push({
            date: new Date(payment.paymentDate),
            type: 'Payment',
            id: payment.paymentId,
            member: payment.memberName,
            amount: payment.amountPaid,
            status: 'Completed'
        });
    });
    
    // Sort by date (newest first)
    transactions.sort((a, b) => b.date - a.date);
    
    // Take top 10
    const recentTransactions = transactions.slice(0, 10);
    
    if (recentTransactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><div class="empty-icon">📭</div><div>No transactions found</div></td></tr>';
        return;
    }
    
    tbody.innerHTML = recentTransactions.map(t => `
        <tr>
            <td>${t.date.toLocaleDateString()}</td>
            <td><strong>${t.type}</strong></td>
            <td>${t.id}</td>
            <td>${t.member}</td>
            <td style="font-weight:700;color:${t.type === 'Payment' ? 'var(--success)' : 'var(--warning)'}">₱${t.amount.toLocaleString()}</td>
            <td><span class="status-badge status-${t.status.toLowerCase()}">${t.status}</span></td>
        </tr>
    `).join('');
}

// Update monthly summary
function updateMonthlySummary(loans, payments) {
    const tbody = document.getElementById('monthlySummary');
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const currentYear = new Date().getFullYear();
    
    const monthlySummary = months.map((month, index) => {
        const loansThisMonth = loans.filter(l => {
            const date = new Date(l.applicationDate);
            return date.getFullYear() === currentYear && date.getMonth() === index;
        });
        
        const paymentsThisMonth = payments.filter(p => {
            const date = new Date(p.paymentDate);
            return date.getFullYear() === currentYear && date.getMonth() === index;
        });
        
        const loansReleased = loansThisMonth.reduce((sum, l) => sum + (l.totalAmount || 0), 0);
        const paymentsCollected = paymentsThisMonth.reduce((sum, p) => sum + (p.amountPaid || 0), 0);
        const outstanding = loansThisMonth.reduce((sum, l) => sum + (l.remainingBalance || 0), 0);
        const collectionRate = loansReleased > 0 ? ((paymentsCollected / loansReleased) * 100).toFixed(1) : 0;
        
        return {
            month,
            loansReleased,
            paymentsCollected,
            outstanding,
            collectionRate
        };
    }).reverse(); // Show newest first
    
    tbody.innerHTML = monthlySummary.map(m => `
        <tr>
            <td><strong>${m.month}</strong></td>
            <td>₱${m.loansReleased.toLocaleString()}</td>
            <td style="color:var(--success);font-weight:600;">₱${m.paymentsCollected.toLocaleString()}</td>
            <td style="color:var(--warning);font-weight:600;">₱${m.outstanding.toLocaleString()}</td>
            <td>
                <div style="display:flex;align-items:center;gap:8px;">
                    <div style="flex:1;background:rgba(255,255,255,0.1);height:8px;border-radius:4px;overflow:hidden;">
                        <div style="width:${m.collectionRate}%;height:100%;background:var(--success);transition:width 0.3s;"></div>
                    </div>
                    <span style="font-weight:600;min-width:50px;">${m.collectionRate}%</span>
                </div>
            </td>
        </tr>
    `).join('');
}

// Update top borrowers
function updateTopBorrowers(loans, payments, members) {
    const tbody = document.getElementById('topBorrowers');
    
    // Group by member
    const borrowerMap = {};
    
    loans.forEach(loan => {
        if (!borrowerMap[loan.memberId]) {
            borrowerMap[loan.memberId] = {
                memberId: loan.memberId,
                name: loan.memberName,
                totalBorrowed: 0,
                totalPaid: 0,
                status: 'Active'
            };
        }
        borrowerMap[loan.memberId].totalBorrowed += loan.totalAmount || 0;
    });
    
    payments.forEach(payment => {
        if (borrowerMap[payment.memberId]) {
            borrowerMap[payment.memberId].totalPaid += payment.amountPaid || 0;
        }
    });
    
    // Convert to array and sort
    const borrowers = Object.values(borrowerMap)
        .sort((a, b) => b.totalBorrowed - a.totalBorrowed)
        .slice(0, 10);
    
    if (borrowers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><div class="empty-icon">👤</div><div>No borrowers found</div></td></tr>';
        return;
    }
    
    tbody.innerHTML = borrowers.map((b, index) => `
        <tr>
            <td><strong>${index + 1}</strong></td>
            <td>${b.memberId}</td>
            <td>${b.name}</td>
            <td style="font-weight:700;color:var(--warning);">₱${b.totalBorrowed.toLocaleString()}</td>
            <td style="font-weight:700;color:var(--success);">₱${b.totalPaid.toLocaleString()}</td>
            <td><span class="status-badge status-active">${b.status}</span></td>
        </tr>
    `).join('');
}

// Filter functions
function filterByPeriod() {
    currentPeriod = document.getElementById('periodFilter').value;
    refreshData();
}

function filterByStatus() {
    currentStatus = document.getElementById('statusFilter').value;
    refreshData();
}

// Refresh data
function refreshData() {
    showNotification('📊 Refreshing data...', 'info');
    loadAllData();
    setTimeout(() => {
        showNotification('✅ Data refreshed successfully!', 'success');
    }, 500);
}

// Export report
function exportReport() {
    const members = getMembers();
    const loans = getLoans();
    const payments = getPayments();
    
    const totalLoanAmount = loans.reduce((sum, l) => sum + (l.totalAmount || 0), 0);
    const totalPaid = payments.reduce((sum, p) => sum + (p.amountPaid || 0), 0);
    const totalOutstanding = loans.reduce((sum, l) => sum + (l.remainingBalance || 0), 0);
    
    const report = `
╔══════════════════════════════════════════════════════════════╗
║         TALABUKAS FINANCIAL COOPERATIVE                      ║
║              COMPREHENSIVE REPORT                            ║
╚══════════════════════════════════════════════════════════════╝

Generated: ${new Date().toLocaleString()}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SUMMARY STATISTICS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👥 Total Members:              ${members.length}
   Active Members:             ${members.filter(m => m.status === 'Active').length}

💰 Total Loans:                ${loans.length}
   Pending:                    ${loans.filter(l => l.status === 'Pending').length}
   Approved:                   ${loans.filter(l => l.status === 'Approved').length}
   Released:                   ${loans.filter(l => l.status === 'Released').length}
   Declined:                   ${loans.filter(l => l.status === 'Declined').length}

💵 Financial Summary:
   Total Loan Amount:          ₱${totalLoanAmount.toLocaleString()}
   Total Collected:            ₱${totalPaid.toLocaleString()}
   Outstanding Balance:        ₱${totalOutstanding.toLocaleString()}
   Collection Rate:            ${((totalPaid / totalLoanAmount) * 100).toFixed(2)}%

💳 Payment Transactions:       ${payments.length}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

This report was generated automatically by TalaBukas System.
For more details, visit the Statistics Dashboard.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();
    
    // Create and download file
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TalaBukas_Report_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('✅ Report exported successfully!', 'success');
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        color: #fff;
        font-weight: 600;
        font-size: 14px;
        z-index: 10000;
        animation: slideIn 0.5s ease-out, fadeOut 0.5s ease-out 3s forwards;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        max-width: 400px;
    `;
    
    const colors = {
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444',
        info: '#6366f1'
    };
    
    notification.style.borderLeft = `4px solid ${colors[type] || colors.info}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3500);
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes fadeOut {
        to { opacity: 0; transform: translateX(400px); }
    }
`;
document.head.appendChild(style);

console.log('%c✅ Statistics Module Ready', 'color: #10b981; font-size: 16px; font-weight: bold;');
console.log('%c📊 All data loaded and charts initialized', 'color: #6366f1; font-size: 14px;');