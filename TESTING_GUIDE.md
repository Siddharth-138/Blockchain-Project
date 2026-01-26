# Testing Guide - Blockchain Flight Compensation System

## Quick Start Test Credentials

### Test Accounts
The system includes 3 pre-configured test accounts accessible via the **Test Data Helper** widget (bottom-right corner of dashboard):

| Email | Password | Initial Balance | Address |
|-------|----------|-----------------|---------|
| test1@example.com | TestPass123 | 5000 FLY | 0x00000000000000000000000000000001 |
| test2@example.com | TestPass123 | 5000 FLY | 0x00000000000000000000000000000002 |
| test3@example.com | TestPass123 | 5000 FLY | 0x00000000000000000000000000000003 |

### Sample Flight Data
5 sample flights with real compensation amounts are available in the Test Data Helper widget:

| Flight | Route | Delay | Type | Amount |
|--------|-------|-------|------|--------|
| AA1234 | JFK → LAX | 120 min | Hotel | 150 FLY |
| DL5678 | ORD → MIA | 180 min | Refund | 200 FLY |
| UA9012 | SFO → BOS | 240 min | Hotel | 250 FLY |
| BA3456 | LHR → JFK | 90 min | Food | 50 FLY |
| EK7890 | DXB → LHR | 150 min | Transport | 100 FLY |

---

## Testing Workflows

### 1. Testing Compensation Claims

#### Step 1: Login
1. Open frontend (http://localhost:5173)
2. Enter test credentials: `test1@example.com` / `TestPass123`
3. Click **Login**
4. Verify you see the dashboard with your account details

#### Step 2: File a Compensation Claim
1. Click the **"Compensate"** tab
2. Look for the **Test Data Helper** widget (bottom-right, blue icon)
3. Click **"Use This Flight"** on AA1234 (120 min delay, Hotel, 150 FLY)
4. Form auto-fills with flight number and delay
5. Click the **Hotel** button
6. Verify dialog shows: "TX: 0x..." and "Compensation filed successfully"
7. Check **Compensation History** - claim should appear as "Processing"

#### Step 3: Try Different Compensation Types
Repeat Step 2-3 with different flights:
- **DL5678** → Click **Refund** (180 min, 200 FLY)
- **UA9012** → Click **Hotel** (240 min, 250 FLY)
- **BA3456** → Click **Food** (90 min, 50 FLY)

#### Expected Results
- Compensation amount deducted from account (or credited based on smart contract logic)
- Each claim shows transaction hash and timestamp
- Status shows as "Processing" initially
- No errors or API failures

---

### 2. Testing Staking

#### Step 1: Navigate to Staking Tab
1. Login with test account
2. Click **"Stake"** tab
3. You should see available routes with staking opportunities

#### Step 2: Stake Tokens in a Route
1. Look for a route card (e.g., Route 1: JFK → LAX)
2. Enter amount in the input field: `100` (FLY tokens)
3. Click **"Stake Tokens"** button
4. Verify dialog shows:
   - ✅ "Staked successfully"
   - Transaction hash (TX: 0x...)
   - Staked amount confirmation

#### Step 3: Verify Staking Balance Update
1. Check your **Account Balance** (top dashboard)
2. Balance should decrease by staked amount (100 FLY)
3. In Staking History, new stake should appear with:
   - Route number
   - Staked amount
   - Timestamp
   - Transaction hash

#### Staking Test Cases

| Amount | Expected | Notes |
|--------|----------|-------|
| 0 | Error: Amount required | Invalid input |
| -100 | Error: Valid amount required | Invalid input |
| 5001 | Error: Insufficient balance | Balance check |
| 100 | ✅ Success | Valid stake |
| 5000 | ✅ Success | Max balance stake |

---

### 3. Testing Governance & Voting

#### Step 1: Navigate to Governance Tab
1. Click **"Governance"** tab
2. View active proposals

#### Step 2: Vote on Proposal
1. Select a proposal
2. Click **"Vote Yes"** or **"Vote No"**
3. Verify dialog shows voting confirmation
4. Vote count should update

---

### 4. Testing Loyalty Points Exchange

#### Step 1: Navigate to Loyalty Tab
1. Click **"Loyalty"** tab
2. View available loyalty point packages

#### Step 2: Swap Points
1. Select a loyalty package
2. Click **"Swap"**
3. Verify confirmation dialog
4. Points should be deducted and FLY balance updated

---

## Common Test Scenarios

### Scenario 1: Complete User Journey (30 min)
1. Register new account with unique email
2. Login with new account
3. File 2 compensation claims (use sample flights)
4. Stake 500 FLY tokens in a route
5. Vote on 1 governance proposal
6. Swap 200 loyalty points for FLY

**Expected**: All operations succeed with proper balance updates

### Scenario 2: Error Handling (15 min)
1. Try filing compensation with missing flight number
2. Try staking 10000 FLY (more than balance)
3. Try staking 0 FLY
4. Disconnect and re-login

**Expected**: All errors handled gracefully with user-friendly messages

### Scenario 3: Multi-Route Staking (20 min)
1. Stake 100 FLY in Route 1
2. Stake 200 FLY in Route 2
3. Stake 150 FLY in Route 3
4. Verify total staked = 450 FLY
5. Check balance = 5000 - 450 = 4550 FLY

**Expected**: Staking history shows all 3 routes with correct amounts

---

## Backend API Testing

### Health Check
```bash
curl http://localhost:5000/health
```
Expected: `{"status": "ok"}`

### Get Account Balance
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/account/0x00000000000000000000000000000001
```
Expected: `{"balance": 5000, "address": "0x..." }`

### File Compensation (cURL)
```bash
curl -X POST http://localhost:5000/api/compensate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0x00000000000000000000000000000001",
    "flight_number": "AA1234",
    "delay_minutes": 120,
    "compensation_type": "hotel",
    "route_id": 1
  }'
```
Expected: `{"success": true, "tx_hash": "0x...", "amount": 150}`

### Stake Tokens (cURL)
```bash
curl -X POST http://localhost:5000/api/stake \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0x00000000000000000000000000000001",
    "route_id": 1,
    "amount": 100
  }'
```
Expected: `{"success": true, "tx_hash": "0x...", "amount": 100, "message": "Staked successfully"}`

---

## Troubleshooting

### Issue: Test Data Helper Not Showing
- **Solution**: Ensure `showTestHelper` state is set to `true` (it is by default)
- Check browser console (F12) for JS errors
- Clear browser cache and reload

### Issue: Compensation Claims Not Saving
- **Solution**: Check backend logs for errors (port 5000)
- Verify JWT token is valid (check browser localStorage)
- Ensure flight number and delay minutes are filled

### Issue: Staking Returns Error
- **Solution**: Check that you have sufficient balance (>= amount to stake)
- Verify account address is correct (should be 0x format, 42 chars)
- Check backend API response in Network tab (F12 → Network)

### Issue: Login Fails with "Invalid Credentials"
- **Solution**: Ensure you're using exact test credentials: `test1@example.com` / `TestPass123`
- Try registering a new account first with your own email
- Check backend is running: `http://localhost:5000/health`

### Issue: Frontend Can't Connect to Backend
- **Solution**: Ensure backend is running: `python -m uvicorn app:app --port 5000` or use `start_backend.bat`
- Check CORS is enabled (should be in app.py)
- Verify `VITE_API_URL=http://localhost:5000` in frontend

---

## Performance Testing

### Load Testing Compensation Claims
1. File 10 compensation claims sequentially
2. Monitor backend response times (should be <1s each)
3. Verify all claims appear in history

### Stress Testing Staking
1. Try to stake in all 5 routes
2. Total stake should not exceed account balance
3. Each stake should complete in <2s

---

## Success Checklist

- [ ] Login works with test credentials
- [ ] Test Data Helper widget visible and clickable
- [ ] Can file compensation claims using sample flights
- [ ] Compensation history updates after filing
- [ ] Can stake tokens in routes
- [ ] Balance updates after staking
- [ ] Can vote on governance proposals
- [ ] Can swap loyalty points
- [ ] All transactions show hashes
- [ ] Error messages are user-friendly
- [ ] No console errors (F12)
- [ ] Backend API responds correctly
- [ ] Test accounts have correct initial balances

---

## Next Steps After Testing

1. **Database Integration**: Replace in-memory users_db with PostgreSQL
2. **Real Flight Oracle**: Integrate with real flight delay data
3. **Email Verification**: Implement email confirmation for accounts
4. **Wallet Integration**: Add MetaMask and Web3 connection
5. **Transaction Confirmation**: Show blockchain transaction status
6. **Analytics Dashboard**: Track compensation claims and staking trends

---

For more details, see:
- [API Documentation](./API_DOCUMENTATION.md)
- [Backend Setup](./BACKEND_SETUP.md)
- [Blockchain Integration](./BLOCKCHAIN_INTEGRATION.md)
