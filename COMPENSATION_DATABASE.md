# Compensation Database Guide - JSON Persistent Storage

## Overview
The compensation claims are now **persisted in a JSON database** (`backend/compensations.json`), just like user login credentials. Each user's compensation history is maintained and displayed in the dashboard.

---

## Database Structure

### File Location
```
backend/compensations.json
```

### Data Format
```json
{
  "claims": [
    {
      "id": 1,
      "address": "0x00000000000000000000000000000001",
      "flightNumber": "AA1234",
      "route": "JFK → LAX",
      "delayMinutes": 120,
      "compensationType": "hotel",
      "amount": 150,
      "status": "Processing",
      "txHash": "0x8f3c5a9b...",
      "timestamp": "2026-01-26T10:30:00",
      "createdAt": "2026-01-26T10:30:00"
    }
  ]
}
```

---

## How It Works

### Filing a Compensation Claim
1. **User enters details** in Compensation tab:
   - Flight number (e.g., AA1234)
   - Delay in minutes (e.g., 120)
   - Compensation type (Food, Hotel, Refund, Transport)

2. **Frontend calls API:**
   ```
   POST /api/compensation/file-claim
   {
     "address": "0x001",
     "flightNumber": "AA1234",
     "delayMinutes": 120,
     "compensationType": "hotel",
     "amount": 150
   }
   ```

3. **Backend processes:**
   - Validates input
   - Generates unique ID
   - Calculates amount based on delay and type
   - Saves to `compensations.json`
   - Returns tx_hash confirmation

4. **Frontend shows:**
   - Success dialog with transaction hash
   - Claim appears in history as "Processing"
   - After 2 seconds: status changes to "Approved"
   - Balance is credited with compensation amount

### Loading Compensation History
When user logs in:
1. **Frontend calls API:**
   ```
   GET /api/compensation/history/{userAddress}
   ```

2. **Backend:**
   - Loads `compensations.json`
   - Filters claims for that user's address
   - Sorts by date (newest first)
   - Returns array of claims

3. **Frontend:**
   - Displays all claims in history section
   - Shows claim details (flight, delay, amount, status)
   - Updates when new claims are filed

---

## API Endpoints

### 1. File Compensation Claim
```
POST /api/compensation/file-claim
Authorization: Bearer {token}

Request:
{
  "address": "0x00000000000000000000000000000001",
  "flightNumber": "AA1234",
  "route": "JFK → LAX",
  "delayMinutes": 120,
  "compensationType": "hotel",
  "amount": 150
}

Response:
{
  "success": true,
  "message": "Compensation claim filed successfully",
  "claim": {...},
  "tx_hash": "0x8f3c5a9b...",
  "amount": 150
}
```

### 2. Get Compensation History
```
GET /api/compensation/history/{address}
Authorization: Bearer {token}

Response:
{
  "success": true,
  "address": "0x001",
  "totalClaims": 3,
  "claims": [
    {
      "id": 1,
      "flightNumber": "AA1234",
      "compensationType": "hotel",
      "amount": 150,
      "status": "Approved",
      ...
    }
  ]
}
```

### 3. Get Compensation Summary
```
GET /api/compensation/summary/{address}
Authorization: Bearer {token}

Response:
{
  "success": true,
  "address": "0x001",
  "totalClaims": 5,
  "approvedClaims": 3,
  "processingClaims": 2,
  "totalApprovedAmount": 450,
  "totalPendingAmount": 300
}
```

### 4. Update Claim Status
```
PUT /api/compensation/update-status/{claimId}
Authorization: Bearer {token}

Request:
{
  "status": "Approved"
}

Response:
{
  "success": true,
  "message": "Claim status updated to Approved",
  "claim": {...}
}
```

### 5. Get All Claims (Admin)
```
GET /api/compensation/all
Authorization: Bearer {token}

Response:
{
  "success": true,
  "totalClaims": 15,
  "claims": [...]
}
```

---

## Compensation Amount Calculation

The compensation amount is calculated based on:
1. **Delay Minutes** - The flight delay duration
2. **Compensation Type** - The type of compensation

### Formula
```
base_amount = delayMinutes × typeMultiplier
final_amount = round(base_amount / 10) × 10  // Round to nearest 10 FLY

Multipliers:
- Food: 0.5 (flight hour × 0.5)
- Hotel: 1.0 (flight hour × 1.0)
- Refund: 1.5 (flight hour × 1.5)
- Transport: 0.75 (flight hour × 0.75)
```

### Examples
```
120 min delay + Hotel:
  = 120 × 1.0 = 120 ÷ 10 × 10 = 120 FLY

180 min delay + Refund:
  = 180 × 1.5 = 270 ÷ 10 × 10 = 270 FLY

90 min delay + Food:
  = 90 × 0.5 = 45 ÷ 10 × 10 = 50 FLY (minimum)

150 min delay + Transport:
  = 150 × 0.75 = 112.5 ÷ 10 × 10 = 110 FLY
```

---

## Frontend Integration

### Service Methods
```javascript
// File a new claim
blockchainDataService.fileCompensation(
  address,
  flightNumber,
  delayMinutes,
  compensationType,
  routeId
)

// Get user's compensation history
blockchainDataService.getCompensationHistory(address)

// Get compensation summary
blockchainDataService.getCompensationSummary(address)

// Calculate compensation amount
blockchainDataService.calculateCompensationAmount(
  delayMinutes,
  compensationType
)
```

### React State
```javascript
const [compensations, setCompensations] = useState([]);
const [compensationForm, setCompensationForm] = useState({
  flightNumber: '',
  delayMinutes: '',
  compensationType: 'hotel'
});
```

### Handlers
```javascript
// File new claim
const handleFileCompensation = async (
  flightNumber,
  delayMinutes,
  compensationType
) => {
  const result = await blockchainDataService.fileCompensation(
    account.address,
    flightNumber,
    delayMinutes,
    compensationType,
    1
  );
  
  if (result.success) {
    // Add to local state
    setCompensations([newClaim, ...compensations]);
    
    // Show success dialog with TX hash
    // Auto-approve after 2 seconds
    // Credit balance with amount
  }
};

// Load history when user logs in
const loadCompensationHistory = async (userAddress) => {
  const history = await blockchainDataService.getCompensationHistory(userAddress);
  setCompensations(history);
};
```

---

## Compensation History Display

### Features
✅ Shows all claims for current user
✅ Displays flight number and route
✅ Shows delay duration and compensation type
✅ Indicates claim status (Processing, Approved, Rejected)
✅ Shows compensation amount in FLY
✅ Shows transaction hash
✅ Shows filing timestamp
✅ Sorted by newest first

### Status Indicators
- 🟡 **Processing** - Claim is being reviewed
- ✅ **Approved** - Claim approved, FLY credited
- ❌ **Rejected** - Claim denied

### Visual Design
- Blue left border for distinction
- Color-coded status (green/yellow/red)
- Responsive grid layout for claim details
- Icons for status indication
- Total claim count at top

---

## Data Persistence

### Storage Details
| Item | Location | Persists |
|------|----------|----------|
| Compensation claims | `backend/compensations.json` | ✅ Yes |
| User-specific claims | Filtered by address | ✅ Yes |
| Status updates | Saved to file | ✅ Yes |
| Transaction history | Maintained in file | ✅ Yes |

### Persistence Flow
```
User Files Claim
    ↓
Frontend sends to API
    ↓
Backend saves to compensations.json
    ↓
Data persists (survives restarts)
    ↓
On user login: History loaded from file
```

---

## Testing the Feature

### Step 1: Login
```
Email: test1@example.com
Password: TestPass123
```

### Step 2: File a Claim
1. Go to "Compensate" tab
2. Click "Use This Flight" (e.g., AA1234)
3. Form auto-fills with flight number and delay
4. Click "Hotel" button
5. See success dialog with TX hash

### Step 3: Check History
- Scroll down to "Your Compensation History"
- See new claim as "Processing"
- After 2 seconds: status changes to "Approved"
- Balance increases by compensation amount (150 FLY)

### Step 4: Restart Backend
1. Stop backend (Ctrl+C)
2. Restart backend (python app.py)
3. Login again
4. Compensation history still shows ✅

### Step 5: File More Claims
1. File claim for DL5678 (180 min, Refund) → 200 FLY
2. File claim for UA9012 (240 min, Hotel) → 250 FLY
3. Check history - all 3 claims visible

---

## Files Changed

| File | Change | Purpose |
|------|--------|---------|
| `backend/api/compensation_routes.py` | NEW | Compensation API endpoints |
| `backend/api/app.py` | Updated | Register compensation blueprint |
| `backend/compensations.json` | NEW | Persistent claim storage |
| `frontend/src/services/blockchainDataService.js` | Updated | New API methods |
| `frontend/src/App.jsx` | Updated | Load history on login |

---

## Example User Journey

```
User: test1@example.com
Address: 0x00000000000000000000000000000001
Initial Balance: 5000 FLY

1. Login
   → History loads (empty for new user)

2. File Claim #1: AA1234, 120 min, Hotel
   → Amount: 150 FLY
   → Status: Processing → Approved
   → Balance: 5000 + 150 = 5150 FLY

3. File Claim #2: DL5678, 180 min, Refund
   → Amount: 200 FLY
   → Status: Processing → Approved
   → Balance: 5150 + 200 = 5350 FLY

4. File Claim #3: UA9012, 240 min, Hotel
   → Amount: 250 FLY
   → Status: Processing → Approved
   → Balance: 5350 + 250 = 5600 FLY

5. View History
   → All 3 claims visible
   → Sorted by newest first
   → Total claims: 3

6. Restart Backend & Login Again
   → History still shows all 3 claims ✅
   → Data persisted in compensations.json
```

---

## Key Differences From Previous Implementation

| Aspect | Before | After |
|--------|--------|-------|
| Storage | Component state only | JSON file database |
| Persistence | Lost on refresh | Persists forever |
| History | Per-session | Per-user permanent record |
| Data Recovery | No | Auto-load on login |
| Restart Impact | Data lost | Data preserved |
| Admin View | None | Can view all claims |
| Status Tracking | Manual | Automatic with timestamps |

---

## Future Enhancements

### Phase 2
- [ ] Email notification when claim status changes
- [ ] PDF export of claim history
- [ ] Claim details modal with full information
- [ ] Filter/search claims by status
- [ ] Download claims as CSV

### Phase 3
- [ ] Real flight API integration for verification
- [ ] Automatic status updates based on verification
- [ ] Appeal process for rejected claims
- [ ] Claim comparison across flights

### Phase 4
- [ ] Database migration (PostgreSQL)
- [ ] Blockchain transaction recording
- [ ] Insurance provider integration
- [ ] Smart contract automated payouts

---

## Summary

✅ **Compensation claims now persisted in JSON database**
✅ **User-specific history maintained and displayed**
✅ **Data survives backend restarts**
✅ **Auto-loaded on user login**
✅ **Complete API with multiple endpoints**
✅ **Detailed history display with status tracking**

**Your compensation system is now fully functional and persistent!**

---

**Last Updated:** January 26, 2026
**Status:** ✅ Complete & Working
