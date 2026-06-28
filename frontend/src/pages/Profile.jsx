// src/pages/Profile.jsx
// Shows the logged-in user's profile and lets them change their password.

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import Loader from "../components/Loader";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // The change-password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  // Load the profile from the backend when the page opens
  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await api.get("/auth/me");
        setProfile(res.data);
      } catch (error) {
        toast.error("Could not load profile");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  async function handleChangePassword(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/auth/change-password", { currentPassword, newPassword });
      toast.success("Password changed");
      setCurrentPassword("");
      setNewPassword("");
    } catch (error) {
      const message = error.response?.data?.message || "Could not change password";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader />;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Profile info */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6">
        <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">
          My Profile
        </h1>
        <p className="text-gray-700 dark:text-gray-300 mb-2">
          <span className="font-medium">Name:</span> {profile?.name}
        </p>
        <p className="text-gray-700 dark:text-gray-300 mb-2">
          <span className="font-medium">Email:</span> {profile?.email}
        </p>
        <p className="text-gray-700 dark:text-gray-300">
          <span className="font-medium">Role:</span> {profile?.role}
        </p>
      </div>

      {/* Change password */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6"
      >
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
          Change Password
        </h2>

        <label className="block mb-1 text-sm text-gray-700 dark:text-gray-300">
          Current Password
        </label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
          className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg px-3 py-2 mb-3"
        />

        <label className="block mb-1 text-sm text-gray-700 dark:text-gray-300">
          New Password
        </label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg px-3 py-2 mb-4"
        />

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-brand text-white py-2 rounded-lg hover:bg-brand-dark transition disabled:opacity-50"
        >
          {saving ? "Saving..." : "Change Password"}
        </button>
      </form>
    </div>
  );
}

export default Profile;
