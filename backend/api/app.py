# backend/api/app.py
from flask import Flask, jsonify, request
from flask_cors import CORS
import sys
import os
import json
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Create Flask app
app = Flask(__name__)
CORS(app)

# Import blueprints and services
from api.auth_routes import auth_bp
from api.compensation_routes import compensation_bp
from api.marketplace_routes import marketplace_routes
from blockchain.blockchain import Blockchain, Transaction
from blockchain.smart_contracts import (
    StakingContract, CompensationContract, 
    GovernanceContract, LoyaltyExchangeContract
)
from services.oracle_service import FlightOracle
from database.db_manager import DatabaseManager

# Balance persistence functions
BALANCES_FILE = Path(__file__).parent.parent / 'balances.json'

def load_balances():
    """Load account balances from persistent JSON file"""
    if BALANCES_FILE.exists():
        try:
            with open(BALANCES_FILE, 'r') as f:
                data = json.load(f)
                return data.get('accounts', {})
        except:
            return {}
    return {}

def save_balances(accounts):
    """Save account balances to persistent JSON file"""
    try:
        BALANCES_FILE.parent.mkdir(exist_ok=True)
        with open(BALANCES_FILE, 'w') as f:
            json.dump({'accounts': accounts}, f, indent=2)
    except Exception as e:
        print(f"Error saving balances: {e}")

# Register blueprints
app.register_blueprint(auth_bp)
app.register_blueprint(compensation_bp)
app.register_blueprint(marketplace_routes)

# Initialize test user accounts in database
from api.auth_routes import users_db, save_users_db, hash_password
from datetime import datetime

# Check if test accounts exist, if not create them
TEST_ACCOUNTS = [
    {'fullName': 'Test User 1', 'email': 'test1@example.com', 'password': 'TestPass123', 'id': 1},
    {'fullName': 'Test User 2', 'email': 'test2@example.com', 'password': 'TestPass123', 'id': 2},
    {'fullName': 'Test User 3', 'email': 'test3@example.com', 'password': 'TestPass123', 'id': 3}
]

for test_account in TEST_ACCOUNTS:
    if test_account['email'] not in users_db:
        users_db[test_account['email']] = {
            'id': test_account['id'],
            'fullName': test_account['fullName'],
            'email': test_account['email'],
            'password': hash_password(test_account['password']),
            'address': f"0x{test_account['id']:040x}",
            'created_at': datetime.utcnow().isoformat(),
            'verified': True
        }

save_users_db(users_db)
print(f"✅ Initialized {len([acc for acc in TEST_ACCOUNTS if acc['email'] in users_db])} test user accounts")

# Initialize blockchain and services
blockchain = Blockchain()
db_manager = DatabaseManager()
flight_oracle = FlightOracle()

# Load persistent balances into blockchain
persistent_balances = load_balances()
for address, balance in persistent_balances.items():
    blockchain.accounts[address] = float(balance)

# Initialize smart contracts
contracts = {
    "staking": {},
    "compensation": {},
    "governance": GovernanceContract("GOV-001", "SYSTEM", 3),
    "loyalty": LoyaltyExchangeContract("LOY-001", "SYSTEM", 0.85, 0.02)
}


# Routes
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "blockchain_length": len(blockchain.chain)})

@app.route('/api/blockchain/info', methods=['GET'])
def get_blockchain_info():
    return jsonify({
        "chain_length": len(blockchain.chain),
        "pending_transactions": len(blockchain.pending_transactions),
        "total_validators": len(blockchain.validators),
        "is_valid": blockchain.validate_chain()
    })

@app.route('/api/account/<address>', methods=['GET'])
def get_account(address):
    # Reload balances from persistent storage to get latest data
    persistent_balances = load_balances()
    balance = float(persistent_balances.get(address, 0))
    
    # Update blockchain accounts with latest data
    if address not in blockchain.accounts or blockchain.accounts[address] != balance:
        blockchain.accounts[address] = balance
    
    staking_info = blockchain.get_staking_info(address)
    
    return jsonify({
        "address": address,
        "balance": balance,
        "staking_info": staking_info
    })

@app.route('/api/stake', methods=['POST'])
def stake_tokens():
    data = request.json
    address = data.get('address')
    route_id = data.get('route_id')
    amount = data.get('amount')
    
    # Validate inputs
    if not all([address, route_id, amount]):
        return jsonify({"success": False, "error": "Missing required fields"}), 400
    
    if amount <= 0:
        return jsonify({"success": False, "error": "Amount must be greater than 0"}), 400
    
    # Create staking contract if doesn't exist
    if route_id not in contracts["staking"]:
        contracts["staking"][route_id] = StakingContract(
            f"STAKE-{route_id}", "SYSTEM", route_id, 50, 0.12
        )
    
    # Execute contract
    result = contracts["staking"][route_id].stake(address, amount)
    
    if result["success"]:
        # Create blockchain transaction
        tx = Transaction(
            address, f"POOL-{route_id}", amount, "stake",
            {"route_id": route_id}
        )
        blockchain.add_transaction(tx)
        blockchain.mine_pending_transactions()
        
        # Add transaction hash to result
        result["tx_hash"] = blockchain.chain[-1].hash if blockchain.chain else "0x0"
        result["amount"] = amount
        result["route_id"] = route_id
        
        # Save updated balances to persistent storage
        save_balances(blockchain.accounts)
    
    return jsonify(result), 200 if result["success"] else 400

@app.route('/api/compensate', methods=['POST'])
def file_compensation():
    data = request.json
    address = data.get('address')
    flight_number = data.get('flight_number')
    delay_minutes = data.get('delay_minutes')
    comp_type = data.get('type')
    route_id = data.get('route_id', 1)
    
    # Get oracle data
    oracle_data = flight_oracle.get_flight_data(flight_number)
    
    # Create compensation contract if doesn't exist
    if route_id not in contracts["compensation"]:
        contracts["compensation"][route_id] = CompensationContract(
            f"COMP-{route_id}", "SYSTEM", route_id,
            {"food": 25, "hotel": 150, "refund": 200, "transport": 50}
        )
    
    # Process claim
    result = contracts["compensation"][route_id].process_claim(
        address, flight_number, delay_minutes, comp_type, oracle_data
    )
    
    if result["success"]:
        # Create blockchain transaction
        tx = Transaction(
            "SYSTEM", address, result["amount"], "compensate",
            {"flight_number": flight_number, "comp_type": comp_type}
        )
        blockchain.add_transaction(tx)
        blockchain.mine_pending_transactions()
        
        # Save updated balances to persistent storage
        save_balances(blockchain.accounts)
    
    return jsonify(result)

@app.route('/api/governance/proposals', methods=['GET'])
def get_proposals():
    proposals = contracts["governance"].state["proposals"]
    proposal_list = list(proposals.values())
    
    # If no proposals exist, create and return default proposals
    if not proposal_list:
        default_proposals = [
            {
                "proposer": "0x742d35a8f9c3e12b4d89c7a63f2e8d1b5c4a9f3a",
                "title": "Increase Hotel Compensation for JFK-LAX",
                "description": "Proposal to increase hotel compensation from 150 to 200 tokens due to rising hotel costs",
                "type": "rate_change",
                "data": {"old_rate": 150, "new_rate": 200}
            },
            {
                "proposer": "0x8a3c5f2d7b9e1a4c6d8f0e2a4b6c8d0e",
                "title": "Add NYC → MIA Route Coverage",
                "description": "High-traffic route with 23% historical delay rate. Proposed pool: 40,000 tokens",
                "type": "new_route",
                "data": {"route": "NYC-MIA", "pool_amount": 40000}
            },
            {
                "proposer": "0x5f2a7bc9d1e3a5f7b9d1c3e5a7c9e1f3",
                "title": "Partner with Verified Carbon Project",
                "description": "Allocate 5% of pool reserves to purchase verified carbon credits",
                "type": "protocol_update",
                "data": {"reserve_percent": 5}
            }
        ]
        
        # Create proposals in the governance contract
        for proposal_data in default_proposals:
            contracts["governance"].create_proposal(
                proposal_data["proposer"],
                proposal_data["title"],
                proposal_data["description"],
                proposal_data["type"],
                proposal_data["data"]
            )
        
        # Refresh proposals list
        proposals = contracts["governance"].state["proposals"]
        proposal_list = list(proposals.values())
    
    # Convert proposals to frontend format with proper IDs
    formatted_proposals = []
    for proposal in proposal_list:
        formatted_proposals.append({
            "id": proposal["id"],
            "type": proposal["type"],
            "title": proposal["title"],
            "description": proposal["description"],
            "proposer": proposal["proposer"],
            "votesFor": proposal["votes_for"],
            "votesAgainst": proposal["votes_against"],
            "totalVotes": proposal["votes_for"] + proposal["votes_against"],
            "status": "active",
            "endsIn": "7d",
            "quorum": 2000
        })
    
    return jsonify({"proposals": formatted_proposals})

@app.route('/api/governance/propose', methods=['POST'])
def create_proposal():
    data = request.json
    result = contracts["governance"].create_proposal(
        data['proposer'], data['title'], data['description'],
        data['type'], data.get('data', {})
    )
    return jsonify(result)

@app.route('/api/governance/vote', methods=['POST'])
def vote_proposal():
    data = request.json
    result = contracts["governance"].vote(
        data['proposal_id'], data['voter'], 
        data['vote_for'], data['voting_power']
    )
    blockchain.mine_pending_transactions()
    return jsonify(result)

@app.route('/api/loyalty/swap', methods=['POST'])
def swap_loyalty():
    data = request.json
    
    # Get user's current balances (this would come from database in production)
    user_balances = {
        "Delta": 15000,
        "United": 8000,
        "Emirates": 12000
    }
    
    result = contracts["loyalty"].swap_points(
        data['user'], data['from_airline'], data['to_airline'],
        data['amount'], user_balances
    )
    
    return jsonify(result)

@app.route('/api/routes', methods=['GET'])
def get_routes():
    # Return complete route data
    routes = [
        {
            "id": 1,
            "route": "JFK → LAX",
            "airline": "Delta",
            "totalPool": 45000,
            "participants": 156,
            "avgDelay": 34,
            "riskLevel": "Medium",
            "stakingReward": 12.5,
            "compensationRates": {
                "food": 25,
                "hotel": 150,
                "refund": 200,
                "transport": 50
            }
        },
        {
            "id": 2,
            "route": "LHR → CDG",
            "airline": "British Airways",
            "totalPool": 28000,
            "participants": 89,
            "avgDelay": 18,
            "riskLevel": "Low",
            "stakingReward": 8.2,
            "compensationRates": {
                "food": 20,
                "hotel": 120,
                "refund": 150,
                "transport": 40
            }
        },
        {
            "id": 3,
            "route": "SFO → SEA",
            "airline": "United",
            "totalPool": 38000,
            "participants": 124,
            "avgDelay": 52,
            "riskLevel": "High",
            "stakingReward": 18.7,
            "compensationRates": {
                "food": 35,
                "hotel": 200,
                "refund": 300,
                "transport": 75
            }
        },
        {
            "id": 4,
            "route": "DXB → BOM",
            "airline": "Emirates",
            "totalPool": 52000,
            "participants": 178,
            "avgDelay": 28,
            "riskLevel": "Medium",
            "stakingReward": 10.3,
            "compensationRates": {
                "food": 30,
                "hotel": 180,
                "refund": 250,
                "transport": 60
            }
        }
    ]
    return jsonify({"routes": routes})

if __name__ == '__main__':
    print("SkyGuard DAO Backend Starting...")
    print(f"Blockchain initialized with {len(blockchain.chain)} blocks")
    print(f"✅ Loaded {len(blockchain.accounts)} accounts with persistent balances")
    app.run(debug=True, port=5000)