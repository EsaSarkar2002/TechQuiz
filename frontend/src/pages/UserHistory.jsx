import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function UserHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null); // Tracks which quiz review is currently open
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/login');

      try {
        const response = await axios.get('http://localhost:5246/api/quizzes/my-history', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setHistory(response.data);
      } catch (err) {
        console.error("Failed to fetch history", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [navigate]);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id); // Opens or closes the review panel
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center px-4">
        <div className="p-8 bg-white border-4 border-slate-200 rounded-3xl shadow-[0_8px_0_0_#e2e8f0] text-slate-500 font-black text-2xl flex flex-col items-center gap-4 animate-pulse">
          <span className="text-5xl">⏳</span> Fetching your records...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f4f8] py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        
        {/* Gamified Chunky Back Button */}
        <button 
          onClick={() => navigate('/')} 
          className="mb-8 flex items-center gap-2 px-6 py-3 bg-white text-slate-700 font-black uppercase tracking-wider rounded-2xl border-2 border-slate-200 shadow-[0_4px_0_0_#e2e8f0] hover:translate-y-1 hover:shadow-[0_2px_0_0_#e2e8f0] active:translate-y-2 active:shadow-none transition-all"
        >
          <span className="text-2xl leading-none">🏠</span> Back to Dashboard
        </button>

        {/* Playful Page Header Card */}
        <div className="mb-10 flex flex-col sm:flex-row items-center gap-6 bg-white p-8 rounded-3xl shadow-[0_8px_0_0_#e2e8f0] border-2 border-slate-100 text-center sm:text-left">
          <div className="w-16 h-16 bg-sky-400 rounded-2xl -rotate-6 flex items-center justify-center text-white text-4xl shadow-[0_4px_0_0_#0284c7] flex-shrink-0">
            📈
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">
              My <span className="text-sky-500">History</span>
            </h2>
            <p className="text-slate-500 font-bold mt-2 text-sm uppercase tracking-wide">
              Review your past attempts and learn from your mistakes!
            </p>
          </div>
        </div>

        {/* Empty State */}
        {history.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border-4 border-dashed border-slate-200 shadow-sm">
            <div className="text-6xl mb-4">💤</div>
            <h3 className="text-2xl font-black text-slate-700 mb-2 uppercase tracking-wide">No History Yet!</h3>
            <p className="text-slate-500 font-bold mb-6">Go take a quiz to start building your profile.</p>
            <button 
              onClick={() => navigate('/')}
              className="px-8 py-4 bg-emerald-400 text-white font-black text-lg rounded-2xl shadow-[0_6px_0_0_#047857] hover:translate-y-1 hover:shadow-[0_4px_0_0_#047857] active:translate-y-2 active:shadow-none transition-all uppercase tracking-wider"
            >
              Start Playing 🚀
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {history.map((attempt) => {
              const isSuccess = attempt.percentage >= 70;
              const isExpanded = expandedId === attempt.id;

              return (
                <div key={attempt.id} className={`bg-white rounded-3xl border-4 ${isSuccess ? 'border-emerald-300' : 'border-orange-300'} shadow-[0_6px_0_0_#e2e8f0] overflow-hidden transition-all`}>
                  
                  {/* MAIN CARD HEADER */}
                  <div className="p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-center gap-6 relative">
                    
                    {/* Status Watermark */}
                    <div className="absolute top-4 right-6 text-5xl opacity-10">
                      {isSuccess ? "🏆" : "💪"}
                    </div>

                    <div className="flex-1 text-center sm:text-left z-10">
                      <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-3">
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 font-black text-xs uppercase rounded-lg border-2 border-slate-200">
                          {attempt.levelName}
                        </span>
                        <span className="px-3 py-1 bg-sky-50 text-sky-600 font-black text-xs uppercase rounded-lg border-2 border-sky-200">
                          {attempt.categoryName}
                        </span>
                      </div>
                      
                      <h3 className="text-2xl font-black text-slate-800 uppercase tracking-wide mb-1">
                        {attempt.quizTitle}
                      </h3>
                      <p className="text-slate-500 font-bold text-sm">
                        {new Date(attempt.completedAt).toLocaleDateString()} at {new Date(attempt.completedAt).toLocaleTimeString()}
                      </p>
                    </div>

                    <div className="flex flex-col items-center sm:items-end z-10">
                      <h2 className={`text-5xl font-black drop-shadow-sm ${isSuccess ? 'text-emerald-500' : 'text-orange-500'}`}>
                        {attempt.percentage}%
                      </h2>
                      <p className="text-slate-600 font-black mt-1">
                        {attempt.score} / {attempt.totalQuestions} Points
                      </p>
                      
                      <button 
                        onClick={() => toggleExpand(attempt.id)}
                        className="mt-4 px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl border-2 border-slate-200 hover:bg-slate-200 transition-colors flex items-center gap-2"
                      >
                        {isExpanded ? 'Hide Details 🔼' : 'View Details 👁️'}
                      </button>
                    </div>
                  </div>

                  {/* EXPANDABLE REVIEW SECTION */}
                  {isExpanded && (
                    <div className="bg-slate-50 p-6 sm:p-8 border-t-4 border-slate-100">
                      <h4 className="text-lg font-black text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <span>📝</span> Question Review
                      </h4>
                      
                      <div className="flex flex-col gap-4">
                        {attempt.review.map((item, idx) => (
                          <div key={idx} className={`p-5 bg-white rounded-2xl border-2 ${item.isCorrect ? 'border-emerald-200' : 'border-rose-200'} shadow-sm`}>
                            
                            <p className="font-black text-slate-800 mb-3">
                              <span className="text-slate-400 mr-2">Q{idx + 1}:</span> 
                              {item.questionText}
                            </p>

                            <div className={`p-3 rounded-xl text-sm font-bold mb-2 ${item.isCorrect ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                              Your Answer: {item.userAnswer} {item.isCorrect && '✅'}
                            </div>

                            {!item.isCorrect && (
                              <div className="p-3 rounded-xl text-sm font-bold bg-slate-100 text-slate-600">
                                Correct Answer: <span className="text-emerald-600">{item.correctAnswer}</span>
                              </div>
                            )}

                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserHistory;