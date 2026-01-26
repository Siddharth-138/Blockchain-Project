# Quick Reference Card

## 🚀 Get Started in 3 Steps

### Step 1: Start Backend
```bash
cd backend
python app.py
```
✅ Backend ready at: http://localhost:5000

### Step 2: Start Frontend
```bash
cd frontend
npm run dev
```
✅ Frontend ready at: http://localhost:5173

### Step 3: Login & Test
```
Email: test1@example.com
Password: TestPass123
```

---

## 📱 Dashboard Tabs

| Tab | Purpose | Sample Data Available |
|-----|---------|----------------------|
| **Stake** | Stake tokens in flight routes | Routes with pool amounts |
| **Compensate** | File flight compensation claims | 5 sample flights |
| **Governance** | Vote on proposals | Active proposals |
| **Loyalty** | Swap points for tokens | Loyalty packages |
| **Carbon** | View carbon offset projects | Carbon projects |
| **Marketplace** | Browse flight deals | Marketplace items |

---

## 🧪 Test Data Available

### Test Accounts (Click "Test Data" button)
```
test1@example.com  / TestPass123
test2@example.com  / TestPass123
test3@example.com  / TestPass123
```

### Sample Flights (5 options)
```
1. AA1234 (120 min delay → 150 FLY hotel)
2. DL5678 (180 min delay → 200 FLY refund)
3. UA9012 (240 min delay → 250 FLY hotel)
4. BA3456 (90 min delay → 50 FLY food)
5. EK7890 (150 min delay → 100 FLY transport)
```

---

## ⚡ Quick Actions

### File Compensation Claim (30 seconds)
1. Click "Compensate" tab
2. Click "Use This Flight" on sample flight → Form auto-fills
3. Click compensation type button (Food/Hotel/Refund/Transport)
4. ✅ Claim filed successfully!

### Stake Tokens (1 minute)
1. Click "Stake" tab
2. Select route
3. Enter amount (e.g., 100)
4. Click "Stake Tokens"
5. ✅ Tokens staked with tx_hash

### Vote on Proposal (30 seconds)
1. Click "Governance" tab
2. Select proposal
3. Click "Vote Yes" or "Vote No"
4. ✅ Vote recorded

### Swap Loyalty Points (30 seconds)
1. Click "Loyalty" tab
2. Select package
3. Click "Swap"
4. ✅ Points converted to FLY

---

## 🎯 Key Features

✅ **One-Click Test Data** - Pre-fill forms with sample flights
✅ **Real Blockchain** - Custom PoW blockchain with smart contracts
✅ **Error Handling** - User-friendly error messages and validation
✅ **Balance Tracking** - Automatic balance updates on transactions
✅ **Transaction Hashes** - Verification with blockchain hashes
✅ **History Tracking** - View all compensation and staking records

---

## 🔍 Where to Find Things

| What | Where |
|------|-------|
| Test Data Widget | Bottom-right corner of dashboard |
| Account Balance | Top of dashboard next to user name |
| Compensation History | "Compensate" tab → scroll down |
| Staking History | "Stake" tab → scroll down |
| API Docs | [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) |
| Testing Guide | [TESTING_GUIDE.md](./TESTING_GUIDE.md) |
| System Status | [SYSTEM_STATUS.md](./SYSTEM_STATUS.md) |

---

## ✨ Expected Balance Changes

### Initial State
- Starting Balance: **5000 FLY**

### After Staking 100 FLY
- Balance: **4900 FLY**
- Staked: **100 FLY**

### After Filing Compensation (150 FLY)
- Balance: **5050 FLY** (4900 + 150)
- Staked: **100 FLY**

### After Staking Another 200 FLY
- Balance: **4850 FLY** (5050 - 200)
- Staked: **300 FLY** (100 + 200)

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Backend won't start | `pip install -r requirements.txt` then `python app.py` |
| Frontend won't start | `npm install` then `npm run dev` |
| Login fails | Check JWT in localStorage (F12 → Application) |
| Staking fails | Ensure amount > 0 and ≤ balance |
| Form not pre-filling | Try refreshing page or clear browser cache |
| Test Data not showing | Check F12 console for errors |

---

## 📊 API Endpoints (Backend)

```
GET    /health                    → System health check
POST   /api/register              → Create account
POST   /api/login                 → Login with email/password
POST   /api/compensate            → File compensation claim
POST   /api/stake                 → Stake tokens in route
POST   /api/vote                  → Vote on proposal
POST   /api/swap-points           → Convert loyalty points
GET    /api/account/{address}     → Get account details
GET    /api/proposals             → List active proposals
```

---

## 🎓 Learning Path

1. **Start Here** → [QUICKSTART.md](./QUICKSTART.md)
2. **Then Read** → [SYSTEM_STATUS.md](./SYSTEM_STATUS.md)
3. **To Test** → [TESTING_GUIDE.md](./TESTING_GUIDE.md)
4. **For Details** → [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
5. **For Implementation** → [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)

---

## ⏱️ Time Estimates

| Task | Time |
|------|------|
| Start both servers | 30 seconds |
| Login | 1 minute |
| File compensation claim | 30 seconds |
| Stake tokens | 1 minute |
| Vote on proposal | 30 seconds |
| Complete workflow | 5 minutes |
| Full system test | 30 minutes |

---

## 💡 Pro Tips

1. **Use Test Data Helper** - Click blue icon (bottom-right) to access sample flights
2. **Pre-fill Forms Quickly** - Click "Use This Flight" to auto-populate fields
3. **Check Transaction Hash** - Look in confirmation dialog for verification
4. **Monitor Balance** - Check top of dashboard for real-time balance updates
5. **Copy Test Credentials** - Click copy icon in Test Data Helper
6. **Review History** - Scroll down in each tab to see transaction history
7. **Check Console** - Press F12 and check Network tab for API calls
8. **Test Error Handling** - Try invalid inputs to see error messages

---

## ✅ Success Checklist

- [ ] Both servers running (backend port 5000, frontend port 5173)
- [ ] Can login with test1@example.com / TestPass123
- [ ] See Test Data Helper widget (bottom-right)
- [ ] Can use sample flight data to pre-fill form
- [ ] Can file compensation claim (shows tx_hash)
- [ ] Can stake tokens (balance decreases)
- [ ] Can vote on proposals
- [ ] Can swap loyalty points
- [ ] Account balance updates correctly
- [ ] All transactions show in history
- [ ] No JavaScript errors in console (F12)

---

## 🎯 Next Level

Once you've mastered the basics:

1. **Read the Code** - Explore how blockchain integration works
2. **Run All Tests** - Try all scenarios in [TESTING_GUIDE.md](./TESTING_GUIDE.md)
3. **Test Error Cases** - Intentionally trigger errors to understand handling
4. **Check API Responses** - Use Network tab (F12) to inspect responses
5. **Review Smart Contracts** - Look at compensation calculation logic
6. **Test Multi-Account** - Try different test accounts and see interactions

---

**Last Updated:** January 25, 2026
**Status:** ✅ Ready to Use
**Version:** 1.0

---

*For detailed documentation, see [SYSTEM_STATUS.md](./SYSTEM_STATUS.md)*
