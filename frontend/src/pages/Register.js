import React, { useState } from "react";
import { registerLocal } from "../utils/authLocal";
import { useNavigate, Link } from "react-router-dom";
import AddressSelector from "../components/AddressSelector"; // Giả sử bạn có component này

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient");

  // Thông tin riêng theo vai trò
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [workplace, setWorkplace] = useState("");
  const [position, setPosition] = useState("");

  const navigate = useNavigate();

  const handleRegister = () => {
    const extraInfo = {
      role,
      ...(role === "patient"
        ? { address, phone }
        : { workplace, position })
    };

    const success = registerLocal(email, password, extraInfo);

    if (success) {
      alert("Registration successful! Please log in.");
      navigate("/login");
    } else {
      alert("Email already exists.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Create Your Account
        </h2>

        <div className="mb-4">
          <label className="block text-sm text-gray-600 mb-1">Email</label>
          <input
            type="email"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm text-gray-600 mb-1">Password</label>
          <input
            type="password"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm text-gray-600 mb-1">Role</label>
          <select
            className="w-full px-4 py-2 border rounded-lg"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
        </div>

        {role === "patient" && (
          <>
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-1">Address</label>
            <AddressSelector onChange={(addr) => setAddress(addr)} />
                {address && (
                  <p className="mt-2 text-sm text-gray-500">
                    Địa chỉ đã chọn: <span className="font-medium">{address}</span>
                  </p>
                )}

            </div>
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-1">Phone</label>
              <input
                type="text"
                className="w-full px-4 py-2 border rounded-lg"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </>
        )}

        {role === "doctor" && (
          <>
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-1">Workplace</label>
              <input
                type="text"
                className="w-full px-4 py-2 border rounded-lg"
                placeholder="e.g. City Hospital"
                value={workplace}
                onChange={(e) => setWorkplace(e.target.value)}
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-1">Position</label>
              <input
                type="text"
                className="w-full px-4 py-2 border rounded-lg"
                placeholder="e.g. Cardiologist"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
              />
            </div>
          </>
        )}

        <button
          onClick={handleRegister}
          className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition duration-200"
        >
          Register
        </button>

        <div className="text-sm text-center text-gray-600 mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-green-600 hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
