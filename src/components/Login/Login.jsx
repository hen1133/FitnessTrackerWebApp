import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { motion } from "framer-motion";
import loginImg from "../../assets/images/image5.jpg";
import LoadingOverlay from "../LoadingOverlay/LoadingOverlay";

const validationSchema = Yup.object({
  email: Yup.string().email("Invalid email format").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema,
    onSubmit: async (values, { setSubmitting, setStatus }) => {
      setLoading(true);
      try {
        const response = await axios.post("http://localhost:8080/auth/login", values, {
          headers: { "Content-Type": "application/json" },
        });

        if (response.data.token) {
          login(response.data.token);
            console.log("login successful", response.data.token);
          setStatus("Login successful! Redirecting...");
          setTimeout(() => navigate("/dashboard"), 2000);
        } else if (response.data.message) {
          setStatus(response.data.message);
          setLoading(false);
        }
      } catch (error) {
        setStatus(error.response?.data?.message || "Login failed, please try again.");
        setLoading(false);
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="flex flex-col md:flex-row items-center justify-center min-h-screen p-6 relative z-10">
      {/* Full-Screen Loading Overlay with animation */}
    <LoadingOverlay show={loading} text="Logging In..." />

      {/* Left Side Image with slide-in */}
      <motion.div
        className="hidden md:block md:w-1/2 p-6"
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <img
          src={loginImg}
          alt="Login Illustration"
          className="w-full rounded-2xl shadow-lg object-cover"
        />
      </motion.div>

      {/* Login Form with lift-up animation */}
      <motion.div
        className="w-full md:w-1/2 max-w-md card flex flex-col"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400 pointer-events-none" />
              <input
                className="input pl-10"
                type="email"
                name="email"
                {...formik.getFieldProps("email")}
              />
            </div>
            {formik.touched.email && formik.errors.email && (
              <p className="text-red-500 text-sm">{formik.errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400 pointer-events-none" />
              <input
                className="input pl-10"
                type="password"
                name="password"
                {...formik.getFieldProps("password")}
              />
            </div>
            {formik.touched.password && formik.errors.password && (
              <p className="text-red-500 text-sm">{formik.errors.password}</p>
            )}
          </div>

          {/* Submit Button */}
          <motion.button
            className="btn w-full flex items-center justify-center"
            type="submit"
            disabled={formik.isSubmitting}
            whileTap={{ scale: 0.95 }}
          >
            Log In
          </motion.button>
        </form>

        {/* Sign up link */}
        <div className="mt-4 text-center text-sm">
          Don’t have an account?{" "}
          <Link to="/register" className="underline text-blue-600">
            Sign up
          </Link>
        </div>
        {/* Forgot Password link */}
<div className="mt-2 text-center text-sm">
  <Link to="/reset-password" className="underline text-blue-600">
    Forgot Password?
  </Link>
</div>


        {/* Status message */}
        {formik.status && (
          <motion.div
            className="mt-4 text-center text-sm font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {formik.status}
          </motion.div>
        )}
      </motion.div>

      {/* Back Button at bottom */}
      <motion.div
        className="absolute bottom-6 left-1/2 transform -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        {/* <button
          onClick={() => navigate("/")}
          className="flex items-center text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft className="h-5 w-5 mr-1" />
          Back to Welcome
        </button> */}
      </motion.div>
    </div>
  );
}
