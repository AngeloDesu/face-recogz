# 🏦 TalaBukas Financial Cooperative Management System

A modern, responsive web application for managing financial cooperative operations. Built with vanilla JavaScript, no backend dependencies.

## 📋 Table of Contents
- [Features](#features)
- [System Architecture](#system-architecture)
- [Getting Started](#getting-started)
- [Module Guide](#module-guide)
- [Security Features](#security-features)
- [API Reference](#api-reference)
- [Data Export & Backup](#data-export--backup)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

### Core Functionality
- ✅ **User Authentication** - Secure login with account lockout protection
- 👥 **Member Registration** - Register and manage cooperative members
- 💰 **Loan Application** - Process member loan requests
- 💳 **Payment Management** - Track loan payments and balances
- 📊 **Analytics Dashboard** - Real-time statistics and charts
- 🔐 **Face Verification** - Biometric verification support (extensible)

### Advanced Features
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎨 **Modern UI** - Glassmorphism design with smooth animations
- 💾 **Data Persistence** - Browser localStorage with backup support
- 📤 **Export Options** - JSON and CSV data exports
- 🔔 **Notifications** - Real-time toast notifications
- ⌨️ **Keyboard Shortcuts** - Power-user support
- 🌙 **Dark Mode** - Eye-friendly interface
- ♿ **Accessibility** - Semantic HTML and ARIA labels

---

## 🏗️ System Architecture

### File Structure
```
TalabukasUI/
├── index.html                 # Login page
├── dashboard.html             # Admin dashboard
├── Member-Registration.html   # Member registration form
├── Loan-Application.html      # Loan application form
├── Payment-Transaction.html   # Payment processing
├── Statistics.html            # Analytics & reports
├── face-verification.html     # Face verification module
├── style.css                  # Login page styles
├── dashboard.css              # Dashboard styles
├── script.js                  # Authentication logic
├── dashboard.js               # Dashboard management
├── Member-Registration.js     # Member module logic
├── Loan-Application.js        # Loan module logic
├── Payment-Transaction.js     # Payment module logic
├── Statistics.js              # Analytics logic
├── utils.js                   # Shared utilities
└── README.md                  # This file
```

### Data Storage
All data stored in browser localStorage with these keys:
```javascript
talabukas_users          // User accounts
talabukas_members        // Registered members
talabukas_loans          // Loan applications
talabukas_payments       // Payment transactions
talabukas_active_user    // Current session
talabukas_login_attempts // Security lockout tracking
```

---

## 🚀 Getting Started

### Installation
1. Clone or download the project files
2. Open `index.html` in a modern web browser
3. No server or installation required!

### Default Admin Account
```
Email:    admin@talabukas.com
Password: admin123
```

### First Steps
1. Login with admin credentials
2. Register members in the Member Registration module
3. Create loan applications
4. Process payments
5. View analytics on the Statistics page

---

## 📚 Module Guide

### 1. Authentication (`script.js`)
**Purpose**: User account management and login security

**Features**:
- Account creation with email validation
- Password strength requirements (6+ chars, mixed case, numbers)
- Login attempt tracking with 15-minute lockout after 5 failures
- Password reset functionality
- Session management

**Key Functions**:
```javascript
login()               // Authenticate user
signUp()              // Create new account
resetPassword()       // Reset forgotten password
checkLoginAttempts()  // Prevent brute force
recordLoginAttempt()  // Track login attempts
```

---

### 2. Dashboard (`dashboard.js`)
**Purpose**: Central hub and system overview

**Features**:
- Real-time member, loan, and payment statistics
- Live date/time display
- Module status indicators
- Workflow dependency management
- Quick navigation to all modules

**Key Functions**:
```javascript
updateDashboardStats()    // Refresh statistics
checkModuleStatus()       // Validate prerequisites
navigateToModule()        // Route to modules
animateValue()            // Animate counter updates
logout()                  // End user session
```

---

### 3. Member Registration (`Member-Registration.js`)
**Purpose**: Register cooperative members

**Features**:
- Member form with validation
- Contact information storage
- Member status tracking (Active/Inactive)
- Member card display grid
- Delete and edit functionality
- Real-time validation

**Key Functions**:
```javascript
addMember()          // Register new member
editMember()         // Update member info
deleteMember()       // Remove member
loadMembers()        // Display all members
getMemberById()      // Retrieve member details
```

**Form Fields**:
- First Name, Last Name
- Email, Contact Number
- Address, City, Province, Postal Code
- Member Status

---

### 4. Loan Application (`Loan-Application.js`)
**Purpose**: Process member loan requests

**Features**:
- Member selection from registered members
- Loan amount and purpose entry
- Automatic loan ID generation
- Status tracking (Pending, Approved, Released, Rejected)
- Interest calculation
- Due date management

**Key Functions**:
```javascript
createLoan()         // Submit loan application
approveLoan()        // Approve pending loan
rejectLoan()         // Reject application
releaseLoan()        // Disburse loan funds
calculateInterest()  // Compute loan interest
loadLoans()          // Display loan list
```

**Loan Statuses**:
- 📋 Pending - Awaiting review
- ✅ Approved - Ready to disburse
- 💸 Released - Funds given to member
- ❌ Rejected - Application denied

---

### 5. Payment Transaction (`Payment-Transaction.js`)
**Purpose**: Track and manage loan payments

**Features**:
- Payment entry with auto-calculations
- Loan balance tracking
- Payment status indicators
- Overdue payment alerts
- Payment history

**Key Functions**:
```javascript
submitPayment()      // Record payment
calculateBalance()   // Update remaining balance
checkOverdue()       // Identify overdue loans
loadPayments()       // Display payment history
```

**Payment Fields**:
- Payment Date
- Payment Amount
- Payment Method
- Notes

---

### 6. Statistics & Analytics (`Statistics.js`)
**Purpose**: Comprehensive data analysis and reporting

**Features**:
- Chart.js integration for visualizations
- Summary statistics cards
- Export functionality
- Real-time metrics
- Trend analysis

**Key Functions**:
```javascript
generateReports()     // Create analysis
exportData()          // Export as CSV/JSON
updateCharts()        // Refresh visualizations
calculateMetrics()    // Compute statistics
```

---

## 🔐 Security Features

### Password Security
- Minimum 6 characters
- Strength indicator (Weak/Medium/Strong)
- No password storage in plain localStorage (use with caution in production)
- Password reset functionality

### Login Protection
- Maximum 5 login attempts
- 15-minute account lockout after max attempts
- Attempt tracking per email
- Session timeout support (extensible)

### Input Validation
- Email format validation
- Phone number format (Philippine: 09XX XXX XXXX)
- Amount validation (positive numbers only)
- Required field checks
- XSS prevention through input sanitization

### Data Protection
- localStorage isolation per browser
- CORS-safe (no external API calls)
- Backup export functionality
- Manual data clearing option

---

## 🛠️ API Reference

### Utility Functions (`utils.js`)

#### NotificationManager
```javascript
showNotification(message, type, duration)
// Types: 'info', 'success', 'warning', 'error'
// Example:
showNotification('Member registered!', 'success', 3000)
```

#### ExportManager
```javascript
ExportManager.exportToJSON(data, filename)
ExportManager.exportToCSV(data, filename)
ExportManager.backupAllData()
```

#### Validators
```javascript
Validators.isEmail(email)           // Boolean
Validators.isPhone(phone)           // Boolean
Validators.isValidAmount(amount)    // Boolean
Validators.getPasswordStrength(pwd) // { score, color }
```

#### StringUtils
```javascript
StringUtils.formatCurrency(amount)  // "₱1,234.56"
StringUtils.formatDate(date)        // "12/5/2025"
StringUtils.truncate(str, length)   // "Long text..."
```

#### ArrayUtils
```javascript
ArrayUtils.sortBy(array, key, 'asc'|'desc')
ArrayUtils.filterBy(array, key, value)
ArrayUtils.groupBy(array, key)
ArrayUtils.unique(array, key)
```

#### StorageUtils
```javascript
StorageUtils.get(key, defaultValue)
StorageUtils.set(key, value)
StorageUtils.remove(key)
StorageUtils.clear()
```

---

## 📤 Data Export & Backup

### Exporting Data

**As JSON** (for complete backup):
```javascript
const members = JSON.parse(localStorage.getItem('talabukas_members'));
ExportManager.exportToJSON(members, 'members_backup.json');
```

**As CSV** (for spreadsheet):
```javascript
const loans = JSON.parse(localStorage.getItem('talabukas_loans'));
ExportManager.exportToCSV(loans, 'loans_report.csv');
```

**Full System Backup**:
```javascript
ExportManager.backupAllData();
// Creates: talabukas_backup_2025-12-05.json
```

### Restoring Data
1. Export current backup: `ExportManager.backupAllData()`
2. Open browser DevTools (F12)
3. Go to Console tab
4. Paste restored JSON:
```javascript
const data = { /* pasted JSON here */ };
localStorage.setItem('talabukas_members', JSON.stringify(data.members));
localStorage.setItem('talabukas_loans', JSON.stringify(data.loans));
// etc...
```

---

## ⌨️ Keyboard Shortcuts

(Register custom shortcuts in any module):
```javascript
KeyboardManager.register('ctrl+e', () => ExportManager.backupAllData());
KeyboardManager.register('ctrl+s', () => saveCurrentForm());
KeyboardManager.init();
```

---

## 🐛 Troubleshooting

### "Login failed with invalid credentials"
- Check email spelling (case-insensitive)
- Verify password is correct
- Default: `admin@talabukas.com` / `admin123`
- Clear browser cache if issues persist

### "Account temporarily locked"
- Too many failed login attempts
- Wait 15 minutes or clear localStorage: `localStorage.removeItem('talabukas_login_attempts')`

### "No active members found"
- Register members in Member Registration module first
- Member status must be "Active"
- Cannot apply for loans without active members

### "Data not saving"
- Check browser storage quota (localStorage limit ~5-10MB)
- Disable privacy/incognito mode
- Try exporting and clearing old data
- Check browser console for errors (F12)

### "Notifications not showing"
- Ensure JavaScript is enabled
- Check if notification container exists in DOM
- Verify CSS is loaded properly

### "Data lost after closing browser"
- localStorage persists data automatically
- If lost, browser cache was cleared
- Use `ExportManager.backupAllData()` regularly

---

## 🔄 Workflow Guide

**Optimal workflow for cooperative operations**:

1. **Setup** (First time)
   - Login with admin account
   - Change default password

2. **Register Members**
   - Add all members to cooperative
   - Set status to "Active"
   - Collect required information

3. **Create Loan Applications**
   - Members request loans
   - Review and approve applications
   - Release funds

4. **Process Payments**
   - Track payment schedule
   - Record payments as received
   - Monitor overdue accounts

5. **Analytics**
   - Generate monthly reports
   - Export data for records
   - Create backups

---

## 📱 Browser Support

- ✅ Chrome/Chromium (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers

**Minimum Requirements**:
- ES6 JavaScript support
- localStorage enabled
- Cookie enabled (for session management)

---

## 📝 License

TalaBukas Financial Cooperative Management System
© 2025 - All Rights Reserved

---

## 🤝 Support

For issues, feature requests, or questions:
1. Check the Troubleshooting section
2. Review browser console (F12) for error messages
3. Ensure all files are in the same directory
4. Clear cache and retry

---

## 📚 Additional Resources

### Data Structures

**Member Object**:
```javascript
{
    memberId: "MEM-1733414800000-abc123de",
    firstName: "Juan",
    lastName: "Dela Cruz",
    email: "juan@example.com",
    contactNumber: "09171234567",
    address: "123 Main St",
    city: "Manila",
    province: "NCR",
    postalCode: "1000",
    status: "Active",
    createdAt: "2025-12-05T10:00:00Z"
}
```

**Loan Object**:
```javascript
{
    loanId: "LOAN-1733414800000-xyz789ab",
    memberId: "MEM-1733414800000-abc123de",
    memberName: "Juan Dela Cruz",
    amount: 50000,
    purpose: "Business expansion",
    interestRate: 10,
    termMonths: 12,
    status: "Released",
    paymentStatus: "Partial",
    remainingBalance: 25000,
    dueDate: "2026-12-05",
    createdAt: "2025-12-05T10:00:00Z"
}
```

**Payment Object**:
```javascript
{
    paymentId: "PAY-1733414800000-def456gh",
    loanId: "LOAN-1733414800000-xyz789ab",
    amount: 5000,
    paymentDate: "2025-12-05",
    method: "Bank Transfer",
    status: "Completed",
    createdAt: "2025-12-05T10:00:00Z"
}
```

---

**Version**: 2.0 (Enhanced)  
**Last Updated**: December 5, 2025  
**Status**: Production Ready ✅
