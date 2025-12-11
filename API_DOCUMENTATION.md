# Authentication API Documentation

**Base URL:** `http://localhost:5000/api/users`  
**Content-Type:** `application/json`
==============================================================================

//This is endpoint Api for frontend .....
POST   http://localhost:5000/api/users/register
POST   http://localhost:5000/api/users/verify-email-otp
POST   http://localhost:5000/api/users/resend-otp
POST   http://localhost:5000/api/users/login
POST   http://localhost:5000/api/users/forgot-password
POST   http://localhost:5000/api/users/reset-password
POST   http://localhost:5000/api/users/logout
GET    http://localhost:5000/api/users/sidemenu/:roleId

========================================================================================
//api for development testing

POST   http://localhost:5000/api/users/test-smtp
POST   http://localhost:5000/api/users/test-send-otp


---

## 📋 Table of Contents
1. [Registration](#registration)
2. [Email Verification](#email-verification)
3. [Login](#login)
4. [Logout](#logout)
5. [Forgot Password](#forgot-password)
6. [Reset Password](#reset-password)
7. [Resend OTP](#resend-otp)
8. [Session Token Refresh](#session-token-refresh)
9. [Get User Devices](#get-user-devices)
10. [Get Side Menu](#get-side-menu)

---

## 🔐 Authentication Endpoints

### 1. Registration

**Endpoint:** `POST /api/users/register`

**Description:** Create a new user account and send OTP via email

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
**Accepted identifier fields:** `userId` (camelCase), `user_id` (snake_case), or `email` (for convenience)
  "password": "SecurePassword123!"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "user_id": 1,
  "otp": "123456",
  "message": "Registration successful. Verify your email using OTP."
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Registration failed"
}
```

**Notes:**
- OTP is sent to the provided email address
- User must verify email before login
- Password should be strong (min 8 chars recommended)


**Description:** Verify user's email using the OTP sent during registration

**Headers:**
```
Content-Type: application/json
```

**Request Body (Option 1 - camelCase):**
```json
{
  "userId": 1,
  "otp": "123456"
}
```

**Request Body (Option 2 - snake_case):**
```json
{
  "user_id": 1,
  "otp": "123456"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Email verified successfully",
  "email_verified": true
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid OTP or user"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "userId (or user_id) and otp are required"
}
```

**Notes:**
- OTP expires after a certain period
- User cannot login until email is verified
- Accepts both `userId` and `user_id` field names
- Accepts `otp`, `OTP`, or `code` field names

---

### 3. Login

**Endpoint:** `POST /api/users/login`

**Description:** Authenticate user and create session with device tracking

**Headers:**
```
Content-Type: application/json
```

**Request Body (Minimal):**
```json
{
  "login": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Notes:**
- Only `login` and `password` are required. The server will accept requests with just these two fields.
- Optional device/context fields (`userAgent`, `ipAddress`, `deviceName`, `deviceFingerprint`) may be provided to improve security/audit logging, but they are not required. If `userAgent` is not present in the body, the server will read the `User-Agent` header automatically; if `ipAddress` is not provided it will use `req.ip`.
**Request Body (Full - Recommended):**
```json
{
  "login": "john@example.com",
  "password": "SecurePassword123!",
  "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
  "ipAddress": "192.168.1.100",
  "deviceName": "MacBook Pro",
  "deviceFingerprint": "abc123def456"
}
```

**Success Response (200):**
```json
{
  "session_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user_id": 1,
  "email": "john@example.com",
  "role": "user"
}
```

**Error Response (401 - Email Not Verified):**
```json
{
  "success": false,
  "message": "OTP expired or not found"
}
```

**Error Response (401 - Wrong Credentials):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

**Notes:**
- `login` can be either username or email
- Device info is optional but recommended for security tracking
- Returns 401 if email not verified
- Session token should be stored in localStorage/sessionStorage
- Pass session_token in header for authenticated requests: `Authorization: Bearer {token}`

---

### 4. Logout

**Endpoint:** `POST /api/users/logout`

**Description:** Invalidate user's session token

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {session_token}
```

**Request Body:**
```json
{
  "sessionToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Server error"
}
```

**Notes:**
- Invalidates the session token
- User must login again after logout
- Clear session_token from client storage

---

### 5. Forgot Password

**Endpoint:** `POST /api/users/forgot-password`

**Description:** Generate and send password reset OTP to email

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Password reset OTP sent to email"
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Server error"
}
```

**Notes:**
- Sends OTP to user's registered email
- OTP is valid for limited time (set in DB)
- User receives email with reset instructions
- Generic message even if email not found (security)

---

### 6. Reset Password

**Endpoint:** `POST /api/users/reset-password`

**Description:** Reset password using OTP sent via forgot-password

**Headers:**
```
Content-Type: application/json
```

**Request Body (Option 1 - camelCase):**
```json
{
  "userId": 1,
  "otp": "123456",
  "newPassword": "NewSecurePassword123!"
}
```

**Request Body (Option 2 - snake_case):**
```json
{
  "user_id": 1,
  "otp": "123456",
  "newPassword": "NewSecurePassword123!"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "OTP expired or not found"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "userId (or user_id), otp, and newPassword are required"
}
```

**Notes:**
- OTP must be valid and not expired
- New password must be different from old password (DB validation)
- User can login with new password after reset
- Accepts both `userId` and `user_id` field names

---

### 7. Resend OTP

**Endpoint:** `POST /api/users/resend-otp`

**Description:** Generate and send fresh OTP when previous one expires

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "OTP sent if account exists"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "email is required"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Could not generate OTP"
}
```

**Notes:**
- New OTP overwrites previous OTP
- Email verification OTP OR password reset OTP (depends on DB context)
- Generic message to prevent email enumeration
- Subject to rate limiting (enforced in DB)

---

### 8. Session Token Refresh

**Endpoint:** `POST /api/users/refresh-token`

**Description:** Generate new session token to keep user logged in

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {old_session_token}
```

**Request Body:**
```json
{
  "oldToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
  "ipAddress": "192.168.1.100"
}
```

**Success Response (200):**
```json
{
  "session_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user_id": 1,
  "expires_in": 3600
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Server error"
}
```

**Notes:**
- Extends user session without requiring re-login
- Old token may be invalidated (DB dependent)
- Useful for keeping long-session users logged in
- Call before token expires for seamless experience

---

### 9. Get User Devices

**Endpoint:** `GET /api/users/devices`

**Description:** Fetch list of all devices where user is logged in

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {session_token}
```

**Query Parameters:**
```
GET /api/users/devices?userId=1
```

**Success Response (200):**
```json
[
  {
    "device_id": 1,
    "device_name": "MacBook Pro",
    "device_fingerprint": "abc123def456",
    "user_agent": "Mozilla/5.0...",
    "ip_address": "192.168.1.100",
    "last_active": "2024-12-05T10:30:00Z",
    "created_at": "2024-12-01T08:00:00Z"
  },
  {
    "device_id": 2,
    "device_name": "iPhone 14",
    "device_fingerprint": "xyz789abc123",
    "user_agent": "Mobile Safari...",
    "ip_address": "203.0.113.45",
    "last_active": "2024-12-04T15:20:00Z",
    "created_at": "2024-11-28T12:00:00Z"
  }
]
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Server error"
}
```

**Notes:**
- Requires authentication (session_token)
- Shows all active device sessions
- Useful for security: users can see and manage logged-in devices
- Can be extended to allow device logout/revocation

---

### 10. Get Side Menu

**Endpoint:** `GET /api/users/sidemenu/:roleId`

**Description:** Fetch menu items based on user role (for navigation)

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {session_token}
```

**URL Parameters:**
```
GET /api/users/sidemenu/1
```

**Success Response (200):**
```json
[
  {
    "menu_id": 1,
    "menu_name": "Dashboard",
    "menu_icon": "dashboard",
    "menu_url": "/dashboard",
    "menu_order": 1,
    "is_active": true
  },
  {
    "menu_id": 2,
    "menu_name": "Users",
    "menu_icon": "users",
    "menu_url": "/users",
    "menu_order": 2,
    "is_active": true,
    "submenu": [
      {
        "submenu_id": 1,
        "submenu_name": "Manage Users",
        "submenu_url": "/users/manage"
      }
    ]
  },
  {
    "menu_id": 3,
    "menu_name": "Settings",
    "menu_icon": "settings",
    "menu_url": "/settings",
    "menu_order": 3,
    "is_active": true
  }
]
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Server error"
}
```

**Notes:**
- Returns menu based on user role
- Requires authentication
- roleId determines which menu items are visible
- Use to dynamically build sidebar/navigation

---

## 🛠️ Common Use Cases

### Complete Registration Flow
```
1. POST /register (username, email, password)
   → Receive OTP via email
2. POST /verify-email-otp (userId, otp)
   → Email verified
3. POST /login (login, password, device info)
   → Receive session_token
4. GET /sidemenu/:roleId (with session_token)
   → Load navigation menu
```

### Forgot Password Flow
```
1. POST /forgot-password (email)
   → Receive OTP via email
2. POST /reset-password (user_id, otp, newPassword)
   → Password reset successful
3. POST /login (login, newPassword, device info)
   → Login with new password
```

### Session Management
```
1. POST /login → Get session_token
2. Use session_token for all authenticated requests
3. Before expiry → POST /refresh-token → Get new session_token
4. POST /logout → Invalidate token
```

### Device Security Check
```
1. POST /login (device info tracked)
   → Device logged
2. GET /devices (as authenticated user)
   → View all logged-in devices
3. Review for suspicious activity
```

---

## 📌 Request/Response Formats

### Standard Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Standard Error Response
```json
{
  "success": false,
  "message": "Error description"
}
```

### HTTP Status Codes
| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (auth required / invalid creds) |
| 500 | Server Error |

---

## 🔒 Security Best Practices

1. **Always use HTTPS** in production
2. **Store session_token securely** (localStorage/sessionStorage)
3. **Send session_token in Authorization header**: `Authorization: Bearer {token}`
4. **Never store passwords** in local storage
5. **Validate all inputs** on frontend before sending
6. **Handle OTP expiration** gracefully on frontend
7. **Implement rate limiting** on frontend (debounce/throttle)
8. **Monitor device logins** for security
9. **Clear session on logout** from all storage
10. **Use strong passwords** (min 8 chars, mixed case, numbers, symbols)

---

## 🧪 Testing with Postman

### Collection Steps:
1. Create new Request → POST `http://localhost:5000/api/users/register`
2. Add body with username, email, password
3. Copy user_id and otp from response
4. Create new Request → POST `/verify-email-otp`
5. Add `userId` (or `user_id` or `email`) and `otp` to body
6. Create new Request → POST `/login`
7. Add login and password to body
8. Copy session_token from response
9. Use token in Authorization header for other requests

---

## ⚠️ Error Handling Guide

### Registration Errors
- "Registration failed" → Check email/username uniqueness, password strength

### Verification Errors
- "Invalid OTP or user" → Check userId exists and OTP is correct
- "userId and otp are required" → Ensure identifier (`userId` / `user_id` / `email`) and `otp` are sent
 - You may use `email` instead of user id to verify via the email address

### Login Errors
- "OTP expired or not found" → User must verify email first, or resend OTP
- "Invalid credentials" → Wrong username/email or password

### Password Reset Errors
- "OTP expired or not found" → Request new OTP via forgot-password
- "newPassword required" → Ensure new password is provided

### Test SMTP
- `POST /api/users/test-send-otp` (dev only) — Body: `{ "email": "you@domain.com" }` — Sends a test OTP and returns the OTP in non-production for quick verification of SMTP settings.

### General Errors
- "Server error" → Non-production message, check backend logs for details

---

## 📞 Support

For API issues:
1. Check the error message
2. Verify request body format
3. Confirm Content-Type is `application/json`
4. Check server logs at `/logs` or terminal
5. Ensure database connection is active

---

**Last Updated:** December 5, 2025  
**API Version:** 1.0  
**Status:** ✅ Production Ready
