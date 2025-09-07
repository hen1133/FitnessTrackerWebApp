import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import loginImg from "../../assets/images/image5.jpg";

const validationSchema = Yup.object({
  email: Yup.string().email("Invalid email format").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [dots, setDots] = useState("");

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
    initialValues: { email: "", password: "" },
    validationSchema,
    onSubmit: async (values, { setSubmitting, setStatus }) => {
      try {
        const response = await axios.post("http://localhost:8080/auth/login", values, {
          headers: { "Content-Type": "application/json" },
        });

        if (response.data.token) {
          login(response.data.token);
          console.log("Login response:", response.data);
          setStatus("Login successful! Redirecting...");
          setDots("");
          setTimeout(() => navigate("/dashboard"), 2000);
        } else if (response.data.message) {
          setStatus(response.data.message);
        }
      } catch (error) {
        setStatus(error.response?.data?.message || "Login failed, please try again.");
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="flex flex-col md:flex-row items-center justify-center min-h-screen p-6 relative z-10">
      {/* Left Side Image */}
      <div className="hidden md:block md:w-1/2 p-6">
        <img src={loginImg} alt="Login Illustration" className="w-full rounded-2xl shadow-lg object-cover" />
      </div>

      {/* Login Form */}
      <div className="w-full md:w-1/2 max-w-md card flex flex-col">
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400 pointer-events-none" />
              <input className="input pl-10" type="email" name="email" {...formik.getFieldProps("email")} />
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
              <input className="input pl-10" type="password" name="password" {...formik.getFieldProps("password")} />
            </div>
            {formik.touched.password && formik.errors.password && (
              <p className="text-red-500 text-sm">{formik.errors.password}</p>
            )}
          </div>

          <button className="btn w-full" type="submit" disabled={formik.isSubmitting}>
            {formik.isSubmitting ? "Submitting..." : "Log In"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm">
          Don’t have an account?{" "}
          <Link to="/register" className="underline text-blue-600">
            Sign up
          </Link>
        </div>

        {formik.status && (
          <div className="mt-4 text-center text-sm font-medium">{formik.status}{formik.status.includes("Redirecting") && <span>{dots}</span>}</div>
        )}
      </div>

      {/* Back Button */}
      {/* <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
        <button onClick={() => navigate("/")} className="flex items-center text-blue-600 hover:text-blue-800">
          <ArrowLeft className="h-5 w-5 mr-1" />
          Back to Welcome
        </button>
      </div> */}
    </div>
  );
}
