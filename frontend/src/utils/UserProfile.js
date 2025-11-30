// src/utils/UserProfile.js

// Lưu hồ sơ người dùng theo userId
export function saveUserProfile(userId, profileData) {
  localStorage.setItem(`user_${userId}`, JSON.stringify(profileData));
}

// Lấy hồ sơ người dùng theo userId
export function getUserProfile(userId) {
  const data = localStorage.getItem(`user_${userId}`);
  return data ? JSON.parse(data) : null;
}

// Cập nhật hồ sơ người dùng (giữ lại dữ liệu cũ nếu không truyền đầy đủ)
export function updateUserProfile(userId, updates) {
  const existing = getUserProfile(userId);
  if (!existing) return;

  const updated = { ...existing, ...updates };
  saveUserProfile(userId, updated);
}
