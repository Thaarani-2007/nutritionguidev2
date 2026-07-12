import React from 'react';

export default function MacroDashboard({ savedTargets, consumed, loadingMeals, handleGenerateMeals, hasMeals }) {
  
  // Helper to calculate progress percentage (capped at 100%)
  const calcProgress = (current, target) => Math.min((current / target) * 100, 100);

  return (
    <div className="w-full max-w-3xl text-center space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="text-xl font-bold text-gray-800 mb-6">Today's Progress</div>
        
        {/* Calories Progress */}
        <div className="mb-6 text-left">
          <div className="flex justify-between text-sm font-bold text-gray-700 mb-1">
            <span>🔥 Calories</span>
            <span>{consumed.calories} / {savedTargets.calories} kcal</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
            <div 
              className="bg-emerald-500 h-4 rounded-full transition-all duration-1000 ease-out" 
              style={{ width: `${calcProgress(consumed.calories, savedTargets.calories)}%` }}
            ></div>
          </div>
        </div>

        {/* Macros Progress Grid */}
        <div className="grid grid-cols-3 gap-6 text-left">
          {/* Protein */}
          <div>
            <div className="flex justify-between text-xs font-bold text-blue-700 mb-1">
              <span>🥩 Pro</span>
              <span>{consumed.protein} / {savedTargets.protein}g</span>
            </div>
            <div className="w-full bg-blue-50 rounded-full h-2 overflow-hidden">
              <div className="bg-blue-500 h-2 transition-all duration-1000" style={{ width: `${calcProgress(consumed.protein, savedTargets.protein)}%` }}></div>
            </div>
          </div>
          
          {/* Carbs */}
          <div>
            <div className="flex justify-between text-xs font-bold text-amber-700 mb-1">
              <span>🌾 Carb</span>
              <span>{consumed.carbs} / {savedTargets.carbs}g</span>
            </div>
            <div className="w-full bg-amber-50 rounded-full h-2 overflow-hidden">
              <div className="bg-amber-500 h-2 transition-all duration-1000" style={{ width: `${calcProgress(consumed.carbs, savedTargets.carbs)}%` }}></div>
            </div>
          </div>

          {/* Fat */}
          <div>
            <div className="flex justify-between text-xs font-bold text-rose-700 mb-1">
              <span>🥑 Fat</span>
              <span>{consumed.fat} / {savedTargets.fat}g</span>
            </div>
            <div className="w-full bg-rose-50 rounded-full h-2 overflow-hidden">
              <div className="bg-rose-500 h-2 transition-all duration-1000" style={{ width: `${calcProgress(consumed.fat, savedTargets.fat)}%` }}></div>
            </div>
          </div>
        </div>
      </div>
      
      <button 
        onClick={handleGenerateMeals} 
        disabled={loadingMeals}
        className="w-full bg-indigo-600 text-white py-4 rounded-2xl hover:bg-indigo-700 font-bold disabled:opacity-50 transition-all shadow-md text-lg"
      >
        {loadingMeals ? '🧠 Chef  is thinking...' : (hasMeals ? '🔄 Generate New Meal Options' : '✨ Generate Custom AI Meal Plan')}
      </button>
    </div>
  );
}