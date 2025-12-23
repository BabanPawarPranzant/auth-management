//src/routes/userRoutes.js
import express from "express";
import {
  registerUser,
  verifyEmailOtp,
  resendEmailOtp,
  testSendOtp,
  loginUser,
  testSmtp,
  forgotPassword,
  resetPassword,
  getSideMenu,
  refreshSession,
  logoutSession

} from "../controllers/userController.js";

const router = express.Router();



router.post("/register", registerUser);
router.post("/verify-email-otp", verifyEmailOtp);
router.post("/resend-otp", resendEmailOtp);
router.post("/test-send-otp", testSendOtp); // dev helper to verify SMTP
router.post("/login", loginUser);
router.post("/test-smtp", testSmtp); // dev helper to verify SMTP connectivity
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/sidemenu/:roleId", getSideMenu);
router.post("/refresh-token", refreshSession);
router.post("/logout", logoutSession);




export default router;
