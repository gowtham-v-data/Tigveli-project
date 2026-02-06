# Tigveli Secure Dashboard System

## 🔒 Overview

This is a complete secure dashboard system for Tigveli that ensures **customers/creditors never access Airtable directly**. Airtable is used only as a backend database via API, with proper data isolation and security measures.

## 🏗 Architecture

```
Frontend (secure-dashboard.html) 
    ↓ API calls over HTTPS
Backend API Server (backend/server.js)
    ↓ Filtered queries with creditor_id
Airtable Database (via REST API)
```

### Key Security Features:
- ✅ **No direct Airtable access** for users
- ✅ **Creditor-specific data isolation**  
- ✅ **Secure session management**
- ✅ **Input validation & sanitization**
- ✅ **Rate limiting & CORS protection**
- ✅ **API key protection** (backend-only)

---

## 📁 Your Existing Airtable Structure

✅ **You already have the required tables set up!**

### **Existing Tables:**
- **Creditors:** [https://airtable.com/appPjrGLph0617HyE/tblvNnGhCIC9EeXoL/viw9BlhMZD7AUKcE0?blocks=hide](https://airtable.com/appPjrGLph0617HyE/tblvNnGhCIC9EeXoL/viw9BlhMZD7AUKcE0?blocks=hide)
- **Debtors:** [https://airtable.com/appPjrGLph0617HyE/tblklnfcxjnIkEuiX/viwPl1AC4YOI1ULJ4?blocks=hide](https://airtable.com/appPjrGLph0617HyE/tblklnfcxjnIkEuiX/viwPl1AC4YOI1ULJ4?blocks=hide) 
- **Users:** [https://airtable.com/appPjrGLph0617HyE/tblesgk0BPNJ4Cht6/viwoj8f3tXXEQnLxx?blocks=hide](https://airtable.com/appPjrGLph0617HyE/tblesgk0BPNJ4Cht6/viwoj8f3tXXEQnLxx?blocks=hide)

### **Extracted Configuration:**
```
Base ID: appPjrGLph0617HyE
Creditors Table ID: tblvNnGhCIC9EeXoL  
Debtors Table ID: tblklnfcxjnIkEuiX
Users Table ID: tblesgk0BPNJ4Cht6
```

### 1. **Creditors Table** ✅ **(Already exists)**
| Field Name | Type | Description |
|------------|------|-------------|
| Name | Text | Creditor's full name |
| Email | Email | Login email |
| Company | Text | Company name |
| Status | Select | active/inactive |
| Created_At | Date | Account creation date |

### 2. **Users Table** ✅ **(Already exists)**
| Field Name | Type | Description |
|------------|------|-------------|
| Email | Email | Login email |
| Password_Hash | Text | Hashed password |
| Name | Text | User's display name |
| Creditor_ID | Link | Link to Creditors table |
| Status | Select | active/inactive |
| Created_At | Date | Account creation |
| Last_Login | Date | Last login timestamp |

### 3. **Debtors Table** ✅ **(Already exists)**
| Field Name | Type | Description |
|------------|------|-------------|
| Creditor_ID | Link | Link to Creditors table |
| Debtor_Name | Text | Name of the debtor |
| Email | Email | Debtor's email |
| Phone | Phone | Contact number |
| Amount | Currency | Debt amount |
| Status | Select | Paid/Pending/Overdue |
| Created_At | Date | Record creation |
| Last_Contact | Date | Last contact attempt |
| Notes | Long Text | Additional notes |

### 4. **Sessions Table** (Optional - will be created automatically)
| Field Name | Type | Description |
|------------|------|-------------|
| User_ID | Link | Link to Users table |
| Creditor_ID | Link | Link to Creditors table |
| Session_Token | Text | Session identifier |
| Created_At | Date | Session start |
| Expires_At | Date | Session expiry |
| IP_Address | Text | User's IP |
| Status | Select | active/expired |

---

## 🔧 Backend API Setup

### Prerequisites
```bash
cd backend
npm install
```

### Environment Configuration
1. Copy `.env.template` to `.env`
2. Configure your settings (**base ID and table IDs are already set**):

```env
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://tigveli-4765a.web.app

# Your Airtable Configuration (pre-configured)
AIRTABLE_API_KEY=YOUR_AIRTABLE_API_KEY_HERE  # ⚠️ Add your API key
AIRTABLE_BASE_ID=appPjrGLph0617HyE           # ✅ Already configured

# Table IDs (from your existing tables) 
AIRTABLE_USERS_TABLE=tblesgk0BPNJ4Cht6       # ✅ Already configured
AIRTABLE_CREDITORS_TABLE=tblvNnGhCIC9EeXoL   # ✅ Already configured  
AIRTABLE_DEBTORS_TABLE=tblklnfcxjnIkEuiX     # ✅ Already configured
AIRTABLE_SESSIONS_TABLE=Sessions             # ✅ Will be created

# Session Security (⚠️ Generate a secure random string)
SESSION_SECRET=your_super_secure_random_string_32chars_minimum
```

### **🔑 Getting Your Airtable API Key:**
1. Visit [https://airtable.com/account](https://airtable.com/account)
2. Go to "Personal access tokens" 
3. Create a new token with access to your base `appPjrGLph0617HyE`
4. Copy the token and paste it in your `.env` file

### Start the Server
```bash
npm start
# or for development
npm run dev
```

---

## 📚 API Endpoints

### Authentication
```javascript
// Register new user
POST /api/auth/register
Body: { email, password, name, company }

// Login user  
POST /api/auth/login
Body: { email, password }

// Logout user
POST /api/auth/logout

// Get current user
GET /api/auth/me
```

### Dashboard Data
```javascript
// Get dashboard overview
GET /api/dashboard/overview
Response: {
  summary: {
    totalDebtors: 150,
    paidDebtors: 45,
    unpaidDebtors: 105,
    totalUnpaidAmount: 45000,
    totalPaidAmount: 15000,
    paymentRate: 30
  },
  statusBreakdown: {
    "Paid": 45,
    "Pending": 80, 
    "Overdue": 25
  },
  recentActivity: [...],
  lastUpdated: "2026-02-05T10:30:00Z"
}

// Get debtors list
GET /api/dashboard/debtors?page=1&limit=50&status=Pending&search=john
Response: {
  debtors: [...],
  pagination: { page, limit, total, hasMore }
}
```

---

## 🔐 Security Implementation

### 1. **Data Isolation**
Every Airtable query includes creditor_id filtering:
```javascript
// Example: Only show debtors for the logged-in creditor
const filterFormula = `{Creditor_ID} = '${req.session.creditorId}'`;
```

### 2. **Authentication Flow**
```
1. User registers → Creates Creditor + User records
2. User logs in → Session stores both userId and creditorId  
3. API calls → Backend uses session.creditorId to filter data
4. User sees only their own data → Complete isolation
```

### 3. **Session Security**
- HTTP-only cookies
- CSRF protection
- 24-hour expiry
- Secure flag in production

### 4. **Input Validation**
```javascript
// Example validation
body('email').isEmail().normalizeEmail(),
body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
body('name').trim().isLength({ min: 2, max: 100 })
```

---

## 🚀 Quick Start

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment:**
```bash
cp .env.template .env
# Edit .env with your actual values
```

3. **Start the server:**
```bash
npm run dev
```

4. **Test the API:**
```bash
curl http://localhost:3000/api/auth/register -d '{"email":"test@example.com","password":"Test123!","name":"Test User"}' -H "Content-Type: application/json"
```

---

## ⚡ Benefits Summary

✅ **Complete security:** No direct Airtable access for users  
✅ **Data isolation:** Creditors only see their own data  
✅ **Scalable:** Handles thousands of users  
✅ **Modern UX:** Fast, responsive dashboard  
✅ **Maintainable:** Clear separation of concerns  
✅ **Future-proof:** Easy to extend with new features  
✅ **Compliant:** Meets data privacy requirements

This system transforms Tigveli into a **secure, multi-tenant SaaS platform** while keeping Airtable as your trusted backend database!