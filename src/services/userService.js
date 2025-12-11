// // import * as UserModel from "../models/userModel.js";
// // import { sendEmail } from "../utils/mailer.js";

// // // Create user in DB and send OTP email
// // export async function registerUserService(data) {
// //   const result = await UserModel.registerUser(data);
// //   const response = result.rows[0];

// //   // Send OTP email if registration successful
// //   if (response?.otp) {
// //     await sendEmail(
// //       data.email,
// //       "Your Email Verification OTP",
// //       `Your OTP is: ${response.otp}\nDo not share this with anyone.`
// //     );
// //   }

// //   return response;
// // }

// // // Validate user's OTP against database record
// // export async function verifyEmailOtpService(userId, otp) {
// //   const result = await UserModel.verifyEmailOtp(userId, otp);
// //   const row = result?.rows?.[0];
// //   // Return error if OTP doesn't match or user not found
// //   if (!row) {
// //     return { success: false, message: "Invalid OTP or user" };
// //   }
// //   return row;
// // }

// // // Generate fresh OTP and email to user
// // export async function resendEmailOtpService(email) {
// //   const result = await UserModel.resendEmailOtp(email);
// //   const row = result?.rows?.[0];
  
// //   // Send new OTP if DB generated one successfully
// //   if (row?.otp) {
// //     await sendEmail(
// //       email,
// //       "Your Email Verification OTP",
// //       `Your OTP is: ${row.otp}\nDo not share this with anyone.`
// //     );
// //   }
// //   return row || { success: false, message: "Could not generate OTP" };
// // }

// // // Authenticate user with credentials and device info
// // export async function loginUserService(loginData) {
// //   const { login, password, userAgent, ipAddress, deviceName, deviceFingerprint } = loginData;
// //   const result = await UserModel.loginUser(login, password, userAgent, ipAddress, deviceName, deviceFingerprint);
// //   return result.rows[0];
// // }

// // // Generate password reset OTP
// // export async function forgotPasswordService(email) {
// //   const result = await UserModel.forgotPassword(email);
// //   return result.rows[0];
// // }

// // // Reset password by userId or email with OTP verification
// // export async function resetPasswordService(userId, otp, newPassword) {
// //   // Detect if identifier is email (contains @) or userId
// //   if (userId && typeof userId === 'string' && userId.includes('@')) {
// //     try {
// //       const result = await UserModel.resetPasswordByEmail(userId, otp, newPassword);
// //       return result.rows[0];
// //     } catch (err) {
// //       // If DB SP doesn't exist, fallback to server-side flow
// //       const msg = String(err?.message || '').toLowerCase();
// //       if (msg.includes('does not exist') || msg.includes('function reset_password_with_email_otp')) {
// //         // Fallback: find user id by email, verify OTP, then reset by id
// //         const found = await UserModel.findUserIdByEmail(userId);
// //         if (!found) return { success: false, message: 'Email not found' };
// //         const id = found.userId;
// //         const verify = await verifyEmailOtpService(id, otp);
// //         if (verify?.success === false) return verify;
// //         const res = await UserModel.resetPassword(id, otp, newPassword);
// //         return res.rows[0];
// //       }
// //       throw err;
// //     }
// //   }

// //   // Use userId directly for reset
// //   const result = await UserModel.resetPassword(userId, otp, newPassword);
// //   return result.rows[0];
// // }

// // // Fetch menu items based on role
// // export async function getSideMenuService(roleId) {
// //   const result = await UserModel.getSideMenu(roleId);
// //   return result.rows;
// // }

// // // Get list of devices where user is logged in
// // export async function getUserDevicesService(userId) {
// //   const result = await UserModel.getUserDevices(userId);
// //   return result.rows;
// // }

// // // Generate new session token to keep user logged in
// // export async function refreshSessionTokenService(oldToken, userAgent, ipAddress) {
// //   const result = await UserModel.refreshSessionToken(oldToken, userAgent, ipAddress);
// //   return result.rows[0];
// // }

// // // Invalidate user's session token
// // export async function logoutSessionService(sessionToken) {
// //   const result = await UserModel.logoutSession(sessionToken);
// //   return result.rows[0];
// // }



// import * as UserModel from "../models/userModel.js";
// import { sendEmail } from "../utils/mailer.js";

// // Create user in DB and send OTP email
// export async function registerUserService(data) {
//   const result = await UserModel.registerUser(data);
//   const response = result.rows[0];

//   // Send OTP email if registration successful
//   if (response?.otp) {
//     await sendEmail(
//       data.email,
//       "Your Email Verification OTP",
//       `Your OTP is: ${response.otp}\nDo not share this with anyone.`
//     );
//   }

//   return response;
// }

// // Validate user's OTP against database record
// export async function verifyEmailOtpService(userId, otp) {
//   const result = await UserModel.verifyEmailOtp(userId, otp);
//   const row = result?.rows?.[0];
//   // Return error if OTP doesn't match or user not found
//   if (!row) {
//     return { success: false, message: "Invalid OTP or user" };
//   }
//   return row;
// }

// // Generate fresh OTP and email to user
// export async function resendEmailOtpService(email) {
//   const result = await UserModel.resendEmailOtp(email);
//   const row = result?.rows?.[0];
//   
//   // Send new OTP if DB generated one successfully
//   if (row?.otp) {
//     await sendEmail(
//       email,
//       "Your Email Verification OTP",
//       `Your OTP is: ${row.otp}\nDo not share this with anyone.`
//     );
//   }
//   return row || { success: false, message: "Could not generate OTP" };
// }

// // Authenticate user with credentials and device info
// export async function loginUserService(loginData) {
//   const { login, password, userAgent, ipAddress, deviceName, deviceFingerprint } = loginData;
//   const result = await UserModel.loginUser(login, password, userAgent, ipAddress, deviceName, deviceFingerprint);
//   return result.rows[0];
// }

// // Generate password reset OTP
// export async function forgotPasswordService(email) {
//   const result = await UserModel.forgotPassword(email);
//   const row = result.rows[0]; // Get the result from the DB (which should include the OTP)

//   // 💡 ADDED LOGIC: Send password reset OTP email
//   if (row?.otp) {
//     await sendEmail(
//       email,
//       "Your Password Reset OTP",
//       `Your OTP for password reset is: ${row.otp}\nThis code will expire shortly. Do not share this with anyone.`
//     );
//   }

//   return row;
// }

// // Reset password by userId or email with OTP verification
// export async function resetPasswordService(userId, otp, newPassword) {
//   // Detect if identifier is email (contains @) or userId
//   if (userId && typeof userId === 'string' && userId.includes('@')) {
//     try {
//       const result = await UserModel.resetPasswordByEmail(userId, otp, newPassword);
//       return result.rows[0];
//     } catch (err) {
//       // If DB SP doesn't exist, fallback to server-side flow
//       const msg = String(err?.message || '').toLowerCase();
//       if (msg.includes('does not exist') || msg.includes('function reset_password_with_email_otp')) {
//         // Fallback: find user id by email, verify OTP, then reset by id
//         const found = await UserModel.findUserIdByEmail(userId);
//         if (!found) return { success: false, message: 'Email not found' };
//         const id = found.userId;
//         const verify = await verifyEmailOtpService(id, otp);
//         if (verify?.success === false) return verify;
//         const res = await UserModel.resetPassword(id, otp, newPassword);
//         return res.rows[0];
//       }
//       throw err;
//     }
//   }

//   // Use userId directly for reset
//   const result = await UserModel.resetPassword(userId, otp, newPassword);
//   return result.rows[0];
// }

// // Fetch menu items based on role
// export async function getSideMenuService(roleId) {
//   const result = await UserModel.getSideMenu(roleId);
//   return result.rows;
// }

// // Get list of devices where user is logged in
// export async function getUserDevicesService(userId) {
//   const result = await UserModel.getUserDevices(userId);
//   return result.rows;
// }

// // Generate new session token to keep user logged in
// export async function refreshSessionTokenService(oldToken, userAgent, ipAddress) {
//   const result = await UserModel.refreshSessionToken(oldToken, userAgent, ipAddress);
//   return result.rows[0];
// }

// // Invalidate user's session token
// export async function logoutSessionService(sessionToken) {
//   const result = await UserModel.logoutSession(sessionToken);
//   return result.rows[0];
// }

import * as UserModel from "../models/userModel.js";
import { sendEmail } from "../utils/mailer.js";
import fs from 'fs';
import path from 'path';
import { setOtp, getOtp, deleteOtp } from "../utils/otpStore.js";
import crypto from "crypto";

function hashPassword(password) {
	// Use scrypt for a simple secure derivation and store as salt:hash
	const salt = crypto.randomBytes(16).toString('hex');
	const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
	return `${salt}:${derived}`;
}

// Create user in DB and send OTP email
export async function registerUserService(data) {
  const result = await UserModel.registerUser(data);
  const response = result.rows[0];

  // Send OTP email if registration successful
  if (response?.otp) {
    await sendEmail(
      data.email,
      "Your Email Verification OTP",
      `Your OTP is: ${response.otp}\nDo not share this with anyone.`
    );
  }

  return response;
}

// Validate user's OTP against database record
export async function verifyEmailOtpService(userId, otp) {
	// Accept either a numeric userId or an email identifier
	const identifier = userId;
	const normalizedOtp = otp !== undefined && otp !== null ? String(otp).trim() : otp;

	// If identifier looks like an email, resolve user id first
	let idToCheck = identifier;
	if (typeof identifier === 'string' && identifier.includes('@')) {
		const found = await UserModel.findUserIdByEmail(identifier);
		if (!found) return { success: false, message: 'Email not found' };
		idToCheck = found.userId;
	}

	const result = await UserModel.verifyEmailOtp(idToCheck, normalizedOtp);
	const row = result?.rows?.[0];

	// Return error if OTP doesn't match or user not found
	if (!row) {
		// Fallback: check in-memory OTP store if identifier is an email
		if (typeof identifier === 'string' && identifier.includes('@')) {
			const stored = getOtp(identifier);
			if (stored && String(stored) === String(normalizedOtp)) {
				// Delete used OTP
				deleteOtp(identifier);
				return { success: true, message: 'OTP verified (fallback)' };
			}
		}
		return { success: false, message: "Invalid OTP or user" };
	}
	return row;
}

// Generate fresh OTP and email to user
export async function resendEmailOtpService(email) {
	let result;
	try {
		result = await UserModel.resendEmailOtp(email);
	} catch (dbErr) {
		console.error('resendEmailOtpService: DB error calling resendEmailOtp:', dbErr);
		try {
			const p = require('path').resolve(process.cwd(), 'email-debug.log');
			require('fs').appendFileSync(p, `${new Date().toISOString()} RESEND-OTP DB ERROR ${JSON.stringify({ email, error: String(dbErr.message || dbErr) })}\n`);
		} catch (e) {
			console.error('Failed to write RESEND-OTP DB ERROR to email-debug.log:', e);
		}

		// Attempt fallback even if the DB error is generic (DB may be unreachable or SP missing)
		try {
			const found = await UserModel.findUserIdByEmail(email).catch((e) => {
				// If DB is not reachable for user lookup, log and return generic success to avoid revealing service outage
				try {
					const p = path.resolve(process.cwd(), 'email-debug.log');
					fs.appendFileSync(p, `${new Date().toISOString()} RESEND-OTP FIND-USER ERROR ${JSON.stringify({ email, error: String(e.message || e) })}\n`);
				} catch (ee) {
					console.error('Failed to write RESEND-OTP FIND-USER ERROR to email-debug.log:', ee);
				}
				return null;
			});

			if (!found) {
				// Do not reveal account existence nor internal error
				return { success: true, message: "OTP sent if account exists" };
			}

			const otp = String(Math.floor(100000 + Math.random() * 900000));
			setOtp(email, otp, 10 * 60 * 1000); // 10 minutes

			const sendResult = await sendEmail(
				email,
				"Your Email Verification OTP",
				`Your OTP is: ${otp}\nDo not share this with anyone.`
			);

			if (sendResult?.ok) {
				try {
					const p = path.resolve(process.cwd(), 'email-debug.log');
					const payload = { to: email };
					if (process.env.NODE_ENV !== 'production') payload.otp = otp;
					fs.appendFileSync(p, `${new Date().toISOString()} RESEND-OTP FALLBACK SEND OK ${JSON.stringify(payload)}\n`);
				} catch (e) {
					console.error('Failed to write RESEND-OTP FALLBACK entry to email-debug.log:', e);
				}
				return { success: true, message: "OTP sent if account exists" };
			} else {
				return { success: false, message: "Could not send OTP" };
			}
		} catch (fallbackErr) {
			console.error('resendEmailOtpService: fallback error:', fallbackErr);
			return { success: true, message: "OTP sent if account exists" };
		}
	}

	const row = result?.rows?.[0];
	// Send new OTP if DB generated one successfully, but do NOT return the OTP in the response
	try {
		console.log("resendEmailOtpService: DB row returned:", process.env.NODE_ENV === 'production' ? '[hidden]' : row);
		if (row?.otp) {
			const sendResult = await sendEmail(
				email,
				"Your Email Verification OTP",
				`Your OTP is: ${row.otp}\nDo not share this with anyone.`
			);
			if (sendResult?.ok) {
				// mailer returns { ok: true, result }
				console.log(`resendEmailOtpService: sendEmail success messageId=${sendResult.result?.messageId || '[unknown]'}`);
			} else {
				console.error(`resendEmailOtpService: sendEmail failed: ${sendResult?.error || 'unknown error'}`);
			}
			return { success: true, message: "OTP sent if account exists" };
		}
	} catch (err) {
		console.error("resendEmailOtpService: error sending email:", err);
		try {
			const p = path.resolve(process.cwd(), 'email-debug.log');
			fs.appendFileSync(p, `${new Date().toISOString()} RESEND-OTP SEND ERROR ${JSON.stringify({ email, error: String(err.message || err) })}\n`);
		} catch (e) {
			console.error('Failed to write RESEND-OTP SEND ERROR to email-debug.log:', e);
		}
	}

	return { success: false, message: "Could not generate OTP" };
}

// Authenticate user with credentials and device info
export async function loginUserService(loginData) {
  const { login, password, userAgent, ipAddress, deviceName, deviceFingerprint } = loginData;
  const result = await UserModel.loginUser(login, password, userAgent, ipAddress, deviceName, deviceFingerprint);
  return result.rows[0];
}

// Generate password reset OTP
export async function forgotPasswordService(email) {
  const result = await UserModel.forgotPassword(email);
  const row = result.rows[0]; // Get the result from the DB (which should include the OTP)
	// 💡 FIX: Send password reset OTP email (Added previously)
	try {
		console.log("forgotPasswordService: DB row returned:", process.env.NODE_ENV === 'production' ? '[hidden]' : row);
		try {
			const p = path.resolve(process.cwd(), 'email-debug.log');
			fs.appendFileSync(p, `${new Date().toISOString()} DB ROW ${JSON.stringify(process.env.NODE_ENV === 'production' ? '[hidden]' : row)}\n`);
		} catch (e) {
			console.error('Failed to write DB row to email-debug.log:', e);
		}
		// Extract OTP from common DB response shapes (handles nested or custom SP outputs)
		const otpCandidate = row?.otp || row?.forgot_password?.otp || row?.data?.otp || row?.result?.otp || (Array.isArray(row) ? row[0]?.otp : undefined);
		if (otpCandidate) {
				const sendResult = await sendEmail(
					email,
					"Your Password Reset OTP",
					`Your OTP for password reset is: ${otpCandidate}\nThis code will expire shortly. Do not share this with anyone.`
				);
			if (sendResult?.ok) {
					// sendResult.result contains message and envelope info
					console.log('forgotPasswordService: sendEmail success:', sendResult.result || sendResult.info || '[no-info]');
					// Also append a clear marker to the debug log so we can correlate this specific flow
								try {
									const p = path.resolve(process.cwd(), 'email-debug.log');
									fs.appendFileSync(p, `${new Date().toISOString()} FORGOT-PASSWORD SEND OK ${JSON.stringify({ to: email, otp: process.env.NODE_ENV === 'production' ? '[hidden]' : otpCandidate })}\n`);
								} catch (e) {
									console.error('Failed to write FORGOT-PASSWORD entry to email-debug.log:', e);
								}
			} else {
				console.error('forgotPasswordService: sendEmail failed:', sendResult?.error || '[unknown]');
			}
		} else {
			console.log("forgotPasswordService: no otp returned from DB for email", email);
		}
	} catch (err) {
		console.error("forgotPasswordService: error sending email:", err);
	}

	// Always return a generic response to avoid leaking whether an email exists
	if (!row) return { success: true, message: "If an account exists for that email, a password reset OTP has been sent" };

	// If DB returned an explicit failure, forward it
	if (row?.success === false) return row;

	return { success: true, message: "Password reset OTP sent to email" };
}

// Reset password by userId or email with OTP verification
export async function resetPasswordService(userId, otp, newPassword) {
	// Normalize OTP to avoid whitespace/type mismatches
	const normalizedOtp = otp !== undefined && otp !== null ? String(otp).trim() : otp;

	// 1. Detect if identifier is email (contains @)
	if (userId && typeof userId === 'string' && userId.includes('@')) {
		const email = userId; // Alias userId to email for clarity
    
		try {
			// Try calling the DB function that handles reset by email
			const result = await UserModel.resetPasswordByEmail(email, normalizedOtp, newPassword);
			const out = result?.rows?.[0];
			if (!out) return { success: false, message: "OTP expired or not found" };
			return out;
		} catch (err) {
			const msg = String(err?.message || '').toLowerCase();
			// Check if the error is due to the DB function not existing
			if (msg.includes('does not exist') || msg.includes('function reset_password_with_email_otp')) {
        
				// 2. Fallback: Find user ID by email, verify OTP, then reset by ID
				const found = await UserModel.findUserIdByEmail(email);
				if (!found) return { success: false, message: 'Email not found' };
				const id = found.userId;

				// Fallback path if DB SP missing: allow in-memory OTP verification and update password directly
				const stored = getOtp(email);
				if (stored && String(stored) === String(normalizedOtp)) {
					// OTP matches fallback store: update password directly
					try {
						const hashed = hashPassword(newPassword);
						const up = await UserModel.setPasswordByEmail(email, hashed);
						// consume OTP
						deleteOtp(email);
						return { success: true, message: 'Password reset (fallback)' };
					} catch (e) {
						console.error('resetPasswordService: fallback password update failed:', e);
						throw e;
					}
				}

				// NOTE: We don't need to manually verify OTP here if the UserModel.resetPassword function
				// handles both OTP verification and password update in one DB call.
				const res = await UserModel.resetPassword(id, normalizedOtp, newPassword);
				const out = res?.rows?.[0];
				if (!out) return { success: false, message: "OTP expired or not found" };
				return out;
			}
			// If the error is an unhandled DB error (like 'OTP expired or not found'), re-throw it
			throw err;
		}
	}

	// 3. Use userId directly (Original flow) - normalize userId's otp param
	const result = await UserModel.resetPassword(userId, normalizedOtp, newPassword);
	const out = result?.rows?.[0];
	if (!out) return { success: false, message: "OTP expired or not found" };
	return out;
}

// Fetch menu items based on role
export async function getSideMenuService(roleId) {
  const result = await UserModel.getSideMenu(roleId);
  return result.rows;
}

// Get list of devices where user is logged in
export async function getUserDevicesService(userId) {
  const result = await UserModel.getUserDevices(userId);
  return result.rows;
}

// Generate new session token to keep user logged in
export async function refreshSessionTokenService(oldToken, userAgent, ipAddress) {
  const result = await UserModel.refreshSessionToken(oldToken, userAgent, ipAddress);
  return result.rows[0];
}

// Invalidate user's session token
export async function logoutSessionService(sessionToken) {
  const result = await UserModel.logoutSession(sessionToken);
  return result.rows[0];
}