import React, { useEffect, useState } from "react";
import { getUserProfile, updateUserProfile } from "../utils/UserProfile";
import { getOrCreateUserId } from "../utils/UserId";
// import { Button } from "./ui/button"; // Nếu dùng shadcn/ui
// import { Dialog } from "./headlessui/react";

const UserProfileView = () => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const userId = getOrCreateUserId();
    const data = getUserProfile(userId);
    setProfile(data);
    setEditData(data); // preload
  }, []);

  const handleChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    const userId = getOrCreateUserId();
    updateUserProfile(userId, editData);
    setProfile(editData);
    setIsEditing(false);
  };

  if (!profile) return <p className="text-center mt-10 text-gray-600">No profile found. Please create one first.</p>;

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-2xl shadow-lg relative">
      <h2 className="text-3xl font-semibold text-center text-indigo-700 mb-6">👤 User Profile</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-800">
        <p><span className="font-medium">Role:</span> {profile.role}</p>
        <p><span className="font-medium">Full Name:</span> {profile.fullName || "N/A"}</p>
        <p><span className="font-medium">Email:</span> {profile.email}</p>
        <p><span className="font-medium">Gender:</span> {profile.gender || "N/A"}</p>
        <p><span className="font-medium">Age:</span> {profile.age || "N/A"}</p>
        <p><span className="font-medium">Created At:</span> {new Date(profile.createdAt).toLocaleString()}</p>

        {profile.role === "patient" && (
          <>
            <p><span className="font-medium">Address:</span> {profile.address || "N/A"}</p>
            <p><span className="font-medium">Phone:</span> {profile.phone || "N/A"}</p>
            <p><span className="font-medium">Medical History:</span> {profile.medicalHistory || "N/A"}</p>
            <p><span className="font-medium">Chronic Diseases:</span> {profile.chronicDiseases || "N/A"}</p>
            <p><span className="font-medium">Doctor Assigned:</span> {profile.doctorName || "Not assigned yet"}</p>
          </>
        )}

        {profile.role === "doctor" && (
          <>
            <p><span className="font-medium">Specialization:</span> {profile.specialization || "N/A"}</p>
            <p><span className="font-medium">Experience:</span> {profile.experience || "N/A"} years</p>
            <p><span className="font-medium">Hospital:</span> {profile.hospital || "N/A"}</p>
            <p><span className="font-medium">Patients Managed:</span> {profile.patientCount || 0}</p>
          </>
        )}
      </div>

      <div className="text-center mt-6">
        <button
          onClick={() => setIsEditing(true)}
          className="px-5 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
        >
          ✏️ Edit Profile
        </button>
      </div>

      {isEditing && (
        <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-lg w-full">
            <h3 className="text-xl font-semibold mb-4 text-center text-blue-600">Edit Profile</h3>
            
            <div className="space-y-3">
              <input type="text" name="fullName" value={editData.fullName || ""} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg" placeholder="Full Name" />
              <select
                name="gender"
                value={editData.gender || ""}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
              <input type="number" name="age" value={editData.age || ""} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg" placeholder="Age" />

              {profile.role === "patient" && (
                <>
                  <input type="text" name="address" value={editData.address || ""} onChange={handleChange}
                    className="w-full px-3 py-2 border rounded-lg" placeholder="Address" />
                  <input type="text" name="phone" value={editData.phone || ""} onChange={handleChange}
                    className="w-full px-3 py-2 border rounded-lg" placeholder="Phone Number" />
                  <textarea name="medicalHistory" value={editData.medicalHistory || ""} onChange={handleChange}
                    className="w-full px-3 py-2 border rounded-lg" placeholder="Medical History" />
                  <input type="text" name="chronicDiseases" value={editData.chronicDiseases || ""} onChange={handleChange}
                    className="w-full px-3 py-2 border rounded-lg" placeholder="Chronic Diseases" />
                </>
              )}

              {profile.role === "doctor" && (
                <>
                  <input type="text" name="specialization" value={editData.specialization || ""} onChange={handleChange}
                    className="w-full px-3 py-2 border rounded-lg" placeholder="Specialization" />
                  <input type="text" name="experience" value={editData.experience || ""} onChange={handleChange}
                    className="w-full px-3 py-2 border rounded-lg" placeholder="Years of Experience" />
                  <input type="text" name="hospital" value={editData.hospital || ""} onChange={handleChange}
                    className="w-full px-3 py-2 border rounded-lg" placeholder="Hospital/Clinic" />
                </>
              )}
            </div>

            <div className="flex justify-end mt-6 space-x-2">
              <button onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">
                Cancel
              </button>
              <button onClick={handleSave} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfileView;
