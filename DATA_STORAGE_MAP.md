# Data Storage Map - Where Everything is Stored

## 🗂️ Complete File Structure with Storage Locations

```
Blockchain-Enabled-Decentralized-Flight-Compensation-System-main/
│
├── 📄 Users & Authentication
│   ├── backend/users.json                          ← 🔑 USER CREDENTIALS
│   │   └── stores: email, password hash, address
│   │       persists across backend restarts
│   │       format: {"email@example.com": {...}}
│   │
│   └── browser localStorage (F12 → Application)    ← 🎫 JWT TOKEN
│       └── key: "authToken"
│           value: JWT token (expires 24 hours)
│
├── 📊 Blockchain Data
│   ├── backend/blockchain/                         ← ⛓️ BLOCKCHAIN STATE
│   │   ├── blockchain.py
│   │   │   └── stores: accounts, chains, blocks
│   │   ├── smart_contracts.py
│   │   │   └── staking, compensation, governance
│   │   └── consensus.py
│   │       └── proof-of-work validation
│   │
│   └── In-memory (resets on restart - TODO: persist)
│       └── blockchain.accounts = {address: balance}
│
├── 💰 Account Balances
│   ├── Stored In: Blockchain.accounts{}
│   │   └── Format: {address: balance_in_FLY}
│   │       (e.g., {"0x001...": 5000})
│   │
│   └── Query Method: /api/account/{address}
│       └── Returns: {"address", "balance", "staking_info"}
│
├── 📜 Test Data
│   ├── frontend/src/constants/testData.js          ← 🧪 SAMPLE FLIGHTS
│   │   ├── SAMPLE_FLIGHTS = [
│   │   │   {flightNumber, delay, compensation, amount}
│   │   │   └── 5 sample flights pre-configured
│   │   │
│   │   └── TEST_ACCOUNTS = [
│   │       {email, password, address, balance}
│   │       └── 3 test accounts with credentials
│   │
│   └── Auto-loaded by:
│       └── TestDataHelper component (UI widget)
│
├── 🎫 JWT Token Info
│   ├── Stored In: browser localStorage
│   │   └── Key: "authToken"
│   │       Value: eyJhbGciOiJIUzI1NiIs... (JWT)
│   │
│   ├── Contains: {user_id, exp (expiration)}
│   │
│   ├── Expiration: 24 hours from creation
│   │
│   ├── Used In: Authorization header
│   │   └── "Authorization: Bearer {token}"
│   │
│   └── Verified By: backend/api/auth_routes.py
│       └── function: verify_token()
│
├── 📋 Transaction History
│   ├── Stored In: Blockchain blocks
│   │   └── backend/blockchain/blockchain.py
│   │       └── class: Block
│   │
│   ├── Retrieved By: /api/blockchain/info
│   │
│   └── Format: {tx_hash, sender, receiver, amount, timestamp}
│
├── 🎯 Compensation Claims
│   ├── Stored In: Blockchain transactions + history
│   │   └── frontend/src/App.jsx
│   │       └── state: [compensations]
│   │
│   ├── Persisted In: Smart contract state
│   │   └── backend/blockchain/smart_contracts.py
│   │       └── CompensationContract.approve()
│   │
│   └── Query: /api/account/{address}
│       └── Returns: staking_info with history
│
├── 🎪 Staking Records
│   ├── Stored In: Blockchain smart contracts
│   │   └── backend/blockchain/smart_contracts.py
│   │       └── StakingContract
│   │
│   ├── Indexed By: route_id + address
│   │   └── contracts["staking"][route_id].stakes[address]
│   │
│   └── Frontend State: React component state
│       └── frontend/src/App.jsx
│           └── routes = [...]  (pool info)
│
└── 🔧 Configuration
    ├── backend/config/config.py
    │   └── stores: settings, constants
    │
    └── frontend/.env (optional)
        └── VITE_API_URL = http://localhost:5000
```

---

## 📍 Key Storage Locations Summary

| Data | Location | Type | Persistent | Access Method |
|------|----------|------|-----------|----------------|
| **User Credentials** | `backend/users.json` | JSON file | ✅ Yes | Auth endpoint |
| **JWT Token** | Browser localStorage | Browser | ✅ Yes (24h) | Client-side |
| **Account Balance** | Blockchain.accounts{} | Memory | ❌ No (TODO) | /api/account |
| **Staking Records** | Smart contracts | Memory | ❌ No (TODO) | Blockchain |
| **Compensation** | Blockchain tx | Memory | ❌ No (TODO) | Blockchain |
| **Governance Votes** | Smart contract | Memory | ❌ No (TODO) | Blockchain |
| **Test Data** | testData.js | JS const | ✅ Yes | Frontend import |

---

## 🔐 Authentication Flow with Storage

```
USER LOGIN
    ↓
[Enter Email & Password]
    ↓
POST /api/auth/login
    ↓
[Backend loads users.json]
    ↓
[Find email & verify password]
    ↓
[Generate JWT token]
    ↓
[Return token to frontend]
    ↓
[Frontend saves to localStorage]
    ↓
[localStorage["authToken"] = "eyJ..."]
    ↓
[All future requests include token in Authorization header]
    ↓
[On page reload, token auto-restored from localStorage]
    ↓
USER LOGGED IN ✅
```

---

## 💾 Persistent vs Non-Persistent Storage

### ✅ PERSISTENT (Survives Restarts)
- `backend/users.json` - User credentials
- Browser localStorage - JWT token (24h)
- Blockchain file (once implemented) - Transaction history

### ❌ NON-PERSISTENT (Resets on Restart)
- Blockchain.accounts{} - Account balances
- Smart contract states - Staking, compensation
- Blockchain blocks - Transaction records
- In-memory users_db - (moved to JSON ✅)

**TODO:** Implement persistent blockchain storage in database

---

## 🔍 How to Find Your Data

### Check User Credentials
```bash
# Open backend/users.json
cat backend/users.json
# Shows all registered users with hashed passwords
```

### Check JWT Token (Browser)
```bash
# In browser console (F12)
localStorage.getItem('authToken')
# Shows: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Check Account Balance
```bash
# API call
curl http://localhost:5000/api/account/0x00000000000000000000000000000001
# Shows: {"address": "0x001", "balance": 5000}
```

### Check Blockchain Info
```bash
# API call
curl http://localhost:5000/api/blockchain/info
# Shows: {"chain_length": 1, "pending_transactions": 0}
```

---

## 📊 Data Format Examples

### users.json Format
```json
{
  "test1@example.com": {
    "id": 1,
    "fullName": "Test User 1",
    "email": "test1@example.com",
    "password": "d4f5f9a5e8c3b1a6f2e7d4c1b8a5f2e7d4c1b8a5f2e7d4c1b8a5f2e7d4c1",
    "address": "0x00000000000000000000000000000001",
    "created_at": "2026-01-26T10:30:00",
    "verified": true
  }
}
```

### JWT Token Format
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxLCJleHAiOjE3MDU5NjM2MDB9.xyz...
└─ Header ──────────────────── Payload ──────────────────────── Signature ──┘
  {alg: HS256, typ: JWT}  {user_id: 1, exp: 1705963600}     HMAC-SHA256
```

### Blockchain Account Format
```python
accounts = {
    "0x00000000000000000000000000000001": 5000.0,  # balance in FLY
    "0x00000000000000000000000000000002": 4500.0,
    "0x742d35a8f9c3e12b4d89c7a63f2e8d1b5c4a9f3a": 3250.0
}
```

### Transaction Format
```python
{
    "tx_hash": "0x8f3c5a9b2e1d7f4a6c9e2b5d8a1c4f7e9b3d6a8c",
    "sender": "0x001",
    "receiver": "0x002",
    "amount": 100,
    "type": "staking",
    "timestamp": "2026-01-26T10:30:45",
    "status": "confirmed"
}
```

---

## 🔄 Data Flow Diagram

```
┌─ FRONTEND ─────────────────────────────┐
│                                        │
│  React State                           │
│  ├── compensations []                  │
│  ├── routes []                         │
│  └── balance: 5000                     │
│                                        │
│  localStorage                          │
│  └── authToken: "eyJ..."               │
│                                        │
└────────────────────────────────────────┘
           ↕ (API calls)
           
┌─ BACKEND ──────────────────────────────┐
│                                        │
│  users.json                            │
│  └── {email: {password_hash, ...}}     │
│                                        │
│  Blockchain (in-memory)                │
│  ├── accounts = {address: balance}     │
│  ├── chains = [blocks]                 │
│  └── pending_transactions = [tx]       │
│                                        │
│  Smart Contracts                       │
│  ├── staking                           │
│  ├── compensation                      │
│  ├── governance                        │
│  └── loyalty                           │
│                                        │
└────────────────────────────────────────┘
```

---

## 🛠️ Checking What's Stored

### Terminal Commands

**See all users:**
```bash
cat backend/users.json | python -m json.tool
```

**See blockchain info:**
```bash
curl http://localhost:5000/api/blockchain/info
```

**See specific account:**
```bash
curl http://localhost:5000/api/account/0x00000000000000000000000000000001
```

### Browser DevTools (F12)

**See JWT token:**
1. Open DevTools (F12)
2. Go to **Application** tab
3. Click **Local Storage**
4. Select your site
5. Look for `authToken` key

**See API responses:**
1. Go to **Network** tab
2. Perform an action (login, stake, etc.)
3. Click the API request
4. See Response in right panel

---

## 📝 What Gets Saved Where

| Action | Saved To | Format | Persistent |
|--------|----------|--------|-----------|
| Register | users.json | JSON | ✅ |
| Login | localStorage | JWT | ✅ (24h) |
| Stake tokens | Blockchain | Contract state | ❌ |
| File claim | Blockchain | Transaction | ❌ |
| Vote | Blockchain | Contract state | ❌ |
| Swap points | Blockchain | Contract state | ❌ |

---

## 🎯 Next Steps (Future Persistence)

To make the system fully persistent, implement:

1. **Database Persistence**
   ```python
   # Currently: Blockchain.accounts = {}
   # Needed: Store in PostgreSQL/MongoDB
   ```

2. **Transaction Logging**
   ```python
   # Store all transactions in database
   # Create audit trail
   ```

3. **Smart Contract State**
   ```python
   # Persist staking, compensation, governance state
   # Recover on backend restart
   ```

---

## ✅ Current Status

| Feature | Persistent | Status |
|---------|-----------|--------|
| User credentials | ✅ | Working (users.json) |
| JWT tokens | ✅ | Working (localStorage 24h) |
| Account balance | ❌ | In-memory only |
| Transactions | ❌ | In-memory only |
| Blockchain | ❌ | In-memory only |

---

**Last Updated:** January 26, 2026
**Status:** Authentication persistent ✅ | Blockchain to-do ⏳
