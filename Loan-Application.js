
// ========================================
// TALABUKAS LOAN APPLICATION MODULE (TFC-UC02)
// With Member Validation & Auto Calculations
// ========================================

const STORAGE_KEYS = {
    MEMBERS: 'talabukas_members',
    LOANS: 'talabukas_loans'
};

let selectedMember = null;

// Initialize on load
document.addEventListener('DOMContentLoaded', function() {
    checkPrerequisites();
    loadMembers();
    generateLoanId();
    loadLoans();
});

// Check if prerequisites are met
function checkPrerequisites() {
    const members = getMembers();
    const activeMembers = members.filter(m => m.status === 'Active');
    
    if (activeMembers.length === 0) {
        document.getElementById('prerequisiteBanner').classList.add('show');
        document.getElementById('formSection').style.opacity = '0.5';
        document.getElementById('formSection').style.pointerEvents = 'none';
        showNotification('⚠️ No active members found. Please register members first.', 'warning');
    } else {
        document.getElementById('prerequisiteBanner').classList.remove('show');
        document.getElementById('formSection').style.opacity = '1';
        document.getElementById('formSection').style.pointerEvents = 'auto';
    }
}

// Get members from storage
function getMembers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS) || '[]');
}

// Get loans from storage
function getLoans() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.LOANS) || '[]');
}

// Save loan to storage
function saveLoan(loan) {
    const loans = getLoans();
    loans.push(loan);
    localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));
}

// Load members into dropdown
function loadMembers() {
    const members = getMembers();
    const activeMembers = members.filter(m => m.status === 'Active');
    const select = document.getElementById('memberId');
    
    select.innerHTML = '<option value="">Choose a member...</option>';
    
    activeMembers.forEach(member => {
        const option = document.createElement('option');
        option.value = member.memberId;
        option.textContent = `${member.fullName} (${member.memberId})`;
        option.dataset.member = JSON.stringify(member);
        select.appendChild(option);
    });
}

// Load member information
function loadMemberInfo() {
    const select = document.getElementById('memberId');
    const selectedOption = select.options[select.selectedIndex];
    
    if (!selectedOption || !selectedOption.value) {
        document.getElementById('memberInfoSection').style.display = 'none';
        selectedMember = null;
        return;
    }
    
    selectedMember = JSON.parse(selectedOption.dataset.member);
    
    const display = document.getElementById('memberInfoDisplay');
    display.innerHTML = `
        <div class="member-info-item">
            <div class="member-info-label">Member ID</div>
            <div class="member-info-value">${selectedMember.memberId}</div>
        </div>
        <div class="member-info-item">
            <div class="member-info-label">Full Name</div>
            <div class="member-info-value">${selectedMember.fullName}</div>
        </div>
        <div class="member-info-item">
            <div class="member-info-label">Contact</div>
            <div class="member-info-value">${selectedMember.contactNumber}</div>
        </div>
        <div class="member-info-item">
            <div class="member-info-label">Monthly Income</div>
            <div class="member-info-value">₱${selectedMember.monthlyIncome.toLocaleString()}</div>
        </div>
        <div class="member-info-item">
            <div class="member-info-label">Source of Income</div>
            <div class="member-info-value">${selectedMember.sourceOfIncome}</div>
        </div>
        <div class="member-info-item">
            <div class="member-info-label">Status</div>
            <div class="member-info-value" style="color:var(--success);">✓ ${selectedMember.status}</div>
        </div>
    `;
    
    document.getElementById('memberInfoSection').style.display = 'block';
}

// Generate unique Loan ID
function generateLoanId() {
    const loans = getLoans();
    const year = new Date().getFullYear();
    const count = loans.length + 1;
    const loanId = `LOAN-${year}-${String(count).padStart(5, '0')}`;
    document.getElementById('loanId').value = loanId;
    return loanId;
}

// Calculate loan amortization
function calculateAmortization() {
    const amount = parseFloat(document.getElementById('loanAmount').value);
    const term = parseInt(document.getElementById('paymentTerm').value);
    const rate = parseFloat(document.getElementById('interestRate').value);
    
    if (!amount || !term || !rate) {
        document.getElementById('calculationBox').style.display = 'none';
        return;
    }
    
    // Simple interest calculation: Total = Principal * (1 + rate * time)
    const interestAmount = amount * (rate / 100) * (term / 12);
    const totalAmount = amount + interestAmount;
    const monthlyPayment = totalAmount / term;
    
    // Update display
    document.getElementById('displayPrincipal').textContent = `₱${amount.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
    document.getElementById('displayRate').textContent = `${rate}% per annum`;
    document.getElementById('displayTerm').textContent = `${term} months`;
    document.getElementById('displayInterest').textContent = `₱${interestAmount.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
    document.getElementById('displayMonthly').textContent = `₱${monthlyPayment.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
    document.getElementById('displayTotal').textContent = `₱${totalAmount.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
    
    document.getElementById('calculationBox').style.display = 'block';
    
    return {
        principalAmount: amount,
        interestAmount: interestAmount,
        totalAmount: totalAmount,
        monthlyPayment: monthlyPayment
    };
}

// Handle form submission
document.getElementById('loanApplicationForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Validate all required fields
    let isValid = true;
    
    const memberId = document.getElementById('memberId').value;
    const loanType = document.getElementById('loanType').value;
    const loanAmount = document.getElementById('loanAmount').value;
    const purpose = document.getElementById('purpose').value.trim();
    const paymentTerm = document.getElementById('paymentTerm').value;
    const interestRate = document.getElementById('interestRate').value;
    
    if (!memberId) {
        showError('memberError');
        isValid = false;
    }
    
    if (!loanType) {
        showError('loanTypeError');
        isValid = false;
    }
    
    if (!loanAmount) {
        showError('amountError');
        isValid = false;
    }
    
    if (!purpose) {
        showError('purposeError');
        isValid = false;
    }
    
    if (!paymentTerm) {
        showError('termError');
        isValid = false;
    }
    
    if (!interestRate) {
        showError('rateError');
        isValid = false;
    }
    
    if (!isValid) {
        showNotification('❌ Please complete all required fields', 'error');
        return;
    }
    
    if (!selectedMember) {
        showNotification('❌ Please select a valid member', 'error');
        return;
    }
    
    // Calculate amounts
    const calculation = calculateAmortization();
    
    // Create loan application object
    const loan = {
        loanId: document.getElementById('loanId').value,
        memberId: selectedMember.memberId,
        memberName: selectedMember.fullName,
        memberContact: selectedMember.contactNumber,
        memberEmail: selectedMember.email,
        loanType: loanType,
        principalAmount: calculation.principalAmount,
        interestRate: parseFloat(interestRate),
        paymentTerm: parseInt(paymentTerm),
        purpose: purpose,
        interestAmount: calculation.interestAmount,
        totalAmount: calculation.totalAmount,
        monthlyPayment: calculation.monthlyPayment,
        remainingBalance: calculation.totalAmount,
        status: 'Pending', // Pending, Approved, Released, Declined
        applicationDate: new Date().toISOString(),
        approvedDate: null,
        releasedDate: null,
        dueDate: calculateDueDate(parseInt(paymentTerm)),
        appliedBy: 'Admin',
        notes: '',
        paymentStatus: 'Unpaid' // Unpaid, Partial, Fully Paid, Overdue
    };
    
    // Save loan
    saveLoan(loan);
    
    // Show success notification
    showNotification(`✅ Loan application ${loan.loanId} submitted successfully!`, 'success');
    playSound(880, 0.5);
    createConfetti();
    
    // Reset form after delay
    setTimeout(() => {
        resetForm();
        generateLoanId();
        loadLoans();
    }, 2000);
});

// Calculate due date
function calculateDueDate(months) {
    const today = new Date();
    today.setMonth(today.getMonth() + months);
    return today.toISOString();
}

// Show error
function showError(errorId) {
    document.getElementById(errorId).classList.add('show');
}

// Reset form
function resetForm() {
    document.getElementById('loanApplicationForm').reset();
    document.getElementById('memberInfoSection').style.display = 'none';
    document.getElementById('calculationBox').style.display = 'none';
    selectedMember = null;
    
    // Clear all errors
    document.querySelectorAll('.error-message').forEach(error => {
        error.classList.remove('show');
    });
    
    generateLoanId();
    showNotification('Form reset successfully', 'info');
}

// Load and display loans
function loadLoans() {
    const loans = getLoans();
    
    // Separate loans by category
    const pendingLoans = loans.filter(l => l.status === 'Pending');
    const activeLoans = loans.filter(l => 
        (l.status === 'Approved' || l.status === 'Released') && 
        l.paymentStatus !== 'Fully Paid'
    );
    const completedLoans = loans.filter(l => l.paymentStatus === 'Fully Paid');
    const declinedLoans = loans.filter(l => l.status === 'Declined');
    
    // Display pending loans
    displayLoanCategory('pendingLoansList', pendingLoans);
    
    // Display active loans
    displayLoanCategory('activeLoansList', activeLoans);
    
    // Display completed loans
    displayLoanCategory('completedLoansList', completedLoans);
    
    // Display declined loans
    displayLoanCategory('declinedLoansList', declinedLoans);
}

// Display loans in a category
function displayLoanCategory(elementId, loans) {
    const element = document.getElementById(elementId);
    
    if (!element) return;
    
    if (loans.length === 0) {
        element.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">No loans in this category.</div>';
        return;
    }
    
    element.innerHTML = loans.map(loan => `
        <div class="loan-card" onclick="viewLoanDetails('${loan.loanId}')">
            <div class="loan-header">
                <span class="loan-id">${loan.loanId}</span>
                <span class="loan-status ${loan.status.toLowerCase()}">${loan.status}</span>
            </div>
            <div class="loan-member">${loan.memberName}</div>
            <div class="loan-info">
                <div>
                    <div class="info-label">Loan Type</div>
                    <div class="info-value">${loan.loanType}</div>
                </div>
                <div>
                    <div class="info-label">Amount</div>
                    <div class="info-value amount">₱${loan.totalAmount.toLocaleString()}</div>
                </div>
                <div>
                    <div class="info-label">Term</div>
                    <div class="info-value">${loan.paymentTerm} months</div>
                </div>
                <div>
                    <div class="info-label">Monthly</div>
                    <div class="info-value">₱${loan.monthlyPayment.toLocaleString()}</div>
                </div>
                <div>
                    <div class="info-label">Applied</div>
                    <div class="info-value">${new Date(loan.applicationDate).toLocaleDateString()}</div>
                </div>
                <div>
                    <div class="info-label">Payment Status</div>
                    <div class="info-value">${loan.paymentStatus}</div>
                </div>
            </div>
        </div>
    `).join('');
}

// Show specific loan category
function showLoanCategory(category) {
    // Hide all categories
    document.getElementById('pendingLoans').style.display = 'none';
    document.getElementById('activeLoans').style.display = 'none';
    document.getElementById('completedLoans').style.display = 'none';
    document.getElementById('declinedLoans').style.display = 'none';
    
    // Remove active class from all tabs
    document.getElementById('pendingTab').classList.remove('active');
    document.getElementById('activeTab').classList.remove('active');
    document.getElementById('completedTab').classList.remove('active');
    document.getElementById('declinedTab').classList.remove('active');
    
    // Show selected category
    switch(category) {
        case 'pending':
            document.getElementById('pendingLoans').style.display = 'block';
            document.getElementById('pendingTab').classList.add('active');
            break;
        case 'active':
            document.getElementById('activeLoans').style.display = 'block';
            document.getElementById('activeTab').classList.add('active');
            break;
        case 'completed':
            document.getElementById('completedLoans').style.display = 'block';
            document.getElementById('completedTab').classList.add('active');
            break;
        case 'declined':
            document.getElementById('declinedLoans').style.display = 'block';
            document.getElementById('declinedTab').classList.add('active');
            break;
    }
}

// Toggle loans view
function toggleLoansView() {
    const loansSection = document.getElementById('loansSection');
    const formSection = document.getElementById('formSection');
    const toggleText = document.getElementById('toggleText');
    
    if (loansSection.style.display === 'none') {
        loansSection.style.display = 'block';
        formSection.style.display = 'none';
        toggleText.textContent = 'New Application';
        loadLoans();
    } else {
        loansSection.style.display = 'none';
        formSection.style.display = 'block';
        toggleText.textContent = 'View Loans';
    }
}

// View loan details
function viewLoanDetails(loanId) {
    const loans = getLoans();
    const loan = loans.find(l => l.loanId === loanId);
    
    if (!loan) {
        showNotification('Loan not found', 'error');
        return;
    }
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <div style="display:grid;gap:20px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">LOAN ID</div>
                    <div style="font-weight:700;color:var(--primary);">${loan.loanId}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">STATUS</div>
                    <div><span class="loan-status ${loan.status.toLowerCase()}">${loan.status}</span></div>
                </div>
                
                <div style="grid-column:1/-1;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">MEMBER</div>
                    <div style="font-weight:600;">${loan.memberName} (${loan.memberId})</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">LOAN TYPE</div>
                    <div>${loan.loanType}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">PAYMENT TERM</div>
                    <div>${loan.paymentTerm} months</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">INTEREST RATE</div>
                    <div>${loan.interestRate}% per annum</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">PRINCIPAL AMOUNT</div>
                    <div style="font-weight:600;">₱${loan.principalAmount.toLocaleString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">INTEREST AMOUNT</div>
                    <div style="font-weight:600;">₱${loan.interestAmount.toLocaleString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">TOTAL AMOUNT</div>
                    <div style="font-weight:700;font-size:18px;color:var(--warning);">₱${loan.totalAmount.toLocaleString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">MONTHLY PAYMENT</div>
                    <div style="font-weight:700;color:var(--success);">₱${loan.monthlyPayment.toLocaleString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">REMAINING BALANCE</div>
                    <div style="font-weight:600;">₱${loan.remainingBalance.toLocaleString()}</div>
                </div>
                
                <div style="grid-column:1/-1;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">PURPOSE</div>
                    <div>${loan.purpose}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">APPLICATION DATE</div>
                    <div>${new Date(loan.applicationDate).toLocaleString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">DUE DATE</div>
                    <div>${new Date(loan.dueDate).toLocaleDateString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">PAYMENT STATUS</div>
                    <div style="font-weight:600;">${loan.paymentStatus}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">APPLIED BY</div>
                    <div>${loan.appliedBy}</div>
                </div>
            </div>
            
            ${loan.status === 'Pending' ? `
                <div style="display:flex;gap:12px;margin-top:16px;">
                    <button class="btn btn-primary" style="flex:1;" onclick="updateLoanStatus('${loan.loanId}', 'Approved')">✓ Approve</button>
                    <button class="btn" style="flex:1;background:var(--danger);" onclick="updateLoanStatus('${loan.loanId}', 'Declined')">✗ Decline</button>
                </div>
            ` : ''}
            
            ${loan.status === 'Approved' ? `
                <div style="margin-top:16px;">
                    <button class="btn btn-primary" style="width:100%;" onclick="updateLoanStatus('${loan.loanId}', 'Released')">💵 Release Loan</button>
                </div>
            ` : ''}
        </div>
    `;
    
    document.getElementById('loanModal').classList.add('show');
}

// Update loan status
function updateLoanStatus(loanId, newStatus) {
    const loans = getLoans();
    const loanIndex = loans.findIndex(l => l.loanId === loanId);
    
    if (loanIndex === -1) {
        showNotification('Loan not found', 'error');
        return;
    }
    
    loans[loanIndex].status = newStatus;
    
    if (newStatus === 'Approved') {
        loans[loanIndex].approvedDate = new Date().toISOString();
    } else if (newStatus === 'Released') {
        loans[loanIndex].releasedDate = new Date().toISOString();
    }
    
    localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));
    
    showNotification(`✅ Loan ${loanId} ${newStatus.toLowerCase()} successfully!`, 'success');
    closeModal();
    loadLoans();
}

// Close modal
function closeModal() {
    document.getElementById('loanModal').classList.remove('show');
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
    for (let i = 0; i < 80; i++) {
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
        }, i * 25);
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

console.log('%c✅ Loan Application Module Ready', 'color: #10b981; font-size: 16px; font-weight: bold;');