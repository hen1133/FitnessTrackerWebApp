import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./components/Layout/Layout";

import Dashboard from "./components/Dashboard/Dashboard";
import Login from "./components/Login/Login";
import Register from "./components/Register/Register";
import ForgotPassword from "./components/ForgotPassword/ForgotPassword";
import Workouts from "./components/Workouts/Workouts";
import HealthStats from "./components/HealthStats/HealthStats";
import Goals from "./components/Goals/Goals";
import Community from "./components/Community/Community";
import Settings from "./components/Settings/Settings";
import ProtectedRoute from "./Test/Test";
import Welcome from "./components/Welcome/Welcome";
import Nutriation from "./components/Nutriation/Nutriation";
import ResetPassword from "./components/ResetPassword/ResetPassword";
import YourWorkouts from "./components/YourWorkouts/YourWorkouts";
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />, 
    children: [
      { index: true, element: <Welcome /> }, 
      { path: "dashboard", element: <ProtectedRoute><Dashboard /> </ProtectedRoute> }, 
      { path: "login", element: <Login /> },
      { path: "register", element:  <Register /> },
      {path:"/reset-password", element:<ResetPassword />} ,
      { path: "workouts", element:<ProtectedRoute> <YourWorkouts /> </ProtectedRoute> },
      { path: "nutriation", element:<ProtectedRoute><Nutriation /></ProtectedRoute>  },
      //  {path:"/nutrition/:id" ,element:<ProtectedRoute><NutritionDetails /></ProtectedRoute>},
      { path: "health", element:<ProtectedRoute><HealthStats /></ProtectedRoute>  },
      { path: "goals", element: <ProtectedRoute><Goals /></ProtectedRoute> },
      { path: "community", element:<ProtectedRoute><Community /></ProtectedRoute>  },
      { path: "settings", element:<ProtectedRoute><Settings /></ProtectedRoute>  },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
