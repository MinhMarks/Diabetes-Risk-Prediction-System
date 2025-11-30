// import React, { useState } from "react";
// import { saveUserProfile } from "../utils/UserProfile.js";
// import { getOrCreateUserId } from "../utils/UserId.js";

// const UserProfileForm = () => {
//   const [form, setForm] = useState({
//     role: "patient",
//     fullName: "",
//     email: "",
//     age: "",
//     gender: "",
//     medicalHistory: "",
//   });

//   const handleChange = e => {
//     const { name, value } = e.target;
//     setForm(prev => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = e => {
//     e.preventDefault();
//     const userId = getOrCreateUserId();
//     const profileData = {
//       ...form,
//       createdAt: new Date().toISOString(),
//     };
//     saveUserProfile(userId, profileData);
//     alert("✅ Profile saved!");
//   };

//   return (
//     <form onSubmit={handleSubmit} className="max-w-xl mx-auto p-6 bg-white rounded shadow">
//       <h2 className="text-xl font-bold mb-4">Create Your Profile</h2>

//       <label>Role</label>
//       <select name="role" value={form.role} onChange={handleChange} className="block mb-3 border p-2 w-full">
//         <option value="patient">Patient</option>
//         <option value="doctor">Doctor</option>
//       </select>

//       <label>Full Name</label>
//       <input name="fullName" value={form.fullName} onChange={handleChange} required className="block mb-3 border p-2 w-full" />

//       <label>Email</label>
//       <input name="email" type="email" value={form.email} onChange={handleChange} required className="block mb-3 border p-2 w-full" />

//       <label>Age</label>
//       <input name="age" type="number" value={form.age} onChange={handleChange} className="block mb-3 border p-2 w-full" />

//       <label>Gender</label>
//       <select name="gender" value={form.gender} onChange={handleChange} className="block mb-3 border p-2 w-full">
//         <option value="">--Select--</option>
//         <option value="Male">Male</option>
//         <option value="Female">Female</option>
//       </select>

//       {form.role === "patient" && (
//         <>
//           <label>Medical History</label>
//           <textarea name="medicalHistory" value={form.medicalHistory} onChange={handleChange} className="block mb-3 border p-2 w-full" />
//         </>
//       )}

//       <button type="submit" className="bg-blue-500 text-white py-2 px-4 rounded">
//         Save Profile
//       </button>
//     </form>
//   );
// };

// export default UserProfileForm;
