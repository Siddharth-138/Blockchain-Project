"""
Authentication Routes
Handles user login, registration, and token management
"""

from flask import Blueprint, request, jsonify
from functools import wraps
import jwt
import os
from datetime import datetime, timedelta
import hashlib
import re
import json
from pathlib import Path

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

# User database file (persistent storage)
DB_FILE = Path(__file__).parent.parent / 'users.json'
SECRET_KEY = os.getenv('SECRET_KEY', 'your-secret-key-change-this')
TOKEN_EXPIRATION_HOURS = 24

# Load or initialize user database
def load_users_db():
    """Load users from JSON file or create new empty database"""
    if DB_FILE.exists():
        try:
            with open(DB_FILE, 'r') as f:
                return json.load(f)
        except:
            return {}
    return {}

def save_users_db(users_db):
    """Save users to JSON file"""
    try:
        DB_FILE.parent.mkdir(exist_ok=True)
        with open(DB_FILE, 'w') as f:
            json.dump(users_db, f, indent=2)
    except Exception as e:
        print(f"Error saving users database: {e}")

users_db = load_users_db()


def generate_token(user_id):
    """Generate JWT token for user"""
    payload = {
        'user_id': user_id,
        'exp': datetime.utcnow() + timedelta(hours=TOKEN_EXPIRATION_HOURS)
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm='HS256')
    return token


def verify_token(token):
    """Verify and decode JWT token"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


def token_required(f):
    """Decorator to verify token in request header"""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(" ")[1]
            except IndexError:
                return jsonify({'message': 'Invalid token format'}), 401

        if not token:
            return jsonify({'message': 'Token is missing'}), 401

        payload = verify_token(token)
        if not payload:
            return jsonify({'message': 'Invalid or expired token'}), 401

        return f(payload, *args, **kwargs)
    return decorated


def validate_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None


def validate_password(password):
    """Validate password strength"""
    if len(password) < 8:
        return False, 'Password must be at least 8 characters long'
    if not any(char.isupper() for char in password):
        return False, 'Password must contain at least one uppercase letter'
    if not any(char.isdigit() for char in password):
        return False, 'Password must contain at least one digit'
    return True, 'Password is valid'


def hash_password(password):
    """Hash password using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()


@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Register a new user
    Expected JSON:
    {
        "fullName": "John Doe",
        "email": "john@example.com",
        "password": "SecurePass123"
    }
    """
    try:
        data = request.get_json()

        # Validate required fields
        if not data or not all(k in data for k in ['fullName', 'email', 'password']):
            return jsonify({'message': 'Missing required fields'}), 400

        fullName = data.get('fullName', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')

        # Validate inputs
        if not fullName or len(fullName) < 2:
            return jsonify({'message': 'Full name must be at least 2 characters long'}), 400

        if not validate_email(email):
            return jsonify({'message': 'Invalid email format'}), 400

        is_valid, msg = validate_password(password)
        if not is_valid:
            return jsonify({'message': msg}), 400

        # Check if user already exists
        if email in users_db:
            return jsonify({'message': 'Email already registered'}), 409

        # Create new user
        user_id = len(users_db) + 1
        users_db[email] = {
            'id': user_id,
            'fullName': fullName,
            'email': email,
            'password': hash_password(password),
            'address': f'0x{user_id:040x}',
            'created_at': datetime.utcnow().isoformat(),
            'verified': False
        }

        # Save to persistent database
        save_users_db(users_db)

        # Generate token
        token = generate_token(user_id)

        return jsonify({
            'message': 'User registered successfully',
            'token': token,
            'user': {
                'id': user_id,
                'name': fullName,
                'email': email,
                'address': users_db[email]['address']
            }
        }), 201

    except Exception as e:
        return jsonify({'message': f'Registration failed: {str(e)}'}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Login user
    Expected JSON:
    {
        "email": "john@example.com",
        "password": "SecurePass123"
    }
    """
    try:
        data = request.get_json()

        if not data or not all(k in data for k in ['email', 'password']):
            return jsonify({'message': 'Missing email or password'}), 400

        email = data.get('email', '').strip().lower()
        password = data.get('password', '')

        # Check if user exists
        if email not in users_db:
            return jsonify({'message': 'Invalid email or password'}), 401

        user = users_db[email]

        # Verify password
        if user['password'] != hash_password(password):
            return jsonify({'message': 'Invalid email or password'}), 401

        # Generate token
        token = generate_token(user['id'])

        return jsonify({
            'message': 'Login successful',
            'token': token,
            'user': {
                'id': user['id'],
                'name': user['fullName'],
                'email': user['email'],
                'address': user['address']
            }
        }), 200

    except Exception as e:
        return jsonify({'message': f'Login failed: {str(e)}'}), 500


@auth_bp.route('/refresh', methods=['POST'])
@token_required
def refresh_token(payload):
    """
    Refresh authentication token
    Requires valid token in Authorization header
    """
    try:
        user_id = payload.get('user_id')
        
        # Find user by ID
        user = None
        for email, u in users_db.items():
            if u['id'] == user_id:
                user = u
                break

        if not user:
            return jsonify({'message': 'User not found'}), 404

        # Generate new token
        new_token = generate_token(user_id)

        return jsonify({
            'message': 'Token refreshed successfully',
            'token': new_token
        }), 200

    except Exception as e:
        return jsonify({'message': f'Token refresh failed: {str(e)}'}), 500


@auth_bp.route('/verify-email', methods=['POST'])
def verify_email():
    """
    Verify email with verification code
    Expected JSON:
    {
        "email": "john@example.com",
        "code": "123456"
    }
    """
    try:
        data = request.get_json()

        if not data or not all(k in data for k in ['email', 'code']):
            return jsonify({'message': 'Missing email or code'}), 400

        email = data.get('email', '').strip().lower()
        code = data.get('code', '')

        if email not in users_db:
            return jsonify({'message': 'User not found'}), 404

        # TODO: Implement actual email verification logic
        # For now, accept any 6-digit code
        if not code or len(code) != 6:
            return jsonify({'message': 'Invalid verification code'}), 400

        user = users_db[email]
        user['verified'] = True

        return jsonify({
            'message': 'Email verified successfully'
        }), 200

    except Exception as e:
        return jsonify({'message': f'Email verification failed: {str(e)}'}), 500


@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    """
    Request password reset
    Expected JSON:
    {
        "email": "john@example.com"
    }
    """
    try:
        data = request.get_json()

        if not data or 'email' not in data:
            return jsonify({'message': 'Email is required'}), 400

        email = data.get('email', '').strip().lower()

        if email not in users_db:
            # Don't reveal if email exists for security
            return jsonify({
                'message': 'If an account exists with this email, a reset link has been sent'
            }), 200

        # TODO: Send reset email with token
        # For now, just return success
        return jsonify({
            'message': 'Password reset email sent'
        }), 200

    except Exception as e:
        return jsonify({'message': f'Password reset request failed: {str(e)}'}), 500


@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    """
    Reset password with token
    Expected JSON:
    {
        "email": "john@example.com",
        "token": "reset_token",
        "newPassword": "NewPass123"
    }
    """
    try:
        data = request.get_json()

        if not data or not all(k in data for k in ['email', 'token', 'newPassword']):
            return jsonify({'message': 'Missing required fields'}), 400

        email = data.get('email', '').strip().lower()
        new_password = data.get('newPassword', '')

        if email not in users_db:
            return jsonify({'message': 'User not found'}), 404

        # TODO: Verify reset token
        is_valid, msg = validate_password(new_password)
        if not is_valid:
            return jsonify({'message': msg}), 400

        user = users_db[email]
        user['password'] = hash_password(new_password)

        return jsonify({
            'message': 'Password reset successfully'
        }), 200

    except Exception as e:
        return jsonify({'message': f'Password reset failed: {str(e)}'}), 500


@auth_bp.route('/logout', methods=['POST'])
@token_required
def logout(payload):
    """
    Logout user (token is invalidated on client side)
    """
    return jsonify({'message': 'Logged out successfully'}), 200


@auth_bp.route('/profile', methods=['GET'])
@token_required
def get_profile(payload):
    """
    Get current user profile
    """
    try:
        user_id = payload.get('user_id')
        
        # Find user by ID
        user = None
        for email, u in users_db.items():
            if u['id'] == user_id:
                user = u
                break

        if not user:
            return jsonify({'message': 'User not found'}), 404

        return jsonify({
            'user': {
                'id': user['id'],
                'name': user['fullName'],
                'email': user['email'],
                'address': user['address'],
                'verified': user['verified']
            }
        }), 200

    except Exception as e:
        return jsonify({'message': f'Failed to get profile: {str(e)}'}), 500
