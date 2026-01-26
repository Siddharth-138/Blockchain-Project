# Fix & Test Checklist - Login Not Working

## 🔧 What Was Fixed

Your login credentials were **stored in RAM (memory)** which got wiped when the backend restarted. 

**Solution Implemented:**
- ✅ Credentials now stored in `backend/users.json` (persistent file)
- ✅ Test accounts auto-created and saved on startup
- ✅ All new accounts automatically persisted

---

## 📋 Step-by-Step to Get It Working

### Step 1: Navigate to Backend Directory
```bash
cd backend
```

### Step 2: Start the Backend Server
```bash
python app.py
```

**Expected Output:**
```
✅ Initialized 3 test user accounts
Blockchain initialized with 1 blocks
* Running on http://127.0.0.1:5000
```

### Step 3: In a NEW Terminal - Start Frontend
```bash
cd frontend
npm run dev
```

**Expected Output:**
```
VITE v5.4.21  ready in 245 ms
➜  Local:   http://localhost:5173/
```

### Step 4: Open Browser and Login
1. Go to `http://localhost:5173`
2. Click "Login"
3. Enter:
   - **Email:** `test1@example.com`
   - **Password:** `TestPass123`
4. Click "Login"

✅ **You should now be logged in successfully!**

---

## 🔍 Verify It's Working

### Check 1: Backend Created users.json
```bash
# In backend folder, you should see:
ls users.json
# Output: users.json
```

### Check 2: Browser Console (F12)
1. Press `F12`
2. Go to **Application → Local Storage**
3. You should see `authToken` with a JWT token
4. Check **Network** tab - login request should be 200 status

### Check 3: Dashboard Works
After login, you should see:
- Your account balance (5000 FLY)
- Your wallet address
- 6 tabs: Stake, Compensate, Governance, Loyalty, Carbon, Marketplace

---

## 📁 Files That Were Updated

| File | Change | Impact |
|------|--------|--------|
| `backend/api/auth_routes.py` | Added JSON file persistence | Credentials now saved |
| `backend/api/app.py` | Added test account initialization | Auto-create 3 test accounts |
| `backend/users.json` | **NEW FILE** | Stores all user credentials |

---

## 💡 How It Works Now

### Registration Flow:
1. You fill registration form
2. Backend receives and validates data
3. Password is hashed (encrypted)
4. Account saved to `users.json`
5. Account persists across restarts ✅

### Login Flow:
1. You enter email & password
2. Backend loads `users.json`
3. Finds your account
4. Compares passwords
5. Returns JWT token
6. Token stored in browser localStorage ✅
7. You stay logged in even after page refresh ✅

---

## ✅ Success Indicators

- [x] Backend starts without errors
- [x] `users.json` file created
- [x] Can login with `test1@example.com / TestPass123`
- [x] Dashboard shows after login
- [x] Account balance displays (5000 FLY)
- [x] Token appears in localStorage
- [x] Page refresh keeps you logged in

---

## ⚠️ If It Still Doesn't Work

### Issue: "Invalid email or password"

**Solution:**
1. Check credentials are EXACT:
   - Email: `test1@example.com` (lowercase)
   - Password: `TestPass123` (case-sensitive)
2. Check `backend/users.json` exists
3. Backend console should show: `✅ Initialized 3 test user accounts`

### Issue: Backend won't start

**Solution:**
1. Make sure you're in `backend` folder
2. Install dependencies: `pip install -r requirements.txt`
3. Try again: `python app.py`

### Issue: Can see users.json but still can't login

**Solution:**
1. Delete `users.json`
2. Restart backend (will recreate it)
3. Try login again

### Issue: Token not in localStorage

**Solution:**
1. Check browser DevTools (F12)
2. Go to **Application** tab
3. Look for **Local Storage → http://localhost:5173**
4. Should see key `authToken`
5. If not there, login failed - check console errors

---

## 🧪 Test Your Setup

### Quick Test - Does Backend Respond?
```bash
# In new terminal
curl http://localhost:5000/api/health
```

Should return:
```json
{"status": "healthy", "blockchain_length": 1}
```

### Quick Test - Can You Login?
```bash
# In new terminal (with backend running)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test1@example.com","password":"TestPass123"}'
```

Should return:
```json
{
  "message": "Login successful",
  "token": "eyJ0eXAiOiJKV1QiLC...",
  "user": {
    "id": 1,
    "name": "Test User 1",
    "email": "test1@example.com",
    "address": "0x00000000000000000000000000000001"
  }
}
```

---

## 📖 Documentation

For more details, see:
- **[AUTHENTICATION_STORAGE.md](./AUTHENTICATION_STORAGE.md)** - Complete auth guide
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Quick lookup
- **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** - API endpoints

---

## 🎯 Bottom Line

**Your problem:** Credentials weren't being stored between restarts
**The fix:** Now stored in `backend/users.json` (persistent file)
**Result:** Login now works and persists across restarts ✅

**Next action:** Follow the 4 steps above to get it working!

---

**Status:** ✅ Ready to Test
**Time to Fix:** 5 minutes
**Difficulty:** ⭐ Easy
