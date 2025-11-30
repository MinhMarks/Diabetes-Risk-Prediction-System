export function getOrCreateUserId() {
  let user = JSON.parse(localStorage.getItem("loggedInUser"));
  if (user && user.id) {
    return user.id;
  }

  // Nếu chưa có user hoặc user chưa có ID, tạo mới
  const newId = crypto.randomUUID();
  if (user) {
    user.id = newId;
    localStorage.setItem("loggedInUser", JSON.stringify(user));
  } else {
    localStorage.setItem("user_id", newId);
  }

  return newId;
}