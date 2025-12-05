
// ========================================
// TALABUKAS PAYMENT TRANSACTION MODULE (TFC-UC03)
// With Balance Validation & Auto Calculations
// ========================================

const STORAGE_KEYS = {
    LOANS: 'talabukas_loans',
    PAYMENTS: 'talabukas_payments'
};

let selectedLoan = null;

// Initialize on load
document.addEventListener('DOMContentLoaded', function() {
    checkPrerequisites();
    loadLoans();
    generatePaymentId();
    loadPayments();
    setTodayDate();
});

// Set today's date as default
function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('paymentDate').value = today;
}

// Check if prerequisites are met
function checkPrerequisites() {
    const loans = getLoans();
    const eligibleLoans = loans.filter(l => l.status === 'Approved' || l.status === 'Released');
    
    if (eligibleLoans.length === 0) {
        document.getElementById('prerequisiteBanner').classList.add('show');
        document.getElementById('formSection').style.opacity = '0.5';
        document.getElementById('formSection').style.pointerEvents = 'none';
        showNotification('⚠️ No eligible loans found. Please approve loans first.', 'warning');
    } else {
        document.getElementById('prerequisiteBanner').classList.remove('show');
        document.getElementById('formSection').style.opacity = '1';
        document.getElementById('formSection').style.pointerEvents = 'auto';
    }
}

// Get loans from storage
function getLoans() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.LOANS) || '[]');
}

// Update loan in storage
function updateLoan(loanId, updates) {
    const loans = getLoans();
    const loanIndex = loans.findIndex(l => l.loanId === loanId);
    
    if (loanIndex !== -1) {
        loans[loanIndex] = { ...loans[loanIndex], ...updates };
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));
    }
}

// Get payments from storage
function getPayments() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');
}

// Save payment to storage
function savePayment(payment) {
    const payments = getPayments();
    payments.push(payment);
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
}

// Load loans into dropdown
function loadLoans() {
    const loans = getLoans();
    const eligibleLoans = loans.filter(l => 
        (l.status === 'Approved' || l.status === 'Released') && 
        l.paymentStatus !== 'Fully Paid'
    );
    
    const select = document.getElementById('loanId');
    select.innerHTML = '<option value="">Choose a loan...</option>';
    
    eligibleLoans.forEach(loan => {
        const option = document.createElement('option');
        option.value = loan.loanId;
        option.textContent = `${loan.loanId} - ${loan.memberName} (Balance: ₱${loan.remainingBalance.toLocaleString()})`;
        option.dataset.loan = JSON.stringify(loan);
        select.appendChild(option);
    });
}

// Load loan details
function loadLoanDetails() {
    const select = document.getElementById('loanId');
    const selectedOption = select.options[select.selectedIndex];
    
    if (!selectedOption || !selectedOption.value) {
        document.getElementById('loanDetailsSection').style.display = 'none';
        document.getElementById('paymentSummarySection').style.display = 'none';
        selectedLoan = null;
        return;
    }
    
    selectedLoan = JSON.parse(selectedOption.dataset.loan);
    
    // Check if loan is overdue
    const today = new Date();
    const dueDate = new Date(selectedLoan.dueDate);
    const isOverdue = today > dueDate && selectedLoan.paymentStatus !== 'Fully Paid';
    const daysOverdue = isOverdue ? Math.floor((today - dueDate) / (1000 * 60 * 60 * 24)) : 0;
    
    const display = document.getElementById('loanDetailsDisplay');
    display.innerHTML = `
        <div class="detail-row">
            <span class="detail-label">Loan ID:</span>
            <span class="detail-value">${selectedLoan.loanId}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Member:</span>
            <span class="detail-value">${selectedLoan.memberName}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Loan Type:</span>
            <span class="detail-value">${selectedLoan.loanType}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Total Amount:</span>
            <span class="detail-value warning">₱${selectedLoan.totalAmount.toLocaleString()}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Monthly Payment:</span>
            <span class="detail-value">₱${selectedLoan.monthlyPayment.toLocaleString()}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Remaining Balance:</span>
            <span class="detail-value ${isOverdue ? 'danger' : 'success'}">₱${selectedLoan.remainingBalance.toLocaleString()}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Due Date:</span>
            <span class="detail-value ${isOverdue ? 'danger' : ''}">${new Date(selectedLoan.dueDate).toLocaleDateString()}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Payment Status:</span>
            <span class="detail-value ${isOverdue ? 'danger' : 'success'}">${isOverdue ? `⚠️ OVERDUE (${daysOverdue} days)` : selectedLoan.paymentStatus}</span>
        </div>
    `;
    
    document.getElementById('loanDetailsSection').style.display = 'block';
    
    // Set suggested amount
    document.getElementById('amountPaid').placeholder = `Suggested: ₱${selectedLoan.monthlyPayment.toFixed(2)}`;
}

// Calculate new balance
function calculateNewBalance() {
    if (!selectedLoan) return;
    
    const amountPaid = parseFloat(document.getElementById('amountPaid').value) || 0;
    const prevBalance = selectedLoan.remainingBalance;
    const newBalance = Math.max(0, prevBalance - amountPaid);
    
    // Update display
    document.getElementById('prevBalance').textContent = `₱${prevBalance.toLocaleString()}`;
    document.getElementById('paidAmount').textContent = `₱${amountPaid.toLocaleString()}`;
    document.getElementById('newBalance').textContent = `₱${newBalance.toLocaleString()}`;
    
    // Show overpayment warning
    const overpaymentWarning = document.getElementById('overpaymentWarning');
    if (amountPaid > prevBalance) {
        overpaymentWarning.style.display = 'block';
        overpaymentWarning.textContent = `⚠️ Payment exceeds remaining balance by ₱${(amountPaid - prevBalance).toFixed(2)}`;
    } else {
        overpaymentWarning.style.display = 'none';
    }
    
    document.getElementById('paymentSummarySection').style.display = 'block';
}

// Generate unique Payment ID
function generatePaymentId() {
    const payments = getPayments();
    const year = new Date().getFullYear();
    const count = payments.length + 1;
    const paymentId = `PAY-${year}-${String(count).padStart(5, '0')}`;
    document.getElementById('paymentId').value = paymentId;
    return paymentId;
}

// Handle form submission
document.getElementById('paymentForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Validate all required fields
    let isValid = true;
    
    const loanId = document.getElementById('loanId').value;
    const paymentDate = document.getElementById('paymentDate').value;
    const amountPaid = parseFloat(document.getElementById('amountPaid').value);
    const paymentMethod = document.getElementById('paymentMethod').value;
    
    if (!loanId) {
        showError('loanError');
        isValid = false;
    }
    
    if (!paymentDate) {
        showError('dateError');
        isValid = false;
    }
    
    if (!amountPaid || amountPaid <= 0) {
        showError('amountError');
        isValid = false;
    }
    
    if (!paymentMethod) {
        showError('methodError');
        isValid = false;
    }
    
    if (!isValid) {
        showNotification('❌ Please complete all required fields', 'error');
        return;
    }
    
    if (!selectedLoan) {
        showNotification('❌ Please select a valid loan', 'error');
        return;
    }
    
    // Validate amount does not exceed remaining balance
    if (amountPaid > selectedLoan.remainingBalance) {
        if (!confirm(`⚠️ Payment amount (₱${amountPaid.toFixed(2)}) exceeds remaining balance (₱${selectedLoan.remainingBalance.toFixed(2)}). \n\nDo you want to proceed? The excess will be recorded.`)) {
            return;
        }
    }
    
    // Calculate new balance
    const newBalance = Math.max(0, selectedLoan.remainingBalance - amountPaid);
    const isFullyPaid = newBalance === 0;
    
    // Create payment record
    const payment = {
        paymentId: document.getElementById('paymentId').value,
        loanId: selectedLoan.loanId,
        memberId: selectedLoan.memberId,
        memberName: selectedLoan.memberName,
        paymentDate: paymentDate,
        amountPaid: amountPaid,
        previousBalance: selectedLoan.remainingBalance,
        newBalance: newBalance,
        paymentMethod: paymentMethod,
        referenceNumber: document.getElementById('referenceNumber').value.trim(),
        remarks: document.getElementById('remarks').value.trim(),
        processedBy: 'Admin',
        processedAt: new Date().toISOString()
    };
    
    // Save payment
    savePayment(payment);
    
    // Update loan
    const updatedPaymentStatus = isFullyPaid ? 'Fully Paid' : 
        (newBalance < selectedLoan.totalAmount && newBalance > 0) ? 'Partial' : 
        'Unpaid';
    
    updateLoan(selectedLoan.loanId, {
        remainingBalance: newBalance,
        paymentStatus: updatedPaymentStatus,
        lastPaymentDate: paymentDate,
        lastPaymentAmount: amountPaid
    });
    
    // Show success notification
    const message = isFullyPaid ? 
        `✅ Payment processed! Loan ${selectedLoan.loanId} is now FULLY PAID! 🎉` :
        `✅ Payment of ₱${amountPaid.toFixed(2)} processed successfully!`;
    
    showNotification(message, 'success');
    playSound(880, 0.5);
    
    if (isFullyPaid) {
        createConfetti();
    }
    
    // Show receipt
    setTimeout(() => {
        showPaymentReceipt(payment);
    }, 1000);
    
    // Reset form after delay
    setTimeout(() => {
        resetForm();
        generatePaymentId();
        loadLoans();
        loadPayments();
        checkPrerequisites();
    }, 3000);
});

// Show error
function showError(errorId) {
    document.getElementById(errorId).classList.add('show');
}

// Reset form
function resetForm() {
    document.getElementById('paymentForm').reset();
    document.getElementById('loanDetailsSection').style.display = 'none';
    document.getElementById('paymentSummarySection').style.display = 'none';
    selectedLoan = null;
    
    // Clear all errors
    document.querySelectorAll('.error-message').forEach(error => {
        error.classList.remove('show');
    });
    
    generatePaymentId();
    setTodayDate();
    showNotification('Form reset successfully', 'info');
}

// Load and display payment history
function loadPayments() {
    const payments = getPayments();
    const paymentsList = document.getElementById('paymentsList');
    
    if (payments.length === 0) {
        paymentsList.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">No payment transactions yet.</div>';
        return;
    }
    
    // Sort by date (newest first)
    payments.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));
    
    paymentsList.innerHTML = payments.map(payment => `
        <div class="payment-card" onclick="viewPaymentDetails('${payment.paymentId}')">
            <div class="payment-header">
                <span class="payment-id">${payment.paymentId}</span>
                <span class="payment-date">${new Date(payment.paymentDate).toLocaleDateString()}</span>
            </div>
            <div class="payment-info">
                <div class="info-row">
                    <span class="info-label">Loan ID:</span>
                    <span class="info-value">${payment.loanId}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Member:</span>
                    <span class="info-value">${payment.memberName}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Amount Paid:</span>
                    <span class="info-value amount">₱${payment.amountPaid.toLocaleString()}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Method:</span>
                    <span class="info-value">${payment.paymentMethod}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">New Balance:</span>
                    <span class="info-value">₱${payment.newBalance.toLocaleString()}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Toggle payments view
function togglePaymentsView() {
    const paymentsSection = document.getElementById('paymentsSection');
    const formSection = document.getElementById('formSection');
    const toggleText = document.getElementById('toggleText');
    
    if (paymentsSection.style.display === 'none') {
        paymentsSection.style.display = 'block';
        formSection.style.display = 'none';
        toggleText.textContent = 'New Payment';
        loadPayments();
    } else {
        paymentsSection.style.display = 'none';
        formSection.style.display = 'block';
        toggleText.textContent = 'View Payments';
    }
}

// View payment details
function viewPaymentDetails(paymentId) {
    const payments = getPayments();
    const payment = payments.find(p => p.paymentId === paymentId);
    
    if (!payment) {
        showNotification('Payment not found', 'error');
        return;
    }
    
    showPaymentReceipt(payment);
}

// Show payment receipt
function showPaymentReceipt(payment) {
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <div style="text-align:center;padding:20px;background:rgba(16,185,129,0.1);border-radius:12px;margin-bottom:24px;">
            <div style="font-size:48px;margin-bottom:8px;">✅</div>
            <div style="font-size:24px;font-weight:700;color:var(--success);">Payment Successful!</div>
        </div>
        
        <div style="display:grid;gap:16px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">PAYMENT ID</div>
                    <div style="font-weight:700;color:var(--success);">${payment.paymentId}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">PAYMENT DATE</div>
                    <div style="font-weight:600;">${new Date(payment.paymentDate).toLocaleDateString()}</div>
                </div>
                
                <div style="grid-column:1/-1;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">LOAN ID</div>
                    <div style="font-weight:700;color:var(--primary);">${payment.loanId}</div>
                </div>
                
                <div style="grid-column:1/-1;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">MEMBER</div>
                    <div style="font-weight:600;">${payment.memberName} (${payment.memberId})</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">PREVIOUS BALANCE</div>
                    <div style="font-weight:600;">₱${payment.previousBalance.toLocaleString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">AMOUNT PAID</div>
                    <div style="font-weight:700;font-size:20px;color:var(--success);">₱${payment.amountPaid.toLocaleString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">NEW BALANCE</div>
                    <div style="font-weight:700;font-size:18px;color:${payment.newBalance === 0 ? 'var(--success)' : 'var(--warning)'};">₱${payment.newBalance.toLocaleString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">PAYMENT METHOD</div>
                    <div style="font-weight:600;">${payment.paymentMethod}</div>
                </div>
                
                ${payment.referenceNumber ? `
                <div style="grid-column:1/-1;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">REFERENCE NUMBER</div>
                    <div style="font-weight:600;">${payment.referenceNumber}</div>
                </div>
                ` : ''}
                
                ${payment.remarks ? `
                <div style="grid-column:1/-1;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">REMARKS</div>
                    <div>${payment.remarks}</div>
                </div>
                ` : ''}
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">PROCESSED BY</div>
                    <div>${payment.processedBy}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">PROCESSED AT</div>
                    <div>${new Date(payment.processedAt).toLocaleString()}</div>
                </div>
            </div>
            
            ${payment.newBalance === 0 ? `
                <div style="padding:16px;background:rgba(16,185,129,0.2);border-radius:12px;text-align:center;margin-top:16px;">
                    <div style="font-size:20px;font-weight:700;color:var(--success);">🎉 LOAN FULLY PAID! 🎉</div>
                    <div style="margin-top:8px;color:var(--text-muted);">This loan has been completely settled.</div>
                </div>
            ` : ''}
        </div>
    `;
    
    document.getElementById('paymentModal').classList.add('show');
}

// Close modal
function closeModal() {
    document.getElementById('paymentModal').classList.remove('show');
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
        animation: slideIn 0.5s ease-out, fadeOut 0.5s ease-out 4s forwards;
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
    setTimeout(() => notification.remove(), 4500);
}

// Sound and confetti (same as before)
function playSound(frequency, duration) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.value = frequency;
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    } catch (e) {}
}

function createConfetti() {
    const colors = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b'];
    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                width: ${Math.random() * 10 + 5}px;
                height: ${Math.random() * 10 + 5}px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                left: ${Math.random() * 100}%;
                top: -20px;
                border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                pointer-events: none;
                z-index: 10000;
                animation: confettiFall ${Math.random() * 2 + 2}s linear forwards;
            `;
            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 4000);
        }, i * 20);
    }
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
    @keyframes confettiFall {
        to { transform: translateY(${window.innerHeight + 100}px) rotate(${Math.random() * 720}deg); opacity: 0; }
    }
`;
document.head.appendChild(style);

console.log('%c✅ Payment Transaction Module Ready', 'color: #10b981; font-size: 16px; font-weight: bold;');