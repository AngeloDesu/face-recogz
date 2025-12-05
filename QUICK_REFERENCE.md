# ⚡ TalaBukas Quick Reference Guide

## 🚀 Quick Start

### Default Credentials
```
Email:    admin@talabukas.com
Password: admin123
```

### File Locations
- **Login Page**: `index.html`
- **Dashboard**: `dashboard.html`
- **Member Module**: `Member-Registration.html`
- **Loan Module**: `Loan-Application.html`
- **Payment Module**: `Payment-Transaction.html`
- **Stats Module**: `Statistics.html`

---

## 💡 Common Tasks

### Show a Notification
```javascript
showNotification('Success!', 'success', 3000);
showNotification('Warning!', 'warning', 3000);
showNotification('Error!', 'error', 3000);
```

### Validate Email
```javascript
if (Validators.isEmail('user@example.com')) {
    // Valid email
}
```

### Validate Phone (Philippine Format)
```javascript
if (Validators.isPhone('09171234567')) {
    // Valid: 09XX XXX XXXX format
}
```

### Format Currency
```javascript
const formatted = StringUtils.formatCurrency(50000);
console.log(formatted); // "₱50,000.00"
```

### Format Date
```javascript
const formatted = StringUtils.formatDate('2025-12-05');
console.log(formatted); // "12/5/2025"
```

### Export Data as JSON
```javascript
const data = JSON.parse(localStorage.getItem('talabukas_members'));
ExportManager.exportToJSON(data, 'members.json');
```

### Export Data as CSV
```javascript
const data = JSON.parse(localStorage.getItem('talabukas_loans'));
ExportManager.exportToCSV(data, 'loans.csv');
```

### Full System Backup
```javascript
ExportManager.backupAllData();
// Creates: talabukas_backup_2025-12-05.json
```

### Sort Array
```javascript
const sorted = ArrayUtils.sortBy(members, 'firstName', 'asc');
```

### Filter Array
```javascript
const active = ArrayUtils.filterBy(members, 'status', 'Active');
```

### Group Array
```javascript
const grouped = ArrayUtils.groupBy(loans, 'status');
// { Pending: [...], Approved: [...], Released: [...] }
```

### Get Unique Items
```javascript
const unique = ArrayUtils.unique(loans, 'loanId');
```

### Safe Storage Access
```javascript
// Get with default value
const members = StorageUtils.get('talabukas_members', []);

// Set value
StorageUtils.set('talabukas_members', newMembers);

// Remove key
StorageUtils.remove('talabukas_session');
```

### Check Password Strength
```javascript
const strength = Validators.getPasswordStrength('MyP@ss123');
console.log(strength);
// { score: 'strong', color: '#10b981' }
```

---

## 🔐 Security Features

| Feature | Description |
|---------|-------------|
| **Login Lockout** | 5 failed attempts → 15 min lockout |
| **Password Strength** | Requires mixed case, numbers, symbols |
| **Input Validation** | Email, phone, amount checks |
| **XSS Prevention** | Input sanitization enabled |
| **Session Management** | localStorage-based auth |

---

## 📊 Data Keys in localStorage

| Key | Contains |
|-----|----------|
| `talabukas_users` | User accounts |
| `talabukas_members` | Registered members |
| `talabukas_loans` | Loan applications |
| `talabukas_payments` | Payment records |
| `talabukas_active_user` | Current session |
| `talabukas_login_attempts` | Security tracking |

---

## 🛠️ Debugging

### View All Data in Console
```javascript
console.log('Users:', JSON.parse(localStorage.getItem('talabukas_users')));
console.log('Members:', JSON.parse(localStorage.getItem('talabukas_members')));
console.log('Loans:', JSON.parse(localStorage.getItem('talabukas_loans')));
console.log('Payments:', JSON.parse(localStorage.getItem('talabukas_payments')));
```

### Clear All Data (WARNING: Cannot undo!)
```javascript
localStorage.clear();
location.reload();
```

### Clear Login Attempts
```javascript
localStorage.removeItem('talabukas_login_attempts');
```

### Reset to Default Admin
```javascript
const admin = {
    email: 'admin@talabukas.com',
    password: 'admin123',
    createdAt: new Date().toISOString(),
    role: 'admin'
};
localStorage.setItem('talabukas_users', JSON.stringify([admin]));
```

### Check Active Session
```javascript
const user = JSON.parse(localStorage.getItem('talabukas_active_user'));
console.log('Logged in as:', user?.email);
```

---

## 📱 Keyboard Shortcuts (Extensible)

Register custom shortcuts:
```javascript
KeyboardManager.register('ctrl+e', () => ExportManager.backupAllData());
KeyboardManager.register('ctrl+s', () => saveCurrentForm());
KeyboardManager.init();
```

---

## 🎨 Notification Types & Colors

| Type | Color | Usage |
|------|-------|-------|
| `success` | Green (#10b981) | Successful actions |
| `warning` | Amber (#f59e0b) | Cautions, prerequisites |
| `error` | Red (#ef4444) | Failures, validation errors |
| `info` | Indigo (#6366f1) | General information |

---

## 📋 Validation Rules

| Rule | Example | Passes |
|------|---------|--------|
| Email | `user@example.com` | ✓ Yes |
| Email | `invalid.email` | ✗ No |
| Phone | `09171234567` | ✓ Yes (PH format) |
| Phone | `8171234567` | ✗ No (missing leading 0) |
| Amount | `500` | ✓ Yes |
| Amount | `0` | ✗ No (must be > 0) |
| Amount | `-50` | ✗ No (must be positive) |

---

## 🧮 String Utilities Examples

```javascript
// Capitalize
StringUtils.capitalize('hello')           // "Hello"

// Truncate
StringUtils.truncate('Long text here', 5) // "Long ..."

// Format Currency (Philippine Peso)
StringUtils.formatCurrency(1234567)       // "₱1,234,567.00"

// Format Date
StringUtils.formatDate('2025-12-05')      // "12/5/2025"
```

---

## 📊 Array Utilities Examples

```javascript
// Sort by field
const sorted = ArrayUtils.sortBy(members, 'firstName', 'asc');

// Filter by value
const active = ArrayUtils.filterBy(loans, 'status', 'Approved');

// Group by field
const byStatus = ArrayUtils.groupBy(loans, 'status');

// Get unique by field
const unique = ArrayUtils.unique(payments, 'paymentId');
```

---

## 🔍 Member Data Structure

```javascript
{
    memberId: "MEM-1733414800000-abc123",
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

---

## 💰 Loan Data Structure

```javascript
{
    loanId: "LOAN-1733414800000-xyz",
    memberId: "MEM-1733414800000-abc123",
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

---

## 💳 Payment Data Structure

```javascript
{
    paymentId: "PAY-1733414800000-def",
    loanId: "LOAN-1733414800000-xyz",
    amount: 5000,
    paymentDate: "2025-12-05",
    method: "Bank Transfer",
    status: "Completed",
    createdAt: "2025-12-05T10:00:00Z"
}
```

---

## ⚙️ System Statuses

### Member Status
- `Active` - Member is current and active
- `Inactive` - Member account is inactive

### Loan Status
- `Pending` - Awaiting review
- `Approved` - Ready to disburse
- `Released` - Funds given to member
- `Rejected` - Application denied

### Payment Status
- `Completed` - Payment received
- `Pending` - Awaiting payment
- `Overdue` - Payment past due date

---

## 🔗 Module Navigation

```javascript
// Go to Member Registration
window.location.href = 'Member-Registration.html';

// Go to Loan Application
window.location.href = 'Loan-Application.html';

// Go to Payment Transaction
window.location.href = 'Payment-Transaction.html';

// Go to Statistics
window.location.href = 'Statistics.html';

// Go back to Dashboard
window.location.href = 'dashboard.html';

// Go back to Login
window.location.href = 'index.html';
```

---

## 🚨 Common Error Messages

| Error | Solution |
|-------|----------|
| "Account temporarily locked" | Wait 15 minutes or clear `talabukas_login_attempts` |
| "No active members found" | Register members in Member Registration first |
| "Invalid email format" | Use format: `user@example.com` |
| "Invalid phone format" | Use format: `09XX XXX XXXX` |
| "Passwords do not match" | Confirm password matches exactly |
| "Email already registered" | Use different email or reset password |

---

## 📈 Performance Tips

1. **Export data regularly** for backups
2. **Clear old records** to maintain performance
3. **Use Array utilities** instead of loops
4. **Batch updates** to localStorage
5. **Monitor console** for errors

---

## 🎯 Best Practices

✅ **DO:**
- Use `Validators.*` for input checks
- Use `showNotification()` for feedback
- Use `StorageUtils.*` for data access
- Use `StringUtils.*` for formatting
- Export data regularly

❌ **DON'T:**
- Store sensitive data in localStorage
- Use `alert()` for notifications
- Directly manipulate DOM without checking
- Store plaintext passwords (production)
- Miss regular backups

---

## 📞 Quick Help

**Can't login?**
```javascript
// Reset to default
localStorage.setItem('talabukas_users', 
  JSON.stringify([{
    email: 'admin@talabukas.com',
    password: 'admin123',
    role: 'admin',
    createdAt: new Date().toISOString()
  }])
);
location.reload();
```

**Need to export data?**
```javascript
ExportManager.backupAllData();
// File automatically downloads
```

**Lost data?**
```javascript
// If backup file exists, import via:
// 1. Open DevTools (F12)
// 2. Go to Console
// 3. Paste: localStorage.setItem('key', JSON.stringify(data))
```

---

**Happy using TalaBukas! 🏦✨**

For detailed documentation, see: `README.md`  
For improvement details, see: `IMPROVEMENTS.md`
