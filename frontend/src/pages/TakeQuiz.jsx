import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

function TakeQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  // CHANGED: We now store the entire "result" object instead of just a number!
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQuestions = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/login");

      try {
        const response = await axios.get(
          `http://localhost:5246/api/quizzes/${quizId}/questions`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setQuestions(response.data);
      } catch (err) {
        console.error(err);
        setError("Could not load quiz questions.");
      }
    };
    fetchQuestions();
  }, [quizId, navigate]);

  const handleSelectOption = (questionId, optionId) => {
    setAnswers({ ...answers, [questionId]: optionId });
  };

  const handleSubmit = async () => {
    const token = localStorage.getItem("token");

    // 1. Build the exact data structure the backend expects
    const submissionData = {
      quizId: parseInt(quizId),
      answers: Object.entries(answers).map(([qId, oId]) => ({
        questionId: parseInt(qId),
        selectedOptionId: oId,
      })),
    };

    // 2. Send the correctly built data to the backend
    try {
      const response = await axios.post(
        `http://localhost:5246/api/quizzes/${quizId}/submit`,
        submissionData,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      // Save the massive Report Card object into our state!
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError("There was a problem submitting your quiz.");
    }
  };

  // ==========================================
  // ERROR & LOADING STATES
  // ==========================================
  if (error) {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center px-4">
        <div className="p-6 bg-rose-100 border-4 border-rose-300 rounded-3xl shadow-[0_8px_0_0_#fda4af] text-rose-700 font-black text-xl flex items-center gap-3">
          <span className="text-3xl">⚠️</span> {error}
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center px-4">
        <div className="p-8 bg-white border-4 border-slate-200 rounded-3xl shadow-[0_8px_0_0_#e2e8f0] text-slate-500 font-black text-2xl flex flex-col items-center gap-4 animate-pulse">
          <span className="text-5xl">⏳</span> Preparing your challenge...
        </div>
      </div>
    );
  }

  // ==========================================
  // THE NEW BEAUTIFUL RESULTS SCREEN!
  // ==========================================
  if (result !== null) {
    const isSuccess = result.percentage >= 70;

    return (
      <div className="min-h-screen bg-[#f0f4f8] py-10 px-4 sm:px-6 lg:px-8 font-sans">
        <div className="max-w-3xl mx-auto">
          {/* Gamified Top Score Banner */}
          <div
            className={`text-center p-10 rounded-3xl border-4 border-white mb-10 transform transition-all hover:-translate-y-1 ${isSuccess ? "bg-emerald-400" : "bg-orange-400"}`}
            style={{
              boxShadow: `0 12px 0 0 ${isSuccess ? "#047857" : "#c2410c"}`,
            }}
          >
            <div className="text-6xl mb-4">{isSuccess ? "🎉" : "💡"}</div>
            <h1 className="text-4xl font-black text-white uppercase tracking-wider drop-shadow-sm">
              {isSuccess ? "Great Job!" : "Keep Practicing!"}
            </h1>
            <h2 className="text-7xl font-black text-white my-4 drop-shadow-md">
              {result.percentage}%
            </h2>
            <h3 className="text-xl font-bold text-white/90 bg-black/10 inline-block px-6 py-2 rounded-full">
              You scored {result.score} out of {result.totalQuestions}
            </h3>
          </div>

          {/* Detailed Question Review */}
          <h3 className="text-2xl font-black text-slate-700 mb-6 uppercase tracking-wide flex items-center gap-2">
            <span>📝</span> Quiz Review
          </h3>

          <div className="flex flex-col gap-6">
            {result.review.map((item, index) => (
              <div
                key={index}
                className={`p-6 bg-white rounded-3xl border-4 shadow-[0_6px_0_0_#e2e8f0] relative overflow-hidden ${item.isCorrect ? "border-emerald-300" : "border-rose-300"}`}
              >
                {/* Status Watermark */}
                <div className="absolute top-4 right-6 text-4xl opacity-20">
                  {item.isCorrect ? "✅" : "❌"}
                </div>

                <p className="font-black text-slate-800 text-lg mb-4 pr-10">
                  <span className="text-slate-400 mr-2">Q{index + 1}:</span>{" "}
                  {item.questionText}
                </p>

                <div
                  className={`p-4 rounded-2xl mb-2 font-bold ${item.isCorrect ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
                >
                  <strong>Your Answer:</strong> {item.userAnswer || "Skipped"}
                </div>

                {/* Only show the correct answer if they got it wrong! */}
                {!item.isCorrect && (
                  <div className="p-4 rounded-2xl bg-sky-50 text-sky-700 font-bold border border-sky-100 mt-2">
                    <strong>Correct Answer:</strong> {item.correctAnswer}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Gamified Back Button */}
          <button
            onClick={() => navigate("/")}
            className="mt-10 w-full py-5 bg-sky-400 text-white font-black text-xl rounded-2xl shadow-[0_8px_0_0_#0284c7] hover:brightness-105 active:translate-y-2 active:shadow-none transition-all uppercase tracking-widest flex items-center justify-center gap-3"
          >
            Back to Dashboard <span>🏠</span>
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // THE NORMAL QUESTION SCREEN
  // ==========================================
  const currentQuestion = questions[currentIndex];
  const isFirstQuestion = currentIndex === 0;
  const isLastQuestion = currentIndex === questions.length - 1;
  const progressPercentage = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-[#f0f4f8] py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        {/* Header Navigation */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black text-slate-500 uppercase tracking-widest">
            Question {currentIndex + 1}{" "}
            <span className="text-slate-300">/</span> {questions.length}
          </h2>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-white text-rose-500 font-bold rounded-xl border-2 border-slate-200 shadow-[0_4px_0_0_#e2e8f0] hover:translate-y-0.5 hover:shadow-[0_2px_0_0_#e2e8f0] active:translate-y-1 active:shadow-none transition-all flex items-center gap-2"
          >
            Exit <span>🚪</span>
          </button>
        </div>

        {/* Animated Progress Bar */}
        <div className="w-full bg-slate-200 h-4 rounded-full mb-8 shadow-inner overflow-hidden border border-slate-300">
          <div
            className="bg-emerald-400 h-full rounded-full transition-all duration-500 ease-out relative"
            style={{ width: `${progressPercentage}%` }}
          >
            {/* Sparkle reflection on the progress bar */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-white/30 rounded-t-full"></div>
          </div>
        </div>

        {/* Question Text Box */}
        <div className="mb-8 p-8 bg-white rounded-3xl border-4 border-slate-100 shadow-[0_8px_0_0_#e2e8f0] relative">
          {/* Cute Pin icon */}
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-sky-400 rounded-full border-4 border-white shadow-sm"></div>
          <strong className="block text-2xl sm:text-3xl font-black text-slate-800 text-center leading-snug">
            {currentQuestion.text}
          </strong>
        </div>

        {/* The Chunky Answer Options */}
        <div className="flex flex-col gap-4 mb-10">
          {currentQuestion.options?.map((option) => {
            const isSelected = answers[currentQuestion.id] === option.id;

            return (
              <label
                key={option.id}
                className={`block p-6 rounded-2xl border-4 cursor-pointer transition-all duration-200 relative overflow-hidden
                  ${
                    isSelected
                      ? "border-sky-400 bg-sky-50 translate-y-1 shadow-[0_2px_0_0_#38bdf8]"
                      : "border-slate-200 bg-white shadow-[0_6px_0_0_#e2e8f0] hover:-translate-y-1 hover:shadow-[0_8px_0_0_#e2e8f0]"
                  }`}
              >
                {/* Hidden physical radio button */}
                <input
                  type="radio"
                  name={`question-${currentQuestion.id}`}
                  value={option.id}
                  checked={isSelected}
                  onChange={() =>
                    handleSelectOption(currentQuestion.id, option.id)
                  }
                  className="hidden"
                />

                <div className="flex items-center gap-4">
                  {/* Custom Checkbox Circle */}
                  <div
                    className={`w-8 h-8 rounded-full border-4 flex-shrink-0 flex items-center justify-center transition-colors
                    ${isSelected ? "border-sky-400 bg-sky-400" : "border-slate-300 bg-transparent"}
                  `}
                  >
                    {isSelected && (
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    )}
                  </div>

                  {/* Option Text */}
                  <span
                    className={`text-lg font-bold ${isSelected ? "text-sky-800" : "text-slate-600"}`}
                  >
                    {option.text}
                  </span>
                </div>
              </label>
            );
          })}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center gap-4">
          <button
            disabled={isFirstQuestion}
            onClick={() => setCurrentIndex(currentIndex - 1)}
            className={`flex-1 py-4 font-black rounded-2xl text-lg transition-all ${
              isFirstQuestion
                ? "bg-slate-200 text-slate-400 cursor-not-allowed border-b-4 border-slate-300"
                : "bg-white text-slate-600 border-2 border-slate-200 shadow-[0_6px_0_0_#cbd5e1] hover:translate-y-1 hover:shadow-[0_4px_0_0_#cbd5e1] active:translate-y-2 active:shadow-none"
            }`}
          >
            👈 Previous
          </button>

          {!isLastQuestion ? (
            <button
              onClick={() => setCurrentIndex(currentIndex + 1)}
              className="flex-1 py-4 bg-sky-400 text-white font-black rounded-2xl text-lg shadow-[0_6px_0_0_#0284c7] hover:translate-y-1 hover:shadow-[0_4px_0_0_#0284c7] active:translate-y-2 active:shadow-none transition-all uppercase tracking-wider"
            >
              Next 👉
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="flex-1 py-4 bg-emerald-400 text-white font-black rounded-2xl text-lg shadow-[0_6px_0_0_#047857] hover:translate-y-1 hover:shadow-[0_4px_0_0_#047857] active:translate-y-2 active:shadow-none transition-all uppercase tracking-wider flex justify-center items-center gap-2"
            >
              Submit 🏁
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TakeQuiz;