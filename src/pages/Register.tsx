import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Phone, Lock, Check } from 'lucide-react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import PasswordStrength from '../components/PasswordStrength';
import { getAuthErrorMessage } from '../lib/authErrors';

export default function Register() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      const email = `${phoneNumber}@bakapay.com`;
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        phoneNumber,
        balance: 0,
        todayReceived: 0,
        todayBuy: 0,
        teamCommission: 0,
        referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
        createdAt: new Date().toISOString(),
      });

      navigate('/dashboard');
    } catch (err: any) {
      setError(getAuthErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5fcf9] p-6">
      <header className="flex items-center mb-8">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-600">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-xl font-bold text-[#1a1a1a] pr-8">Register Your Account</h1>
      </header>

      <div className="flex justify-center mb-8">
        <div className="w-24 h-24 bg-white rounded-3xl shadow-sm border border-gray-50 flex items-center justify-center p-4">
          <img 
            src="https://i.ibb.co/LX63Kydz/file-00000000089071fab5d14781f8b43673.png" 
            alt="bakapay logo" 
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white rounded-3xl shadow-lg p-8"
        id="register_card"
      >
        <form onSubmit={handleRegister} className="space-y-6">
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase">Phone Number</label>
            <div className="mt-1 relative flex items-center">
              <span className="absolute left-4 text-gray-500 font-medium">+91</span>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-[#f8fbf9] border-none rounded-2xl py-4 pl-14 pr-4 focus:ring-2 focus:ring-[#2ecc71]"
                placeholder="Enter number"
                id="reg_phone"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full bg-[#f8fbf9] border-none rounded-2xl py-4 px-4 focus:ring-2 focus:ring-[#2ecc71]"
                placeholder="••••"
                id="reg_pass"
              />
              <PasswordStrength password={password} />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase">Confirm</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 w-full bg-[#f8fbf9] border-none rounded-2xl py-4 px-4 focus:ring-2 focus:ring-[#2ecc71]"
                placeholder="••••"
                id="reg_confirm"
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs font-medium text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2ecc71] text-white font-bold py-4 rounded-2xl shadow-lg shadow-green-100 hover:bg-[#27ae60] active:scale-95 transition-all"
            id="reg_submit_btn"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-400 font-medium">
          Already have an account? <Link to="/login" className="text-[#2ecc71] font-bold underline">Login now</Link>
        </p>
      </motion.div>
    </div>
  );
}
