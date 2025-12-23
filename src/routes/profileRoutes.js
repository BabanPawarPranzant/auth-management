// src/routes/profileRoutes.js
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
import {
  getProfile,
  updateProfile,
  uploadAvatar
} from "../controllers/profileController.js";

const router = express.Router();

// GET PROFILE
router.get("/me", authMiddleware, getProfile);

// UPDATE PROFILE
router.put("/update", authMiddleware, updateProfile);

// UPLOAD AVATAR
router.post(
  "/avatar",
  authMiddleware,
  upload.single("avatar"),
  uploadAvatar
);

export default router;
