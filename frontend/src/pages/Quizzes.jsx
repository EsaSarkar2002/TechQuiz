import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

function Quizzes() {
  const { categoryId } = useParams(); 
  const [quizzes, setQuizzes] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuizzes = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        // CHANGED: Pointing to our new History-Enriched Endpoint!
        const response = await axios.get(`http://localhost:5246/api/quizzes/category/${categoryId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setQuizzes(response.data);
      } catch (err) {
        console.error("Failed to fetch quizzes", err);
        setError('Could not load quizzes.');
      }
    };

    fetchQuizzes();
  }, [categoryId, navigate]);

  return (
    <div className="min-h-screen bg-[#f0f4f8] py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        
        {/* Gamified Chunky Back Button */}
        <button 
          onClick={() => navigate(-1)} // Made this navigate(-1) so it safely goes back
          className="mb-8 flex items-center gap-2 px-6 py-3 bg-white text-slate-700 font-black uppercase tracking-wider rounded-2xl border-2 border-slate-200 shadow-[0_4px_0_0_#e2e8f0] hover:translate-y-1 hover:shadow-[0_2px_0_0_#e2e8f0] active:translate-y-2 active:shadow-none transition-all"
        >
          <span className="text-2xl leading-none">👈</span> Back to Categories
        </button>

        {/* Playful Page Header Card */}
        <div className="mb-10 flex flex-col sm:flex-row items-center gap-6 bg-white p-8 rounded-3xl shadow-[0_8px_0_0_#e2e8f0] border-2 border-slate-100 text-center sm:text-left">
          {/* Tilted Header Icon */}
          <div className="w-16 h-16 bg-emerald-400 rounded-2xl rotate-6 flex items-center justify-center text-white text-4xl shadow-[0_4px_0_0_#047857] flex-shrink-0">
            🎮
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">
              Available <span className="text-emerald-500">Quizzes</span>!
            </h2>
            <p className="text-slate-500 font-bold mt-2 text-sm uppercase tracking-wide">
              Select a challenge below. You can retry as many times as you want to perfect your score!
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
        {quizzes.length === 0 && !error && (
          <div className="text-center py-16 bg-white rounded-3xl border-4 border-dashed border-slate-200 shadow-sm">
            <div className="text-6xl mb-4">💤</div>
            <h3 className="text-2xl font-black text-slate-700 mb-2 uppercase tracking-wide">Nothing here yet!</h3>
            <p className="text-slate-500 font-bold">There are no quizzes published for this category. Check back soon!</p>
          </div>
        )}

        {/* Bouncy Action Cards List (Now with History!) */}
        <div className="space-y-6">
          {quizzes.map((quiz, index) => {
            
            // 1. Calculate History Stats safely
            const bestPercentage = quiz.totalQuestions > 0 
              ? Math.round((quiz.bestScore / quiz.totalQuestions) * 100) 
              : 0;

            const isMastered = bestPercentage >= 70;
            const isAttempted = quiz.attemptsCount > 0 && !isMastered;
            const notStarted = quiz.attemptsCount === 0;

            // 2. Base Gamified UI Themes (for the number bubble and button)
            const themes = [
              { bg: "bg-sky-400", shadowClass: "shadow-[0_6px_0_0_#0284c7]" },
              { bg: "bg-pink-400", shadowClass: "shadow-[0_6px_0_0_#db2777]" },
              { bg: "bg-lime-500", shadowClass: "shadow-[0_6px_0_0_#4d7c0f]" },
              { bg: "bg-indigo-400", shadowClass: "shadow-[0_6px_0_0_#4338ca]" }
            ];
            const theme = themes[index % themes.length];

            // 3. Dynamic Card Styling based on their previous attempts
            let cardBg = "bg-white";
            let cardBorder = "border-slate-100";
            let badgeLabel = "NEW ✨";
            let badgeStyle = "bg-slate-100 text-slate-500 border-slate-200";
            let buttonText = "Start 🚀";

            if (isMastered) {
              cardBg = "bg-emerald-50";
              cardBorder = "border-emerald-300";
              badgeLabel = "MASTERED 🏆";
              badgeStyle = "bg-emerald-400 text-white border-emerald-500 shadow-[0_2px_0_0_#047857]";
              buttonText = "Replay 🎯";
            } else if (isAttempted) {
              cardBg = "bg-orange-50";
              cardBorder = "border-orange-300";
              badgeLabel = "KEEP TRYING 💪";
              badgeStyle = "bg-orange-400 text-white border-orange-500 shadow-[0_2px_0_0_#c2410c]";
              buttonText = "Try Again 🔄";
            }

            return (
              <div 
                key={quiz.id} 
                className={`${cardBg} p-6 sm:p-8 rounded-3xl border-4 ${cardBorder} shadow-[0_6px_0_0_#e2e8f0] flex flex-col sm:flex-row justify-between items-center gap-6 relative transition-colors`}
              >
                
                {/* 📌 Dynamic Floating Badge */}
                <div className={`absolute -top-4 right-6 px-4 py-1 rounded-full font-black text-sm border-2 tracking-wide ${badgeStyle}`}>
                  {badgeLabel}
                </div>

                {/* Quiz Details */}
                <div className="flex items-center gap-5 w-full sm:w-auto mt-2 sm:mt-0">
                   {/* Level Number Bubble */}
                   <div className={`w-14 h-14 hidden sm:flex rounded-2xl ${theme.bg} text-white font-black items-center justify-center text-2xl flex-shrink-0 ${theme.shadowClass}`}>
                     {index + 1}
                   </div>
                   
                   <div>
                     <h3 className="text-2xl font-black text-slate-800 uppercase tracking-wide">
                       {quiz.title}
                     </h3>
                     <p className="text-slate-500 font-bold mt-1 text-sm line-clamp-2">
                       {quiz.description}
                     </p>

                     {/* Stats Row */}
                     <div className="flex items-center gap-4 mt-3">
                       <span className="text-xs font-black text-slate-400 uppercase bg-slate-100 px-3 py-1 rounded-lg">
                         📝 {quiz.totalQuestions} Qs
                       </span>
                       
                       {/* Show Best Score if they've attempted it */}
                       {!notStarted && (
                         <span className={`text-xs font-black uppercase px-3 py-1 rounded-lg ${isMastered ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                           Best Score: {bestPercentage}%
                         </span>
                       )}
                     </div>
                   </div>
                </div>
                
                {/* 3D Action Button */}
                <button 
                  onClick={() => navigate(`/quiz/${quiz.id}/take`)} // <-- Check that this route matches your App.jsx!
                  className={`w-full sm:w-auto px-8 py-4 ${theme.bg} text-white font-black text-lg rounded-2xl ${theme.shadowClass} hover:brightness-105 active:translate-y-2 active:shadow-none transition-all flex justify-center items-center gap-2 uppercase tracking-wider flex-shrink-0`}
                >
                  {buttonText}
                </button>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}

export default Quizzes;