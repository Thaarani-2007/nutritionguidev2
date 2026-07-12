import React from 'react';

export default function MealCard({ meal }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col hover:shadow-md transition-shadow cursor-pointer">
      <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">{meal.meal}</span>
      <h3 className="text-lg font-bold text-gray-900 mt-1">{meal.title}</h3>
      <p className="text-sm text-gray-500 mt-2 mb-4 flex-grow">{meal.description}</p>
      
      <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs font-medium text-gray-600">
        <div className="bg-gray-50 p-2 rounded flex items-center justify-center">🔥 {meal.calories} kcal</div>
        <div className="bg-blue-50 text-blue-700 p-2 rounded flex items-center justify-center">🥩 {meal.protein}g Pro</div>
        <div className="bg-amber-50 text-amber-700 p-2 rounded flex items-center justify-center">🌾 {meal.carbs}g Carb</div>
        <div className="bg-rose-50 text-rose-700 p-2 rounded flex items-center justify-center">🥑 {meal.fat}g Fat</div>
      </div>
    </div>
  );
}