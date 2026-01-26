// Sample test data for SkyGuard DAO
// Use these values to test the application

export const SAMPLE_FLIGHTS = [
  {
    flightNumber: 'AA1234',
    airline: 'American Airlines',
    route: 'JFK → LAX',
    date: '2026-01-25',
    delayMinutes: 120,
    compensationType: 'hotel',
    expectedAmount: 150
  },
  {
    flightNumber: 'DL5678',
    airline: 'Delta',
    route: 'ATL → MIA',
    date: '2026-01-26',
    delayMinutes: 180,
    compensationType: 'refund',
    expectedAmount: 200
  },
  {
    flightNumber: 'UA9012',
    airline: 'United',
    route: 'SFO → SEA',
    date: '2026-01-24',
    delayMinutes: 90,
    compensationType: 'food',
    expectedAmount: 25
  },
  {
    flightNumber: 'BA3456',
    airline: 'British Airways',
    route: 'LHR → CDG',
    date: '2026-01-23',
    delayMinutes: 150,
    compensationType: 'transport',
    expectedAmount: 40
  },
  {
    flightNumber: 'EK7890',
    airline: 'Emirates',
    route: 'DXB → BOM',
    date: '2026-01-22',
    delayMinutes: 240,
    compensationType: 'refund',
    expectedAmount: 250
  }
];

export const TEST_ACCOUNTS = [
  {
    address: '0x742d35a8f9c3e12b4d89c7a63f2e8d1b5c4a9f3a',
    email: 'test1@example.com',
    password: 'TestPass123',
    name: 'Test User 1',
    initialBalance: 5000
  },
  {
    address: '0x892a56b4c7d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6',
    email: 'test2@example.com',
    password: 'TestPass123',
    name: 'Test User 2',
    initialBalance: 8000
  },
  {
    address: '0x7a2f8b3c9d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8',
    email: 'test3@example.com',
    password: 'TestPass123',
    name: 'Test User 3',
    initialBalance: 10000
  }
];

export const STAKING_AMOUNTS = [50, 100, 250, 500, 1000];

export const COMPENSATION_TYPES = {
  food: { label: 'Food Voucher', color: 'orange', icon: '🍽️' },
  hotel: { label: 'Hotel Accommodation', color: 'blue', icon: '🏨' },
  refund: { label: 'Ticket Refund', color: 'green', icon: '💰' },
  transport: { label: 'Ground Transport', color: 'purple', icon: '🚗' }
};

export const TEST_INSTRUCTIONS = `
TEST ACCOUNT CREDENTIALS:
========================

Account 1:
  Email: test1@example.com
  Password: TestPass123

Account 2:
  Email: test2@example.com
  Password: TestPass123

Account 3:
  Email: test3@example.com
  Password: TestPass123

TESTING STAKING:
================
1. Login with any test account
2. Go to "Stake" tab
3. Click "Stake 100 FLY" on any route
4. Watch your balance decrease and staked amount increase
5. Try different routes to stake in multiple pools

TESTING COMPENSATION:
=====================
Sample Flights (Use these values in the compensation form):

1. Flight: AA1234
   Delay: 120 minutes
   Route: JFK → LAX (Route 1)
   Type: Hotel
   Expected: 150 FLY

2. Flight: DL5678
   Delay: 180 minutes
   Route: ATL → MIA
   Type: Refund
   Expected: 200 FLY

3. Flight: UA9012
   Delay: 90 minutes
   Route: SFO → SEA (Route 3)
   Type: Food
   Expected: 25 FLY

4. Flight: BA3456
   Delay: 150 minutes
   Route: LHR → CDG (Route 2)
   Type: Transport
   Expected: 40 FLY

5. Flight: EK7890
   Delay: 240 minutes
   Route: DXB → BOM (Route 4)
   Type: Refund
   Expected: 250 FLY

Steps to Test Compensation:
1. Go to "Compensate" tab
2. Fill in the flight details from above
3. Click the corresponding compensation type button
4. Watch claim status change from "Processing" to "Approved"
5. Check that balance increases by compensation amount

TESTING GOVERNANCE:
===================
1. Stake tokens first (you need staked tokens to vote)
2. Go to "Governance" tab
3. Click "Vote For" or "Vote Against" on any proposal
4. Your staked tokens count as voting power
5. See proposal vote counts update

TESTING LOYALTY SWAP:
====================
1. Go to "Loyalty" tab
2. You start with default loyalty points:
   - Delta: 15,000
   - United: 8,000
   - Emirates: 12,000
3. Enter an amount and click "Swap Now"
4. Points convert at 0.85 rate (1000 Delta → 850 United)

TESTING CARBON CREDITS:
======================
1. Go to "Carbon" tab
2. Click "Buy 10 Credits" on any project
3. Your balance decreases by credit cost
4. Receive NFT certificate (simulated)

TESTING MARKETPLACE:
====================
1. Go to "Marketplace" tab
2. Click "Buy Seat" on any listing
3. Your balance decreases by seat price
4. Listing disappears from market
`;

// Helper to generate random transaction hash
export const generateTxHash = () => {
  return '0x' + Math.random().toString(16).substr(2, 64);
};

// Helper to format account address for display
export const formatAddress = (address) => {
  if (!address) return 'Unknown';
  return address.substring(0, 6) + '...' + address.substring(address.length - 4);
};

// Helper to get sample flight by index
export const getSampleFlight = (index = 0) => {
  return SAMPLE_FLIGHTS[index % SAMPLE_FLIGHTS.length];
};
