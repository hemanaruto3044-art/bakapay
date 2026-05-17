import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Eye, EyeOff, Lock, Phone } from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import PasswordStrength from '../components/PasswordStrength';
import { getAuthErrorMessage } from '../lib/authErrors';

export default function Login() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const savedPhone = localStorage.getItem('remembered_phone');
    if (savedPhone) {
      setPhoneNumber(savedPhone);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (rememberMe) {
        localStorage.setItem('remembered_phone', phoneNumber);
      } else {
        localStorage.removeItem('remembered_phone');
      }

      const email = `${phoneNumber}@bakapay.com`;
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(getAuthErrorMessage(err.code));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f0f9f4] to-[#f5fcf9] p-6 flex flex-col items-center">
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mt-12 mb-10 text-center flex flex-col items-center"
        id="login_header"
      >
        <img 
          src="https://i.ibb.co/LX63Kydz/file-00000000089071fab5d14781f8b43673.png" 
          alt="bakapay logo" 
          className="h-20 w-auto object-contain mb-2"
        />
        <h2 className="text-gray-500 font-medium">Sign in to your account</h2>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-sm bg-white rounded-3xl shadow-lg p-8"
        id="login_card"
      >
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase ml-1">Phone Number</label>
            <div className="mt-1 relative flex items-center">
              <span className="absolute left-4 text-gray-500 font-medium">+91</span>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-[#f8fbf9] border-none rounded-2xl py-4 pl-14 pr-4 focus:ring-2 focus:ring-[#2ecc71] transition-all"
                placeholder="Enter number"
                id="login_phone_input"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase ml-1">Password</label>
            <div className="mt-1 relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#f8fbf9] border-none rounded-2xl py-4 pl-4 pr-12 focus:ring-2 focus:ring-[#2ecc71] transition-all"
                placeholder="••••••••"
                id="login_password_input"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <PasswordStrength password={password} />
          </div>

          <div className="flex items-center justify-between px-1">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-[#2ecc71] focus:ring-[#2ecc71]" 
              />
              <span className="text-sm text-gray-500 font-medium">Remember password</span>
            </label>
          </div>

          {error && <p className="text-red-500 text-xs text-center font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2ecc71] text-white font-bold py-4 rounded-2xl shadow-lg shadow-green-100 hover:bg-[#27ae60] active:scale-95 transition-all disabled:opacity-50"
            id="login_submit_btn"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-8 flex flex-col items-center space-y-4">
          <Link to="/forgot" className="text-sm text-gray-500 font-medium hover:text-[#2ecc71]">Forgot Password?</Link>
          <p className="text-sm text-gray-400">
            Don't have an account? <Link to="/register" className="text-[#2ecc71] font-bold">Sign Up</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
