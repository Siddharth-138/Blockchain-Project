// Blockchain Data Service
// Fetches all data from the backend blockchain API

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class BlockchainDataService {
  /**
   * Get authorization header with token
   */
  getAuthHeader() {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  /**
   * Get blockchain info
   */
  async getBlockchainInfo() {
    try {
      const response = await fetch(`${API_BASE_URL}/blockchain/info`, {
        headers: this.getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to fetch blockchain info');
      return await response.json();
    } catch (error) {
      console.error('Blockchain info error:', error);
      throw error;
    }
  }

  /**
   * Get account details
   */
  async getAccount(address) {
    try {
      const response = await fetch(`${API_BASE_URL}/account/${address}`, {
        headers: this.getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to fetch account');
      return await response.json();
    } catch (error) {
      console.error('Account fetch error:', error);
      throw error;
    }
  }

  /**
   * Get all available routes
   */
  async getRoutes() {
    try {
      const response = await fetch(`${API_BASE_URL}/routes`, {
        headers: this.getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to fetch routes');
      const data = await response.json();
      return data.routes || [];
    } catch (error) {
      console.error('Routes fetch error:', error);
      // Return default routes on error
      return this.getDefaultRoutes();
    }
  }

  /**
   * Get governance proposals
   */
  async getProposals() {
    try {
      const response = await fetch(`${API_BASE_URL}/governance/proposals`, {
        headers: this.getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to fetch proposals');
      const data = await response.json();
      return data.proposals || [];
    } catch (error) {
      console.error('Proposals fetch error:', error);
      // Return default proposals on error
      return this.getDefaultProposals();
    }
  }

  /**
   * Stake tokens in a route
   */
  async stakeTokens(address, routeId, amount) {
    try {
      if (!address || !routeId || !amount || amount <= 0) {
        throw new Error('Invalid parameters: address, routeId, and amount are required');
      }

      const response = await fetch(`${API_BASE_URL}/stake`, {
        method: 'POST',
        headers: this.getAuthHeader(),
        body: JSON.stringify({
          address,
          route_id: routeId,
          amount: parseFloat(amount)
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `Staking failed: ${response.status}`);
      }

      return {
        success: true,
        tx_hash: data.tx_hash || '0x' + Math.random().toString(16).substr(2, 64),
        amount: data.amount || amount,
        message: data.message || 'Staking successful'
      };
    } catch (error) {
      console.error('Stake error:', error);
      return {
        success: false,
        error: error.message || 'Failed to stake tokens',
        amount: amount
      };
    }
  }

  /**
   * File compensation claim (with JSON persistence)
   */
  async fileCompensation(address, flightNumber, delayMinutes, compensationType, routeId, method = 'fly') {
    try {
      const amount = this.calculateCompensationAmount(delayMinutes, compensationType);
      
      const payload = {
        address,
        flightNumber,
        route: 'Unknown Route',
        delayMinutes: parseInt(delayMinutes),
        compensationType,
        amount,
        method
      };

      console.log('Filing compensation with payload:', payload);
      
      const response = await fetch(`${API_BASE_URL}/compensation/file-claim`, {
        method: 'POST',
        headers: this.getAuthHeader(),
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      console.log('Compensation response:', data, 'Status:', response.status);
      
      if (!response.ok) {
        console.error('Compensation API error:', data);
        throw new Error(data.error || `Compensation failed: ${response.status}`);
      }

      return {
        success: true,
        tx_hash: data.tx_hash || '0x' + Math.random().toString(16).substr(2, 64),
        amount: data.amount || amount,
        message: data.message || 'Compensation filed successfully'
      };
    } catch (error) {
      console.error('Compensation error:', error);
      return {
        success: false,
        error: error.message || 'Failed to file compensation',
        amount: 0
      };
    }
  }

  /**
   * Get compensation history for a user
   */
  async getCompensationHistory(address) {
    try {
      const response = await fetch(`${API_BASE_URL}/compensation/history/${address}`, {
        headers: this.getAuthHeader()
      });

      if (!response.ok) throw new Error('Failed to fetch compensation history');
      
      const data = await response.json();
      return data.claims || [];
    } catch (error) {
      console.error('Compensation history error:', error);
      return [];
    }
  }

  /**
   * Get compensation summary for a user
   */
  async getCompensationSummary(address) {
    try {
      const response = await fetch(`${API_BASE_URL}/compensation/summary/${address}`, {
        headers: this.getAuthHeader()
      });

      if (!response.ok) throw new Error('Failed to fetch compensation summary');
      
      return await response.json();
    } catch (error) {
      console.error('Compensation summary error:', error);
      return {
        totalClaims: 0,
        approvedClaims: 0,
        processingClaims: 0,
        totalApprovedAmount: 0
      };
    }
  }

  /**
   * Calculate compensation amount based on delay and type
   */
  calculateCompensationAmount(delayMinutes, type) {
    const delay = parseInt(delayMinutes);
    const typeMultiplier = {
      'food': 0.5,
      'hotel': 1.0,
      'refund': 1.5,
      'transport': 0.75
    };

    const multiplier = typeMultiplier[type] || 1.0;
    return Math.round(delay * multiplier / 10) * 10 || 50; // Minimum 50 FLY
  }

  /**
   * Vote on a proposal
   */
  async voteProposal(proposalId, voter, voteFor, votingPower) {
    try {
      const response = await fetch(`${API_BASE_URL}/governance/vote`, {
        method: 'POST',
        headers: this.getAuthHeader(),
        body: JSON.stringify({
          proposal_id: proposalId,
          voter,
          vote_for: voteFor,
          voting_power: votingPower
        })
      });
      if (!response.ok) throw new Error('Failed to vote');
      return await response.json();
    } catch (error) {
      console.error('Vote error:', error);
      throw error;
    }
  }

  /**
   * Swap loyalty points
   */
  async swapLoyaltyPoints(user, fromAirline, toAirline, amount) {
    try {
      const response = await fetch(`${API_BASE_URL}/loyalty/swap`, {
        method: 'POST',
        headers: this.getAuthHeader(),
        body: JSON.stringify({
          user,
          from_airline: fromAirline,
          to_airline: toAirline,
          amount
        })
      });
      if (!response.ok) throw new Error('Failed to swap points');
      return await response.json();
    } catch (error) {
      console.error('Loyalty swap error:', error);
      throw error;
    }
  }

  /**
   * Get user's staking history
   */
  async getStakingHistory(address) {
    try {
      const response = await fetch(`${API_BASE_URL}/staking/${address}`, {
        headers: this.getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to fetch staking history');
      const data = await response.json();
      return data.stakes || [];
    } catch (error) {
      console.error('Staking history error:', error);
      return [];
    }
  }

  /**
   * Default routes (used as fallback)
   */
  getDefaultRoutes() {
    return [
      {
        id: 1,
        route: 'JFK → LAX',
        airline: 'Delta',
        totalPool: 45000,
        participants: 156,
        avgDelay: 34,
        riskLevel: 'Medium',
        stakingReward: 12.5,
        compensationRates: {
          food: 25,
          hotel: 150,
          refund: 200,
          transport: 50
        }
      },
      {
        id: 2,
        route: 'LHR → CDG',
        airline: 'British Airways',
        totalPool: 28000,
        participants: 89,
        avgDelay: 18,
        riskLevel: 'Low',
        stakingReward: 8.2,
        compensationRates: {
          food: 20,
          hotel: 120,
          refund: 150,
          transport: 40
        }
      },
      {
        id: 3,
        route: 'SFO → SEA',
        airline: 'United',
        totalPool: 38000,
        participants: 124,
        avgDelay: 52,
        riskLevel: 'High',
        stakingReward: 18.7,
        compensationRates: {
          food: 35,
          hotel: 200,
          refund: 300,
          transport: 75
        }
      },
      {
        id: 4,
        route: 'DXB → BOM',
        airline: 'Emirates',
        totalPool: 52000,
        participants: 178,
        avgDelay: 28,
        riskLevel: 'Medium',
        stakingReward: 10.3,
        compensationRates: {
          food: 30,
          hotel: 180,
          refund: 250,
          transport: 60
        }
      }
    ];
  }

  /**
   * Default proposals (used as fallback)
   */
  getDefaultProposals() {
    return [
      {
        id: 1,
        type: 'rate_change',
        title: 'Increase Hotel Compensation for JFK-LAX',
        description: 'Proposal to increase hotel compensation from 150 to 200 tokens due to rising hotel costs',
        proposer: '0x742d...9f3a',
        votesFor: 1245,
        votesAgainst: 432,
        totalVotes: 1677,
        status: 'Active',
        endsIn: '2d 14h',
        quorum: 2000
      },
      {
        id: 2,
        type: 'new_route',
        title: 'Add NYC → MIA Route Coverage',
        description: 'High-traffic route with 23% historical delay rate. Proposed pool: 40,000 tokens',
        proposer: '0x8a3c...12ef',
        votesFor: 892,
        votesAgainst: 234,
        totalVotes: 1126,
        status: 'Active',
        endsIn: '1d 8h',
        quorum: 2000
      },
      {
        id: 3,
        type: 'carbon_offset',
        title: 'Partner with Verified Carbon Project',
        description: 'Allocate 5% of pool reserves to purchase verified carbon credits',
        proposer: '0x5f2a...7bc9',
        votesFor: 1567,
        votesAgainst: 890,
        totalVotes: 2457,
        status: 'Active',
        endsIn: '3d 2h',
        quorum: 2000
      }
    ];
  }
}

export default new BlockchainDataService();
