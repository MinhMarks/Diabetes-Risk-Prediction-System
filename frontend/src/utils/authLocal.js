import { saveUserProfile } from "./UserProfile";
import { getUserProfile, saveUserProfile as storeProfile } from "./UserProfile";

// Đăng ký người dùng mới
export function registerLocal(email, password, extraInfo) {
  const users = JSON.parse(localStorage.getItem("users") || "[]");

  const exists = users.find((u) => u.email === email);
  if (exists) return false;

  const newUser = {
    id: crypto.randomUUID(), // Gắn ID duy nhất cho user
    email,
    password,
    ...extraInfo,
  };

  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));

  // Tạo profile rỗng hoặc từ extraInfo nếu muốn
  const profile = {
    role: newUser.role || "patient",
    fullName: newUser.fullName || "",
    email: newUser.email,
    gender: newUser.gender || "",
    age: newUser.age || "",
    createdAt: new Date().toISOString(),
    ...(newUser.role === "patient"
      ? { medicalHistory: "", chronicDiseases: "", doctorName: "" }
      : { specialization: "", experience: "", hospital: "", patientCount: 0 })
  };

  saveUserProfile(newUser.id, profile);

  return true;
}

// Đăng nhập
export const loginLocal = (email, password) => {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    // Nếu chưa có ID (trường hợp người dùng cũ), gán ID mới
    if (!user.id) {
      user.id = crypto.randomUUID();

      // cập nhật lại trong danh sách người dùng
      const updatedUsers = users.map(u => u.email === user.email ? user : u);
      localStorage.setItem("users", JSON.stringify(updatedUsers));
    }

    localStorage.setItem("loggedInUser", JSON.stringify(user));

    // Kiểm tra xem user đã có hồ sơ chưa, nếu chưa thì tạo rỗng
    const existingProfile = getUserProfile(user.id);
    if (!existingProfile) {
      const profile = {
        role: user.role || "patient",
        fullName: user.fullName || "",
        email: user.email,
        gender: user.gender || "",
        age: user.age || "",
        createdAt: new Date().toISOString(),
        ...(user.role === "patient"
          ? { medicalHistory: "", chronicDiseases: "", doctorName: "", address: "" , phone: "" }
          : { position: "", experience: "", hospital: "", patientCount: 0 })
      };

      storeProfile(user.id, profile);
    }

    return true;
  }

  return false;
};

// Đăng xuất
export const logoutLocal = () => {
  localStorage.removeItem("loggedInUser");
};

// Lấy người dùng đang đăng nhập
export const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem("loggedInUser"));
};

// Kiểm tra đã đăng nhập chưa
export const isLoggedIn = () => {
  return !!localStorage.getItem("loggedInUser");
};
