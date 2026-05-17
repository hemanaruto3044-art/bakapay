import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Copy, Plus, Wallet, TrendingUp, History, 
  ChevronRight, Users, MessageSquare, Globe, Lock, LogOut, Info, CheckCircle2,
  Smartphone, Sun, Moon
} from 'lucide-react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from '../lib/firebase';
import { formatCurrency, cn } from '../lib/utils';
import { useTheme } from '../context/ThemeContext';

export default function Profile() {
  const [userData, setUserData] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [newUpi, setNewUpi] = useState('');
  const [isUpdatingUpi, setIsUpdatingUpi] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;
    const unsubUser = onSnapshot(doc(db, 'users', auth.currentUser.uid), 
      (doc) => {
        setUserData(doc.data());
        if (doc.data()?.upiId) setNewUpi(doc.data()?.upiId);
      },
      (err) => console.error("Profile user listener failed:", err)
    );

    const unsubConfig = onSnapshot(doc(db, 'system_config', 'settings'), (snap) => {
      if (snap.exists()) setConfig(snap.data());
    });

    return () => {
      unsubUser();
      unsubConfig();
    };
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const handleUpdateUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setIsUpdatingUpi(true);
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        upiId: newUpi
      });
      alert('UPI ID updated successfully');
    } catch (err) {
      console.error(err);
      alert('Failed to update UPI ID');
    } finally {
      setIsUpdatingUpi(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fbf9] dark:bg-[#0a0f0d] transition-colors">
      {/* Header Profile Section */}
      <div className="p-6 flex items-center space-x-4 bg-white dark:bg-[#141916]">
        <div className="w-16 h-16 bg-[#2ecc71] rounded-full flex items-center justify-center text-white border-4 border-[#dcfce7] dark:border-green-900/30">
          <User size={32} />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-black text-gray-800 dark:text-gray-100">{userData?.phoneNumber || '987XXXXXX'}</h2>
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-[10px] font-bold text-gray-400 bg-gray-50 dark:bg-black/20 px-2 py-0.5 rounded-md border border-gray-100 dark:border-white/5 uppercase tracking-widest">ID: {auth.currentUser?.uid.slice(0, 8)}</span>
            <button className="text-[#2ecc71] p-1"><Copy size={12} /></button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Balance Card */}
        <div className="bg-[#2ecc71] rounded-3xl p-6 text-white shadow-xl shadow-green-100 dark:shadow-green-900/10 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">INR (₹) Balance</p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-4xl font-black">{formatCurrency(userData?.balance || 0)}</span>
              <button 
                onClick={() => navigate('/deposit')}
                className="bg-white text-[#2ecc71] px-6 py-2 rounded-xl text-sm font-black shadow-lg flex items-center space-x-2 active:scale-95 transition-transform"
              >
                <Plus size={18} />
                <span>Add</span>
              </button>
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
        </div>

        {/* Bind UPI Section */}
        <div className="bg-white dark:bg-[#141916] rounded-3xl p-6 shadow-sm border border-gray-50 dark:border-white/5">
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle2 size={18} className="text-[#2ecc71]" />
            <h3 className="text-sm font-black text-gray-800 dark:text-gray-200 uppercase tracking-widest">Bind Payment Address</h3>
          </div>
          <form onSubmit={handleUpdateUpi} className="space-y-3">
            <input 
              type="text"
              value={newUpi}
              onChange={(e) => setNewUpi(e.target.value)}
              placeholder="Enter UPI ID (e.g. name@bank)"
              className="w-full bg-gray-50 dark:bg-black/20 dark:text-white border-none rounded-2xl py-4 px-4 text-sm font-bold focus:ring-2 focus:ring-[#2ecc71]"
            />
            <button 
              type="submit"
              disabled={isUpdatingUpi || newUpi === userData?.upiId}
              className="w-full bg-[#f0f9f4] dark:bg-green-900/20 text-[#2ecc71] font-bold py-3 rounded-2xl hover:bg-[#dcfce7] dark:hover:bg-green-900/40 transition-colors disabled:opacity-50"
            >
              {isUpdatingUpi ? 'Updating...' : 'Update Payment ID'}
            </button>
          </form>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-[#141916] p-4 rounded-3xl border border-gray-50 dark:border-white/5 shadow-sm">
            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Total Buy</p>
            <p className="text-xl font-black text-gray-800 dark:text-gray-100">{formatCurrency(userData?.todayBuy || 0)}</p>
          </div>
          <div className="bg-white dark:bg-[#141916] p-4 rounded-3xl border border-gray-50 dark:border-white/5 shadow-sm">
            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Total Received</p>
            <p className="text-xl font-black text-[#2ecc71]">{formatCurrency(userData?.todayReceived || 0)}</p>
          </div>
        </div>

        {/* Common Functions */}
        <div className="bg-white dark:bg-[#141916] rounded-[32px] p-6 shadow-sm border border-gray-50 dark:border-white/5">
          <h3 className="text-sm font-black text-gray-800 dark:text-gray-200 mb-6 uppercase tracking-widest">Common Functions</h3>
          <div className="grid grid-cols-4 gap-4">
            <FunctionIcon icon={<Smartphone size={20} />} label="Bonus" color="bg-amber-50 dark:bg-amber-900/10 text-amber-500" />
            <FunctionIcon icon={<Wallet size={20} />} label="Deposit" color="bg-green-50 dark:bg-green-900/10 text-green-500" onClick={() => navigate('/deposit')} />
            <FunctionIcon icon={<TrendingUp size={20} />} label="Withdrawal" color="bg-blue-50 dark:bg-blue-900/10 text-blue-500" onClick={() => navigate('/withdraw')} />
            <FunctionIcon icon={<History size={20} />} label="Bill" color="bg-gray-50 dark:bg-gray-900/30 text-gray-500" onClick={() => navigate('/history')} />
          </div>
        </div>

        {/* Settings List */}
        <div className="bg-white dark:bg-[#141916] rounded-[32px] overflow-hidden shadow-sm border border-gray-50 dark:border-white/5">
          <MenuItem 
            icon={theme === 'light' ? <Sun size={20} /> : <Moon size={20} />} 
            label="Dark Mode" 
            value={theme === 'light' ? 'Off' : 'On'}
            onClick={toggleTheme}
          />
          <MenuItem icon={<Users size={20} />} label="Sublines (0)" />
          <MenuItem 
            icon={<MessageSquare size={20} />} 
            label="Telegram" 
            onClick={() => config?.telegramLink && window.open(config.telegramLink, '_blank')}
          />
          <MenuItem icon={<Globe size={20} />} label="Language" value="English" />
          <MenuItem icon={<Lock size={20} />} label="Password" />
          <MenuItem icon={<LogOut size={20} />} label="Logout" danger onClick={handleLogout} />
          <MenuItem icon={<Info size={20} />} label="Version" value="v2.1.0" noAction />
        </div>
      </div>
    </div>
  );
}

function FunctionIcon({ icon, label, color, onClick }: any) {
  return (
    <button onClick={onClick} className="flex flex-col items-center space-y-2 group">
      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center transition-all group-active:scale-90", color)}>
        {icon}
      </div>
      <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{label}</span>
    </button>
  );
}

function MenuItem({ icon, label, value, danger, noAction, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      disabled={noAction}
      className="w-full flex items-center justify-between p-5 border-b border-gray-50 dark:border-white/5 last:border-0 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
    >
      <div className="flex items-center space-x-4">
        <div className={cn("p-2 rounded-xl bg-gray-50 dark:bg-black/20", danger ? "text-red-500" : "text-gray-400 dark:text-gray-500")}>
          {icon}
        </div>
        <span className={cn("text-sm font-bold", danger ? "text-red-500" : "text-gray-700 dark:text-gray-300")}>{label}</span>
      </div>
      <div className="flex items-center space-x-2">
        {value && <span className="text-xs font-bold text-gray-400">{value}</span>}
        {!noAction && <ChevronRight size={16} className="text-gray-300" />}
      </div>
    </button>
  );
}
