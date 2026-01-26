"""
Compensation Routes
Handles compensation claims, history, and management
"""

from flask import Blueprint, request, jsonify
from datetime import datetime
import json
from pathlib import Path
import os

compensation_bp = Blueprint('compensation', __name__, url_prefix='/api/compensation')

# Compensation database file (persistent storage)
DB_FILE = Path(__file__).parent.parent / 'compensations.json'

# Balance tracking (updated after compensation is approved)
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

def load_compensations_db():
    """Load compensation claims from JSON file or create new empty database"""
    if DB_FILE.exists():
        try:
            with open(DB_FILE, 'r') as f:
                data = json.load(f)
                return data.get('claims', [])
        except:
            return []
    return []

def save_compensations_db(claims):
    """Save compensation claims to JSON file"""
    try:
        DB_FILE.parent.mkdir(exist_ok=True)
        with open(DB_FILE, 'w') as f:
            json.dump({'claims': claims}, f, indent=2)
    except Exception as e:
        print(f"Error saving compensation database: {e}")

# Load initial data
compensations_db = load_compensations_db()

@compensation_bp.route('/file-claim', methods=['POST'])
def file_claim():
    """
    File a new compensation claim
    Expected JSON:
    {
        "address": "0x...",
        "flightNumber": "AA1234",
        "route": "JFK → LAX",
        "delayMinutes": 120,
        "compensationType": "hotel",
        "amount": 150,
        "method": "fly" or "voucher"
    }
    """
    try:
        global compensations_db
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['address', 'flightNumber', 'delayMinutes', 'compensationType', 'amount']
        if not data or not all(k in data for k in required_fields):
            missing = [k for k in required_fields if k not in (data or {})]
            return jsonify({'success': False, 'error': f'Missing required fields: {", ".join(missing)}'}), 400
        
        # Validate field values
        if not data.get('address'):
            return jsonify({'success': False, 'error': 'Address cannot be empty'}), 400
        
        if not isinstance(data.get('delayMinutes'), (int, float)) or data.get('delayMinutes') <= 0:
            return jsonify({'success': False, 'error': 'delayMinutes must be a positive number'}), 400
        
        if not isinstance(data.get('amount'), (int, float)) or data.get('amount') < 0:
            return jsonify({'success': False, 'error': 'amount must be a non-negative number'}), 400
        
        # Get next ID
        next_id = max([c.get('id', 0) for c in compensations_db], default=0) + 1
        
        # Determine compensation method (default to 'fly' for backward compatibility)
        method = data.get('method', 'fly')
        
        # Create claim
        claim = {
            'id': next_id,
            'address': data.get('address'),
            'flightNumber': data.get('flightNumber'),
            'route': data.get('route', 'Unknown'),
            'delayMinutes': int(data.get('delayMinutes')),
            'compensationType': data.get('compensationType'),
            'amount': float(data.get('amount')),
            'method': method,  # Store the method (fly or voucher)
            'status': 'Approved',  # Auto-approved immediately
            'txHash': f"0x{''.join([str(i) for i in range(40)][:40])}",  # Placeholder
            'timestamp': datetime.utcnow().isoformat(),
            'createdAt': datetime.utcnow().isoformat()
        }
        
        # Add to database
        compensations_db.append(claim)
        
        # Save to file
        save_compensations_db(compensations_db)
        
        # Update balance for the user (auto-approve compensation)
        # Only add to FLY balance if method is 'fly'
        if method == 'fly':
            try:
                balances = load_balances()
                user_address = claim['address']
                current_balance = float(balances.get(user_address, 0))
                balances[user_address] = current_balance + claim['amount']
                save_balances(balances)
                print(f"✅ Compensation claim filed: {user_address} gets {claim['amount']} FLY, new balance: {balances[user_address]}")
            except Exception as balance_err:
                print(f"⚠️  Warning: Failed to update balance: {balance_err}")
        else:
            # For vouchers, just log the claim (not added to FLY balance)
            print(f"✅ Voucher compensation claim filed: {claim['address']} gets {claim['amount']} voucher points")
        
        return jsonify({
            'success': True,
            'message': 'Compensation claim filed successfully',
            'claim': claim,
            'tx_hash': claim['txHash'],
            'amount': claim['amount']
        }), 201
    
    except Exception as e:
        print(f"❌ Error filing compensation claim: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500

@compensation_bp.route('/history/<address>', methods=['GET'])
def get_compensation_history(address):
    """
    Get compensation history for a specific address
    Returns all claims filed by the user
    """
    try:
        # Reload from file to get latest data
        current_claims = load_compensations_db()
        
        # Filter claims by address
        user_claims = [c for c in current_claims if c['address'] == address]
        
        # Sort by date (newest first)
        user_claims = sorted(user_claims, key=lambda x: x['timestamp'], reverse=True)
        
        return jsonify({
            'success': True,
            'address': address,
            'totalClaims': len(user_claims),
            'claims': user_claims
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@compensation_bp.route('/update-status/<int:claim_id>', methods=['PUT'])
def update_claim_status(claim_id):
    """
    Update the status of a compensation claim
    Expected JSON:
    {
        "status": "Approved"
    }
    """
    try:
        global compensations_db
        
        data = request.get_json()
        status = data.get('status', 'Processing')
        
        # Reload from file to get latest data
        current_claims = load_compensations_db()
        compensations_db = current_claims
        
        # Find claim
        claim = None
        for c in compensations_db:
            if c['id'] == claim_id:
                claim = c
                break
        
        if not claim:
            return jsonify({'success': False, 'error': 'Claim not found'}), 404
        
        # Update status
        claim['status'] = status
        claim['updatedAt'] = datetime.utcnow().isoformat()
        
        # Save to file
        save_compensations_db(compensations_db)
        
        return jsonify({
            'success': True,
            'message': f'Claim status updated to {status}',
            'claim': claim
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@compensation_bp.route('/summary/<address>', methods=['GET'])
def get_compensation_summary(address):
    """
    Get compensation summary for a user
    Returns total approved amount, pending claims, etc.
    """
    try:
        # Reload from file to get latest data
        current_claims = load_compensations_db()
        user_claims = [c for c in current_claims if c['address'] == address]
        
        total_amount = sum(c['amount'] for c in user_claims if c['status'] == 'Approved')
        pending_amount = sum(c['amount'] for c in user_claims if c['status'] == 'Processing')
        rejected_amount = sum(c['amount'] for c in user_claims if c['status'] == 'Rejected')
        
        return jsonify({
            'success': True,
            'address': address,
            'totalClaims': len(user_claims),
            'approvedClaims': len([c for c in user_claims if c['status'] == 'Approved']),
            'processingClaims': len([c for c in user_claims if c['status'] == 'Processing']),
            'rejectedClaims': len([c for c in user_claims if c['status'] == 'Rejected']),
            'totalApprovedAmount': total_amount,
            'totalPendingAmount': pending_amount,
            'totalRejectedAmount': rejected_amount
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@compensation_bp.route('/all', methods=['GET'])
def get_all_claims():
    """
    Get all compensation claims (admin only)
    """
    try:
        # Reload from file to get latest data
        current_claims = load_compensations_db()
        # Sort by date (newest first)
        sorted_claims = sorted(current_claims, key=lambda x: x['timestamp'], reverse=True)
        
        return jsonify({
            'success': True,
            'totalClaims': len(sorted_claims),
            'claims': sorted_claims
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
