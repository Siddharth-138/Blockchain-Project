import React, { useState, useEffect } from 'react';
import { Shield, Plane, Users, TrendingUp, Clock, CheckCircle, XCircle, AlertCircle, Coffee, Hotel, DollarSign, Gift, Vote, Calendar, MapPin, ArrowRight, Coins, Globe, FileText, LogOut, Plus, Trash2, ShoppingCart, BookOpen } from 'lucide-react';
import Dialog from './components/Dialog';
import Login from './components/Login';
import Register from './components/Register';
import TestDataHelper from './components/TestDataHelper';
import authService from './services/authService';
import blockchainDataService from './services/blockchainDataService';
import marketplaceService from './services/marketplaceService';
import { SAMPLE_FLIGHTS, COMPENSATION_TYPES } from './constants/testData';

const DecentralizedFlightDAO = () => {
  const [authMode, setAuthMode] = useState('login'); // 'login', 'register', 'dashboard'
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(0);
  const [stakedTokens, setStakedTokens] = useState(0);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [compensations, setCompensations] = useState([]);
  const [loyaltyPoints, setLoyaltyPoints] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dialog, setDialog] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  const [showTestHelper, setShowTestHelper] = useState(true);
  const [compensationForm, setCompensationForm] = useState({
    flightNumber: '',
    delayMinutes: '',
    compensationType: 'hotel',
    compensationMethod: 'fly' // 'fly' or 'voucher'
  });

  const [routes, setRoutes] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [marketplaceTab, setMarketplaceTab] = useState('browse'); // 'browse', 'my-tickets', 'sell', 'book'
  const [myOwnedTickets, setMyOwnedTickets] = useState([]);
  const [myListedTickets, setMyListedTickets] = useState([]);
  const [marketplaceListings, setMarketplaceListings] = useState([]);
  const [sellForm, setSellForm] = useState({ ticketId: '', listingPrice: '' });
  const [availableFlights, setAvailableFlights] = useState([]);
  const [bookingForm, setBookingForm] = useState({ flightId: '', seat: '' });
  const [userBookings, setUserBookings] = useState([]);
  const [marketListings] = useState([
    {
      id: 1,
      seller: '0x892a...34bc',
      flight: 'AA4521 - JFK → LAX',
      date: '2026-01-15',
      seat: '12A',
      class: 'Economy',
      price: 180,
      originalPrice: 250
    },
    {
      id: 2,
      seller: '0x7a2f...98cd',
      flight: 'UA2341 - SFO → ORD',
      date: '2026-01-18',
      seat: '8C',
      class: 'Business',
      price: 420,
      originalPrice: 580
    },
    {
      id: 3,
      seller: '0x3c9d...12ab',
      flight: 'DL6789 - ATL → MIA',
      date: '2026-01-20',
      seat: '23F',
      class: 'Economy',
      price: 95,
      originalPrice: 140
    }
  ]);

  // Load marketplace data when account changes
  useEffect(() => {
    if (account?.address) {
      loadMarketplaceData();
    }
  }, [account]);

  const loadMarketplaceData = async () => {
    try {
      const [myData, listingsData, flightsData, bookingsData] = await Promise.all([
        marketplaceService.getMyTickets(account.address),
        marketplaceService.getMarketplaceListings(),
        marketplaceService.getAvailableFlights(),
        marketplaceService.getUserBookings(account.address)
      ]);
      setMyOwnedTickets(myData.owned_tickets || []);
      setMyListedTickets(myData.listed_tickets || []);
      setMarketplaceListings(listingsData.listings || []);
      setAvailableFlights(flightsData.flights || []);
      setUserBookings(bookingsData.bookings || []);
      console.log('Marketplace data loaded:', { myData, listingsData, flightsData, bookingsData });
    } catch (error) {
      console.error('Error loading marketplace data:', error);
    }
  };

  const handleSellTicket = async () => {
    if (!account?.address) {
      setDialog({ isOpen: true, title: 'Error', message: 'No account connected', type: 'error' });
      return;
    }

    if (!sellForm.ticketId || !sellForm.listingPrice) {
      setDialog({ isOpen: true, title: 'Error', message: 'Please select a ticket and enter a price', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      const result = await marketplaceService.listTicket(
        account.address,
        sellForm.ticketId,
        sellForm.listingPrice
      );
      setDialog({ isOpen: true, title: 'Success', message: 'Ticket listed successfully!', type: 'success' });
      setSellForm({ ticketId: '', listingPrice: '' });
      await loadMarketplaceData();
    } catch (error) {
      setDialog({ isOpen: true, title: 'Error', message: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleBuyTicket = async (listingId) => {
    if (!account?.address) {
      setDialog({ isOpen: true, title: 'Error', message: 'No account connected', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      const result = await marketplaceService.buyTicket(listingId, account.address);
      setDialog({ isOpen: true, title: 'Success', message: 'Ticket purchased successfully!', type: 'success' });
      await loadMarketplaceData();
    } catch (error) {
      setDialog({ isOpen: true, title: 'Error', message: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelistTicket = async (listingId) => {
    try {
      setLoading(true);
      await marketplaceService.delistTicket(listingId);
      setDialog({ isOpen: true, title: 'Success', message: 'Ticket delisted successfully!', type: 'success' });
      await loadMarketplaceData();
    } catch (error) {
      setDialog({ isOpen: true, title: 'Error', message: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleBookFlight = async () => {
    if (!account?.address) {
      setDialog({ isOpen: true, title: 'Error', message: 'No account connected', type: 'error' });
      return;
    }

    if (!bookingForm.flightId || !bookingForm.seat) {
      setDialog({ isOpen: true, title: 'Error', message: 'Please select a flight and seat', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      const result = await marketplaceService.bookFlight(
        account.address,
        bookingForm.flightId,
        bookingForm.seat
      );
      setDialog({ isOpen: true, title: 'Success', message: 'Flight booked successfully!', type: 'success' });
      setBookingForm({ flightId: '', seat: '' });
      await loadMarketplaceData();
    } catch (error) {
      setDialog({ isOpen: true, title: 'Error', message: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleStakeInRoute = async (routeId, amount) => {
    if (!account || !account.address) {
      setDialog({ isOpen: true, title: 'Error', message: 'No account connected', type: 'error' });
      return;
    }

    if (amount > balance) {
      setDialog({ isOpen: true, title: 'Insufficient Balance', message: 'You do not have enough FLY tokens to complete this stake.', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      const result = await blockchainDataService.stakeTokens(account.address, routeId, amount);
      
      if (result.success) {
        setBalance(balance - amount);
        setStakedTokens(stakedTokens + amount);
        setRoutes(routes.map(r => 
          r.id === routeId 
            ? { ...r, totalPool: r.totalPool + amount, participants: r.participants + 1 }
            : r
        ));
        setDialog({ 
          isOpen: true, 
          title: 'Staking Successful', 
          message: `Successfully staked ${amount} FLY tokens! TX: ${result.tx_hash}`, 
          type: 'success' 
        });
      } else {
        setDialog({ isOpen: true, title: 'Staking Failed', message: result.error || 'Unknown error', type: 'error' });
      }
    } catch (err) {
      setDialog({ isOpen: true, title: 'Error', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleFileCompensation = async (flightNumber, delayMinutes, compensationType, method = 'fly') => {
    if (!account || !account.address) {
      setDialog({ isOpen: true, title: 'Error', message: 'No account connected', type: 'error' });
      return;
    }

    if (!flightNumber || !delayMinutes || !compensationType) {
      setDialog({ isOpen: true, title: 'Error', message: 'Please fill in all compensation details', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      console.log('Filing compensation claim for:', account.address, flightNumber, delayMinutes, compensationType, method);
      
      const result = await blockchainDataService.fileCompensation(
        account.address,
        flightNumber,
        delayMinutes,
        compensationType,
        1,
        method
      );

      console.log('Compensation result:', result);

      if (result && result.success) {
        const newClaim = {
          id: compensations.length + 1,
          address: account.address,
          flightNumber,
          route: routes[0]?.route || 'Unknown',
          delayMinutes,
          compensationType,
          type: compensationType,
          amount: result.amount,
          method: method,
          status: 'Approved',  // Backend auto-approves
          timestamp: new Date().toLocaleString(),
          txHash: result.tx_hash,
          createdAt: new Date().toISOString()
        };

        setCompensations([newClaim, ...compensations]);

        // Refetch balance from backend to ensure persistence
        try {
          const accountData = await blockchainDataService.getAccount(account.address);
          setBalance(accountData.balance || 0);
        } catch (err) {
          console.error('Failed to refetch balance:', err);
          // Fallback to local state update if refetch fails
          setBalance(balance + result.amount);
        }
        
        const methodLabel = method === 'voucher' ? 'Voucher' : 'FLY Tokens';
        setDialog({ 
          isOpen: true, 
          title: 'Compensation Approved', 
          message: `${result.amount} ${methodLabel} have been credited to your account.\n\nTX: ${result.tx_hash}`, 
          type: 'success' 
        });
      } else {
        console.error('Compensation failed:', result);
        setDialog({ 
          isOpen: true, 
          title: 'Claim Failed', 
          message: result?.error || result?.message || 'Unknown error. Check console for details.', 
          type: 'error' 
        });
      }
    } catch (err) {
      console.error('Exception during compensation filing:', err);
      setDialog({ isOpen: true, title: 'Error', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (proposalId, voteType) => {
    if (!account || !account.address) {
      setDialog({ isOpen: true, title: 'Error', message: 'No account connected', type: 'error' });
      return;
    }

    if (stakedTokens === 0) {
      setDialog({ isOpen: true, title: 'Error', message: 'You must stake tokens to vote', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      const result = await blockchainDataService.voteProposal(
        proposalId,
        account.address,
        voteType === 'for',
        stakedTokens
      );

      if (result.success) {
        setProposals(proposals.map(p => 
          p.id === proposalId
            ? {
                ...p,
                votesFor: voteType === 'for' ? p.votesFor + stakedTokens : p.votesFor,
                votesAgainst: voteType === 'against' ? p.votesAgainst + stakedTokens : p.votesAgainst,
                totalVotes: p.totalVotes + stakedTokens
              }
            : p
        ));
        setDialog({ 
          isOpen: true, 
          title: 'Vote Recorded', 
          message: `Your vote has been recorded with ${stakedTokens} tokens. TX: ${result.tx_hash}`, 
          type: 'success' 
        });
      } else {
        setDialog({ isOpen: true, title: 'Vote Failed', message: result.error || 'Unknown error', type: 'error' });
      }
    } catch (err) {
      setDialog({ isOpen: true, title: 'Error', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSwapPoints = async (fromAirline, toAirline, amount) => {
    if (!account || !account.address) {
      setDialog({ isOpen: true, title: 'Error', message: 'No account connected', type: 'error' });
      return;
    }

    if (loyaltyPoints[fromAirline] < amount) {
      setDialog({ isOpen: true, title: 'Insufficient Points', message: 'You do not have enough loyalty points for this swap.', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      const result = await blockchainDataService.swapLoyaltyPoints(
        account.address,
        fromAirline,
        toAirline,
        amount
      );

      if (result.success) {
        const conversionRate = 0.85;
        const convertedAmount = Math.floor(amount * conversionRate);
        
        setLoyaltyPoints({
          ...loyaltyPoints,
          [fromAirline]: loyaltyPoints[fromAirline] - amount,
          [toAirline]: (loyaltyPoints[toAirline] || 0) + convertedAmount
        });
        setDialog({ 
          isOpen: true, 
          title: 'Points Swapped', 
          message: `Successfully swapped ${amount} ${fromAirline} points → ${convertedAmount} ${toAirline} points`, 
          type: 'success' 
        });
      } else {
        setDialog({ isOpen: true, title: 'Swap Failed', message: result.error || 'Unknown error', type: 'error' });
      }
    } catch (err) {
      setDialog({ isOpen: true, title: 'Error', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleBuySeat = (listingId) => {
    const listing = marketListings.find(l => l.id === listingId);
    if (balance < listing.price) {
      setDialog({ isOpen: true, title: 'Insufficient Balance', message: 'You do not have enough FLY tokens to purchase this seat.', type: 'error' });
      return;
    }
    
    setBalance(balance - listing.price);
    setMarketListings(marketListings.filter(l => l.id !== listingId));
    setDialog({ isOpen: true, title: 'Seat Purchased', message: `Seat ${listing.seat} purchased successfully! Ticket has been transferred to your wallet.`, type: 'success' });
  };

  const handleLoginSuccess = async (userAccount) => {
    setAccount(userAccount);
    setAuthMode('dashboard');
    
    // Fetch user's blockchain data and compensation history
    try {
      const [accountData, compensationHistory] = await Promise.all([
        blockchainDataService.getAccount(userAccount.address),
        blockchainDataService.getCompensationHistory(userAccount.address)
      ]);
      
      setBalance(accountData.balance || 0);
      if (accountData.staking_info) {
        setStakedTokens(accountData.staking_info.total_staked || 0);
      }
      
      if (compensationHistory && compensationHistory.length > 0) {
        setCompensations(compensationHistory);
      }
    } catch (err) {
      console.error('Failed to fetch account data:', err);
    }

    setDialog({ isOpen: true, title: 'Welcome!', message: `Logged in as ${userAccount.name}`, type: 'success' });
  };

  const handleRegisterSuccess = async (userAccount) => {
    setAccount(userAccount);
    setAuthMode('dashboard');
    
    // Initialize user account with blockchain data
    try {
      const accountData = await blockchainDataService.getAccount(userAccount.address);
      setBalance(accountData.balance || 0);
      
      // Load compensation history for new user (should be empty)
      const compensationHistory = await blockchainDataService.getCompensationHistory(userAccount.address);
      if (compensationHistory && compensationHistory.length > 0) {
        setCompensations(compensationHistory);
      }
      
      setLoyaltyPoints({
        'Delta': 0,
        'United': 0,
        'Emirates': 0
      });
    } catch (err) {
      console.error('Failed to initialize account:', err);
    }

    setDialog({ isOpen: true, title: 'Account Created!', message: `Welcome to SkyGuard DAO, ${userAccount.name}!`, type: 'success' });
  };

  const handleLogout = () => {
    authService.logout();
    setAccount(null);
    setAuthMode('login');
    setBalance(0);
    setStakedTokens(0);
    setCompensations([]);
    setLoyaltyPoints({});
    setDialog({ isOpen: true, title: 'Logged Out', message: 'You have been successfully logged out.', type: 'info' });
  };

  const handleSwitchToLogin = () => {
    setAuthMode('login');
  };

  const handleSwitchToRegister = () => {
    setAuthMode('register');
  };

  const handleFillCompensationForm = (flight) => {
    setCompensationForm({
      flightNumber: flight.flightNumber,
      delayMinutes: flight.delayMinutes,
      compensationType: flight.compensationType
    });
    setActiveTab('compensate');
    setDialog({
      isOpen: true,
      title: 'Sample Data Loaded',
      message: `Flight ${flight.flightNumber} data loaded. Expected compensation: ${flight.expectedAmount} FLY`,
      type: 'info'
    });
  };

  // Check for stored account and load blockchain data on mount
  useEffect(() => {
    const storedAccount = localStorage.getItem('userAccount');
    if (storedAccount) {
      try {
        const userAccount = JSON.parse(storedAccount);
        setAccount(userAccount);
        setAuthMode('dashboard');
        loadUserData(userAccount);
      } catch (err) {
        console.error('Failed to restore account:', err);
      }
    }
  }, []);

  // Load blockchain data when account changes
  useEffect(() => {
    if (account && authMode === 'dashboard') {
      loadBlockchainData();
    }
  }, [account, authMode]);

  const loadUserData = async (userAccount) => {
    try {
      const accountData = await blockchainDataService.getAccount(userAccount.address);
      setBalance(accountData.balance || 0);
      if (accountData.staking_info) {
        setStakedTokens(accountData.staking_info.total_staked || 0);
      }
      
      const compensationHistory = await blockchainDataService.getCompensationHistory(userAccount.address);
      setCompensations(compensationHistory);

      // Set default loyalty points if not from API
      setLoyaltyPoints({
        'Delta': 15000,
        'United': 8000,
        'Emirates': 12000
      });
    } catch (err) {
      console.error('Failed to load user data:', err);
    }
  };

  const loadBlockchainData = async () => {
    try {
      setLoading(true);
      console.log('Loading blockchain data (routes and proposals)...');
      
      const [routesData, proposalsData] = await Promise.all([
        blockchainDataService.getRoutes(),
        blockchainDataService.getProposals()
      ]);
      
      console.log('Routes loaded:', routesData);
      console.log('Proposals loaded:', proposalsData);
      
      setRoutes(routesData || []);
      setProposals(proposalsData || []);
      
      if (!routesData || routesData.length === 0) {
        console.warn('⚠️ No routes data returned from API');
      }
      if (!proposalsData || proposalsData.length === 0) {
        console.warn('⚠️ No proposals data returned from API');
      }
    } catch (err) {
      console.error('Failed to load blockchain data:', err);
      setError('Failed to load blockchain data');
    } finally {
      setLoading(false);
    }
  };

  const loadCompensationHistory = async (userAddress) => {
    try {
      const history = await blockchainDataService.getCompensationHistory(userAddress);
      if (history && history.length > 0) {
        setCompensations(history);
      }
    } catch (err) {
      console.error('Failed to load compensation history:', err);
    }
  };

  // Show login if not authenticated
  if (authMode === 'login' && !account) {
    return (
      <Login 
        onSwitchToRegister={handleSwitchToRegister}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // Show register if not authenticated
  if (authMode === 'register' && !account) {
    return (
      <Register 
        onSwitchToLogin={handleSwitchToLogin}
        onRegisterSuccess={handleRegisterSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-3 rounded-lg">
                <Plane className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  SkyGuard DAO
                </h1>
                <p className="text-sm text-gray-600">Decentralized Flight Compensation Protocol</p>
              </div>
            </div>
            
            <div className="flex gap-4 items-center">
              {account && (
                <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg shadow-sm">
                  <p className="text-xs text-blue-600 uppercase tracking-wide font-semibold">Logged In As</p>
                  <p className="text-lg font-bold text-gray-900">{account.name}</p>
                  <p className="text-xs text-gray-600">{account.email}</p>
                </div>
              )}
              <div className="bg-white border border-gray-200 px-6 py-3 rounded-lg shadow-sm">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Wallet Balance</p>
                <p className="text-2xl font-bold text-gray-900">{balance} FLY</p>
              </div>
              <div className="bg-white border border-gray-200 px-6 py-3 rounded-lg shadow-sm">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Staked</p>
                <p className="text-2xl font-bold text-blue-600">{stakedTokens} FLY</p>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-50 border border-red-200 hover:bg-red-100 px-4 py-3 rounded-lg shadow-sm flex items-center gap-2 transition"
              >
                <LogOut className="w-4 h-4 text-red-600" />
                <span className="text-sm font-medium text-red-600">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
            <div className="flex flex-wrap gap-2">
              {['dashboard', 'stake', 'compensate', 'vouchers', 'governance', 'booking', 'loyalty', 'marketplace'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-md font-medium capitalize transition-all ${
                    activeTab === tab
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg shadow-md border border-blue-200 hover:shadow-lg transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">Total Pool Value</p>
                      <p className="text-3xl font-bold text-blue-900 mt-2">${routes.reduce((sum, r) => sum + r.totalPool, 0).toLocaleString()}</p>
                      <p className="text-xs text-blue-600 mt-2">💰 Protecting {routes.length} routes</p>
                    </div>
                    <div className="p-3 bg-blue-200 rounded-lg">
                      <Shield className="w-6 h-6 text-blue-700" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg shadow-md border border-green-200 hover:shadow-lg transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-green-600 uppercase tracking-wide">Active Users</p>
                      <p className="text-3xl font-bold text-green-900 mt-2">{routes.reduce((sum, r) => sum + r.participants, 0)}</p>
                      <p className="text-xs text-green-600 mt-2">👥 Growing community</p>
                    </div>
                    <div className="p-3 bg-green-200 rounded-lg">
                      <Users className="w-6 h-6 text-green-700" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg shadow-md border border-purple-200 hover:shadow-lg transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-purple-600 uppercase tracking-wide">Claims Processed</p>
                      <p className="text-3xl font-bold text-purple-900 mt-2">{compensations.filter(c => c.status === 'Approved').length}</p>
                      <p className="text-xs text-purple-600 mt-2">✅ Instant payouts</p>
                    </div>
                    <div className="p-3 bg-purple-200 rounded-lg">
                      <CheckCircle className="w-6 h-6 text-purple-700" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-lg shadow-md border border-yellow-200 hover:shadow-lg transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-yellow-600 uppercase tracking-wide">Total Compensated</p>
                      <p className="text-3xl font-bold text-yellow-900 mt-2">${compensations.filter(c => c.status === 'Approved').reduce((sum, c) => sum + c.amount, 0)}</p>
                      <p className="text-xs text-yellow-600 mt-2">💵 Returned to users</p>
                    </div>
                    <div className="p-3 bg-yellow-200 rounded-lg">
                      <Coins className="w-6 h-6 text-yellow-700" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Your Account Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-lg shadow-md border border-gray-200 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Your Account
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-600 uppercase font-semibold">Current Balance</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">${balance}</p>
                      <p className="text-xs text-green-600 mt-2">✨ Ready to use</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-600 uppercase font-semibold">Staked Tokens</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{stakedTokens}</p>
                      <p className="text-xs text-blue-600 mt-2">🎯 Earning rewards</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-600 uppercase font-semibold">My Claims</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{compensations.length}</p>
                      <p className="text-xs text-purple-600 mt-2">📋 Filed claims</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-xs text-gray-600 uppercase font-semibold">Total Received</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">${compensations.reduce((sum, c) => sum + c.amount, 0)}</p>
                      <p className="text-xs text-green-600 mt-2">💰 Compensation received</p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Plane className="w-5 h-5 text-blue-600" />
                    Quick Actions
                  </h3>
                  <div className="space-y-3">
                    <button 
                      onClick={() => setActiveTab('stake')}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Coins className="w-4 h-4" />
                      Stake on Routes
                    </button>
                    <button 
                      onClick={() => setActiveTab('compensate')}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      File a Claim
                    </button>
                    <button 
                      onClick={() => setActiveTab('governance')}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Vote className="w-4 h-4" />
                      Vote on Proposals
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  Recent Activity
                </h3>
                {compensations.length > 0 ? (
                  <div className="space-y-3">
                    {compensations.slice(0, 5).map((comp, idx) => (
                      <div key={idx} className="flex items-center gap-3 pb-3 border-b border-gray-100 last:border-b-0">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900">Claim Approved</p>
                          <p className="text-xs text-gray-600">{comp.flightNumber} - {comp.compensationType}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-bold text-green-600">+${comp.amount}</p>
                          <p className="text-xs text-gray-600">Just now</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <Plane className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-600">No activity yet. File a claim to get started!</p>
                  </div>
                )}
              </div>

              {/* How SkyGuard DAO Works */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg shadow-md border border-blue-200 p-6">
                <h2 className="text-lg font-bold text-blue-900 mb-6 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-blue-600" />
                  How SkyGuard DAO Works
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg p-5 shadow-sm border border-blue-100">
                    <div className="bg-blue-600 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-lg font-bold text-white">1</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 text-center mb-2">Stake Tokens</h3>
                    <p className="text-sm text-gray-600 text-center">Join route-specific pools by staking FLY tokens</p>
                  </div>
                  <div className="bg-white rounded-lg p-5 shadow-sm border border-blue-100">
                    <div className="bg-blue-600 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-lg font-bold text-white">2</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 text-center mb-2">Report Delays</h3>
                    <p className="text-sm text-gray-600 text-center">File claims for flight delays and get compensated</p>
                  </div>
                  <div className="bg-white rounded-lg p-5 shadow-sm border border-blue-100">
                    <div className="bg-blue-600 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-lg font-bold text-white">3</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 text-center mb-2">Earn Rewards</h3>
                    <p className="text-sm text-gray-600 text-center">Receive staking rewards when flights are on time</p>
                  </div>
                  <div className="bg-white rounded-lg p-5 shadow-sm border border-blue-100">
                    <div className="bg-blue-600 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-lg font-bold text-white">4</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 text-center mb-2">Govern</h3>
                    <p className="text-sm text-gray-600 text-center">Vote on protocol changes and route parameters</p>
                  </div>
                </div>
              </div>

              {/* Top Routes Preview */}
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  Available Routes
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {routes.slice(0, 4).map((route) => (
                    <div key={route.id} className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-lg border border-gray-200 hover:shadow-md transition-all">
                      <div className="flex items-center gap-3 mb-2">
                        <Plane className="w-5 h-5 text-blue-600" />
                        <span className="font-bold text-gray-900">{route.origin} → {route.destination}</span>
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <p>💰 Pool: ${route.totalPool} | 👥 {route.participants} participants</p>
                        <p>📊 Avg Delay: {route.avgDelay}h | ⚠️ Risk: {route.riskLevel}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => setActiveTab('stake')}
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowRight className="w-4 h-4" />
                  View All Routes
                </button>
              </div>
            </div>
          )}

          {/* Stake Tab */}
          {activeTab === 'stake' && (
            <div className="space-y-6">
              {/* Step-by-step Instructions */}
              <div className="bg-gradient-to-r from-blue-50 via-purple-50 to-blue-50 rounded-lg shadow-md border border-blue-200 p-6 md:p-8">
                <h2 className="text-2xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                  <BookOpen className="w-7 h-7" />
                  How to Stake & Vote
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-sm">1</div>
                      <h4 className="font-bold text-gray-900">Choose Pool</h4>
                    </div>
                    <p className="text-sm text-gray-600">Select a flight route to support</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border-l-4 border-purple-500 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold text-sm">2</div>
                      <h4 className="font-bold text-gray-900">Enter Amount</h4>
                    </div>
                    <p className="text-sm text-gray-600">Stake 10+ FLY tokens minimum</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border-l-4 border-green-500 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold text-sm">3</div>
                      <h4 className="font-bold text-gray-900">Confirm Stake</h4>
                    </div>
                    <p className="text-sm text-gray-600">Click Stake Now to lock tokens</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border-l-4 border-orange-500 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold text-sm">4</div>
                      <h4 className="font-bold text-gray-900">Vote & Earn</h4>
                    </div>
                    <p className="text-sm text-gray-600">Go to Governance to vote</p>
                  </div>
                </div>
              </div>

              {/* Key Benefits */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 border border-green-300 rounded-lg p-5">
                  <p className="text-2xl font-bold text-green-600 mb-2">🎯</p>
                  <h4 className="font-bold text-green-900 mb-1">Voting Power</h4>
                  <p className="text-sm text-green-700">Staked tokens = voting power. More stake = more influence</p>
                </div>
                <div className="bg-blue-50 border border-blue-300 rounded-lg p-5">
                  <p className="text-2xl font-bold text-blue-600 mb-2">💰</p>
                  <h4 className="font-bold text-blue-900 mb-1">Earn Rewards</h4>
                  <p className="text-sm text-blue-700">Earn 5% APY on staked tokens + voting incentives</p>
                </div>
                <div className="bg-purple-50 border border-purple-300 rounded-lg p-5">
                  <p className="text-2xl font-bold text-purple-600 mb-2">🔒</p>
                  <h4 className="font-bold text-purple-900 mb-1">Secure Protocol</h4>
                  <p className="text-sm text-purple-700">Your tokens remain in your control at all times</p>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Route Coverage Pools</h2>
                <p className="text-gray-600">Stake tokens in specific routes. Earn rewards when flights operate on time!</p>
              </div>

              {routes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {routes.map(route => (
                  <div key={route.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{route.route}</h3>
                        <p className="text-sm text-gray-600">{route.airline}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        route.riskLevel === 'Low' ? 'bg-green-100 text-green-800' :
                        route.riskLevel === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {route.riskLevel} Risk
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                      <div>
                        <p className="text-gray-500">Pool Size</p>
                        <p className="font-semibold text-gray-900">{route.totalPool.toLocaleString()} FLY</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Participants</p>
                        <p className="font-semibold text-gray-900">{route.participants}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Avg Delay</p>
                        <p className="font-semibold text-gray-900">{route.avgDelay} min</p>
                      </div>
                      <div>
                        <p className="text-gray-500">APY</p>
                        <p className="font-semibold text-blue-600">{route.stakingReward}%</p>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-lg mb-4">
                      <p className="text-xs text-gray-500 mb-2">Compensation Rates:</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center gap-1">
                          <Coffee className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-700">Food: {route.compensationRates.food} FLY</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Hotel className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-700">Hotel: {route.compensationRates.hotel} FLY</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-700">Refund: {route.compensationRates.refund} FLY</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-700">Transport: {route.compensationRates.transport} FLY</span>
                        </div>
                      </div>
                    </div>

              <button
                onClick={() => handleStakeInRoute(route.id, 100)}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold transition-colors"
              >
                {loading ? 'Processing...' : 'Stake 100 FLY'}
              </button>
                  </div>
                ))}
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                  <p className="text-yellow-800">Loading routes...</p>
                </div>
              )}
            </div>
          )}

          {/* Compensate Tab */}
          {activeTab === 'compensate' && (
            <div className="space-y-6">
              {/* Compensation Method Selection */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-md border border-blue-200 p-6">
                <h2 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                  <DollarSign className="w-6 h-6" />
                  Choose Compensation Method
                </h2>
                <p className="text-blue-800 mb-4">Select how you want to receive your compensation</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* FLY Option */}
                  <div 
                    onClick={() => setCompensationForm({...compensationForm, compensationMethod: 'fly'})}
                    className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${
                      compensationForm.compensationMethod === 'fly' 
                        ? 'border-blue-500 bg-blue-100' 
                        : 'border-blue-300 bg-white hover:border-blue-400'
                    }`}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        compensationForm.compensationMethod === 'fly' 
                          ? 'border-blue-500 bg-blue-500' 
                          : 'border-gray-300'
                      }`}>
                        {compensationForm.compensationMethod === 'fly' && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">Get as FLY Tokens 🪙</h3>
                        <p className="text-sm text-gray-600 mt-1">Receive compensation as FLY tokens. Use them to stake, vote, or trade</p>
                      </div>
                    </div>
                    <div className="ml-9 bg-blue-50 p-3 rounded text-sm text-blue-900 font-semibold">
                      ✅ Can stake for voting • ✅ Can trade • ✅ Earn 5% APY
                    </div>
                  </div>

                  {/* Voucher Option */}
                  <div 
                    onClick={() => setCompensationForm({...compensationForm, compensationMethod: 'voucher'})}
                    className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${
                      compensationForm.compensationMethod === 'voucher' 
                        ? 'border-green-500 bg-green-100' 
                        : 'border-green-300 bg-white hover:border-green-400'
                    }`}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        compensationForm.compensationMethod === 'voucher' 
                          ? 'border-green-500 bg-green-500' 
                          : 'border-gray-300'
                      }`}>
                        {compensationForm.compensationMethod === 'voucher' && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">Get as Vouchers 🎫</h3>
                        <p className="text-sm text-gray-600 mt-1">Receive compensation as vouchers for food, hotel, refunds, or transport</p>
                      </div>
                    </div>
                    <div className="ml-9 bg-green-50 p-3 rounded text-sm text-green-900 font-semibold">
                      ✅ Use immediately • ✅ No voting needed • ✅ Direct benefits
                    </div>
                  </div>
                </div>
              </div>

              {/* Compensation Form */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-blue-600" />
                  File Compensation Claim
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Flight Number (e.g., AA1234)"
                    value={compensationForm.flightNumber}
                    onChange={(e) => setCompensationForm({...compensationForm, flightNumber: e.target.value})}
                    className="border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Delay Duration (minutes)"
                    value={compensationForm.delayMinutes}
                    onChange={(e) => setCompensationForm({...compensationForm, delayMinutes: parseInt(e.target.value) || ''})}
                    className="border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                  <select 
                    value={compensationForm.compensationType}
                    onChange={(e) => setCompensationForm({...compensationForm, compensationType: e.target.value})}
                    className="border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none col-span-2"
                  >
                    <option value="">Select Compensation Type</option>
                    <option value="food">Food Voucher</option>
                    <option value="hotel">Hotel Accommodation</option>
                    <option value="refund">Ticket Refund</option>
                    <option value="transport">Ground Transport</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <button
                    onClick={() => handleFileCompensation(compensationForm.flightNumber, compensationForm.delayMinutes, 'food', compensationForm.compensationMethod)}
                    className="bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    disabled={!compensationForm.flightNumber || !compensationForm.delayMinutes}
                  >
                    <Coffee className="w-4 h-4" />
                    Food
                  </button>
                  <button
                    onClick={() => handleFileCompensation(compensationForm.flightNumber, compensationForm.delayMinutes, 'hotel', compensationForm.compensationMethod)}
                    className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    disabled={!compensationForm.flightNumber || !compensationForm.delayMinutes}
                  >
                    <Hotel className="w-4 h-4" />
                    Hotel
                  </button>
                  <button
                    onClick={() => handleFileCompensation(compensationForm.flightNumber, compensationForm.delayMinutes, 'refund', compensationForm.compensationMethod)}
                    className="bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    disabled={!compensationForm.flightNumber || !compensationForm.delayMinutes}
                  >
                    <DollarSign className="w-4 h-4" />
                    Refund
                  </button>
                  <button
                    onClick={() => handleFileCompensation(compensationForm.flightNumber, compensationForm.delayMinutes, 'transport', compensationForm.compensationMethod)}
                    className="bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    disabled={!compensationForm.flightNumber || !compensationForm.delayMinutes}
                  >
                    <MapPin className="w-4 h-4" />
                    Transport
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Your Compensation History</h3>
                  <p className="text-sm text-gray-600">Total Claims: {compensations.length}</p>
                </div>
                {compensations.length === 0 ? (
                  <div className="text-center py-12">
                    <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No compensation claims yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {compensations.map(comp => (
                      <div key={comp.id} className="bg-gray-50 p-4 rounded-lg flex justify-between items-start border-l-4 border-blue-500">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 text-lg">{comp.flightNumber} - {comp.route}</h4>
                          <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                            <p className="text-gray-600">
                              <span className="font-semibold">Delay:</span> {comp.delayMinutes} minutes
                            </p>
                            <p className="text-gray-600">
                              <span className="font-semibold">Type:</span> {comp.compensationType || comp.type}
                            </p>
                            <p className="text-gray-600">
                              <span className="font-semibold">Filed:</span> {new Date(comp.timestamp || comp.createdAt).toLocaleString()}
                            </p>
                            <p className="text-gray-600">
                              <span className="font-semibold">TX:</span> <span className="font-mono text-xs">{comp.txHash.substring(0, 16)}...</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-2xl font-bold text-green-600">+{comp.amount} FLY</p>
                          <div className={`flex items-center gap-1 text-sm justify-end mt-2 ${
                            comp.status === 'Approved' ? 'text-green-600' :
                            comp.status === 'Processing' ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                            {comp.status === 'Approved' ? <CheckCircle className="w-4 h-4" /> :
                             comp.status === 'Processing' ? <Clock className="w-4 h-4" /> :
                             <XCircle className="w-4 h-4" />}
                            <span className="font-semibold">{comp.status}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Vouchers Tab */}
          {activeTab === 'vouchers' && (
            <div className="space-y-6">
              {/* Vouchers Header */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg shadow-md border border-green-200 p-8">
                <h2 className="text-3xl font-bold text-green-900 mb-2 flex items-center gap-3">
                  <Gift className="w-8 h-8 text-green-600" />
                  My Vouchers
                </h2>
                <p className="text-green-700 text-lg">View and manage all your compensation vouchers</p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Total Vouchers</p>
                    <p className="text-2xl font-bold text-green-600 mt-1">{compensations.filter(c => c.method === 'voucher').length}</p>
                    <p className="text-xs text-gray-500">Active vouchers</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Total Value</p>
                    <p className="text-2xl font-bold text-green-600 mt-1">{compensations.filter(c => c.method === 'voucher').reduce((sum, c) => sum + c.amount, 0)}</p>
                    <p className="text-xs text-gray-500">Voucher points</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Food</p>
                    <p className="text-2xl font-bold text-orange-600 mt-1">{compensations.filter(c => c.method === 'voucher' && c.compensationType === 'food').length}</p>
                    <p className="text-xs text-gray-500">Food vouchers</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Hotel</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">{compensations.filter(c => c.method === 'voucher' && c.compensationType === 'hotel').length}</p>
                    <p className="text-xs text-gray-500">Hotel vouchers</p>
                  </div>
                </div>
              </div>

              {/* Vouchers by Type */}
              <div className="space-y-6">
                {/* Food Vouchers */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Coffee className="w-6 h-6 text-orange-600" />
                    Food Vouchers 🍽️
                  </h3>
                  {compensations.filter(c => c.method === 'voucher' && c.compensationType === 'food').length > 0 ? (
                    <div className="space-y-3">
                      {compensations.filter(c => c.method === 'voucher' && c.compensationType === 'food').map(voucher => (
                        <div key={voucher.id} className="bg-orange-50 p-4 rounded-lg border-l-4 border-orange-500 flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900">{voucher.flightNumber}</h4>
                            <p className="text-sm text-gray-600 mt-1">Delay: {voucher.delayMinutes} minutes</p>
                            <p className="text-xs text-gray-500 mt-1">{new Date(voucher.timestamp).toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-orange-600">{voucher.amount}</p>
                            <p className="text-xs text-gray-500 uppercase font-semibold">Points</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No food vouchers yet</p>
                  )}
                </div>

                {/* Hotel Vouchers */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Hotel className="w-6 h-6 text-blue-600" />
                    Hotel Vouchers 🏨
                  </h3>
                  {compensations.filter(c => c.method === 'voucher' && c.compensationType === 'hotel').length > 0 ? (
                    <div className="space-y-3">
                      {compensations.filter(c => c.method === 'voucher' && c.compensationType === 'hotel').map(voucher => (
                        <div key={voucher.id} className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500 flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900">{voucher.flightNumber}</h4>
                            <p className="text-sm text-gray-600 mt-1">Delay: {voucher.delayMinutes} minutes</p>
                            <p className="text-xs text-gray-500 mt-1">{new Date(voucher.timestamp).toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-blue-600">{voucher.amount}</p>
                            <p className="text-xs text-gray-500 uppercase font-semibold">Points</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No hotel vouchers yet</p>
                  )}
                </div>

                {/* Refund Vouchers */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <DollarSign className="w-6 h-6 text-green-600" />
                    Refund Vouchers 💰
                  </h3>
                  {compensations.filter(c => c.method === 'voucher' && c.compensationType === 'refund').length > 0 ? (
                    <div className="space-y-3">
                      {compensations.filter(c => c.method === 'voucher' && c.compensationType === 'refund').map(voucher => (
                        <div key={voucher.id} className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500 flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900">{voucher.flightNumber}</h4>
                            <p className="text-sm text-gray-600 mt-1">Delay: {voucher.delayMinutes} minutes</p>
                            <p className="text-xs text-gray-500 mt-1">{new Date(voucher.timestamp).toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-green-600">{voucher.amount}</p>
                            <p className="text-xs text-gray-500 uppercase font-semibold">Points</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No refund vouchers yet</p>
                  )}
                </div>

                {/* Transport Vouchers */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <MapPin className="w-6 h-6 text-purple-600" />
                    Transport Vouchers 🚗
                  </h3>
                  {compensations.filter(c => c.method === 'voucher' && c.compensationType === 'transport').length > 0 ? (
                    <div className="space-y-3">
                      {compensations.filter(c => c.method === 'voucher' && c.compensationType === 'transport').map(voucher => (
                        <div key={voucher.id} className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500 flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900">{voucher.flightNumber}</h4>
                            <p className="text-sm text-gray-600 mt-1">Delay: {voucher.delayMinutes} minutes</p>
                            <p className="text-xs text-gray-500 mt-1">{new Date(voucher.timestamp).toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-purple-600">{voucher.amount}</p>
                            <p className="text-xs text-gray-500 uppercase font-semibold">Points</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No transport vouchers yet</p>
                  )}
                </div>
              </div>

              {/* Info Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h4 className="font-bold text-blue-900 mb-2">📋 How Vouchers Work</h4>
                  <p className="text-sm text-blue-700">Vouchers are compensation points that can be used directly for the type of service (food, hotel, etc.) without needing to stake or convert</p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <h4 className="font-bold text-green-900 mb-2">✅ Voucher Status</h4>
                  <p className="text-sm text-green-700">All vouchers are automatically approved when you file your claim. They're ready to use immediately</p>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                  <h4 className="font-bold text-purple-900 mb-2">🎯 No Expiration</h4>
                  <p className="text-sm text-purple-700">Your vouchers don't expire. Keep them as long as you need until you're ready to use them</p>
                </div>
              </div>
            </div>
          )}

          {/* Governance Tab */}
          {activeTab === 'governance' && (
            <div className="space-y-6">
              {/* Quick Start Guide */}
              {stakedTokens === 0 && (
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg shadow-md border-2 border-orange-300 p-6">
                  <div className="flex items-start gap-4">
                    <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-orange-900 mb-2">🚀 Ready to Vote?</h3>
                      <p className="text-orange-800 mb-3">You need to stake tokens first to participate in governance. Here's how:</p>
                      <div className="bg-white rounded p-3 mb-3 text-sm text-orange-900 border border-orange-200">
                        <div className="font-semibold mb-2">Quick Steps:</div>
                        <ol className="list-decimal list-inside space-y-1">
                          <li>Go to the <strong>Stake</strong> tab</li>
                          <li>Choose a flight route pool</li>
                          <li>Enter amount (10+ FLY tokens)</li>
                          <li>Click <strong>Stake Now</strong></li>
                          <li>Return here to vote! 🎯</li>
                        </ol>
                      </div>
                      <button
                        onClick={() => setActiveTab('stake')}
                        className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-semibold transition-all"
                      >
                        Go to Stake Tab →
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Header */}
              <div className="bg-gradient-to-r from-purple-50 to-blue-100 rounded-lg shadow-md border border-purple-200 p-8">
                <h2 className="text-3xl font-bold text-purple-900 mb-2 flex items-center gap-3">
                  <Vote className="w-8 h-8 text-purple-600" />
                  DAO Governance
                </h2>
                <p className="text-purple-700 text-lg">Vote on compensation rates, new routes, and protocol upgrades</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Your Voting Power</p>
                    <p className="text-2xl font-bold text-purple-600 mt-1">{stakedTokens}</p>
                    <p className="text-xs text-gray-500">Staked tokens</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Active Proposals</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">{proposals.length}</p>
                    <p className="text-xs text-gray-500">Awaiting vote</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-xs text-gray-600 uppercase font-semibold">Vote Now</p>
                    <p className="text-2xl font-bold text-green-600 mt-1">⚡</p>
                    <p className="text-xs text-gray-500">Shape the protocol</p>
                  </div>
                </div>
              </div>

              {/* Proposals */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Vote className="w-6 h-6 text-purple-600" />
                  Active Proposals
                </h3>

                <div className="space-y-5">
                  {proposals.length > 0 ? (
                    proposals.map(proposal => (
                      <div key={proposal.id} className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all">
                        {/* Proposal Header */}
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                proposal.type === 'rate_change' ? 'bg-blue-100 text-blue-700 border border-blue-300' :
                                proposal.type === 'new_route' ? 'bg-green-100 text-green-700 border border-green-300' :
                                'bg-purple-100 text-purple-700 border border-purple-300'
                              }`}>
                                {proposal.type === 'rate_change' ? '💰 Rate Change' :
                                 proposal.type === 'new_route' ? '✈️ New Route' :
                                 '🔧 Protocol Update'}
                              </span>
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                proposal.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                              }`}>
                                {proposal.status?.toUpperCase() || 'ACTIVE'}
                              </span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">{proposal.title}</h3>
                            <p className="text-gray-700 mb-3">{proposal.description}</p>
                            <p className="text-sm text-gray-600">📌 Proposed by <span className="font-semibold">{proposal.proposer.slice(0, 10)}...</span></p>
                          </div>
                          <div className="ml-4 text-right">
                            <div className="bg-orange-100 text-orange-700 px-4 py-2 rounded-lg border border-orange-300">
                              <p className="text-xs uppercase font-semibold">Ends In</p>
                              <p className="text-lg font-bold">{proposal.endsIn}</p>
                            </div>
                          </div>
                        </div>

                        {/* Voting Stats */}
                        <div className="grid grid-cols-3 gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
                          <div>
                            <p className="text-xs text-gray-600 uppercase font-semibold mb-1">For</p>
                            <p className="text-xl font-bold text-green-600">{proposal.votesFor.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600 uppercase font-semibold mb-1">Against</p>
                            <p className="text-xl font-bold text-red-600">{proposal.votesAgainst.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600 uppercase font-semibold mb-1">Total Votes</p>
                            <p className="text-xl font-bold text-blue-600">{(proposal.votesFor + proposal.votesAgainst).toLocaleString()}</p>
                          </div>
                        </div>

                        {/* Progress Bars */}
                        <div className="mb-5">
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-sm font-semibold text-gray-700">Vote Distribution</label>
                            <span className="text-sm text-gray-600">
                              {((proposal.votesFor / (proposal.votesFor + proposal.votesAgainst)) * 100).toFixed(1)}% For
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-green-500 to-green-600 h-4 rounded-full transition-all flex items-center justify-end pr-2"
                              style={{
                                width: `${(proposal.votesFor / (proposal.votesFor + proposal.votesAgainst)) * 100}%`
                              }}
                            >
                              <span className="text-xs font-bold text-white text-opacity-90">
                                {((proposal.votesFor / (proposal.votesFor + proposal.votesAgainst)) * 100).toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Quorum Progress */}
                        <div className="mb-5">
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-sm font-semibold text-gray-700">Quorum Progress</label>
                            <span className="text-sm text-gray-600">
                              {proposal.totalVotes?.toLocaleString() || (proposal.votesFor + proposal.votesAgainst).toLocaleString()} / {proposal.quorum.toLocaleString()}
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                            <div
                              className="bg-blue-600 h-3 rounded-full transition-all"
                              style={{ width: `${Math.min(100, ((proposal.totalVotes || (proposal.votesFor + proposal.votesAgainst)) / proposal.quorum) * 100)}%` }}
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {((Math.min(100, ((proposal.totalVotes || (proposal.votesFor + proposal.votesAgainst)) / proposal.quorum) * 100))).toFixed(0)}% of quorum reached
                          </p>
                        </div>

                        {/* Voting Buttons */}
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => handleVote(proposal.id, 'for')}
                            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Vote For
                          </button>
                          <button
                            onClick={() => handleVote(proposal.id, 'against')}
                            className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
                          >
                            <XCircle className="w-4 h-4" />
                            Vote Against
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-300 rounded-lg p-12 text-center">
                      <Vote className="w-16 h-16 text-blue-300 mx-auto mb-4" />
                      <p className="text-blue-800 text-lg font-semibold mb-2">Loading Proposals...</p>
                      <p className="text-blue-600">Governance proposals will appear here</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Governance Info */}
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-lg p-8">
                  <h3 className="text-xl font-bold text-indigo-900 mb-4 flex items-center gap-2">
                    <BookOpen className="w-6 h-6" />
                    Voting Guide
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-bold text-indigo-900 mb-3 text-lg">📊 How Voting Works</h4>
                      <ul className="space-y-2 text-sm text-indigo-800">
                        <li className="flex gap-2">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>Voting power = staked FLY tokens</span>
                        </li>
                        <li className="flex gap-2">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>1 staked FLY = 1 voting power</span>
                        </li>
                        <li className="flex gap-2">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>Vote "For" or "Against" proposals</span>
                        </li>
                        <li className="flex gap-2">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>Cannot vote twice on same proposal</span>
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold text-indigo-900 mb-3 text-lg">✅ Proposal Requirements</h4>
                      <ul className="space-y-2 text-sm text-indigo-800">
                        <li className="flex gap-2">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>Pass: More than 50% "For" votes</span>
                        </li>
                        <li className="flex gap-2">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>Minimum quorum must be reached</span>
                        </li>
                        <li className="flex gap-2">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>7-day voting period for each proposal</span>
                        </li>
                        <li className="flex gap-2">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>Real-time vote tracking & results</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                    <h4 className="font-bold text-blue-900 mb-2">💰 Rate Change</h4>
                    <p className="text-sm text-blue-700">Adjust compensation rates for flight delays, cancellations, and other scenarios</p>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                    <h4 className="font-bold text-green-900 mb-2">✈️ New Route</h4>
                    <p className="text-sm text-green-700">Add new flight routes to the protocol and expand coverage globally</p>
                  </div>
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                    <h4 className="font-bold text-purple-900 mb-2">🔧 Protocol Update</h4>
                    <p className="text-sm text-purple-700">Smart contract upgrades, security patches, and feature additions</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Loyalty Exchange Tab */}
          {activeTab === 'loyalty' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Gift className="w-6 h-6 text-blue-600" />
                  Cross-Airline Loyalty Exchange
                </h2>
                <p className="text-gray-600">
                  Swap loyalty points across airlines instantly. No more locked-in points!
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {Object.entries(loyaltyPoints).map(([airline, points]) => (
                  <div key={airline} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{airline}</h3>
                    <p className="text-3xl font-bold text-blue-600">{points.toLocaleString()}</p>
                    <p className="text-sm text-gray-600">Available Points</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Swap Points</h3>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                  <div>
                    <label className="text-sm text-gray-600 block mb-2">From Airline</label>
                    <select className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                      <option>Delta</option>
                      <option>United</option>
                      <option>Emirates</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600 block mb-2">Amount</label>
                    <input
                      type="number"
                      placeholder="1000"
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-center">
                    <ArrowRight className="w-6 h-6 text-gray-400" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-600 block mb-2">To Airline</label>
                    <select className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                      <option>United</option>
                      <option>Delta</option>
                      <option>Emirates</option>
                    </select>
                  </div>
                  <button
                    onClick={() => handleSwapPoints('Delta', 'United', 1000)}
                    className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-colors"
                  >
                    Swap Now
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-3">Conversion Rate: 1:0.85 | Smart contract fee: 2%</p>
              </div>
            </div>
          )}

          {/* Booking Tab */}
          {activeTab === 'booking' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-50 to-blue-100 rounded-lg shadow-md border border-purple-200 p-6">
                <h2 className="text-2xl font-bold text-purple-900 flex items-center gap-2">
                  <Plane className="w-7 h-7" />
                  Book Flight Tickets
                </h2>
                <p className="text-purple-700 mt-2">Browse and book your next flight. Your tickets will appear in Marketplace → My Tickets</p>
              </div>

              {availableFlights.length > 0 ? (
                <div className="space-y-4">
                  {availableFlights.map(flight => (
                    <div key={flight.id} className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-gray-600 uppercase font-semibold mb-1">Flight</p>
                          <p className="text-2xl font-bold text-blue-600">{flight.flightNumber}</p>
                          <p className="text-sm text-gray-700 mt-1">{flight.airline}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 uppercase font-semibold mb-1">Route</p>
                          <p className="text-lg font-bold text-gray-900">{flight.route}</p>
                          <p className="text-xs text-gray-500 mt-1">Date: {flight.date}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 uppercase font-semibold mb-1">Departure</p>
                          <p className="text-lg font-bold text-gray-900">{flight.departTime}</p>
                          <p className="text-xs text-gray-500">→ {flight.arrivalTime}</p>
                          <p className="text-xs text-gray-500">{flight.duration}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 uppercase font-semibold mb-1">Class & Price</p>
                          <p className="text-2xl font-bold text-green-600">${flight.price}</p>
                          <p className="text-sm text-gray-600">{flight.class}</p>
                          <p className="text-xs text-green-600 mt-1">✈️ {flight.availableSeats} seats</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-200">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Select Seat</label>
                          <input
                            type="text"
                            placeholder="e.g., 12A"
                            value={bookingForm.flightId === flight.id ? bookingForm.seat : ''}
                            onChange={(e) => {
                              if (bookingForm.flightId === flight.id) {
                                setBookingForm({...bookingForm, seat: e.target.value.toUpperCase()});
                              }
                            }}
                            onFocus={() => setBookingForm({...bookingForm, flightId: flight.id})}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                        <button
                          onClick={() => {
                            setBookingForm({...bookingForm, flightId: flight.id});
                            setDialog({ isOpen: true, title: 'Seat Selected', message: `Flight ${flight.flightNumber} selected. Enter a seat and click Book.`, type: 'info' });
                          }}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg transition-colors self-end"
                        >
                          Select Flight
                        </button>
                        <button
                          onClick={handleBookFlight}
                          disabled={loading || bookingForm.flightId !== flight.id || !bookingForm.seat}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-end"
                        >
                          <Plane className="w-4 h-4 inline mr-2" />
                          Book This Flight
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-12 text-center">
                  <Plane className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No flights available for booking</p>
                </div>
              )}
            </div>
          )}

          {/* Marketplace Tab */}
          {activeTab === 'marketplace' && (
            <div className="space-y-6">
              {/* Marketplace Tabs */}
              <div className="flex gap-2 border-b border-gray-200 overflow-x-auto">
                {[
                  { id: 'browse', label: 'Browse Tickets', icon: ShoppingCart },
                  { id: 'my-tickets', label: 'My Tickets', icon: FileText },
                  { id: 'sell', label: 'Sell Ticket', icon: Plus }
                ].map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setMarketplaceTab(tab.id)}
                      className={`px-6 py-3 font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
                        marketplaceTab === tab.id
                          ? 'border-blue-600 text-blue-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Browse Tickets Tab */}
              {marketplaceTab === 'browse' && (
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg shadow-md border border-blue-200 p-6">
                    <h2 className="text-xl font-bold text-blue-900 flex items-center gap-2">
                      <ShoppingCart className="w-6 h-6" />
                      Buy Flight Tickets
                    </h2>
                    <p className="text-blue-700 mt-2">Browse and purchase discounted flight tickets from other users</p>
                  </div>

                  {marketplaceListings.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {marketplaceListings.map(listing => (
                        <div key={listing.id} className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <Plane className="w-5 h-5 text-blue-600" />
                                <span className="font-bold text-gray-900">{listing.flightNumber}</span>
                                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-semibold">{listing.class}</span>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">📍 {listing.route}</p>
                              <p className="text-sm text-gray-600">📅 {listing.date}</p>
                              <p className="text-sm text-gray-600">💺 Seat {listing.seat}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-3xl font-bold text-green-600">${listing.listingPrice}</p>
                              <p className="text-sm text-gray-500 line-through">${listing.originalPrice}</p>
                              <p className="text-xs text-green-600 font-semibold">Save {listing.discount}%</p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleBuyTicket(listing.id)}
                            disabled={loading}
                            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <ShoppingCart className="w-4 h-4 inline mr-2" />
                            Buy Ticket
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-lg p-12 text-center">
                      <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">No tickets available in the marketplace</p>
                    </div>
                  )}
                </div>
              )}

              {/* My Tickets Tab */}
              {marketplaceTab === 'my-tickets' && (
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-100 rounded-lg shadow-md border border-blue-200 p-6">
                    <h2 className="text-xl font-bold text-blue-900 flex items-center gap-2">
                      <Plane className="w-6 h-6" />
                      My Tickets
                    </h2>
                    <p className="text-blue-700 mt-2">Your owned flight tickets ({myOwnedTickets.length} total)</p>
                  </div>

                  {myOwnedTickets.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {myOwnedTickets.map(ticket => (
                        <div key={ticket.id} className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <Plane className="w-5 h-5 text-blue-600" />
                                <span className="font-bold text-gray-900">{ticket.flightNumber}</span>
                                <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">{ticket.class}</span>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">📍 {ticket.route}</p>
                              <p className="text-sm text-gray-600">📅 {ticket.date}</p>
                              <p className="text-sm text-gray-600">💺 Seat {ticket.seat}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold text-gray-900">${ticket.price}</p>
                              <p className="text-xs text-gray-500">Original price</p>
                            </div>
                          </div>
                          <button
                            onClick={() => setMarketplaceTab('sell')}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors"
                          >
                            <Plus className="w-4 h-4 inline mr-2" />
                            Sell This Ticket
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-lg p-12 text-center">
                      <Plane className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">You don't have any tickets yet</p>
                      <p className="text-sm text-gray-500">Book flights from the Booking tab or purchase from the marketplace</p>
                    </div>
                  )}

                  {userBookings.length > 0 && (
                    <div className="mt-8">
                      <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Bookings ({userBookings.length})</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {userBookings.map(booking => (
                          <div key={booking.id} className="bg-white rounded-lg shadow-md border border-green-200 p-6">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <div className="flex items-center gap-2 mb-2">
                                  <Plane className="w-5 h-5 text-green-600" />
                                  <span className="font-bold text-gray-900">{booking.flightNumber}</span>
                                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">Booked</span>
                                </div>
                                <p className="text-sm text-gray-600">📍 {booking.route}</p>
                                <p className="text-sm text-gray-600">📅 {booking.date}</p>
                                <p className="text-sm text-gray-600">💺 Seat {booking.seat} ({booking.class})</p>
                              </div>
                              <p className="text-2xl font-bold text-gray-900">${booking.price}</p>
                            </div>
                            <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-100">
                              <p className="text-xs text-green-700">✓ Confirmed</p>
                              <p className="text-xs text-gray-600">{booking.bookingDate}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {myListedTickets.length > 0 && (
                    <div className="mt-8">
                      <h3 className="text-lg font-bold text-gray-900 mb-4">Currently Listed for Sale ({myListedTickets.length})</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {myListedTickets.map(listing => (
                          <div key={listing.id} className="bg-white rounded-lg shadow-md border border-orange-200 p-6">
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <div className="flex items-center gap-2 mb-2">
                                  <Plane className="w-5 h-5 text-orange-600" />
                                  <span className="font-bold text-gray-900">{listing.flightNumber}</span>
                                  <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-semibold">Listed</span>
                                </div>
                                <p className="text-sm text-gray-600">📍 {listing.route}</p>
                                <p className="text-sm text-gray-600">💵 ${listing.listingPrice}</p>
                              </div>
                              <p className="text-xs text-orange-600">Save {listing.discount}%</p>
                            </div>
                            <button
                              onClick={() => handleDelistTicket(listing.id)}
                              disabled={loading}
                              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4 inline mr-2" />
                              Remove Listing
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Sell Ticket Tab */}
              {marketplaceTab === 'sell' && (
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-green-50 to-emerald-100 rounded-lg shadow-md border border-green-200 p-6">
                    <h2 className="text-xl font-bold text-green-900 flex items-center gap-2">
                      <Plus className="w-6 h-6" />
                      Sell Your Ticket
                    </h2>
                    <p className="text-green-700 mt-2">List your ticket for sale on the marketplace</p>
                  </div>

                  {myOwnedTickets.length > 0 ? (
                    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Select Ticket</label>
                        <select
                          value={sellForm.ticketId}
                          onChange={(e) => setSellForm({...sellForm, ticketId: e.target.value})}
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
                        >
                          <option value="">Choose a ticket...</option>
                          {myOwnedTickets.map(ticket => (
                            <option key={ticket.id} value={ticket.id}>
                              {ticket.flightNumber} ({ticket.route}) - Original: ${ticket.price}
                            </option>
                          ))}
                        </select>
                      </div>

                      {sellForm.ticketId && (
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Listing Price ($)</label>
                          <input
                            type="number"
                            value={sellForm.listingPrice}
                            onChange={(e) => setSellForm({...sellForm, listingPrice: e.target.value})}
                            placeholder="Enter your asking price"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
                          />
                          {sellForm.listingPrice && (
                            <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                              <p className="text-sm text-gray-700">
                                Discount: <span className="font-bold text-green-600">
                                  {(((myOwnedTickets.find(t => t.id === sellForm.ticketId)?.price || 0) - parseFloat(sellForm.listingPrice || 0)) / (myOwnedTickets.find(t => t.id === sellForm.ticketId)?.price || 1) * 100).toFixed(1)}%
                                </span>
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      <button
                        onClick={handleSellTicket}
                        disabled={loading || !sellForm.ticketId || !sellForm.listingPrice}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-5 h-5 inline mr-2" />
                        List Ticket for Sale
                      </button>
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-lg p-12 text-center">
                      <Plus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">You have no tickets to sell</p>
                      <p className="text-sm text-gray-500">Purchase or create tickets first to list them for sale</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Test Data Helper Widget */}
      <TestDataHelper 
        isVisible={showTestHelper} 
        onFillCompensation={handleFillCompensationForm}
      />
      
      <Dialog
        isOpen={dialog.isOpen}
        onClose={() => setDialog({ ...dialog, isOpen: false })}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
      />
    </div>
  );
};

export default DecentralizedFlightDAO;