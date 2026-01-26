# Authentication API Documentation

## Overview
This document describes the authentication endpoints used by the SkyGuard DAO frontend for user login and registration.

## Base URL
```
http://localhost:5000/api
```

## Endpoints

### 1. Register User
**Endpoint:** `POST /auth/register`

**Description:** Create a new user account

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Password Requirements:**
- Minimum 8 characters
- At least one uppercase letter
- At least one digit
- Recommended: Special characters

**Success Response (201):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f9f3a"
  }
}
```

**Error Responses:**
- `400`: Missing required fields or invalid input
- `409`: Email already registered
- `500`: Server error

**Example Errors:**
```json
{
  "message": "Email already registered"
}
```

---

### 2. Login User
**Endpoint:** `POST /auth/login`

**Description:** Authenticate user and get authentication token

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Success Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f9f3a"
  }
}
```

**Error Responses:**
- `400`: Missing email or password
- `401`: Invalid email or password
- `500`: Server error

---

### 3. Refresh Token
**Endpoint:** `POST /auth/refresh`

**Description:** Generate a new authentication token using existing token

**Headers:**
```
Authorization: Bearer <existing_token>
```

**Success Response (200):**
```json
{
  "message": "Token refreshed successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `401`: Invalid or expired token
- `404`: User not found
- `500`: Server error

---

### 4. Verify Email
**Endpoint:** `POST /auth/verify-email`

**Description:** Verify user email with verification code

**Request Body:**
```json
{
  "email": "john@example.com",
  "code": "123456"
}
```

**Success Response (200):**
```json
{
  "message": "Email verified successfully"
}
```

**Error Responses:**
- `400`: Missing email/code or invalid code
- `404`: User not found
- `500`: Server error

---

### 5. Forgot Password
**Endpoint:** `POST /auth/forgot-password`

**Description:** Request password reset link (sends email)

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Success Response (200):**
```json
{
  "message": "If an account exists with this email, a reset link has been sent"
}
```

**Note:** Returns success regardless of whether email exists (security best practice)

---

### 6. Reset Password
**Endpoint:** `POST /auth/reset-password`

**Description:** Reset password using reset token

**Request Body:**
```json
{
  "email": "john@example.com",
  "token": "reset_token_from_email",
  "newPassword": "NewSecurePass123"
}
```

**Success Response (200):**
```json
{
  "message": "Password reset successfully"
}
```

**Error Responses:**
- `400`: Missing fields or invalid password
- `404`: User not found
- `500`: Server error

---

### 7. Get User Profile
**Endpoint:** `GET /auth/profile`

**Description:** Get current user profile information

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f9f3a",
    "verified": true
  }
}
```

**Error Responses:**
- `401`: Invalid or expired token
- `404`: User not found
- `500`: Server error

---

### 8. Logout
**Endpoint:** `POST /auth/logout`

**Description:** Logout user (token invalidation on client side)

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

## Authentication

All protected endpoints require the JWT token in the `Authorization` header:

```
Authorization: Bearer <token>
```

### Token Structure
- **Type:** JWT (JSON Web Token)
- **Algorithm:** HS256
- **Expiration:** 24 hours
- **Claims:**
  - `user_id`: User identifier
  - `exp`: Token expiration time

### Token Storage
The frontend automatically stores the token in `localStorage`:
- Key: `authToken`
- Key: `userAccount` (user profile)

### Token Refresh
When token is about to expire or returns 401, use the refresh endpoint to get a new token.

---

## Error Handling

### Common Error Codes

| Code | Meaning |
|------|---------|
| 400 | Bad Request - Invalid input or missing fields |
| 401 | Unauthorized - Invalid credentials or expired token |
| 404 | Not Found - User or resource not found |
| 409 | Conflict - Resource already exists (e.g., email) |
| 500 | Server Error - Internal server error |

### Error Response Format
```json
{
  "message": "Error description here"
}
```

---

## Frontend Integration

The `authService.js` handles all API calls:

```javascript
import authService from './services/authService';

// Login
const result = await authService.login(email, password);

// Register
const result = await authService.register({
  fullName, email, password, confirmPassword
});

// Get stored token
const token = authService.getToken();

// Check authentication status
const isAuth = authService.isAuthenticated();

// Logout
authService.logout();
```

---

## Security Considerations

1. **HTTPS Only:** Use HTTPS in production
2. **CORS:** Configure CORS properly on backend
3. **Password Requirements:** Enforce strong passwords
4. **Token Storage:** Store token securely (httpOnly cookies recommended)
5. **Rate Limiting:** Implement rate limiting on auth endpoints
6. **Input Validation:** All inputs validated on both client and server
7. **Password Hashing:** Use bcrypt in production (currently uses SHA256)

---

## Setup Instructions

### Backend Setup

1. Install JWT dependency:
```bash
pip install PyJWT
```

2. Import auth routes in `app.py`:
```python
from api.auth_routes import auth_bp
app.register_blueprint(auth_bp)
```

3. Set environment variables:
```bash
export SECRET_KEY="your-secure-secret-key"
export FLASK_ENV="production"
```

### Frontend Setup

1. Create `.env.local` from `.env.example`:
```bash
cp frontend/.env.example frontend/.env.local
```

2. Update API URL if needed:
```
VITE_API_URL=http://localhost:5000/api
```

3. The `authService` is automatically imported in Login/Register components

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

### Get Profile
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Future Enhancements

- [ ] OAuth2 integration (Google, GitHub)
- [ ] Two-factor authentication (2FA)
- [ ] Social login
- [ ] Biometric authentication
- [ ] Email verification with OTP
- [ ] Account recovery options
- [ ] Login history and device management
- [ ] Blockchain wallet integration
