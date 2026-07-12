import React, { useState } from 'react';
import OnboardingForm from './components/OnboardingForm';
import MacroDashboard from './components/MacroDashboard';
import MealCard from './components/MealCard';
import RecipeModal from './components/RecipeModel'; // Ensure this matches your actual filename (Modal vs Model)
import CommunityFeed from './components/CommunityFeed';

export default function App() {
  const [formData, setFormData] = useState({
    weight: 70, height: 165, age: 30, gender: 'female', goal: 'lose_fat'
  });
  const [savedTargets, setSavedTargets] = useState(null);
  const [loadingMeals, setLoadingMeals] = useState(false);
  const [meals, setMeals] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [consumed, setConsumed] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('https://func-nutrition-az9002026.azurewebsites.net/api/user-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, user_id: 'test_user_01' })
      });

      // 1. Check if the response is actually OK
      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);

      const data = await res.json();
      console.log("SUCCESS! Data received:", data);

      // 2. LOG THE KEY YOU ARE LOOKING FOR
      console.log("Checking for dailyTargets:", data.dailyTargets);

      if (data.dailyTargets) {
        setSavedTargets(data.dailyTargets);
        alert("Profile Saved!");
      } else {
        alert("Success! But the backend didn't return 'dailyTargets'. Check your console log!");
      }
    } catch (err) {
      console.error("Frontend Logic Error:", err);
      alert("Error: " + err.message);
    }
  };


  React.useEffect(() => {
    const handleMealLog = (e) => setConsumed(e.detail);
    window.addEventListener('mealLogged', handleMealLog);
    return () => window.removeEventListener('mealLogged', handleMealLog);
  }, []);

  const handleGenerateMeals = async () => {
    setLoadingMeals(true);
    try {
      const res = await fetch('https://func-nutrition-az9002026.azurewebsites.net/api/generate-meals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ macros: savedTargets })
      });
      const data = await res.json();
      if (!res.ok) {
        // This line will now pop up the EXACT error from Python (e.g., "Overloaded Credentials")
        throw new Error(data.error || "Failed to generate meals.");
      }
      if (data.meals) setMeals(data.meals);
    } catch (err) {
      alert("Failed to generate meals."+err.message);
    } finally {
      setLoadingMeals(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 flex flex-col items-center">
      
      {/* Navigation Bar */}
      <nav className="w-full bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40 mb-8 p-4 flex justify-center gap-8">
        <button 
          onClick={() => setActiveTab('dashboard')} 
          className={`font-bold text-lg ${activeTab === 'dashboard' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-800'}`}
        >
          My Dashboard
        </button>
        <button 
          onClick={() => setActiveTab('community')} 
          className={`font-bold text-lg ${activeTab === 'community' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-800'}`}
        >
          Community Feed
        </button>
      </nav>

      <div className="w-full px-8 flex flex-col items-center pb-20">
        {/* Render Tab Content based on selection */}
        {activeTab === 'dashboard' ? (
          <>
            <div className="text-2xl font-bold mb-6 text-gray-800">Nutrition SaaS Platform</div>
            
            {!savedTargets ? (
              <OnboardingForm 
                formData={formData} 
                setFormData={setFormData} 
                handleSubmit={handleSubmit} 
              />
            ) : (
              <MacroDashboard 
                savedTargets={savedTargets} 
                consumed={consumed} 
                loadingMeals={loadingMeals} 
                handleGenerateMeals={handleGenerateMeals}
                hasMeals={meals.length > 0}
              />
            )}

            {meals.length > 0 && (
              <div className="mt-12 w-full max-w-6xl animate-in fade-in flex flex-col gap-10">
                {['Breakfast', 'Lunch', 'Dinner'].map((category) => {
                  const categoryMeals = meals.filter(m => m.meal === category);
                  if (categoryMeals.length === 0) return null;

                  return (
                    <div key={category} className="w-full">
                      <div className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">{category} Options</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categoryMeals.map((meal, idx) => (
                          <div key={idx} onClick={() => setSelectedMeal(meal)} className="cursor-pointer hover:scale-[1.02] transition-transform">
                            <MealCard meal={meal} />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <CommunityFeed setSelectedMeal={setSelectedMeal} />
        )}
      </div> 
      
      {/* Modal floats on top of everything when selectedMeal is set */}
      {selectedMeal && (
        <RecipeModal meal={selectedMeal} onClose={() => setSelectedMeal(null)} />
      )}
    </div>
  );
}
