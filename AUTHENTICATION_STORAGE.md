# Authentication Storage Guide

## Where Your Login Information is Stored

### Storage Location
**File Path:** `backend/users.json`

This is a persistent JSON file that stores all registered user accounts and their encrypted passwords.

### Folder Structure
```
Blockchain-Enabled-Decentralized-Flight-Compensation-System-main/
├── backend/
│   ├── users.json          ← Your login credentials stored here
│   ├── api/
│   │   ├── app.py
│   │   ├── auth_routes.py
│   │   └── ...
│   └── ...
└── ...
```

---

## How Authentication Works

### Step 1: Registration
When you register with email and password:
1. Password is **hashed** using SHA-256 (one-way encryption)
2. User account is created in `users.json` with:
   - Email address
   - Hashed password (NOT plain text)
   - Full name
   - Generated blockchain address (0x...)
   - Account creation timestamp

### Step 2: Login
When you login:
1. You enter email and password
2. Backend loads `users.json` to find your account
3. Your password is hashed and compared with stored hash
4. If match: JWT token is generated and returned
5. Token is stored in browser's localStorage
6. Token is used for all authenticated requests

### Step 3: Token Persistence
- **Stored In:** Browser `localStorage`
- **Key Name:** `authToken`
- **Expiration:** 24 hours
- **On Page Reload:** Auto-login from stored token

---

## Test Accounts (Pre-loaded)

The following test accounts are **automatically created** when you start the backend:

| Email | Password | Address |
|-------|----------|---------|
| test1@example.com | TestPass123 | 0x00000000000000000000000000000001 |
| test2@example.com | TestPass123 | 0x00000000000000000000000000000002 |
| test3@example.com | TestPass123 | 0x00000000000000000000000000000003 |

**These accounts are persistent** - they're saved in `users.json` automatically on first backend startup.

---

## Database Structure (users.json)

```json
{
  "test1@example.com": {
    "id": 1,
    "fullName": "Test User 1",
    "email": "test1@example.com",
    "password": "d4f5f9a5e8c3b1a6f2e7d4c1b8a5f2e7d4c1b8a5f2e7d4c1b8a5f2e7d4c1",
    "address": "0x00000000000000000000000000000001",
    "created_at": "2026-01-26T10:30:00.000000",
    "verified": true
  },
  "test2@example.com": {
    "id": 2,
    "fullName": "Test User 2",
    "email": "test2@example.com",
    "password": "hash_of_password",
    "address": "0x00000000000000000000000000000002",
    "created_at": "2026-01-26T10:30:00.000000",
    "verified": true
  }
}
```

**Note:** Passwords are hashed - they cannot be read or decrypted!

---

## Why Your Login Wasn't Working

### Previous Issues:
❌ Users were stored in **in-memory database** (RAM)
❌ Database was **wiped when backend restarted**
❌ No persistent storage between sessions

### Fixed In This Update:
✅ Users now stored in **`users.json` file**
✅ Data **persists between backend restarts**
✅ Test accounts **auto-created on startup**
✅ All new registrations **automatically saved**

---

## How to Use Now

### Step 1: Start Backend
```bash
cd backend
python app.py
```

When started, you'll see:
```
✅ Initialized 3 test user accounts
Blockchain initialized with 1 blocks
* Running on http://127.0.0.1:5000
```

### Step 2: Login with Test Account
1. Go to `http://localhost:5173`
2. Click "Login"
3. Enter:
   - **Email:** `test1@example.com`
   - **Password:** `TestPass123`
4. Click "Login"

✅ **You should now be logged in!**

### Step 3: Check Token in Browser
Press `F12` and go to **Application → Local Storage:**
- Key: `authToken`
- Value: JWT token (starts with `eyJ...`)
- User: JSON with your account details

---

## Where Authentication Data is Stored

| Item | Location | Persistence |
|------|----------|-------------|
| User Passwords | `backend/users.json` | ✅ Persistent (survives restart) |
| JWT Token | Browser localStorage | ✅ Persistent (survives page reload) |
| Account Balance | Blockchain state | ✅ Persistent (stored in blockchain) |
| Transaction History | Blockchain blocks | ✅ Persistent (immutable) |

---

## If Login Still Doesn't Work

### Check 1: Backend is Running
```bash
# In new terminal
curl http://localhost:5000/api/health
```
Should return:
```json
{"status": "healthy", "blockchain_length": 1}
```

### Check 2: users.json Exists
```bash
# List backend folder
ls backend/
# Should show: users.json
```

### Check 3: Correct Test Credentials
Use exactly:
- Email: `test1@example.com` (lowercase)
- Password: `TestPass123` (case-sensitive)

### Check 4: Browser Console
Press `F12` and check:
1. **Console tab:** Any red errors?
2. **Network tab:** Click Login and check response
3. **Application tab:** Is `authToken` in localStorage?

### Check 5: Clear Cache
```bash
# In browser DevTools
Ctrl+Shift+Delete  # Clear browsing data
# Select "All time" and clear cache
# Then refresh page and try login again
```

---

## Register a New Account

To create your own account:

1. Click "Register" on login page
2. Enter:
   - Full Name: (e.g., "Your Name")
   - Email: (e.g., "your.email@example.com")
   - Password: (8+ chars, uppercase, number)
   - Confirm Password: (match above)
3. Accept terms and register
4. New account saved to `backend/users.json`
5. Auto-login to dashboard

---

## Security Notes

🔒 **What's Secure:**
- Passwords are hashed with SHA-256 (one-way)
- JWT tokens expire after 24 hours
- Tokens stored in localStorage (safe from XSS if configured right)
- Each user gets unique blockchain address

⚠️ **Not Production-Ready Yet:**
- `SECRET_KEY` in code should be in environment variable
- Need HTTPS in production
- passwords.json should not be in git repo

---

## Troubleshooting Checklist

- [ ] Backend is running on port 5000
- [ ] `users.json` file exists in `backend/` folder
- [ ] Using correct test email: `test1@example.com`
- [ ] Using correct password: `TestPass123`
- [ ] No typos in email (lowercase)
- [ ] Password is case-sensitive
- [ ] Frontend is running on port 5173
- [ ] Browser has JavaScript enabled
- [ ] localStorage is not disabled in browser
- [ ] No browser extensions blocking API calls
- [ ] JWT token appears in localStorage after login

---

## Backend Log Messages

When you start the backend, look for:

```
✅ Initialized 3 test user accounts      ← Good! Test accounts created
Blockchain initialized with 1 blocks     ← Good! Blockchain running
* Running on http://127.0.0.1:5000      ← Good! Backend ready
```

If you see errors, the database might not have initialized properly.

---

## Next Steps

1. **Try Logging In:** Use `test1@example.com / TestPass123`
2. **Check localStorage:** Verify token is saved (F12 → Application)
3. **Test Features:** Try compensation claims, staking, voting
4. **Register New Account:** Create your own test user
5. **Check users.json:** Open file and see your accounts stored

---

## Summary

✅ **Your login information is NOW stored persistently in:** `backend/users.json`
✅ **Test accounts are pre-created automatically on startup**
✅ **Data survives backend restarts**
✅ **Token persists in browser localStorage**
✅ **All new registrations are automatically saved**

**Your authentication system is now fully functional!**

---

**Last Updated:** January 26, 2026
**Status:** ✅ Working with Persistent Storage
