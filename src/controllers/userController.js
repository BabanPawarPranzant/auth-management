import * as UserService from "../services/userService.js";
import { sendEmail, verifySmtpConnection } from "../utils/mailer.js";

/**
 * ============================================================================
 * USER CONTROLLER - Handles HTTP requests for user authentication & management
 * ============================================================================
 */

/**
 * REGISTER USER ENDPOINT
 * Route: POST /api/users/register
 * Purpose: Create a new user account and send OTP via email
 */
export async function registerUser(req, res) {
  try {
    const result = await UserService.registerUserService(req.body);

    console.log("DB Result =", result);

    const data = result.register_user_with_email_otp; 
    console.log("Extracted Data =", data);

    const otp = data.otp;
    console.log("OTP =", otp);

    const sendResult = await sendEmail(
      req.body.email,
      "Your Email Verification OTP",
      `Your OTP is: ${otp}`
    );
    console.log('registerUser: sendEmail returned:', sendResult);

    res.json(data);

  } catch (error) {
    console.error("Register Error:", error);
    const message = process.env.NODE_ENV === "production" ? "Registration failed" : error.message || "Registration failed";
    res.status(500).json({ success: false, message });
  }
}

/**
 * VERIFY EMAIL OTP ENDPOINT
 * Route: POST /api/users/verify-email-otp
 * Purpose: Verify user's email using OTP (required before login)
 * Accepts both userId/user_id and otp/OTP/code field names for flexibility
 */
export async function verifyEmailOtp(req, res) {
  try {
    // ✅ Accept userId (camelCase), user_id (snake_case), or email as identifier
    const identifier = req.body.userId ?? req.body.user_id ?? req.body.email;
    const otp = req.body.otp ?? req.body.OTP ?? req.body.code;
    if (!identifier || otp === undefined || otp === null) {
      return res.status(400).json({ success: false, message: "userId (or user_id or email) and otp are required" });
    }

    const result = await UserService.verifyEmailOtpService(identifier, otp);
    // If service returned an object with success:false, forward appropriate status
    if (result?.success === false) return res.status(400).json(result);
    return res.json(result);
  } catch (error) {
    console.error(error);
    const message = process.env.NODE_ENV === "production" ? "Server error" : error.message || "Server error";
    res.status(500).json({ success: false, message });
  }
}

/**
 * RESEND OTP ENDPOINT
 * Route: POST /api/users/resend-otp
 * Purpose: Generate and send a fresh OTP to user's email (when previous OTP expired)
 * Security: Returns generic message to prevent email enumeration
 */
export async function resendEmailOtp(req, res) {
  try {
    const { email } = req.body ?? {};
    // ✅ Validate email is provided
    if (!email) {
      return res.status(400).json({ success: false, message: "email is required" });
    }
    // 🔄 Call service to generate new OTP and send email
    const result = await UserService.resendEmailOtpService(email);
    if (result?.success === false) {
      return res.status(400).json(result);
    }
    return res.json({ success: true, message: "OTP sent if account exists" });
  } catch (error) {
    console.error("Resend OTP error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

/**
 * LOGIN USER ENDPOINT
 * Route: POST /api/users/login
 * Purpose: Authenticate user and create session
 * Returns 401 if email verification is required before login
 */
export async function loginUser(req, res) {
  try {
    // Only require login and password in the request body
    const { login, password, deviceName, deviceFingerprint } = req.body ?? {};
    if (!login || !password) {
      return res.status(400).json({ success: false, message: 'login and password are required' });
    }

    // Optional: pick up userAgent from header if not provided in body
    const userAgent = req.headers['user-agent'] || req.body?.userAgent || null;
    // Express sets req.ip (may be string like ::1); prefer explicit body ipAddress if present
    const ipAddress = req.ip || req.body?.ipAddress || null;

    const result = await UserService.loginUserService({ login, password, userAgent, ipAddress, deviceName, deviceFingerprint });
    console.log("Login result:", result);

    // If DB returned verify_email_otp failure, user must verify email first
    // Allow bypass for development or testing by setting ALLOW_UNVERIFIED_LOGIN=true in .env
    const allowUnverified = String(process.env.ALLOW_UNVERIFIED_LOGIN || '').toLowerCase() === 'true';
    if (result && result.verify_email_otp && result.verify_email_otp.success === false) {
      if (!allowUnverified) {
        return res.status(401).json(result.verify_email_otp); // Return 401 Unauthorized
      }
      console.warn('loginUser: Allowing login despite unverified email because ALLOW_UNVERIFIED_LOGIN is true');
    }

    return res.json(result); // ✅ Login successful
  } catch (error) {
    console.error(error);
    const message = process.env.NODE_ENV === "production" ? "Server error" : error.message || "Server error";
    res.status(500).json({ success: false, message });
  }
}

/**
 * FORGOT PASSWORD ENDPOINT
 * Route: POST /api/users/forgot-password
 * Purpose: Generate and send password reset OTP to email
 */
export async function forgotPassword(req, res) {
  try {
    const { email } = req.body ?? {};
    if (!email) return res.status(400).json({ success: false, message: "email is required" });

    const result = await UserService.forgotPasswordService(email);
    // Always return generic success message to avoid account enumeration
    return res.json(result);
  } catch (error) {
    console.error(error);
    const message = process.env.NODE_ENV === "production" ? "Server error" : error.message || "Server error";
    res.status(500).json({ success: false, message });
  }
}

/**
 * RESET PASSWORD ENDPOINT
 * Route: POST /api/users/reset-password
 * Purpose: Reset password using OTP sent to email
 */
export async function resetPassword(req, res) {
  try {
    // Accept multiple common field names for compatibility with callers
    const identifier = req.body.userId ?? req.body.user_id ?? req.body.email;
    const otp = req.body.otp ?? req.body.OTP ?? req.body.code;
    const newPassword = req.body.newPassword ?? req.body.new_password;

    // Validate inputs and return a clear 400 if missing
    if (!identifier || otp === undefined || otp === null || !newPassword) {
      return res.status(400).json({ success: false, message: "userId (or user_id or email), otp, and newPassword are required" });
    }

    const result = await UserService.resetPasswordService(identifier, otp, newPassword);
    res.json(result);
  } catch (error) {
    console.error(error);
    const message = process.env.NODE_ENV === "production" ? "Server error" : error.message || "Server error";
    res.status(500).json({ success: false, message });
  }
}

/**
 * GET SIDE MENU ENDPOINT
 * Route: GET /api/users/sidemenu/:roleId
 * Purpose: Fetch menu items based on user role
 */
export async function getSideMenu(req, res) {
  try {
    const roleId = req.params.roleId;
    const result = await UserService.getSideMenuService(roleId);
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

/**
 * TEST SEND OTP ENDPOINT (dev only)
 * Route: POST /api/users/test-send-otp
 * Purpose: Send a test OTP to an email to verify SMTP configuration
 */
export async function testSendOtp(req, res) {
  try {
    const { email } = req.body ?? {};
    if (!email) return res.status(400).json({ success: false, message: 'email is required' });

    // generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const sendResult = await sendEmail(
      email,
      'Test OTP',
      `Your test OTP is: ${otp}`
    );

    console.log(`testSendOtp: sendResult=`, sendResult);

    if (!sendResult?.ok) return res.status(500).json({ success: false, message: 'Failed to send test email (check SMTP settings)', error: sendResult?.error });

    // In development return the OTP so you can use it quickly; in production do not return the OTP
    if (process.env.NODE_ENV === 'production') {
      return res.json({ success: true, message: 'Test OTP sent' });
    }

    // mailer returns { ok: true, result }
    return res.json({ success: true, message: 'Test OTP sent', otp, messageId: sendResult.result?.messageId });
  } catch (err) {
    console.error('testSendOtp error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

/**
 * TEST SMTP CONNECTIVITY
 * Route: POST /api/users/test-smtp
 */
export async function testSmtp(req, res) {
  try {
    const result = await verifySmtpConnection();
    if (result?.ok) return res.json({ success: true, message: result.message });
    return res.status(500).json({ success: false, message: result.message });
  } catch (err) {
    console.error('testSmtp error:', err);
    return res.status(500).json({ success: false, message: 'SMTP check failed' });
  }
}
