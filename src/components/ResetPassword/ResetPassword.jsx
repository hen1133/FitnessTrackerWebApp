import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { motion } from "framer-motion";
import { Mail, KeyRound, Lock, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import LoadingOverlay from "../LoadingOverlay/LoadingOverlay";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // 🔹 Formik for reset password
  const formik = useFormik({
    initialValues: { email: "", otp: "", newPassword: "" },
    validationSchema: Yup.object({
      email: Yup.string().email("Invalid email").required("Email is required"),
      otp: Yup.string().required("OTP is required"),
      newPassword: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("New password is required"),
    }),
    onSubmit: async (values, { setSubmitting, setStatus }) => {
      setLoading(true);
      try {
        const response = await axios.post("http://localhost:8080/auth/reset-password", values, {
          headers: { "Content-Type": "application/json" },
        });
        setStatus(response.data.message || "Password reset successful. Please log in.");
        if (response.data.message?.toLowerCase().includes("success")) {
          setTimeout(() => navigate("/"), 2000);
        }
      } catch (error) {
        setStatus(error.response?.data?.message || "Reset failed, please try again.");
      } finally {
        setLoading(false);
        setSubmitting(false);
      }
    },
  });

  // 🔹 Request OTP
  const handleRequestOtp = async () => {
    if (!formik.values.email) {
      formik.setStatus("Please enter your email first.");
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:8080/auth/otp-request", {
        email: formik.values.email,
      });
      formik.setStatus(response.data.message || "OTP sent to your email.");
    } catch (error) {
      formik.setStatus(error.response?.data?.message || "Failed to request OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 relative z-10">
      <LoadingOverlay show={loading} text="Processing..." />

      <motion.div
        className="w-full max-w-md card flex flex-col"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className="text-2xl font-bold mb-4 text-center">Reset Password</h2>

        <form onSubmit={formik.handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input className="input pl-10" type="email" {...formik.getFieldProps("email")} />
            </div>
          </div>

          {/* Request OTP button */}
          <button
            type="button"
            className="btn w-full bg-gray-500 hover:bg-gray-600"
            onClick={handleRequestOtp}
          >
            Request OTP
          </button>

          {/* OTP */}
          <div>
            <label className="label">OTP</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input className="input pl-10" type="text" {...formik.getFieldProps("otp")} />
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="label">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input className="input pl-10" type="password" {...formik.getFieldProps("newPassword")} />
            </div>
          </div>

          <motion.button
            className="btn w-full"
            type="submit"
            disabled={formik.isSubmitting}
            whileTap={{ scale: 0.95 }}
          >
            Reset Password
          </motion.button>

          {/* Back to Login */}
          <div className="mt-2 text-center">
            <button
              type="button"
              className="flex items-center text-blue-600 hover:text-blue-800 mx-auto"
              onClick={() => navigate("/login")}
            >
              <ArrowLeft className="h-5 w-5 mr-1" /> Back to Login
            </button>
          </div>

          {/* Status message */}
          {formik.status && (
            <p className="mt-4 text-center text-sm font-medium">{formik.status}</p>
          )}
        </form>
      </motion.div>
    </div>
  );
}
