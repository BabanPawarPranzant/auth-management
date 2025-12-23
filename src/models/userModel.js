// src/models/userModel.js
import { pool } from "../config/db.js";

/**
 * REGISTER USER + SEND EMAIL OTP
 * DB function: register_user_with_email_otp
 */
export async function registerUser({ username, email, password }) {
  return pool.query(
    "SELECT * FROM register_user_with_email_otp($1, $2, $3)",
    [username, email, password]
  );
}


/**
 * VERIFY EMAIL OTP (BY EMAIL)
 * DB function: verify_email_otp_by_email
 */
export async function verifyEmailOtpByEmail(email, otp) {
  return pool.query(
    "SELECT * FROM verify_email_otp_by_email($1, $2)",
    [email, String(otp).trim()]
  );
}

/**
 * RESEND EMAIL OTP
 * DB function: resend_email_otp
 */
export async function resendEmailOtp(email) {
  return pool.query(
    "SELECT * FROM resend_email_otp($1)",
    [email]
  );
}

/**
 * LOGIN USER
 * DB handles:
 * - password check
 * - email verified check
 * - account status
 * DB function: login_user
 */
// export async function loginUser(login, password) {
//   return pool.query(
//     "SELECT login_user($1, $2)",
//     [login, password]
//   );
// }


//----------new updated codebelow-----------

export async function loginUser(login, password) {
  return pool.query(
    "SELECT login_user($1, $2)",
    [login, password]
  );
}

export async function refreshSessionToken(oldToken, userAgent, ipAddress) {
  return pool.query(
    "SELECT refresh_session_token($1,$2,$3)",
    [oldToken, userAgent, ipAddress]
  );
}

// ⚠️ MATCHED WITH YOUR DB FUNCTION
export async function logoutSession(token) {
  return pool.query(
    "SELECT logout_session($1)",
    [token]
  );
}

/**
 * FORGOT PASSWORD (SEND OTP)
 * DB function: forgot_password_send_otp
 */
export async function forgotPassword(email) {
  return pool.query(
    "SELECT * FROM forgot_password_send_otp($1)",
    [email]
  );
}


/**
 * RESET PASSWORD USING EMAIL + OTP
 * DB function: reset_password_with_email_otp
 */
export async function resetPasswordByEmail(email, otp, newPassword) {
  return pool.query(
    "SELECT * FROM reset_password_with_email_otp($1, $2, $3)",
    [email, String(otp).trim(), newPassword]
  );
}


/**
 * RESET PASSWORD USING USER ID + OTP (OPTIONAL)
 * DB function: reset_password_with_otp
 */
export async function resetPassword(userId, otp, newPassword) {
  return pool.query(
    "SELECT * FROM reset_password_with_otp($1, $2, $3)",
    [userId, String(otp).trim(), newPassword]
  );
}


/**
 * GET SIDE MENU BY ROLE
 * DB function: get_sidemenu_by_role
 */
export async function getSideMenu(roleId) {
  return pool.query(
    "SELECT * FROM get_sidemenu_by_role($1)",
    [roleId]
  );
}

/**
 * GET USER DEVICES
 * DB function: get_user_devices
 */
export async function getUserDevices(userId) {
  return pool.query(
    "SELECT * FROM get_user_devices($1)",
    [userId]
  );
}
