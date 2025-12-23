// src/controllers/profileController.js

import * as ProfileService from "../services/profileService.js";

/**
 * Get logged-in user's profile
 */
export async function getProfile(req, res) {
  try {
    // Extract user id from token payload
    const userId = req.user?.sub || req.user?.user_id;

    const data = await ProfileService.getUserProfileService(userId);

    if (!data.success) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Return user profile
    return res.json({
      success: true,
      profile: data.profile
    });

  } catch (err) {
    console.error("getProfile error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

/**
 * Update user profile
 */
export async function updateProfile(req, res) {
  try {
    // Extract user id
    const userId = req.user?.sub || req.user?.user_id;

    // Profile data from request body
    const profileData = req.body;

    const data = await ProfileService.updateProfileService(userId, profileData);

    // Response
    res.json({
      success: true,
      message: "Profile updated",
      data
    });

  } catch (err) {
    console.error("updateProfile error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

/**
 * Upload and update avatar image
 */
export async function uploadAvatar(req, res) {
  try {
    const userId = req.user?.sub || req.user?.user_id;

    // Ensure file exists
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image uploaded"
      });
    }

    // Build avatar path
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    // Save avatar using service layer
    await ProfileService.updateAvatarService(userId, avatarUrl);

    // Response
    return res.json({
      success: true,
      message: "Avatar updated",
      data: {
        user_id: userId,
        avatar: avatarUrl
      }
    });

  } catch (err) {
    console.error("uploadAvatar error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
}
