import React, { useState, useEffect } from 'react';

export default function RecipeModal({ meal, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Chat State
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState([
    { role: 'bot', text: `Hi! I'm your AI Chef. We're making ${meal.title}. What questions do you have?` }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Fetch Steps on load
  useEffect(() => {
    const fetchDetails = async () => {
      // NEW: If the meal already has instructions (Community Post), skip fetching!
      if (meal.ingredients && meal.instructions) {
        setDetails({ ingredients: meal.ingredients, instructions: meal.instructions });
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('https://func-nutrition-az9002026.azurewebsites.net/api/recipe-details', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ meal })
        });
        const data = await res.json();
        setDetails(data);
      } catch (err) {
        alert("Failed to load recipe details.");
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [meal]);

  const handleChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput("");
    setIsTyping(true);

    try {
      const res = await fetch('https://func-nutrition-az9002026.azurewebsites.net/api/recipe-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meal, message: userMsg })
      });
      const data = await res.json();
      setChatHistory(prev => [...prev, { role: 'bot', text: data.reply }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'bot', text: "Connection error!" }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-5xl h-[80vh] flex overflow-hidden shadow-2xl">
        
        {/* Left Side: Recipe Details */}
        <div className="w-2/3 p-8 overflow-y-auto border-r border-gray-200">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="text-3xl font-black text-gray-900">{meal.title}</div>
              <p className="text-gray-500 mt-1">{meal.description}</p>
              
              {/* NEW LOG MEAL BUTTON */}
              <button 
                onClick={async () => {
                  try {
                    const res = await fetch('https://func-nutrition-az9002026.azurewebsites.net/api/log-meal', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ meal })
                    });
                    const data = await res.json();
                    if (data.consumed) {
                      window.dispatchEvent(new CustomEvent('mealLogged', { detail: data.consumed }));
                      alert("Meal logged successfully! Macros updated.");
                      onClose(); // Close modal after logging
                    }
                  } catch (e) {
                    alert("Failed to log meal.");
                  }
                }}
                className="mt-4 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold shadow-sm transition-colors"
              >
                ✅ I Ate This! (Log Meal)
              </button>

            </div>
            <button onClick={onClose} className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200">Close</button>
          </div>

          {loading ? (
            <div className="animate-pulse flex space-x-4">
              <div className="flex-1 space-y-4 py-1">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              </div>
            </div>
          ) : (
            <>
              <h3 className="text-xl font-bold mb-3">Ingredients</h3>
              <ul className="list-disc pl-5 mb-8 space-y-1">
                {details?.ingredients?.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
              <h3 className="text-xl font-bold mb-3">Instructions</h3>
              <ol className="list-decimal pl-5 space-y-3">
                {details?.instructions?.map((step, i) => <li key={i}>{step}</li>)}
              </ol>
            </>
          )}
        </div>

        {/* Right Side: Chatbot */}
        <div className="w-1/3 bg-gray-50 flex flex-col">
          <div className="p-4 bg-indigo-600 text-white font-bold">🤖 AI Sous-Chef</div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-lg text-sm max-w-[85%] ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-800'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && <div className="text-gray-400 text-sm italic">Chef is typing...</div>}
          </div>

          <form onSubmit={handleChat} className="p-4 bg-white border-t border-gray-200 flex gap-2">
            <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} className="flex-1 border rounded p-2 text-sm" placeholder="Ask about this recipe..." />
            <button type="submit" className="bg-indigo-600 text-white px-4 rounded hover:bg-indigo-700">Send</button>
          </form>
        </div>

      </div>
    </div>
  );
}