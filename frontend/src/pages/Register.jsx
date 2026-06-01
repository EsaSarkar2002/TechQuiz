import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault(); // Prevents the page from refreshing
    try {
      // Make sure this matches your actual .NET backend port! (e.g., 7104)
      await axios.post('http://localhost:5246/api/Auth/register', formData);
      setMessage('Registration successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000); // Redirect after 2 seconds
    } catch (error) {
      setMessage(error.response?.data || 'An error occurred during registration.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f4f8] py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="bg-white p-8 sm:p-10 rounded-3xl border-4 border-slate-100 shadow-[0_8px_0_0_#e2e8f0] w-full max-w-md transform transition-all">
        
        {/* Playful Header Section */}
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="w-20 h-20 bg-pink-400 rounded-3xl rotate-6 flex items-center justify-center text-white text-4xl shadow-[0_6px_0_0_#be185d] mb-6">
            ✨
          </div>
          <h2 className="text-3xl font-black text-slate-800 text-center tracking-tight uppercase">
            Join <span className="text-pink-500">TechQuiz</span>!
          </h2>
          <p className="text-slate-500 font-bold mt-2 text-sm uppercase tracking-wide text-center">
            Create an account to start playing.
          </p>
        </div>
        
        {/* Form Section */}
        <form onSubmit={handleRegister} className="flex flex-col space-y-5">
          {/* Chunky Username Input */}
          <div>
            <input 
              name="username" 
              type="text" 
              placeholder="Choose a Username" 
              onChange={handleChange} 
              required 
              className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-4 border-slate-200 focus:outline-none focus:border-pink-400 focus:bg-white text-slate-700 font-bold text-lg transition-all placeholder-slate-400 shadow-inner"
            />
          </div>

          {/* Chunky Email Input */}
          <div>
            <input 
              name="email" 
              type="email" 
              placeholder="Email Address" 
              onChange={handleChange} 
              required 
              className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-4 border-slate-200 focus:outline-none focus:border-pink-400 focus:bg-white text-slate-700 font-bold text-lg transition-all placeholder-slate-400 shadow-inner"
            />
          </div>
          
          {/* Chunky Password Input */}
          <div>
            <input 
              name="password" 
              type="password" 
              placeholder="Create a Password" 
              onChange={handleChange} 
              required 
              className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-4 border-slate-200 focus:outline-none focus:border-pink-400 focus:bg-white text-slate-700 font-bold text-lg transition-all placeholder-slate-400 shadow-inner"
            />
          </div>

          {/* 3D Action Button */}
          <button 
            type="submit"
            className="w-full mt-4 bg-emerald-400 text-white font-black text-xl py-4 rounded-2xl shadow-[0_6px_0_0_#047857] hover:-translate-y-0.5 hover:shadow-[0_8px_0_0_#047857] active:translate-y-2 active:shadow-none transition-all uppercase tracking-wider flex items-center justify-center gap-2"
          >
            Sign Up! 🎈
          </button>
        </form>

        {/* Bouncy Error Handling */}
        {message && (
          <div className="mt-6 p-4 bg-rose-100 border-2 border-rose-300 text-rose-700 text-base font-bold rounded-2xl shadow-[0_4px_0_0_#fda4af] flex items-center justify-center gap-2 text-center">
            <span className="text-xl">⚠️</span> {message}
          </div>
        )}
        
        {/* Gamified Footer Link */}
        <div className="mt-8 text-center pt-6 border-t-4 border-slate-100">
          <p className="text-slate-500 font-bold">
            Already playing?
          </p>
          <Link to="/login" className="inline-block mt-3 px-6 py-3 bg-slate-100 text-pink-500 font-black uppercase tracking-wider rounded-xl border-2 border-slate-200 shadow-[0_4px_0_0_#e2e8f0] hover:bg-pink-50 hover:translate-y-0.5 hover:shadow-[0_2px_0_0_#e2e8f0] active:translate-y-2 active:shadow-none transition-all">
            Login Here 🎮
          </Link>
        </div>
        
      </div>
    </div>
  );
}

export default Register;