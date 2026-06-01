import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [levels, setLevels] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLevels = async () => {
      // 1. Grab the VIP wristband from the browser's storage
      const token = localStorage.getItem('token');
      
      // If they don't have a token, kick them back to login!
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        // CHANGED: We now point to the new '/available' endpoint!
        const response = await axios.get('http://localhost:5246/api/levels/available', {
          headers: { Authorization: `Bearer ${token}` } 
        });
        
        setLevels(response.data);
      } catch (err) {
        console.error("Failed to fetch levels", err);
        // If the backend returns 401 Unauthorized, the token is expired/invalid
        if (err.response && err.response.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        } else {
          setError('Could not load quiz levels.');
        }
      }
    };

    fetchLevels();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token'); // Destroy the wristband
    navigate('/login');
  };

 return (
    <div className="min-h-screen bg-[#f0f4f8] py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* Top Header - Bouncy and Friendly */}
        <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-6 rounded-3xl shadow-[0_8px_0_0_#e2e8f0] mb-12 border-2 border-slate-100">
          <div className="flex items-center gap-4 mb-6 sm:mb-0">
            {/* Playful App Icon */}
            <div className="w-14 h-14 bg-blue-500 rounded-2xl rotate-3 hover:rotate-6 transition-transform flex items-center justify-center text-white font-black text-3xl shadow-[0_4px_0_0_#2563eb]">
              ?
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-3xl font-black text-slate-800 tracking-tight">
                Tech<span className="text-blue-500">Quiz</span>
              </h2>
              <p className="text-slate-500 font-bold mt-1 text-sm uppercase tracking-wide">Let's learn something new!</p>
            </div>
          </div>
          
          {/* USER ACTIONS MENU */}
          <div className="flex flex-wrap justify-center items-center gap-3">
            
            {/* Profile Avatar Icon */}
            <button 
              onClick={() => navigate('/profile')} 
              title="My Profile"
              className="w-12 h-12 bg-slate-100 text-slate-500 text-2xl flex items-center justify-center rounded-full border-2 border-slate-200 shadow-[0_4px_0_0_#cbd5e1] hover:mt-1 hover:shadow-[0_2px_0_0_#cbd5e1] active:mt-2 active:shadow-none transition-all"
            >
              👤
            </button>

            {/* Gamified History Button */}
            <button 
              onClick={() => navigate('/history')} 
              className="px-6 py-3 bg-sky-400 text-white font-black uppercase tracking-wider rounded-2xl shadow-[0_6px_0_0_#0284c7] hover:mt-1 hover:shadow-[0_4px_0_0_#0284c7] active:mt-3 active:shadow-none transition-all flex items-center gap-2"
            >
              <span className="text-xl">📈</span> History
            </button>

            {/* Log Out Button */}
            <button 
              onClick={handleLogout} 
              className="px-6 py-3 bg-rose-500 text-white font-black uppercase tracking-wider rounded-2xl shadow-[0_6px_0_0_#be123c] hover:mt-1 hover:shadow-[0_4px_0_0_#be123c] active:mt-3 active:shadow-none transition-all flex items-center gap-2"
            >
              Log Out
            </button>
          </div>

        </div>

        {/* Dynamic Error Handling */}
        {error && (
          <div className="mb-10 p-4 bg-rose-100 border-2 border-rose-300 text-rose-700 text-lg font-bold rounded-2xl shadow-[0_4px_0_0_#fda4af] flex justify-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}
        
        {/* Main Content Header */}
        <div className="mb-8 text-center sm:text-left">
          <h3 className="text-2xl font-black text-slate-800">Pick your level! 🚀</h3>
        </div>

        {/* ADDED: Gamified Empty State if there are no populated levels */}
        {levels.length === 0 && !error && (
          <div className="text-center py-16 bg-white rounded-3xl border-4 border-dashed border-slate-200 shadow-sm mt-8">
            <div className="text-6xl mb-4">🚧</div>
            <h3 className="text-2xl font-black text-slate-700 mb-2 uppercase tracking-wide">Under Construction!</h3>
            <p className="text-slate-500 font-bold">The Admins are currently building new quizzes. Check back soon!</p>
          </div>
        )}
        
        {/* Levels Grid - 3D Gamified Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {levels.map((level, index) => {
            // Cheerful, primary colors for the game cards
            const themes = [
              { bg: "bg-emerald-400", shadow: "#047857", icon: "🌱" }, // Green
              { bg: "bg-amber-400", shadow: "#b45309", icon: "⭐" },   // Yellow
              { bg: "bg-purple-400", shadow: "#6d28d9", icon: "🔥" }   // Purple
            ];
            const theme = themes[index % themes.length];

            return (
              <div 
                key={level.id} 
                onClick={() => navigate(`/level/${level.id}/categories`)}
                className={`group ${theme.bg} rounded-3xl p-8 border-4 border-white cursor-pointer flex flex-col items-center text-center transform transition-all hover:-translate-y-1 hover:brightness-105 active:translate-y-2 active:brightness-95`}
                style={{ boxShadow: `0 10px 0 0 ${theme.shadow}` }} // Creates the 3D block effect
              >
                {/* Level Icon */}
                <div className="w-20 h-20 bg-white/30 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-5xl">{theme.icon}</span>
                </div>
                
                {/* Level Title */}
                <h2 className="text-4xl font-black text-white mb-2 drop-shadow-sm uppercase tracking-wide">
                  {level.name}
                </h2>
                
                {/* Descriptive Text */}
                <p className="text-white font-bold mb-8 opacity-90">
                  Unlock {level.name.toLowerCase()} challenges.
                </p>

                {/* 3D Play Button */}
                <div className="mt-auto px-8 py-4 bg-white text-slate-800 font-black text-lg rounded-2xl shadow-[0_4px_0_0_#cbd5e1] group-hover:shadow-[0_6px_0_0_#cbd5e1] group-hover:-translate-y-1 group-active:translate-y-1 group-active:shadow-none transition-all flex items-center justify-center w-full uppercase tracking-wider">
                  Play Now
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;