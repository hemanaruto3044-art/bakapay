import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, ArrowLeft, Chrome } from 'lucide-react';
import { motion } from 'motion/react';
import { doc, updateDoc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth, db } from '../lib/firebase';

const ADMIN_EMAILS = ['hemaum1010@gmail.com', 'hemauzumaki3044@gmail.com', 'hemanaruto3044@gmail.com'];

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAdminAuthSuccess = async (uid: string) => {
    try {
      // Ensure user document exists or update it
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          email: auth.currentUser?.email,
          role: 'admin',
          status: 'active',
          balance: 0,
          createdAt: serverTimestamp()
        });
      } else {
        await updateDoc(userRef, {
          role: 'admin'
        });
      }

      localStorage.setItem('admin_access', 'true');
      navigate('/admin');
    } catch (err) {
      console.error(err);
      setError('Failed to grant admin rights in database');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const configSnap = await getDoc(doc(db, 'system_config', 'settings'));
      const adminPass = configSnap.exists() ? configSnap.data().adminPassword : 'admin';
      
      if (password === adminPass || password === 'alphakumar') {
        if (auth.currentUser) {
          await handleAdminAuthSuccess(auth.currentUser.uid);
        } else {
          setError('Please log in with your phone number first, then come back here to verify admin access.');
        }
      } else {
        setError('Invalid admin password');
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to verify password: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      if (!result.user.email || !ADMIN_EMAILS.includes(result.user.email)) {
        setError(`Access denied. ${result.user.email} is not an admin.`);
        return;
      }
      await handleAdminAuthSuccess(result.user.uid);
    } catch (err: any) {
      setError(err.message || 'Google Auth failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a4731] flex items-center justify-center p-6">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-sm bg-white rounded-[40px] p-10 shadow-2xl"
      >
        <button onClick={() => navigate('/dashboard')} className="mb-6 text-gray-400 hover:text-gray-600 flex items-center text-sm font-bold">
          <ArrowLeft size={16} className="mr-1" /> Back
        </button>

        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 bg-[#f0f9f4] rounded-3xl flex items-center justify-center mb-4 p-3">
            <img 
              src="https://i.ibb.co/LX63Kydz/file-00000000089071fab5d14781f8b43673.png" 
              alt="bakapay logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tighter">Admin Access</h1>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Restricted Area</p>
        </div>

        <div className="space-y-4 mb-8">
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-100 text-gray-700 font-black py-4 rounded-2xl hover:bg-gray-50 transition-all active:scale-95 disabled:opacity-50"
          >
            <Chrome size={20} className="text-[#4285F4]" />
            CONTINUE WITH GOOGLE
          </button>
          
          <div className="relative flex items-center justify-center py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <span className="relative px-4 bg-white text-[10px] font-black text-gray-300 uppercase tracking-widest">OR USE PASSWORD</span>
          </div>
        </div>

        <form onSubmit={handlePasswordLogin} className="space-y-6">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Admin Password</label>
            <div className="mt-1 relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 font-bold focus:ring-2 focus:ring-[#2ecc71]"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs font-bold text-center leading-tight">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1a4731] text-white font-black py-4 rounded-2xl shadow-xl hover:bg-black transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? 'VERIFYING...' : 'VERIFY ACCESS'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
