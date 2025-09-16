// src/pages/NutritionDetails.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

export default function NutritionDetails() {
  const { id } = useParams();
  const [nutrition, setNutrition] = useState(null);

  const api = axios.create({
    baseURL: "http://localhost:8080/api/nutrition",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  useEffect(() => {
    const fetchNutrition = async () => {
      try {
        const res = await api.get(`/${id}`);
        setNutrition(res.data);
      } catch (err) {
        console.error("Failed to fetch nutrition by ID", err);
      }
    };
    fetchNutrition();
  }, [id]);

  if (!nutrition) return <p className="text-center mt-6">Loading...</p>;

  return (
    <div className="max-w-xl mx-auto p-6 card space-y-3">
      <h1 className="text-xl font-bold">{nutrition.name}</h1>
      <ul className="space-y-1 text-sm">
        <li>Calories: {nutrition.caloriesPer100g} kcal</li>
        <li>Protein: {nutrition.proteinPer100g} g</li>
        <li>Carbs: {nutrition.carbsPer100g} g</li>
        <li>Fats: {nutrition.fatsPer100g} g</li>
        <li>Fiber: {nutrition.fiberPer100g} g</li>
        <li>Sugar: {nutrition.sugarPer100g} g</li>
        <li>Category: {nutrition.category}</li>
      </ul>
      <Link to="/nutrition" className="btn mt-4">⬅ Back</Link>
    </div>
  );
}
