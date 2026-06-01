import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5246/api/Auth/login', formData);
      
      // SAVE THE VIP WRISTBAND!
      const token= response.data.token;
      localStorage.setItem('token', token);

      const decoded=jwtDecode(token)

      const role = decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || decoded.role;
      console.log(role);
      if (role === 'Admin') {
        setMessage('Welcome back, Admin!');
        navigate('/admin'); 
      } else {
        setMessage('Login successful!');
        navigate('/'); 
      } 
    } catch (error) {
      setMessage('Invalid email or password.');
      console.log(error);
    }
  };

 return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f4f8] py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="bg-white p-8 sm:p-10 rounded-3xl border-4 border-slate-100 shadow-[0_8px_0_0_#e2e8f0] w-full max-w-md transform transition-all">
        
        {/* Playful Header Section */}
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="w-20 h-20 bg-sky-400 rounded-3xl -rotate-6 flex items-center justify-center text-white text-4xl shadow-[0_6px_0_0_#0284c7] mb-6">
            👋
          </div>
          <h2 className="text-3xl font-black text-slate-800 text-center tracking-tight uppercase">
            Welcome to <span className="text-sky-500">TechQuiz</span>!
          </h2>
          <p className="text-slate-500 font-bold mt-2 text-sm uppercase tracking-wide">
            Ready to play? Log in below.
          </p>
        </div>
        
        {/* Form Section */}
        <form onSubmit={handleLogin} className="flex flex-col space-y-5">
          {/* Chunky Email Input */}
          <div>
            <input 
              name="email" 
              type="email" 
              placeholder="Email Address" 
              onChange={handleChange} 
              required 
              className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-4 border-slate-200 focus:outline-none focus:border-sky-400 focus:bg-white text-slate-700 font-bold text-lg transition-all placeholder-slate-400 shadow-inner"
            />
          </div>
          
          {/* Chunky Password Input */}
          <div>
            <input 
              name="password" 
              type="password" 
              placeholder="Password" 
              onChange={handleChange} 
              required 
              className="w-full px-5 py-4 bg-slate-50 rounded-2xl border-4 border-slate-200 focus:outline-none focus:border-sky-400 focus:bg-white text-slate-700 font-bold text-lg transition-all placeholder-slate-400 shadow-inner"
            />
          </div>

          {/* 3D Action Button */}
          <button 
            type="submit"
            className="w-full mt-4 bg-emerald-400 text-white font-black text-xl py-4 rounded-2xl shadow-[0_6px_0_0_#047857] hover:-translate-y-0.5 hover:shadow-[0_8px_0_0_#047857] active:translate-y-2 active:shadow-none transition-all uppercase tracking-wider flex items-center justify-center gap-2"
          >
            Let's Go! 🚀
          </button>
        </form>

        {/* Bouncy Error Handling */}
        {message && (
          <div className="mt-6 p-4 bg-rose-100 border-2 border-rose-300 text-rose-700 text-base font-bold rounded-2xl shadow-[0_4px_0_0_#fda4af] flex items-center justify-center gap-2">
            <span className="text-xl">⚠️</span> {message}
          </div>
        )}
        
        {/* Gamified Footer Link */}
        <div className="mt-8 text-center pt-6 border-t-4 border-slate-100">
          <p className="text-slate-500 font-bold">
            Don't have an account?{' '}
          </p>
          <Link to="/register" className="inline-block mt-3 px-6 py-3 bg-slate-100 text-sky-500 font-black uppercase tracking-wider rounded-xl border-2 border-slate-200 shadow-[0_4px_0_0_#e2e8f0] hover:bg-sky-50 hover:translate-y-0.5 hover:shadow-[0_2px_0_0_#e2e8f0] active:translate-y-2 active:shadow-none transition-all">
            Register Here ✨
          </Link>
        </div>
        
      </div>
    </div>
  );
}

export default Login;