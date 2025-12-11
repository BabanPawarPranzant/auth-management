import { pool } from "../config/db.js";
import { sendEmail } from "../utils/mailer.js";

// Create new user and generate OTP via PostgreSQL function
export async function registerUser(data) {
  const { username, email, password } = data;

  // Call DB stored procedure to create user and generate OTP
  const result = await pool.query(
    "SELECT * FROM register_user_with_email_otp($1, $2, $3)",
    [username, email, password]
  );

  return result;
}

// Generate fresh OTP for existing user
export async function resendEmailOtp(email) {
  // Validate email is provided
  if (!email) throw new Error("Missing email");
  
  const query = `SELECT * FROM resend_email_otp($1)`;
  return pool.query(query, [email]);
}

// Check if provided OTP matches user's stored OTP
export async function verifyEmailOtp(userId, otp) {
  // Validate required parameters
  if (!userId || otp === undefined || otp === null) {
    throw new Error("Missing userId or otp");
  }
  
  // Normalize OTP: convert to string and trim whitespace
  const normalizedOtp = String(otp).trim();
  
  const query = `SELECT * FROM verify_email_otp($1, $2)`;
  return pool.query(query, [userId, normalizedOtp]);
}

// Authenticate user and create session with device tracking
export async function loginUser(login, password, userAgent, ipAddress, deviceName, deviceFingerprint) {
  // Normalize IP address: PostgreSQL inet type rejects empty string
  const ipParam = ipAddress && String(ipAddress).trim() !== "" ? String(ipAddress).trim() : null;
  const query = `SELECT * FROM login_user($1, $2, $3, $4, $5, $6)`;
  return pool.query(query, [login, password, userAgent, ipParam, deviceName, deviceFingerprint]);
}

// Generate OTP for password reset
export async function forgotPassword(email) {
  const query = `SELECT * FROM forgot_password($1)`;
  return pool.query(query, [email]);
}

// Validate OTP and update password by userId
export async function resetPassword(userId, otp, newPassword) {
  const query = `SELECT * FROM reset_password_with_otp($1, $2, $3)`;
  return pool.query(query, [userId, otp, newPassword]);
}

// Validate OTP and update password by email
export async function resetPasswordByEmail(email, otp, newPassword) {
  // Validate email is provided
  if (!email) throw new Error("Missing email");
  const query = `SELECT * FROM reset_password_with_email_otp($1, $2, $3)`;
  return pool.query(query, [email, otp, newPassword]);
}

// Find userId by email (fallback when DB SP missing)
export async function findUserIdByEmail(email) {
  // Validate email is provided
  if (!email) throw new Error("Missing email");

  // Try common query patterns
  const queries = [
    { q: 'SELECT user_id FROM users WHERE email = $1 LIMIT 1', col: 'user_id' },
    { q: 'SELECT id FROM users WHERE email = $1 LIMIT 1', col: 'id' },
    { q: 'SELECT * FROM users WHERE email = $1 LIMIT 1', col: null }
  ];

  for (const entry of queries) {
    try {
      const res = await pool.query(entry.q, [email]);
      if (res && res.rows && res.rows.length > 0) {
        const row = res.rows[0];
        // Check for specified column name
        if (entry.col && row[entry.col] !== undefined) {
          return { userId: row[entry.col] };
        }
        // Try common id column names
        if (row.user_id !== undefined) return { userId: row.user_id };
        if (row.id !== undefined) return { userId: row.id };
        // Use first numeric column as id
        const firstVal = Object.values(row)[0];
        if (typeof firstVal === 'number') return { userId: firstVal };
      }
    } catch (err) {
      // ignore and try next query
    }
  }

  return null;
}

// Get menu items for user role
export async function getSideMenu(roleId) {
  const query = `SELECT * FROM get_sidemenu_by_role($1)`;
  return pool.query(query, [roleId]);
}

// Get list of devices logged in for user
export async function getUserDevices(userId) {
  const query = `SELECT * FROM get_user_devices($1)`;
  return pool.query(query, [userId]);
}

// Refresh session token for extended login duration
export async function refreshSessionToken(oldToken, userAgent, ipAddress) {
  const ipParam = ipAddress && String(ipAddress).trim() !== "" ? String(ipAddress).trim() : null;
  const query = `SELECT * FROM refresh_session_token($1, $2, $3)`;
  return pool.query(query, [oldToken, userAgent, ipParam]);
}

// Invalidate session token
export async function logoutSession(sessionToken) {
  const query = `SELECT * FROM logout_session($1)`;
  return pool.query(query, [sessionToken]);
}

// Set user's password directly (used by fallback reset when DB SPs are missing)
export async function setPasswordByEmail(email, hashedPassword) {
  const query = `UPDATE users SET password = $1 WHERE email = $2 RETURNING *`;
  return pool.query(query, [hashedPassword, email]);
}