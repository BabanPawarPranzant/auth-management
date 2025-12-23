// //src/controllers/userController.js
// import * as UserService from "../services/userService.js";
// import { sendEmail, verifySmtpConnection } from "../utils/mailer.js";

// /**
//  * ============================================================================
//  * USER CONTROLLER - Handles HTTP requests for user authentication & management
//  * ============================================================================
//  */

// /**
//  * REGISTER USER ENDPOINT
//  * Route: POST /api/users/register
//  * Purpose: Create a new user account and send OTP via email
//  */
// export async function registerUser(req, res) {
//   try {
//     const { password, confirmPassword } = req.body ?? {};

//     if (!password || !confirmPassword) {
//       return res.status(400).json({
//         success: false,
//         message: "password and confirmPassword are required"
//       });
//     }

//     if (password !== confirmPassword) {
//       return res.status(400).json({
//         success: false,
//         message: "Password and confirmPassword do not match"
//       });
//     }

//     // ✅ Service already returns final object
//     const data = await UserService.registerUserService(req.body);

//     console.log("Register Response =", data);

//     // Safety check
//     if (!data || data.success === false) {
//       return res.status(400).json(data);
//     }

//     return res.json(data);

//   } catch (error) {
//     console.error("Register Error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Registration failed"
//     });
//   }
// }

// /**
//  * VERIFY EMAIL OTP ENDPOINT
//  * Route: POST /api/users/verify-email-otp
//  * Purpose: Verify user's email using OTP (required before login)
//  * Accepts both userId/user_id and otp/OTP/code field names for flexibility
//  */
// export async function verifyEmailOtp(req, res) {
//   try {
//     // ✅ Accept userId (camelCase), user_id (snake_case), or email as identifier
//     const identifier = req.body.userId ?? req.body.user_id ?? req.body.email;
//     const otp = req.body.otp ?? req.body.OTP ?? req.body.code;
//     if (!identifier || otp === undefined || otp === null) {
//       return res.status(400).json({ success: false, message: "userId (or user_id or email) and otp are required" });
//     }

//     const result = await UserService.verifyEmailOtpService(identifier, otp);
//     // If service returned an object with success:false, forward appropriate status
//     if (result?.success === false) return res.status(400).json(result);
//     return res.json(result);
//   } catch (error) {
//     console.error(error);
//     const message = process.env.NODE_ENV === "production" ? "Server error" : error.message || "Server error";
//     res.status(500).json({ success: false, message });
//   }
// }

// /**
//  * RESEND OTP ENDPOINT
//  * Route: POST /api/users/resend-otp
//  * Purpose: Generate and send a fresh OTP to user's email (when previous OTP expired)
//  * Security: Returns generic message to prevent email enumeration
//  */
// export async function resendEmailOtp(req, res) {
//   try {
//     const { email } = req.body ?? {};
//     // ✅ Validate email is provided
//     if (!email) {
//       return res.status(400).json({ success: false, message: "email is required" });
//     }
//     // 🔄 Call service to generate new OTP and send email
//     const result = await UserService.resendEmailOtpService(email);
//     if (result?.success === false) {
//       return res.status(400).json(result);
//     }
//     return res.json({ success: true, message: "OTP sent if account exists" });
//   } catch (error) {
//     console.error("Resend OTP error:", error);
//     return res.status(500).json({ success: false, message: "Server error" });
//   }
// }




// /* ---------- LOGIN ---------- */
// export async function loginUser(req, res) {
//   try {
//     const { login, password, deviceName, deviceFingerprint } = req.body;

//     if (!login || !password) {
//       return res.status(400).json({ success: false, message: "login and password are required" });
//     }

//     const userAgent = req.headers["user-agent"] || null;
//     const ipAddress = req.ip || null;

//     const result = await UserService.loginUserService({
//       login,
//       password,
//       userAgent,
//       ipAddress,
//       deviceName,
//       deviceFingerprint
//     });

//     if (!result.success) return res.status(401).json(result);

//     res.json(result);

//   } catch (err) {
//     console.error("loginUser error:", err);
//     res.status(500).json({ success: false, message: "Server error" });
//   }
// }

// export async function refreshSession(req, res) {
//   try {
//     const oldToken = req.body.session_token;

//     if (!oldToken) {
//       return res.status(400).json({
//         success: false,
//         message: "session_token is required",
//       });
//     }

//     const userAgent = req.headers["user-agent"] || null;
//     const ipAddress = req.ip || null;

//     const result = await UserService.refreshSessionTokenService(
//       oldToken,
//       userAgent,
//       ipAddress
//     );

//     console.log("REFRESH RESULT ===>", result);

//     // 👇 THIS IS THE MAIN FIX
//     const data = result.refresh_session_token || result;

//     if (!data || data.success === false) {
//       return res.status(401).json({
//         success: false,
//         message: data?.message || "Invalid or expired session_token",
//       });
//     }

//     return res.json({
//       success: true,
//       message: data.message || "Session refreshed successfully",
//       user_id: data.user_id,
//       session_id: data.session_id,
//       session_token: data.session_token
//     });

//   } catch (err) {
//     console.error("refreshSession error:", err);
//     return res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// }


// /* ---------- LOGOUT ---------- */

// export async function logoutSession(req, res) {
//   try {
//     console.log("REQ BODY ===>", req.body);

//     const sessionToken =
//       req.body?.session_token ||
//       req.body?.refresh_token ||
//       req.body?.token;

//     if (!sessionToken) {
//       return res.status(400).json({
//         success: false,
//         message: "session_token is required",
//       });
//     }

//     const result = await UserService.logoutSessionService(sessionToken);

//     console.log("LOGOUT RESULT ===>", result);

//     const data = result.logout_session || result;

//     if (!data || data.success === false) {
//       return res.status(400).json({
//         success: false,
//         message: data?.message || "Failed to logout",
//       });
//     }

//     return res.json({
//       success: true,
//       message: data.message || "Logout successful"
//     });

//   } catch (err) {
//     console.error("logoutSession error:", err);
//     return res.status(500).json({
//       success: false,
//       message: "Server error"
//     });
//   }
// }



// /**
//  * FORGOT PASSWORD ENDPOINT
//  * Route: POST /api/users/forgot-password
//  * Purpose: Generate and send password reset OTP to email
//  */
// export async function forgotPassword(req, res) {
//   try {
//     const { email } = req.body ?? {};
//     if (!email) {
//       return res.status(400).json({ success: false, message: "email is required" });
//     }

//     const result = await UserService.forgotPasswordService(email);
//     return res.json(result);
//   } catch (error) {
//     console.error("Forgot password error:", error);
//     res.status(500).json({ success: false, message: "Server error" });
//   }
// }


// /**
//  * RESET PASSWORD ENDPOINT
//  * Route: POST /api/users/reset-password
//  * Purpose: Reset password using OTP sent to email
//  */
// export async function resetPassword(req, res) {
//   try {
//     // Accept multiple common field names for compatibility with callers
//     const identifier = req.body.userId ?? req.body.user_id ?? req.body.email;
//     const otp = req.body.otp ?? req.body.OTP ?? req.body.code;
//     const newPassword = req.body.newPassword ?? req.body.new_password;

//     // Validate inputs and return a clear 400 if missing
//     if (!identifier || otp === undefined || otp === null || !newPassword) {
//       return res.status(400).json({ success: false, message: "userId (or user_id or email), otp, and newPassword are required" });
//     }

//     const result = await UserService.resetPasswordService(identifier, otp, newPassword);
//     res.json(result);
//   } catch (error) {
//     console.error(error);
//     const message = process.env.NODE_ENV === "production" ? "Server error" : error.message || "Server error";
//     res.status(500).json({ success: false, message });
//   }
// }

// /**
//  * GET SIDE MENU ENDPOINT
//  * Route: GET /api/users/sidemenu/:roleId
//  * Purpose: Fetch menu items based on user role
//  */
// export async function getSideMenu(req, res) {
//   try {
//     const roleId = req.params.roleId;
//     const result = await UserService.getSideMenuService(roleId);
//     res.json(result);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ success: false, message: "Server error" });
//   }
// }

// /**
//  * TEST SEND OTP ENDPOINT (dev only)
//  * Route: POST /api/users/test-send-otp
//  * Purpose: Send a test OTP to an email to verify SMTP configuration
//  */
// export async function testSendOtp(req, res) {
//   try {
//     const { email } = req.body ?? {};
//     if (!email) return res.status(400).json({ success: false, message: 'email is required' });

//     // generate a 6-digit OTP
//     const otp = Math.floor(100000 + Math.random() * 900000).toString();

//     const sendResult = await sendEmail(
//       email,
//       'Test OTP',
//       `Your test OTP is: ${otp}`
//     );
//     // mailer returns { ok: true, result }
//     if (!sendResult?.ok) return res.status(500).json({ success: false, message: 'Failed to send test email (check SMTP settings)', error: sendResult?.error });
//     if (process.env.NODE_ENV === 'production') {
//       return res.json({ success: true, message: 'Test OTP sent' });
//     }
//     return res.json({ success: true, message: 'Test OTP sent', otp, messageId: sendResult.result?.messageId });
//   } catch (err) {
//     console.error('testSendOtp error:', err);
//     return res.status(500).json({ success: false, message: 'Server error' });
//   }
// }

// /**
//  * TEST SMTP CONNECTIVITY
//  * Route: POST /api/users/test-smtp
//  */
// export async function testSmtp(req, res) {
//   try {
//     const result = await verifySmtpConnection();
//     if (result?.ok) return res.json({ success: true, message: result.message });
//     return res.status(500).json({ success: false, message: result.message });
//   } catch (err) {
//     console.error('testSmtp error:', err);
//     return res.status(500).json({ success: false, message: 'SMTP check failed' });
//   }
// }




// /**
//  * Refresh Session Token
//  * Replaces expired/near-expired session with new token
//  */
// export async function refreshSessionToken(req, res) {
//   try {
//     // Refresh token from body
//     const oldToken = req.body.refresh_token || req.body.session_token;

//     if (!oldToken) {
//       return res.status(400).json({
//         success: false,
//         message: "Refresh token is required",
//       });
//     }

//     // User agent
//     const userAgent = req.headers["user-agent"] || "unknown";

//     // Get IP safely
//     const ipAddress =
//       req.headers["x-forwarded-for"]?.split(",")[0] ||
//       req.socket?.remoteAddress ||
//       req.ip ||
//       null;

//     // Call service
//     const result = await UserService.refreshSessionTokenService(
//       oldToken,
//       userAgent,
//       ipAddress
//     );

//     // DB returns JSON already → so result = row json
//     if (!result || result.success === false) {
//       return res.status(401).json({
//         success: false,
//         message: result?.message || "Invalid or expired refresh token",
//       });
//     }

//     // SUCCESS
//     return res.json({
//       success: true,
//       message: result.message || "Session refreshed successfully",
//       user_id: result.user_id,
//       session_id: result.session_id,
//       session_token: result.session_token,
//     });

//   } catch (err) {
//     console.error("refreshSessionToken error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// }



//src/controllers/userController.js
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
    const { password, confirmPassword } = req.body ?? {};

    if (!password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "password and confirmPassword are required"
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password and confirmPassword do not match"
      });
    }

    const data = await UserService.registerUserService(req.body);
    console.log("Register Response =", data);

    if (!data || data.success === false) {
      return res.status(400).json(data);
    }

    return res.json(data);

  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
}

/**
 * VERIFY EMAIL OTP ENDPOINT
 */
export async function verifyEmailOtp(req, res) {
  try {
    const identifier = req.body.userId ?? req.body.user_id ?? req.body.email;
    const otp = req.body.otp ?? req.body.OTP ?? req.body.code;

    if (!identifier || otp === undefined || otp === null) {
      return res.status(400).json({ success: false, message: "userId (or user_id or email) and otp are required" });
    }

    const result = await UserService.verifyEmailOtpService(identifier, otp);
    if (result?.success === false) return res.status(400).json(result);
    return res.json(result);

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message || "Server error" });
  }
}

/**
 * RESEND OTP
 */
export async function resendEmailOtp(req, res) {
  try {
    const { email } = req.body ?? {};
    if (!email) return res.status(400).json({ success: false, message: "email is required" });

    const result = await UserService.resendEmailOtpService(email);
    if (result?.success === false) return res.status(400).json(result);

    return res.json({ success: true, message: "OTP sent if account exists" });

  } catch (error) {
    console.error("Resend OTP error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

/* ---------- LOGIN ---------- */
export async function loginUser(req, res) {
  try {
    const { login, password, deviceName, deviceFingerprint } = req.body;

    if (!login || !password) {
      return res.status(400).json({ success: false, message: "login and password are required" });
    }

    const userAgent = req.headers["user-agent"] || null;
    const ipAddress = req.ip || null;

    const result = await UserService.loginUserService({
      login,
      password,
      userAgent,
      ipAddress,
      deviceName,
      deviceFingerprint
    });

    if (!result.success) return res.status(401).json(result);

    res.json(result);

  } catch (err) {
    console.error("loginUser error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

/**
 * REFRESH SESSION
 */
export async function refreshSession(req, res) {
  try {
    const oldToken = req.body.session_token;

    if (!oldToken) {
      return res.status(400).json({
        success: false,
        message: "session_token is required",
      });
    }

    const userAgent = req.headers["user-agent"] || null;
    const ipAddress = req.ip || null;

    const result = await UserService.refreshSessionTokenService(
      oldToken,
      userAgent,
      ipAddress
    );

    console.log("REFRESH RESULT ===>", result);

    const data = result.refresh_session_token || result;

    if (!data || data.success === false) {
      return res.status(401).json({
        success: false,
        message: data?.message || "Invalid or expired session_token",
      });
    }

    return res.json({
      success: true,
      message: data.message || "Session refreshed successfully",
      user_id: data.user_id,
      session_id: data.session_id,
      session_token: data.session_token
    });

  } catch (err) {
    console.error("refreshSession error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

/* ---------- LOGOUT ---------- */
export async function logoutSession(req, res) {
  try {
    console.log("REQ BODY ===>", req.body);

    const sessionToken =
      req.body?.session_token ||
      req.body?.refresh_token ||
      req.body?.token;

    if (!sessionToken) {
      return res.status(400).json({
        success: false,
        message: "session_token is required",
      });
    }

    const result = await UserService.logoutSessionService(sessionToken);

    console.log("LOGOUT RESULT ===>", result);

    const data = result.logout_session || result;

    if (!data || data.success === false) {
      return res.status(400).json({
        success: false,
        message: data?.message || "Failed to logout",
      });
    }

    return res.json({
      success: true,
      message: data.message || "Logout successful"
    });

  } catch (err) {
    console.error("logoutSession error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
}

/**
 * FORGOT PASSWORD
 */
export async function forgotPassword(req, res) {
  try {
    const { email } = req.body ?? {};
    if (!email) {
      return res.status(400).json({ success: false, message: "email is required" });
    }

    const result = await UserService.forgotPasswordService(email);
    return res.json(result);
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

/**
 * RESET PASSWORD
 */
export async function resetPassword(req, res) {
  try {
    const identifier = req.body.userId ?? req.body.user_id ?? req.body.email;
    const otp = req.body.otp ?? req.body.OTP ?? req.body.code;
    const newPassword = req.body.newPassword ?? req.body.new_password;

    if (!identifier || otp === undefined || otp === null || !newPassword) {
      return res.status(400).json({ success: false, message: "userId (or user_id or email), otp, and newPassword are required" });
    }

    const result = await UserService.resetPasswordService(identifier, otp, newPassword);
    res.json(result);

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message || "Server error" });
  }
}

/**
 * SIDE MENU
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
 * SEND TEST OTP
 */
export async function testSendOtp(req, res) {
  try {
    const { email } = req.body ?? {};
    if (!email) return res.status(400).json({ success: false, message: 'email is required' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const sendResult = await sendEmail(email,'Test OTP',`Your test OTP is: ${otp}`);
    if (!sendResult?.ok) return res.status(500).json({ success: false, message: 'Failed to send test email', error: sendResult?.error });

    if (process.env.NODE_ENV === 'production')
      return res.json({ success: true, message: 'Test OTP sent' });

    return res.json({ success: true, message: 'Test OTP sent', otp, messageId: sendResult.result?.messageId });

  } catch (err) {
    console.error('testSendOtp error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

/**
 * SMTP TEST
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

/**
 * Refresh Session Token
 */
export async function refreshSessionToken(req, res) {
  try {
    const oldToken = req.body.refresh_token || req.body.session_token;

    if (!oldToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    const userAgent = req.headers["user-agent"] || "unknown";
    const ipAddress =
      req.headers["x-forwarded-for"]?.split(",")[0] ||
      req.socket?.remoteAddress ||
      req.ip ||
      null;

    const result = await UserService.refreshSessionTokenService(
      oldToken,
      userAgent,
      ipAddress
    );

    if (!result || result.success === false) {
      return res.status(401).json({
        success: false,
        message: result?.message || "Invalid or expired refresh token",
      });
    }

    return res.json({
      success: true,
      message: result.message || "Session refreshed successfully",
      user_id: result.user_id,
      session_id: result.session_id,
      session_token: result.session_token,
    });

  } catch (err) {
    console.error("refreshSessionToken error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}
