import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

function Categories() {
  // Grab the levelId from the URL!
  const { levelId } = useParams(); 
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        // We inject the levelId right into the URL
        const response = await axios.get(`http://localhost:5246/api/levels/${levelId}/categories`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setCategories(response.data);
      } catch (err) {
        console.error("Failed to fetch categories", err);
        setError('Could not load categories.');
      }
    };

    fetchCategories();
  }, [levelId, navigate]);

  return (
    <div className="min-h-screen bg-[#f0f4f8] py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Chunky Gamified Back Button */}
        <button 
          onClick={() => navigate('/')} 
          className="mb-8 flex items-center gap-2 px-6 py-3 bg-white text-slate-700 font-black uppercase tracking-wider rounded-2xl border-2 border-slate-200 shadow-[0_4px_0_0_#e2e8f0] hover:translate-y-1 hover:shadow-[0_2px_0_0_#e2e8f0] active:translate-y-2 active:shadow-none transition-all"
        >
          <span className="text-2xl leading-none">👈</span> Back to Home
        </button>

        {/* Playful Page Header */}
        <div className="mb-10 flex flex-col sm:flex-row items-center gap-6 bg-white p-8 rounded-3xl shadow-[0_8px_0_0_#e2e8f0] border-2 border-slate-100 text-center sm:text-left">
          {/* Tilted Header Icon */}
          <div className="w-16 h-16 bg-sky-400 rounded-2xl -rotate-6 flex items-center justify-center text-white text-4xl shadow-[0_4px_0_0_#0284c7] flex-shrink-0">
            🗂️
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">
              Pick a <span className="text-sky-500">Category</span>!
            </h2>
            <p className="text-slate-500 font-bold mt-2 text-sm uppercase tracking-wide">
              What do you want to learn today?
            </p>
          </div>
        </div>
        
        {/* Bouncy Error Handling */}
        {error && (
          <div className="mb-10 p-4 bg-rose-100 border-2 border-rose-300 text-rose-700 text-lg font-bold rounded-2xl shadow-[0_4px_0_0_#fda4af] flex justify-center sm:justify-start gap-3 items-center">
            <span className="text-2xl">⚠️</span> {error}
          </div>
        )}

        {/* Gamified Empty State */}
        {categories.length === 0 && !error && (
          <div className="text-center py-16 bg-white rounded-3xl border-4 border-dashed border-slate-200 shadow-sm">
            <div className="text-6xl mb-4">🙈</div>
            <h3 className="text-2xl font-black text-slate-700 mb-2 uppercase tracking-wide">Aw, snap!</h3>
            <p className="text-slate-500 font-bold">There are no topics available for this level yet. Check back later!</p>
          </div>
        )}

        {/* 3D Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => {
            // Rotating vibrant colors for the category cards
            const themes = [
              { bg: "bg-sky-400", shadow: "#0284c7", icon: "💻" },   // Blue
              { bg: "bg-pink-400", shadow: "#db2777", icon: "🎨" },   // Pink
              { bg: "bg-lime-400", shadow: "#65a30d", icon: "⚙️" },   // Green
              { bg: "bg-orange-400", shadow: "#ea580c", icon: "🔥" }  // Orange
            ];
            const theme = themes[index % themes.length];

            return (
              <div 
                key={category.id} 
                onClick={() => navigate(`/category/${category.id}/quizzes`)}
                className={`group ${theme.bg} rounded-3xl p-6 border-4 border-white cursor-pointer flex flex-col items-center text-center transform transition-all hover:-translate-y-1 hover:brightness-105 active:translate-y-2 active:brightness-95`}
                style={{ boxShadow: `0 8px 0 0 ${theme.shadow}` }}
              >
                {/* Category Icon Bubble */}
                <div className="w-16 h-16 bg-white/30 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 text-3xl">
                  {theme.icon}
                </div>
                
                {/* Category Name */}
                <h3 className="text-2xl font-black text-white mb-2 drop-shadow-sm uppercase tracking-wide">
                  {category.name}
                </h3>
                
                <p className="text-white/90 font-bold text-sm mb-6">
                  Master {category.name} skills!
                </p>

                {/* 3D Explore Button */}
                <div className="mt-auto px-6 py-3 bg-white text-slate-800 font-black text-sm rounded-xl shadow-[0_4px_0_0_#cbd5e1] w-full uppercase tracking-wider group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_0_0_#cbd5e1] group-active:translate-y-1 group-active:shadow-none transition-all">
                  Explore
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}

export default Categories;