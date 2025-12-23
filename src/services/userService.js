
/**
 * ================================================
 * USER SERVICE  (FINAL + CLEAN + STABLE)
 * ================================================
 */
import jwt from "jsonwebtoken";
import * as UserModel from "../models/userModel.js";
import { randomBytes } from "crypto";
import { pool } from "../config/db.js";
import { sendEmail } from "../utils/mailer.js";


// =====================================================
// REGISTER USER
// =====================================================
export async function registerUserService(data) {
  const result = await UserModel.registerUser(data);
  const response = result.rows[0]?.register_user_with_email_otp;

  if (response?.otp) {
    await sendEmail(
      data.email,
      "Verify Your Email - OTP (Valid for 10 Minutes)",
      `
Dear User,

Thank you for registering with us.

Your email verification OTP is:

👉 OTP: ${response.otp}

This OTP is valid for only 10 minutes.
Do not share this OTP with anyone for security reasons.

Best Regards,
Security Team
      `
    );
  }

  delete response?.otp;
  return response;
}

// =====================================================
// VERIFY EMAIL OTP (EMAIL BASED)
// =====================================================
export async function verifyEmailOtpService(email, otp) {
  const result = await UserModel.verifyEmailOtpByEmail(email, otp);
  const row = result.rows[0];

  if (!row || row.success === false) {
    return { success: false, message: "Invalid or expired OTP" };
  }

  return { success: true, message: "Email verified successfully" };
}

// =====================================================
// RESEND EMAIL OTP
// =====================================================
export async function resendEmailOtpService(email) {
  const result = await UserModel.resendEmailOtp(email);
  const data = result.rows[0]?.resend_email_otp;

  if (data?.otp) {
    await sendEmail(
      email,
      "Resend Email Verification OTP (Valid for 10 Minutes)",
      `
Dear User,

Your new email verification OTP is:

👉 OTP: ${data.otp}

This OTP is valid for only 10 minutes.
If you did not request this, please ignore this email.

Best Regards,
Security Team
      `
    );
  }

  return { success: true, message: "OTP sent if account exists" };
}

/* ---------------- LOGIN + SESSION ---------------- */
export async function loginUserService({
  login,
  password,
  userAgent = null,
  ipAddress = null,
  deviceName = null,
  deviceFingerprint = null
}) {
  try {
    const result = await UserModel.loginUser(login, password);
    const data = result.rows[0]?.login_user;

    if (!data) return { success: false, message: "Unexpected DB response" };
    if (data.success === false) return data;

    const token = jwt.sign(
      {
        sub: String(data.user_id),
        email: data.email,
        username: data.username
      },
      process.env.JWT_SECRET || "super_secret_key",
      { expiresIn: "1h" }
    );

    const sessionToken = randomBytes(32).toString("hex");

    const session = await pool.query(
      `INSERT INTO user_sessions(
        user_id,
        token_hash,
        user_agent,
        ip_address,
        device_name,
        device_fingerprint,
        expires_at
      )
      VALUES($1,$2,$3,$4,$5,$6,
      CURRENT_TIMESTAMP + INTERVAL '7 days')
      RETURNING session_id`,
      [
        data.user_id,
        sessionToken,
        userAgent,
        ipAddress,
        deviceName || null,
        deviceFingerprint || null
      ]
    );

    return {
      success: true,
      message: "Login successful",
      user_id: data.user_id,
      token,
      session_token: sessionToken,
      session_id: session.rows[0].session_id
    };

  } catch (err) {
    console.error("loginUserService error:", err);
    return { success: false, message: "Server error" };
  }
}

/* ---------------- REFRESH SESSION ---------------- */
export async function refreshSessionTokenService(oldToken, userAgent, ipAddress) {
  const result = await UserModel.refreshSessionToken(oldToken, userAgent, ipAddress);
  return result.rows[0];
}

/* ---------------- LOGOUT SESSION ---------------- */
export async function logoutSessionService(sessionToken) {
  const result = await UserModel.logoutSession(sessionToken);
  return result.rows[0];
}


// ===============================
// FORGOT PASSWORD
// ===============================
export async function forgotPasswordService(email) {
  try {
    const result = await UserModel.forgotPassword(email);
    const data = result.rows[0]?.forgot_password_send_otp;

    if (!data) return { success: false, message: "Unexpected DB response" };

    if (data.otp) {
      await sendEmail(
        email,
        "Password Reset OTP (Valid for 10 Minutes)",
        `
Dear User,

You requested to reset your password.

Your password reset OTP is:

👉 OTP: ${data.otp}

This OTP is valid for only 10 minutes.
Do not share this OTP with anyone.

If you didn't request this, simply ignore this email.

Best Regards,
Security Team
        `
      );
    }

    delete data.otp;
    return data;
  } catch (err) {
    console.error("forgotPasswordService error:", err);
    return { success: false, message: "Server error" };
  }
}

// =====================================================
// RESET PASSWORD
// =====================================================
export async function resetPasswordService(email, otp, newPassword) {
  try {
    const result = await UserModel.resetPasswordByEmail(
      email,
      String(otp).trim(),
      newPassword
    );

    console.log("RESET PASSWORD DB RAW:", result.rows[0]);

    const data =
      result.rows[0]?.reset_password_with_email_otp ||
      result.rows[0];

    if (!data || data.success === false) {
      return { success: false, message: "OTP expired or invalid" };
    }

    return { success: true, message: "Password reset successful" };
  } catch (err) {
    console.error("resetPasswordService error:", err);
    return { success: false, message: "Server error" };
  }
}

// =====================================================
// SIDE MENU
// =====================================================
export async function getSideMenuService(roleId) {
  const result = await UserModel.getSideMenu(roleId);
  return result.rows;
}

// =====================================================
// USER DEVICES
// =====================================================
export async function getUserDevicesService(userId) {
  const result = await UserModel.getUserDevices(userId);
  return result.rows;
}
