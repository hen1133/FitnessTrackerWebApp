// src/pages/Settings.jsx
import React, { useEffect, useState } from "react";
import Card from "../Card";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

export default function Settings() {
  const { token, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [profilePicUrl, setProfilePicUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Helper to apply theme
  const applyTheme = (theme) => {
    if (theme === "DARK") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get("http://localhost:8080/profile", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        const prof = { ...response.data, password: "" };
        setProfile(prof);

        // Apply theme immediately
        if (prof.theme) applyTheme(prof.theme.toUpperCase());
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load profile. Check backend & token."
        );
      }
    };

    if (token) fetchProfile();
  }, [token]);

  // Load profile picture
  useEffect(() => {
    const fetchProfilePic = async () => {
      if (profile?.profilePic && !(profile.profilePic instanceof File)) {
        try {
          const response = await axios.get(`http://localhost:8080${profile.profilePic}`, {
            headers: { Authorization: `Bearer ${token}` },
            responseType: "blob",
            withCredentials: true,
          });
          const imgUrl = URL.createObjectURL(response.data);
          setProfilePicUrl(imgUrl);
        } catch (err) {
          console.error("Failed to load profile picture:", err);
        }
      }
    };
    fetchProfilePic();
  }, [profile, token]);

  // Update profile
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!profile) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("firstName", profile.firstName || "");
      formData.append("lastName", profile.lastName || "");
      formData.append("email", profile.email || "");
      if (profile.password?.trim() !== "") formData.append("password", profile.password);
      if (profile.profilePic instanceof File) formData.append("profilePic", profile.profilePic);
      formData.append("theme", (profile.theme || "LIGHT").toUpperCase());
      formData.append("notificationsEnabled", profile.notificationsEnabled ? "true" : "false");
      if (profile.workoutReminderTime) formData.append("workoutReminderTime", profile.workoutReminderTime);

      await axios.patch("http://localhost:8080/profile/update", formData, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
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

  // Delete account
  const handleDelete = async () => {
    toast.info(
      <div>
        <p className="mb-2">Are you sure you want to delete your account?</p>
        <div className="flex gap-2">
          <button
            className="px-3 py-1 bg-red-500 text-white rounded"
            onClick={async () => {
              try {
                await axios.delete("http://localhost:8080/profile", {
                  headers: { Authorization: `Bearer ${token}` },
                  withCredentials: true,
                });
                toast.success("Account deleted successfully!");
                logout();
                navigate("/register");
              } catch (error) {
                console.error("Delete profile error:", error);
                toast.error(error.response?.data?.message || "Delete failed");
              }
            }}
          >
            Yes, delete
          </button>
          <button className="px-3 py-1 bg-gray-300 rounded" onClick={() => toast.dismiss()}>
            Cancel
          </button>
        </div>
      </div>,
      { autoClose: false }
    );
  };

  if (!profile) return <p className="text-center mt-10">Loading profile...</p>;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card title="Profile">
          <div className="flex justify-center mb-4">
            {profilePicUrl ? (
              <img
                src={profilePicUrl}
                alt="Profile"
                className="w-32 h-32 object-cover rounded-full border"
              />
            ) : (
              <div className="w-32 h-32 flex items-center justify-center rounded-full border bg-gray-200 text-gray-500">
                No Image
              </div>
            )}
          </div>

          <form className="space-y-4" onSubmit={handleUpdate}>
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

            <div>
              <label className="label">Email</label>
              <input
                className="input"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>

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

            <div>
              <label className="label">Profile Picture</label>
              <input
                className="input"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    setProfile({ ...profile, profilePic: file });
                    setProfilePicUrl(URL.createObjectURL(file));
                  }
                }}
              />
            </div>

            {/* Theme selector */}
            <div>
              <label className="label">Theme</label>
              <select
                className="input appearance-none bg-white dark:bg-white/10 border border-black/10 dark:border-white/20 rounded-xl px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-skyBrand"
                value={profile.theme || "LIGHT"}
                onChange={(e) => {
                  const newTheme = e.target.value;
                  setProfile({ ...profile, theme: newTheme });
                  applyTheme(newTheme); // apply theme immediately
                }}
              >
                <option className="bg-white dark:bg-primaryDark text-black dark:text-white" value="LIGHT">Light</option>
                <option className="bg-white dark:bg-primaryDark text-black dark:text-white" value="DARK">Dark</option>
              </select>
            </div>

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

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
}
