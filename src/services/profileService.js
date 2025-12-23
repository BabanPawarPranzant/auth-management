// src/services/profileService.js
import * as ProfileModel from "../models/profileModel.js";

// ===============================
// GET USER PROFILE
// ===============================
export async function getUserProfileService(userId) {
  const result = await ProfileModel.getUserProfile(userId);

  if (!result.rows?.length) {
    return {
      success: false,
      message: "User not found"
    };
  }

  return {
    success: true,
    profile: result.rows[0]
  };
}

// ===============================
// UPDATE PROFILE
// ===============================
export async function updateProfileService(userId, data) {
  const payload = { ...data, user_id: userId };
  const result = await ProfileModel.upsertUserProfile(payload);
  return result.rows[0];
}

// ===============================
// UPDATE AVATAR
// ===============================
export async function updateAvatarService(userId, avatarUrl) {
  const result = await ProfileModel.updateAvatar(userId, avatarUrl);
  return result.rows[0];
}
