import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function UserProfile() {
  const [user, setUser] = useState({ username: '', email: '' });
  const [originalUser, setOriginalUser] = useState({ username: '', email: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/login');

      try {
        // Fetch the logged-in user's details
        const response = await axios.get('http://localhost:5246/api/users/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setUser({ username: response.data.username, email: response.data.email });
        setOriginalUser({ username: response.data.username, email: response.data.email });
      } catch (err) {
        console.error("Failed to fetch profile", err);
        setMessage({ text: 'Could not load profile data.', type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleInputChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    const token = localStorage.getItem('token');
    try {
      await axios.put('http://localhost:5246/api/users/me', user, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setMessage({ text: 'Profile updated successfully! 🎉', type: 'success' });
      setOriginalUser(user);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Failed to update profile.', type: 'error' });
    }
  };

  const cancelEdit = () => {
    setUser(originalUser);
    setIsEditing(false);
    setMessage({ text: '', type: '' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center px-4">
        <div className="p-8 bg-white border-4 border-slate-200 rounded-3xl shadow-[0_8px_0_0_#e2e8f0] text-slate-500 font-black text-2xl flex flex-col items-center gap-4 animate-pulse">
          <span className="text-5xl">⏳</span> Loading profile...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f4f8] py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-2xl mx-auto">
        
        {/* Gamified Back Button */}
        <button 
          onClick={() => navigate('/')} 
          className="mb-8 flex items-center gap-2 px-6 py-3 bg-white text-slate-700 font-black uppercase tracking-wider rounded-2xl border-2 border-slate-200 shadow-[0_4px_0_0_#e2e8f0] hover:translate-y-1 hover:shadow-[0_2px_0_0_#e2e8f0] active:translate-y-2 active:shadow-none transition-all"
        >
          <span className="text-2xl leading-none">🏠</span> Back to Dashboard
        </button>

        {/* Profile Card Container */}
        <div className="bg-white rounded-3xl border-4 border-slate-100 shadow-[0_8px_0_0_#e2e8f0] overflow-hidden">
          
          {/* Header Area (Colorful Banner) */}
          <div className="bg-indigo-400 h-32 relative flex justify-center border-b-4 border-indigo-500">
            {/* Big Gamified Avatar */}
            <div className="absolute -bottom-12 w-28 h-28 bg-white rounded-full border-4 border-slate-100 shadow-[0_4px_0_0_#cbd5e1] flex items-center justify-center text-5xl flex-shrink-0 z-10">
              😎
            </div>
          </div>

          {/* Form & Details Area */}
          <div className="pt-16 pb-8 px-8 sm:px-12">
            
            {!isEditing && (
              <div className="text-center mb-8">
                <h2 className="text-4xl font-black text-slate-800 tracking-tight">
                  {originalUser.username}
                </h2>
                <p className="text-slate-500 font-bold mt-1 text-lg">
                  {originalUser.email}
                </p>
                <div className="mt-4 inline-block px-4 py-1 bg-emerald-100 border-2 border-emerald-200 text-emerald-700 font-black text-sm uppercase rounded-xl">
                  Standard User
                </div>
              </div>
            )}

            {/* Notification Messages */}
            {message.text && (
              <div className={`mb-6 p-4 border-2 font-bold rounded-2xl shadow-sm flex items-center gap-3 ${
                message.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              }`}>
                <span className="text-2xl">{message.type === 'error' ? '⚠️' : '✅'}</span>
                {message.text}
              </div>
            )}

            {/* The Form */}
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-slate-700 font-black uppercase tracking-wide mb-2">Username</label>
                  <input 
                    type="text" 
                    name="username"
                    value={user.username} 
                    onChange={handleInputChange}
                    required
                    className="w-full p-4 bg-slate-50 border-4 border-slate-200 rounded-2xl font-bold text-slate-700 focus:outline-none focus:border-indigo-400 focus:bg-white transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-black uppercase tracking-wide mb-2">Email Address</label>
                  <input 
                    type="email" 
                    name="email"
                    value={user.email} 
                    onChange={handleInputChange}
                    required
                    className="w-full p-4 bg-slate-50 border-4 border-slate-200 rounded-2xl font-bold text-slate-700 focus:outline-none focus:border-indigo-400 focus:bg-white transition-colors"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={cancelEdit}
                    className="flex-1 py-4 bg-slate-200 text-slate-600 font-black rounded-2xl text-lg shadow-[0_4px_0_0_#cbd5e1] hover:translate-y-1 hover:shadow-[0_2px_0_0_#cbd5e1] active:translate-y-2 active:shadow-none transition-all uppercase tracking-wider"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-4 bg-emerald-400 text-white font-black rounded-2xl text-lg shadow-[0_6px_0_0_#047857] hover:translate-y-1 hover:shadow-[0_4px_0_0_#047857] active:translate-y-2 active:shadow-none transition-all uppercase tracking-wider"
                  >
                    Save ✨
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex justify-center pt-4 border-t-2 border-slate-100">
                <button 
                  onClick={() => setIsEditing(true)}
                  className="px-10 py-4 bg-indigo-400 text-white font-black rounded-2xl text-lg shadow-[0_6px_0_0_#4338ca] hover:translate-y-1 hover:shadow-[0_4px_0_0_#4338ca] active:translate-y-2 active:shadow-none transition-all uppercase tracking-wider flex items-center gap-2"
                >
                  ✏️ Edit Profile
                </button>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

export default UserProfile;