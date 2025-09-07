// src/pages/Settings.jsx
import React, { useEffect, useState } from "react";
import Card from "../Card";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Settings() {
  const { token, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get("http://localhost:8080/profile", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        setProfile({ ...response.data, password: "" });
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load profile. Check backend & token."
        );
      }
    };

    if (token) fetchProfile();
  }, [token]);

  // Handle update
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!profile) return;

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("firstName", profile.firstName);
      formData.append("lastName", profile.lastName);
      formData.append("email", profile.email);
      if (profile.password && profile.password.trim() !== "") {
        formData.append("password", profile.password);
      }
      if (profile.profilePic instanceof File) {
        formData.append("profilePic", profile.profilePic);
      }
      formData.append("theme", profile.theme || "light");
      formData.append("notificationsEnabled", profile.notificationsEnabled || false);
      formData.append("workoutReminderTime", profile.workoutReminderTime || "");

      await axios.patch("http://localhost:8080/profile/update", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
      });

      toast.success("Profile updated successfully!");
      setProfile((prev) => ({ ...prev, password: "" }));
    } catch (error) {
      console.error("Update profile error:", error);
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your account?")) return;

    try {
      await axios.delete("http://localhost:8080/profile", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      toast.success("Account deleted successfully!");
      logout();
    } catch (error) {
      console.error("Delete profile error:", error);
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  if (!profile) return <p className="text-center mt-10">Loading profile...</p>;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card title="Profile">
          <form className="space-y-4" onSubmit={handleUpdate}>
            {/* Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="label">First Name</label>
                <input
                  className="input"
                  type="text"
                  value={profile.firstName}
                  onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                  placeholder="First Name"
                />
              </div>
              <div>
                <label className="label">Last Name</label>
                <input
                  className="input"
                  type="text"
                  value={profile.lastName}
                  onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                  placeholder="Last Name"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="label">Email</label>
              <input
                className="input"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <input
                className="input"
                type="password"
                value={profile.password || ""}
                onChange={(e) => setProfile({ ...profile, password: e.target.value })}
                placeholder="New password (leave blank to keep current)"
              />
            </div>

            {/* Profile Picture */}
            <div>
              <label className="label">Profile Picture</label>
              <input
                className="input"
                type="file"
                onChange={(e) => setProfile({ ...profile, profilePic: e.target.files[0] })}
              />
            </div>

            {/* Theme */}
            <div>
              <label className="label">Theme</label>
              <div className="relative">
                <select
                  className="input appearance-none bg-white dark:bg-white/10 border border-black/10 dark:border-white/20 rounded-xl px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-skyBrand"
                  value={profile.theme || "light"}
                  onChange={(e) => setProfile({ ...profile, theme: e.target.value })}
                >
                  <option className="bg-white dark:bg-primaryDark text-black dark:text-white" value="light">
                    Light
                  </option>
                  <option className="bg-white dark:bg-primaryDark text-black dark:text-white" value="dark">
                    Dark
                  </option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                  <svg className="w-4 h-4 text-gray-500 dark:text-gray-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Notifications */}
            <div className="flex items-center gap-3">
              <input
                id="notif"
                type="checkbox"
                className="h-4 w-4"
                checked={profile.notificationsEnabled || false}
                onChange={(e) =>
                  setProfile({ ...profile, notificationsEnabled: e.target.checked })
                }
              />
              <label htmlFor="notif">Enable notifications</label>
            </div>

            {/* Workout Reminder */}
            <div>
              <label className="label">Workout Reminder Time</label>
              <input
                type="time"
                className="input"
                value={profile.workoutReminderTime || ""}
                onChange={(e) => setProfile({ ...profile, workoutReminderTime: e.target.value })}
              />
            </div>

            <button className="btn w-full" type="submit" disabled={submitting}>
              {submitting ? "Updating..." : "Update Profile"}
            </button>
          </form>

          <button
            className="btn mt-3 bg-red-500 hover:bg-red-600 w-full"
            onClick={handleDelete}
          >
            Delete Account
          </button>
        </Card>
      </div>

      {/* Toast container */}
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
}
