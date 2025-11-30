import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { isLoggedIn, logoutLocal, getCurrentUser } from "../utils/authLocal";
import { getUserProfile } from "../utils/UserProfile"; // giả sử bạn có hàm này
import { getOrCreateUserId } from "../utils/UserId"; // hàm để lấy hoặc tạo ID người dùng

const Navbar = () => {
  const navigate = useNavigate();

  const [version, setVersion] = useState(null);

  const handleLogout = () => {
    logoutLocal();
    navigate("/login");
  };

  useEffect(() => {
    const userId = getOrCreateUserId()?.id; // lấy ID người dùng từ thông tin đăng nhập hiện tại
    const profile = getUserProfile(userId);
    console.log("User ID:", userId);
    console.log("User Profile:", profile);
    if (userId && profile.role) {
      setVersion(profile.role); // "doctor" hoặc "patient"
    } else {
      setVersion("patient"); // default nếu không có info
    }
  }, []);

  const path = version === "doctor" ? "/predictDoctor" : "/predictPatient";

  return (
    <nav className="w-full bg-white shadow-md py-4 fixed top-0 left-0 z-10">
      <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
        <Link to = "/"  className="text-2xl font-bold text-blue-600">
          Diabetes Predictor
        </Link>
        <div className="flex gap-6">
          <Link to={path} className="text-blue-700 hover:underline">
            Predict
          </Link>
          <Link to="/team" className="text-blue-700 hover:underline">
            Meet Our Team
          </Link>
          <Link to="/guide" className="text-blue-700 hover:underline">
            User Guide
          </Link>
          <Link to="/academic" className="text-blue-700 hover:underline">
            Academic Resources
          </Link>
          <Link to="/history" className="text-blue-700 hover:underline">
            Your History
          </Link>
          <Link to="/what-is-diabetes" className="text-blue-700 hover:underline">
            What is Diabetes?
          </Link>

          {isLoggedIn() ? (
            <>
              <Link to="/profile" className="text-blue-700 hover:underline">
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="text-red-600 hover:underline"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-blue-700 hover:underline">
                Login
              </Link>
              <Link to="/register" className="text-blue-700 hover:underline">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
