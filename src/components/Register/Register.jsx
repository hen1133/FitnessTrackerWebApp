import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate, Link } from "react-router-dom";
import { User, Mail, Lock, ArrowLeft, Image as ImageIcon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import signupImg from "../../assets/images/image4.jpg";
import axios from "axios";
import { motion } from "framer-motion";
import LoadingOverlay from "../LoadingOverlay/LoadingOverlay";

const validationSchema = Yup.object({
  firstName: Yup.string()
    .required("First Name is required")
    .matches(/^[A-Za-z\s]+$/, "No numbers or symbols"),
  lastName: Yup.string()
    .required("Last Name is required")
    .matches(/^[A-Za-z\s]+$/, "No numbers or symbols"),
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  password: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [dots, setDots] = useState("");
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false); // ✅ for full-page overlay

  // Animated dots for redirect message
  useEffect(() => {
    let interval;
    if (dots !== null) {
      interval = setInterval(() => {
        setDots((prev) => (prev.length < 3 ? prev + "." : ""));
      }, 500);
    }
    return () => clearInterval(interval);
  }, [dots]);

  const formik = useFormik({
    initialValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      profilePic: null,
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting, setStatus }) => {
      setLoading(true); 
      try {
        const formData = new FormData();
        formData.append("firstName", values.firstName);
        formData.append("lastName", values.lastName);
        formData.append("email", values.email);
        formData.append("password", values.password);
        formData.append("role", "USER");
        if (values.profilePic) {
          formData.append("profilePic", values.profilePic);
        }

        const response = await axios.post(
          "http://localhost:8080/auth/signup",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        if (response.data.token) {
          login(response.data.token);
          console.log("Signup successful", response.data.token);
          setStatus("Signup successful! Redirecting...");
          setDots("");
          setTimeout(() => navigate("/dashboard"), 2000);
        } else if (response.data.message) {
          setStatus(response.data.message);
        }
      } catch (error) {
        setStatus(
          error.response?.data?.message || "Signup failed, please try again."
        );
        setLoading(false); 
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Handle profilePic change + preview
  function handleFileChange(event) {
    const file = event.currentTarget.files[0];
    if (file) {
      formik.setFieldValue("profilePic", file);
      setPreview(URL.createObjectURL(file));
    }
  }

  return (
    <div className="flex flex-col md:flex-row items-center justify-center min-h-screen p-6 relative z-10">
      {/* Full-Screen Loading Overlay with animation */}
     <LoadingOverlay show={loading} text="Signinig UP..." />

      {/* Left Side Image */}
      <motion.div
        className="hidden md:block md:w-1/2 p-6"
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <img
          src={signupImg}
          alt="Signup Illustration"
          className="w-full rounded-2xl shadow-lg object-cover"
        />
      </motion.div>

      {/* Signup Form */}
      <motion.div
        className="w-full md:w-1/2 max-w-md card flex flex-col"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        <form onSubmit={formik.handleSubmit} className="space-y-4">
           {preview && (
              <motion.div
                className="mt-2 flex flex-col items-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <img
                  src={preview}
                  alt="Preview"
                  className="w-24 h-24 rounded-full object-cover border shadow"
                />
              </motion.div>
            )}
          {/* First Name */}
          <div>
            <label className="label">First Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-gray-400 pointer-events-none" />
              <input
                className="input pl-10"
                type="text"
                name="firstName"
                {...formik.getFieldProps("firstName")}
              />
            </div>
            {formik.touched.firstName && formik.errors.firstName && (
              <p className="text-red-500 text-sm">{formik.errors.firstName}</p>
            )}
          </div>

          {/* Last Name */}
          <div>
            <label className="label">Last Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-gray-400 pointer-events-none" />
              <input
                className="input pl-10"
                type="text"
                name="lastName"
                {...formik.getFieldProps("lastName")}
              />
            </div>
            {formik.touched.lastName && formik.errors.lastName && (
              <p className="text-red-500 text-sm">{formik.errors.lastName}</p>
            )}
          </div>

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

          {/* Profile Picture */}
          <div>
            <label className="label flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-gray-400" /> Profile Picture
              (optional)
            </label>
            <input
              type="file"
              name="profilePic"
              className="input"
              accept="image/*"
              onChange={handleFileChange}
            />
            {/* {preview && (
              <motion.div
                className="mt-2"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <img
                  src={preview}
                  alt="Preview"
                  className="w-24 h-24 rounded-full object-cover border shadow"
                />
              </motion.div>
            )} */}
          </div>

          {/* Submit Button (normal) */}
          <motion.button
            className="btn w-full flex items-center justify-center"
            type="submit"
            disabled={formik.isSubmitting || loading}
            whileTap={{ scale: 0.95 }}
          >
            Sign Up
          </motion.button>
        </form>

        {/* Link to login */}
        <div className="mt-4 text-center text-sm">
          Already have an account?{" "}
          <Link to="/login" className="underline text-blue-600">
            Log in
          </Link>
        </div>

        {/* Status Message */}
        {formik.status && (
          <motion.div
            className="mt-4 text-center text-sm font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {formik.status}
            {formik.status.includes("Redirecting") && <span>{dots}</span>}
          </motion.div>
        )}
      </motion.div>

      {/* Back Button */}
      <motion.div
        className="absolute bottom-6 left-1/2 transform -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <button
          onClick={() => navigate("/")}
          className="flex items-center text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft className="h-5 w-5 mr-1" />
          Back to Welcome
        </button>
      </motion.div>
    </div>
  );
}
