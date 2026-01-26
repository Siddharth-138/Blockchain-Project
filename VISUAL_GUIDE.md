# Visual Guide - Login Storage & Flow

## 🎯 The Problem (Before Fix)

```
Registration:
  test1@example.com
  Password: TestPass123
         ↓
    [Backend RAM]
         ↓
  Backend Restarts
         ↓
    [Data Gone] ❌
         ↓
  Try to Login
         ↓
  "Invalid credentials" ❌
```

**Why:** Data was in RAM memory which clears when backend restarts

---

## ✅ The Solution (After Fix)

```
Registration:
  test1@example.com
  Password: TestPass123
         ↓
  [backend/users.json] ✅
         ↓
  Backend Restarts
         ↓
  [Data Still There!] ✅
         ↓
  Try to Login
         ↓
  "Login successful" ✅
```

**Why:** Data now stored in persistent JSON file

---

## 📊 Storage Locations Diagram

### FRONTEND (Your Browser)
```
┌─────────────────────────────┐
│     BROWSER STORAGE         │
├─────────────────────────────┤
│  localStorage               │
│  ├─ authToken: "eyJ..."    │  ← Your login session
│  ├─ user: {email, id}      │  ← User info
│  └─ balance: 5000          │  ← Account balance
│                             │
│  Expires after 24 hours ⏰  │
└─────────────────────────────┘
```

### BACKEND (Your Server)
```
┌─────────────────────────────┐
│   BACKEND FILE SYSTEM       │
├─────────────────────────────┤
│  backend/                   │
│  └─ users.json              │  ← 🔑 YOUR CREDENTIALS
│     {                        │
│       "test1@example.com": { │
│         "id": 1,            │
│         "password": "hash..│  ← Password (encrypted)
│         "address": "0x001", │
│         "balance": 5000     │
│       }                      │
│     }                        │
│                             │
│  Persists forever! 💾       │
└─────────────────────────────┘
```

---

## 🔄 Complete Login Flow with Storage

```
STEP 1: YOU TYPE EMAIL & PASSWORD
┌────────────────────────────────┐
│  test1@example.com            │
│  TestPass123                   │
└────────┬───────────────────────┘
         ↓
STEP 2: FRONTEND SENDS TO BACKEND
┌────────────────────────────────┐
│  POST /api/auth/login          │
│  {email, password}             │
└────────┬───────────────────────┘
         ↓
STEP 3: BACKEND READS users.json
┌────────────────────────────────┐
│  backend/users.json            │
│  {"test1@example.com": {...}}  │
└────────┬───────────────────────┘
         ↓
STEP 4: BACKEND VERIFIES PASSWORD
┌────────────────────────────────┐
│  Entered: TestPass123          │
│  Stored:  hash(TestPass123)    │
│  Match?   YES ✅               │
└────────┬───────────────────────┘
         ↓
STEP 5: BACKEND GENERATES TOKEN
┌────────────────────────────────┐
│  JWT Token:                    │
│  eyJhbGciOiJIUzI1NiIsInR5... │
│  (valid for 24 hours)          │
└────────┬───────────────────────┘
         ↓
STEP 6: FRONTEND RECEIVES TOKEN
┌────────────────────────────────┐
│  localStorage["authToken"] =   │
│  "eyJhbGciOiJIUzI1NiIsInR5..." │
└────────┬───────────────────────┘
         ↓
STEP 7: YOU'RE LOGGED IN! ✅
┌────────────────────────────────┐
│  Dashboard loads               │
│  Balance: 5000 FLY             │
│  Address: 0x001                │
└────────────────────────────────┘
```

---

## 🗂️ File Structure - Where Everything is

```
Project Root
│
├── 🔐 AUTHENTICATION FILES
│   ├── backend/
│   │   ├── users.json ⭐ YOUR CREDENTIALS HERE
│   │   │   └── {email: {password_hash, address, ...}}
│   │   │
│   │   └── api/
│   │       ├── auth_routes.py (handles login)
│   │       └── app.py (initializes test accounts)
│   │
│   └── frontend/
│       └── localStorage 🔑 YOUR TOKEN HERE
│           └── authToken: "eyJ..."
│
├── 🎪 TEST DATA
│   └── frontend/src/constants/
│       └── testData.js
│           ├── SAMPLE_FLIGHTS [...]
│           └── TEST_ACCOUNTS [...]
│
├── 📱 BLOCKCHAIN
│   └── backend/blockchain/
│       ├── blockchain.py (stores accounts, blocks)
│       └── smart_contracts.py (staking, compensation)
│
└── 📚 DOCUMENTATION
    ├── AUTHENTICATION_STORAGE.md ← Read this for details
    ├── DATA_STORAGE_MAP.md ← Read this for overview
    └── FIX_SUMMARY.md ← Read this for summary
```

---

## 🔍 How to Check Your Data is Stored

### Check 1️⃣ Users File Exists
```bash
# In backend folder, type:
ls users.json

# Output: users.json  ✅
```

### Check 2️⃣ See Your Credentials
```bash
# In backend folder, type:
cat users.json

# Output:
# {
#   "test1@example.com": {
#     "id": 1,
#     "fullName": "Test User 1",
#     "email": "test1@example.com",
#     "password": "d4f5f9a5...",
#     "address": "0x00000000000000000000000000000001",
#     "verified": true
#   }
# }
```

### Check 3️⃣ See Your Token in Browser
```
Press F12 in browser → Application → Local Storage
Look for "authToken" with long value starting with "eyJ"
```

---

## 📈 Data Timeline

```
MINUTE 0: Backend Starts
  ├─ Reads users.json (if exists)
  ├─ Or creates new one
  ├─ Loads test accounts: test1, test2, test3
  └─ Shows: "✅ Initialized 3 test user accounts"

MINUTE 1: You Login
  ├─ Enter: test1@example.com / TestPass123
  ├─ Backend checks users.json ✅
  ├─ Password matches ✅
  ├─ Token generated
  └─ Token → localStorage ✅

MINUTE 2: You Use Dashboard
  ├─ Token sent with each request
  ├─ Data persists in localStorage
  └─ Data persists in users.json

MINUTE 60: Page Refresh (1 hour later)
  ├─ localStorage["authToken"] still there ✅
  ├─ Auto-login from token ✅
  ├─ No need to re-enter password ✅
  └─ Still logged in! 🎉

HOUR 25: Token Expires
  ├─ localStorage token expires
  ├─ Need to login again
  ├─ But users.json still has your account! ✅
  └─ Just re-enter password
```

---

## 🚀 Quick Visual - Before vs After

```
BEFORE (Broken)                  AFTER (Fixed)
═══════════════════════════════════════════════════

Register                         Register
  ↓                                ↓
Store in RAM                     Store in JSON file
  ↓                                ↓
Restart backend                  Restart backend
  ↓                                ↓
Data Lost ❌                     Data Saved ✅
  ↓                                ↓
Can't login                      Can login
```

---

## 💡 How Password Security Works

```
REGISTRATION:
  Your Password: "TestPass123"
       ↓
  Hash Function (SHA-256)
       ↓
  Stored: "d4f5f9a5e8c3b1a6f2e7d4c1b8a5f2e7d4c1b8a5f2e7d4c1b8a5f2e7d4c1"
       ↓
  users.json (encrypted version stored - can't be reversed!)

LOGIN:
  Your Password: "TestPass123"
       ↓
  Hash Function (SHA-256)
       ↓
  Compare: d4f5f9a5... == d4f5f9a5... ?
       ↓
  YES! ✅ Login successful
```

**Result:** Your password is never stored in plain text!

---

## 🎯 Quick Answer to Your Question

**Q: Where is my login info stored?**

**A:** In `backend/users.json` - a persistent JSON file

**Q: Why couldn't I login before?**

**A:** It was stored in RAM (memory) which gets cleared when backend restarts

**Q: Is it secure?**

**A:** Passwords are hashed (encrypted). Safe for development. Need HTTPS for production.

**Q: Will it stay when I restart?**

**A:** YES! It's stored in a file now, not RAM

---

## ✅ Success Indicators

When working correctly, you should see:

```
✅ Backend shows: "Initialized 3 test user accounts"
✅ You can login with test1@example.com / TestPass123
✅ Token appears in localStorage (F12)
✅ Dashboard shows your balance
✅ You stay logged in after page refresh
✅ File users.json exists in backend folder
```

---

## 🆘 Troubleshooting Quick Reference

| Problem | Check | Fix |
|---------|-------|-----|
| Can't login | Backend running? | Start: `python app.py` |
| Invalid credentials | Right email? | Use: `test1@example.com` |
| No token in localStorage | Login succeeded? | Check console for errors |
| users.json missing | Backend started? | Run backend (creates it) |
| Data lost after restart | users.json exists? | Should auto-create on start |

---

## 📚 Read More

- **[FIX_SUMMARY.md](./FIX_SUMMARY.md)** - Executive summary
- **[AUTHENTICATION_STORAGE.md](./AUTHENTICATION_STORAGE.md)** - Detailed guide
- **[DATA_STORAGE_MAP.md](./DATA_STORAGE_MAP.md)** - Complete storage map
- **[LOGIN_FIX_CHECKLIST.md](./LOGIN_FIX_CHECKLIST.md)** - Step-by-step

---

**Status:** ✅ FIXED AND WORKING
**Last Updated:** January 26, 2026
