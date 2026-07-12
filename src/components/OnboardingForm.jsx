import React from 'react';

export default function OnboardingForm({ formData, setFormData, handleSubmit }) {
  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm w-96 space-y-4 mb-8">
      <div>
        <label className="block text-sm font-medium text-gray-700">Weight (kg)</label>
        <input type="number" className="w-full border p-2 rounded" value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value})} required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Height (cm)</label>
        <input type="number" className="w-full border p-2 rounded" value={formData.height} onChange={e => setFormData({...formData, height: e.target.value})} required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Age</label>
        <input type="number" className="w-full border p-2 rounded" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Goal</label>
        <select className="w-full border p-2 rounded" value={formData.goal} onChange={e => setFormData({...formData, goal: e.target.value})}>
          <option value="lose_fat">Lose Fat</option>
          <option value="maintain">Maintain</option>
          <option value="gain_muscle">Gain Muscle</option>
        </select>
      </div>
      <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors">
        Save Profile & Calculate Macros
      </button>
    </form>
  );
}