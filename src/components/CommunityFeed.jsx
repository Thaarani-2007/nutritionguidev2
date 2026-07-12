import React, { useState, useEffect } from 'react';

export default function CommunityFeed({ setSelectedMeal }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [newPost, setNewPost] = useState({ title: '', description: '', ingredients: '', instructions: '', calories: '', protein: '', carbs: '', fat: '' });
  const [imageFile, setImageFile] = useState(null);
  const [isPosting, setIsPosting] = useState(false);

  const fetchFeed = async () => {
    try {
      const res = await fetch('https://func-nutrition-az9002026.azurewebsites.net/api/community-feed');
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      console.error("Feed Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFeed(); }, []);

  const handlePost = async (e) => {
    e.preventDefault();
    setIsPosting(true);
    try {
      let finalImageUrl = null;

      // 1. If user selected an image, upload it to Azure Blob Storage first
      if (imageFile) {
        const ext = imageFile.name.split('.').pop();
        const sasRes = await fetch(`http://localhost:7071/api/get-upload-url?ext=${ext}`);
        
        if (!sasRes.ok) {
          throw new Error("Backend failed to generate Azure security token.");
        }

        const { uploadUrl, imageUrl } = await sasRes.json();
        
        // Upload directly to Azure
        const uploadRes = await fetch(uploadUrl, {
          method: 'PUT',
          headers: { 'x-ms-blob-type': 'BlockBlob' },
          body: imageFile
        });

        // NEW: If Azure blocks the upload (like a CORS error), stop the post!
        if (!uploadRes.ok) {
           throw new Error(`Azure blocked the image upload. Did you configure CORS? Status: ${uploadRes.status}`);
        }
        
        finalImageUrl = imageUrl;
      }

      


      // 2. Format ingredients and instructions into arrays
      const formattedPost = {
        ...newPost,
        author: 'Chef Demo',
        imageUrl: finalImageUrl,
        ingredients: newPost.ingredients.split('\n').filter(i => i.trim() !== ''),
        instructions: newPost.instructions.split('\n').filter(i => i.trim() !== '')
      };

      // 3. Save to Cosmos DB
      const res = await fetch('http://localhost:7071/api/community-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formattedPost)
      });

      if (!res.ok) throw new Error("Failed to save post to Cosmos DB.");

      setNewPost({ title: '', description: '', ingredients: '', instructions: '', calories: '', protein: '', carbs: '', fat: '' });
      setImageFile(null);
      fetchFeed();


      if (res.ok) {
        setNewPost({ title: '', description: '', ingredients: '', instructions: '', calories: '', protein: '', carbs: '', fat: '' });
        setImageFile(null);
        fetchFeed(); 
      }
    } catch (err) {
      console.error("Exact Upload Error:", err);
      alert(`Upload Failed: ${err.message}`);

    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Create Post Box */}
      <form onSubmit={handlePost} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="text-2xl font-bold text-gray-800 mb-6">📸 Share Your Masterpiece</div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <input type="text" placeholder="Recipe Title" required className="w-full border p-3 rounded-lg bg-gray-50" value={newPost.title} onChange={e => setNewPost({...newPost, title: e.target.value})} />
            <input type="text" placeholder="Short Description" required className="w-full border p-3 rounded-lg bg-gray-50" value={newPost.description} onChange={e => setNewPost({...newPost, description: e.target.value})} />
            
            <div className="grid grid-cols-4 gap-2">
              <input type="number" placeholder="Kcal" required className="border p-2 rounded bg-gray-50 text-sm" value={newPost.calories} onChange={e => setNewPost({...newPost, calories: e.target.value})} />
              <input type="number" placeholder="Pro (g)" required className="border p-2 rounded bg-gray-50 text-sm" value={newPost.protein} onChange={e => setNewPost({...newPost, protein: e.target.value})} />
              <input type="number" placeholder="Carb (g)" required className="border p-2 rounded bg-gray-50 text-sm" value={newPost.carbs} onChange={e => setNewPost({...newPost, carbs: e.target.value})} />
              <input type="number" placeholder="Fat (g)" required className="border p-2 rounded bg-gray-50 text-sm" value={newPost.fat} onChange={e => setNewPost({...newPost, fat: e.target.value})} />
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center bg-gray-50">
              <label className="cursor-pointer text-indigo-600 font-bold">
                Upload Recipe Photo
                <input type="file" className="hidden" accept="image/*" onChange={e => setImageFile(e.target.files[0])} />
              </label>
              {imageFile && <p className="text-xs text-green-600 mt-2">✓ {imageFile.name}</p>}
            </div>
          </div>

          <div className="space-y-4">
            <textarea placeholder="Ingredients (One per line)" required className="w-full border p-3 rounded-lg bg-gray-50 h-32" value={newPost.ingredients} onChange={e => setNewPost({...newPost, ingredients: e.target.value})} />
            <textarea placeholder="Instructions (One step per line)" required className="w-full border p-3 rounded-lg bg-gray-50 h-32" value={newPost.instructions} onChange={e => setNewPost({...newPost, instructions: e.target.value})} />
          </div>
        </div>

        <button type="submit" disabled={isPosting} className="w-full bg-indigo-600 text-white px-6 py-4 rounded-xl font-bold hover:bg-indigo-700 transition-colors text-lg">
          {isPosting ? 'Uploading...' : 'Publish to Feed 🚀'}
        </button>
      </form>

      {/* Feed Display */}
      <div className="space-y-8">
        {loading ? <p className="text-center text-gray-500">Loading recipes...</p> : 
          posts.map(post => (
            <div 
              key={post.id} 
              onClick={() => setSelectedMeal(post)}
              className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
            >
              {post.imageUrl && (
                <img src={post.imageUrl} alt={post.title} className="w-full h-64 object-cover" />
              )}
              
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-2xl font-black text-gray-900">{post.title}</h3>
                  <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">By {post.author}</span>
                </div>
                
                <p className="text-gray-600 mb-4">{post.description}</p>
                
                <div className="grid grid-cols-4 gap-2 text-xs font-bold text-gray-700 mb-4 bg-gray-50 p-3 rounded-lg">
                  <div>🔥 {post.calories} kcal</div>
                  <div className="text-blue-600">🥩 {post.protein}g</div>
                  <div className="text-amber-600">🌾 {post.carbs}g</div>
                  <div className="text-rose-600">🥑 {post.fat}g</div>
                </div>

                <p className="text-sm text-indigo-600 font-bold flex items-center gap-1">
                  Click to view full recipe & chat with AI Chef →
                </p>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}