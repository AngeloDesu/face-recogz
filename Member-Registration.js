// ========================================
// TALABUKAS MEMBER REGISTRATION MODULE (TFC-UC01)
// Complete with Validation & Face Verification
// ========================================

const STORAGE_KEYS = {
    MEMBERS: 'talabukas_members',
    FACE_PHOTO: 'talabukas_pending_id_photo',
    FACE_VERIFY: 'talabukas_face_verification'
};

let currentIdPhoto = null;
let faceVerified = false;

// Initialize on load
document.addEventListener('DOMContentLoaded', function() {
    loadMembers();
    setupFormValidation();
    checkFaceVerificationStatus();
    
    // Monitor face verification status
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', checkFaceVerificationStatus);
});

// Setup real-time form validation
function setupFormValidation() {
    const form = document.getElementById('registrationForm');
    
    // First Name validation
    document.getElementById('firstName').addEventListener('blur', function() {
        validateField(this, 'firstNameError', 'First name is required');
    });
    
    // Last Name validation
    document.getElementById('lastName').addEventListener('blur', function() {
        validateField(this, 'lastNameError', 'Last name is required');
    });
    
    // Email validation
    document.getElementById('email').addEventListener('blur', function() {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!this.value) {
            showError(this, 'emailError', 'Email is required');
        } else if (!emailRegex.test(this.value)) {
            showError(this, 'emailError', 'Invalid email format');
        } else {
            showSuccess(this, 'emailError');
        }
    });
    
    // Contact Number validation
    document.getElementById('contactNumber').addEventListener('blur', function() {
        const phoneRegex = /^09\d{9}$/;
        if (!this.value) {
            showError(this, 'contactError', 'Contact number is required');
        } else if (!phoneRegex.test(this.value)) {
            showError(this, 'contactError', 'Invalid format (09XX XXX XXXX)');
        } else {
            showSuccess(this, 'contactError');
        }
    });
    
    // Form submission
    form.addEventListener('submit', handleFormSubmit);
}

// Validate single field
function validateField(input, errorId, message) {
    if (!input.value.trim()) {
        showError(input, errorId, message);
        return false;
    } else {
        showSuccess(input, errorId);
        return true;
    }
}

// Show error
function showError(input, errorId, message) {
    input.classList.add('error');
    input.classList.remove('success');
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('show');
    }
}

// Show success
function showSuccess(input, errorId) {
    input.classList.remove('error');
    input.classList.add('success');
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
        errorEl.classList.remove('show');
    }
}

// Handle file upload
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showNotification('⚠️ Please upload a valid image file', 'error');
        return;
    }
    
    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
        showNotification('⚠️ File size must be less than 5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = async function(e) {
        const dataUrl = e.target.result;
        currentIdPhoto = dataUrl;
        
        // Update preview
        const preview = document.getElementById('filePreview');
        const uploadDiv = document.getElementById('fileUpload');
        const uploadText = document.getElementById('uploadText');
        
        preview.src = dataUrl;
        preview.classList.add('show');
        uploadText.style.display = 'none';
        uploadDiv.classList.add('has-file');
        
        // Store photo for face verification
        const signature = await computeSignature(dataUrl);
        const photoData = {
            dataUrl: dataUrl,
            signature: signature,
            updatedAt: Date.now()
        };
        
        localStorage.setItem(STORAGE_KEYS.FACE_PHOTO, JSON.stringify(photoData));
        
        // Enable face verification
        document.getElementById('verifyBtn').disabled = false;
        updateVerificationStatus('pending');
        
        // Clear previous verification
        localStorage.removeItem(STORAGE_KEYS.FACE_VERIFY);
        faceVerified = false;
        
        showNotification('✓ ID photo uploaded successfully', 'success');
    };
    
    reader.readAsDataURL(file);
}

// Compute signature for photo
async function computeSignature(dataUrl) {
    if (window.crypto && window.crypto.subtle) {
        const encoder = new TextEncoder();
        const data = encoder.encode(dataUrl);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return btoa(dataUrl).slice(0, 64);
}

// Update verification status UI
function updateVerificationStatus(status) {
    const statusDiv = document.getElementById('verifyStatus');
    const statusIcon = statusDiv.querySelector('.verify-status-icon');
    const statusText = statusDiv.querySelector('.verify-status-text');
    
    if (status === 'pending') {
        statusDiv.className = 'verify-status';
        statusIcon.textContent = '⏳';
        statusText.textContent = 'Face verification pending. Click the button below to verify.';
    } else if (status === 'verified') {
        statusDiv.className = 'verify-status verified';
        statusIcon.textContent = '✓';
        statusText.textContent = 'Face verification completed successfully!';
        faceVerified = true;
    } else if (status === 'failed') {
        statusDiv.className = 'verify-status';
        statusIcon.textContent = '❌';
        statusText.textContent = 'Face verification failed. Please try again.';
        faceVerified = false;
    } else {
        statusDiv.className = 'verify-status';
        statusIcon.textContent = '⏳';
        statusText.textContent = 'Face verification pending. Upload ID photo first.';
    }
}

// Open face verification
function openFaceVerification() {
    if (!currentIdPhoto) {
        showNotification('⚠️ Please upload your ID photo first', 'warning');
        return;
    }
    
    // Open face verification page in new window
    const verifyWindow = window.open('Face-Verification.html', 'FaceVerification', 'width=800,height=900');
    
    if (!verifyWindow) {
        showNotification('⚠️ Please allow pop-ups for face verification', 'warning');
    } else {
        showNotification('📸 Face verification window opened. Please complete the process.', 'info');
    }
}

// Check face verification status
function checkFaceVerificationStatus() {
    const verifyData = localStorage.getItem(STORAGE_KEYS.FACE_VERIFY);
    
    if (!verifyData) return;
    
    try {
        const data = JSON.parse(verifyData);
        const photoData = JSON.parse(localStorage.getItem(STORAGE_KEYS.FACE_PHOTO) || '{}');
        
        // Check if verification matches current photo
        if (data.photoSignature === photoData.signature) {
            if (data.verified) {
                updateVerificationStatus('verified');
            } else {
                updateVerificationStatus('failed');
            }
        }
    } catch (e) {
        console.error('Error checking verification:', e);
    }
}

// Handle storage changes
function handleStorageChange(event) {
    if (event.key === STORAGE_KEYS.FACE_VERIFY) {
        checkFaceVerificationStatus();
    }
}

// Generate unique Member ID
function generateMemberId() {
    const members = getMembers();
    const year = new Date().getFullYear();
    const count = members.length + 1;
    return `TBFC-${year}-${String(count).padStart(4, '0')}`;
}

// Get all members
function getMembers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS) || '[]');
}

// Save member
function saveMember(member) {
    const members = getMembers();
    members.push(member);
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
}

// Handle form submission
function handleFormSubmit(event) {
    event.preventDefault();
    
    // Validate all required fields
    let isValid = true;
    
    const firstName = document.getElementById('firstName');
    const lastName = document.getElementById('lastName');
    const gender = document.getElementById('gender');
    const dateOfBirth = document.getElementById('dateOfBirth');
    const address = document.getElementById('address');
    const contactNumber = document.getElementById('contactNumber');
    const email = document.getElementById('email');
    const sourceOfIncome = document.getElementById('sourceOfIncome');
    const monthlyIncome = document.getElementById('monthlyIncome');
    const idType = document.getElementById('idType');
    const idNumber = document.getElementById('idNumber');
    
    // Validate each field
    if (!validateField(firstName, 'firstNameError', 'First name is required')) isValid = false;
    if (!validateField(lastName, 'lastNameError', 'Last name is required')) isValid = false;
    if (!validateField(gender, 'genderError', 'Gender is required')) isValid = false;
    if (!validateField(dateOfBirth, 'dobError', 'Date of birth is required')) isValid = false;
    if (!validateField(address, 'addressError', 'Address is required')) isValid = false;
    if (!validateField(idNumber, 'idNumberError', 'ID number is required')) isValid = false;
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value || !emailRegex.test(email.value)) {
        showError(email, 'emailError', 'Valid email is required');
        isValid = false;
    }
    
    // Validate contact number
    const phoneRegex = /^09\d{9}$/;
    if (!contactNumber.value || !phoneRegex.test(contactNumber.value)) {
        showError(contactNumber, 'contactError', 'Valid contact number required (09XX XXX XXXX)');
        isValid = false;
    }
    
    // Validate monthly income
    if (!monthlyIncome.value || parseFloat(monthlyIncome.value) <= 0) {
        showError(monthlyIncome, 'incomeError', 'Valid monthly income is required');
        isValid = false;
    }
    
    // Check ID photo
    if (!currentIdPhoto) {
        document.getElementById('photoError').classList.add('show');
        showNotification('⚠️ Please upload your ID photo', 'warning');
        isValid = false;
    }
    
    // Check face verification
    if (!faceVerified) {
        document.getElementById('verifyError').classList.add('show');
        showNotification('⚠️ Face verification is required', 'warning');
        isValid = false;
    }
    
    if (!isValid) {
        showNotification('❌ Please complete all required fields', 'error');
        return;
    }
    
    // Create member object
    const member = {
        memberId: generateMemberId(),
        firstName: firstName.value.trim(),
        lastName: lastName.value.trim(),
        middleName: document.getElementById('middleName').value.trim(),
        suffix: document.getElementById('suffix').value,
        fullName: `${firstName.value.trim()} ${document.getElementById('middleName').value.trim()} ${lastName.value.trim()} ${document.getElementById('suffix').value}`.trim(),
        gender: gender.value,
        dateOfBirth: dateOfBirth.value,
        age: calculateAge(dateOfBirth.value),
        address: address.value.trim(),
        contactNumber: contactNumber.value.trim(),
        email: email.value.trim(),
        sourceOfIncome: sourceOfIncome.value,
        monthlyIncome: parseFloat(monthlyIncome.value),
        idType: idType.value,
        idNumber: idNumber.value.trim(),
        idPhotoUrl: currentIdPhoto,
        faceVerified: true,
        status: 'Active',
        registeredDate: new Date().toISOString(),
        registeredBy: 'Admin',
        lastUpdated: new Date().toISOString()
    };
    
    // Save member
    saveMember(member);
    
    // Show success message
    showNotification(`✅ Member ${member.memberId} registered successfully!`, 'success');
    
    // Play success sound
    playSound(880, 0.5);
    
    // Create confetti
    createConfetti();
    
    // Reset form after delay
    setTimeout(() => {
        resetForm();
        loadMembers();
    }, 2000);
}

// Calculate age
function calculateAge(birthDate) {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    
    return age;
}

// Reset form
function resetForm() {
    document.getElementById('registrationForm').reset();
    
    // Clear all error states
    document.querySelectorAll('.form-input, .form-select').forEach(input => {
        input.classList.remove('error', 'success');
    });
    
    document.querySelectorAll('.error-message').forEach(error => {
        error.classList.remove('show');
    });
    
    // Reset file upload
    currentIdPhoto = null;
    document.getElementById('filePreview').classList.remove('show');
    document.getElementById('uploadText').style.display = 'block';
    document.getElementById('fileUpload').classList.remove('has-file');
    document.getElementById('verifyBtn').disabled = true;
    
    // Reset verification status
    faceVerified = false;
    updateVerificationStatus('default');
    
    // Clear storage
    localStorage.removeItem(STORAGE_KEYS.FACE_PHOTO);
    localStorage.removeItem(STORAGE_KEYS.FACE_VERIFY);
    
    showNotification('Form reset successfully', 'info');
}

// Load and display members
function loadMembers() {
    const members = getMembers();
    const membersList = document.getElementById('membersList');
    
    if (members.length === 0) {
        membersList.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">No members registered yet.</div>';
        return;
    }
    
    membersList.innerHTML = members.map(member => `
        <div class="member-card" onclick="viewMemberDetails('${member.memberId}')">
            <div class="member-header">
                <span class="member-id">${member.memberId}</span>
                <span class="member-status ${member.status.toLowerCase()}">${member.status}</span>
            </div>
            <div class="member-name">${member.fullName}</div>
            <div class="member-info">📧 ${member.email}</div>
            <div class="member-info">📱 ${member.contactNumber}</div>
            <div class="member-info">💼 ${member.sourceOfIncome}</div>
            <div class="member-info">📅 Registered: ${new Date(member.registeredDate).toLocaleDateString()}</div>
        </div>
    `).join('');
}

// Toggle members view
function toggleMembersView() {
    const membersSection = document.getElementById('membersSection');
    const formSection = document.getElementById('formSection');
    const toggleText = document.getElementById('toggleText');
    
    if (membersSection.style.display === 'none') {
        membersSection.style.display = 'block';
        formSection.style.display = 'none';
        toggleText.textContent = 'New Registration';
        loadMembers();
    } else {
        membersSection.style.display = 'none';
        formSection.style.display = 'block';
        toggleText.textContent = 'View Members';
    }
}

// View member details
function viewMemberDetails(memberId) {
    const members = getMembers();
    const member = members.find(m => m.memberId === memberId);
    
    if (!member) {
        showNotification('Member not found', 'error');
        return;
    }
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <div style="display:grid;gap:16px;">
            <div style="text-align:center;margin-bottom:16px;">
                <img src="${member.idPhotoUrl}" style="max-width:250px;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,0.2);" />
            </div>
            
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">MEMBER ID</div>
                    <div style="font-weight:700;color:var(--primary);">${member.memberId}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">STATUS</div>
                    <div>
                        <span class="member-status ${member.status.toLowerCase()}">${member.status}</span>
                    </div>
                </div>
                
                <div style="grid-column:1/-1;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">FULL NAME</div>
                    <div style="font-weight:600;">${member.fullName}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">GENDER</div>
                    <div>${member.gender}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">AGE</div>
                    <div>${member.age} years old</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">DATE OF BIRTH</div>
                    <div>${new Date(member.dateOfBirth).toLocaleDateString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">CONTACT NUMBER</div>
                    <div>${member.contactNumber}</div>
                </div>
                
                <div style="grid-column:1/-1;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">EMAIL</div>
                    <div>${member.email}</div>
                </div>
                
                <div style="grid-column:1/-1;">
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">ADDRESS</div>
                    <div>${member.address}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">SOURCE OF INCOME</div>
                    <div>${member.sourceOfIncome}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">MONTHLY INCOME</div>
                    <div style="font-weight:700;color:var(--success);">₱${member.monthlyIncome.toLocaleString()}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">ID TYPE</div>
                    <div>${member.idType}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">ID NUMBER</div>
                    <div>${member.idNumber}</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">FACE VERIFIED</div>
                    <div style="color:var(--success);">✓ Verified</div>
                </div>
                
                <div>
                    <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">REGISTERED DATE</div>
                    <div>${new Date(member.registeredDate).toLocaleString()}</div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('memberModal').classList.add('show');
}

// Close modal
function closeModal() {
    document.getElementById('memberModal').classList.remove('show');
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

// Sound effect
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
    } catch (e) {
        // Audio not supported
    }
}

// Confetti animation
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
                box-shadow: 0 0 10px currentColor;
                animation: confettiFall ${Math.random() * 2 + 2}s linear forwards;
            `;
            
            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 4000);
        }, i * 25);
    }
}

// Add CSS animations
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
        to {
            transform: translateY(${window.innerHeight + 100}px) rotate(${Math.random() * 720}deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

console.log('%c✅ Member Registration Module Ready', 'color: #10b981; font-size: 16px; font-weight: bold;');
