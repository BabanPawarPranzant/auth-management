// src/models/profileModel.js
import { pool } from "../config/db.js";

// Get Profile
export async function getUserProfile(userId) {
  return pool.query(
    "SELECT * FROM fn_get_user_profile($1)",
    [userId]
  );
}

// Update / Insert profile
export async function upsertUserProfile({
  user_id,
  first_name,
  last_name,
  display_name,
  bio,
  date_of_birth,
  gender,
  locale,
  timezone
}) {
  return pool.query(
    "SELECT * FROM fn_upsert_user_profile($1,$2,$3,$4,$5,$6,$7,$8,$9)",
    [
      user_id,
      first_name,
      last_name,
      display_name,
      bio,
      date_of_birth,
      gender,
      locale,
      timezone
    ]
  );
}

// Update Avatar
export async function updateAvatar(userId, avatarUrl) {
  return pool.query(
    "SELECT * FROM fn_update_profile_avatar($1,$2)",
    [userId, avatarUrl]
  );
}
