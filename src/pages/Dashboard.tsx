import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Laptop, Gift, TrendingUp, CircleDollarSign, CheckCircle2, ChevronRight, HelpCircle, Users, Send, Smartphone, MessageSquare, Home, ArrowUpCircle, Wrench, Wallet } from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { formatCurrency, cn } from '../lib/utils';

export default function Dashboard() {
  const [userData, setUserData] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tapCount, setTapCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (tapCount === 3) {
      navigate('/admin-login');
      setTapCount(0);
    }
    const timer = setTimeout(() => setTapCount(0), 1000);
    return () => clearTimeout(timer);
  }, [tapCount, navigate]);

  useEffect(() => {
    const unsubUser = onSnapshot(doc(db, 'users', auth.currentUser?.uid || 'placeholder'), 
      (doc) => {
        if (doc.exists()) setUserData(doc.data());
      }
    );

    const unsubConfig = onSnapshot(doc(db, 'system_config', 'settings'), 
      (doc) => {
        if (doc.exists()) setConfig(doc.data());
        setLoading(false);
      }
    );

    return () => {
      unsubUser();
      unsubConfig();
    };
  }, []);

  if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;

  return (
    <div className="flex flex-col">
      {/* Header with Logo */}
      <div className="bg-white dark:bg-[#141916] p-4 flex items-center justify-between border-b border-gray-50 dark:border-white/5 transition-colors">
        <div 
          onClick={() => setTapCount(prev => prev + 1)}
          className="flex items-center space-x-2 cursor-pointer select-none active:scale-95 transition-transform"
          id="dash_logo_trigger"
        >
          <img 
            src="https://i.ibb.co/LX63Kydz/file-00000000089071fab5d14781f8b43673.png" 
            alt="bakapay logo" 
            className="h-10 w-auto object-contain dark:invert dark:opacity-80 transition-all"
          />
        </div>
        <div className="bg-[#f0f9f4] dark:bg-green-900/20 px-3 py-1 rounded-full text-[10px] font-bold text-[#2ecc71] border border-[#dcfce7] dark:border-green-900/30 transition-colors">Active</div>
      </div>

      {/* Top Banner */}
      <div className="mx-4 mt-4 bg-gradient-to-br from-[#1a4731] to-[#0d2a1d] p-6 rounded-[2rem] text-white relative overflow-hidden shadow-xl" id="dash_banner">
        <div className="relative z-10">
          <div className="bg-[#2ecc71]/20 w-fit px-3 py-1 rounded-full text-[10px] font-bold text-[#2ecc71] mb-2 border border-[#2ecc71]/30">Active Rewards</div>
          <h2 className="text-2xl font-black flex items-center mb-1 tracking-tight">
            Payment rewards <Gift className="ml-2 text-[#2ecc71]" size={24} />
          </h2>
          <p className="text-[11px] text-gray-400 font-medium mb-6 max-w-[180px] leading-relaxed">Unlock global earning opportunities and maximize your revenue now</p>
          <button className="bg-white text-[#1a4731] px-8 py-3 rounded-2xl text-sm font-black shadow-lg hover:bg-[#2ecc71] hover:text-white transition-all active:scale-95">Earn Now</button>
        </div>
        <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-48 h-48 opacity-10 transform rotate-12 pointer-events-none">
          <Laptop className="w-full h-full" />
        </div>
        <div className="absolute right-10 bottom-4 w-12 h-12 bg-[#2ecc71] rounded-full blur-2xl opacity-20" />
      </div>

      {/* Announcement */}
      <div className="mt-4 px-4">
        <div className="bg-[#f0f9f4] dark:bg-green-900/10 py-3 px-4 rounded-2xl flex items-center border border-[#e0f2e9] dark:border-green-900/20 overflow-hidden whitespace-nowrap transition-colors">
          <div className="flex-shrink-0 w-8 h-8 bg-white dark:bg-[#141916] rounded-xl shadow-sm flex items-center justify-center mr-3 transition-colors">
            <TrendingUp size={16} className="text-[#2ecc71]" />
          </div>
          <div className="flex-1 overflow-hidden relative">
            <div className="animate-marquee inline-block whitespace-nowrap">
              <span className="text-[11px] text-gray-600 dark:text-gray-400 font-bold tracking-tight transition-colors">
                Welcome to bakapay! Real-time rewards system active. Join our community for daily bonuses! &nbsp;&nbsp;&nbsp;&nbsp;
                Welcome to bakapay! Real-time rewards system active. Join our community for daily bonuses!
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Exchange Rates */}
      <div className="grid grid-cols-2 gap-4 p-4 mt-2">
        <div className="bg-white dark:bg-[#141916] rounded-2xl p-4 shadow-sm border border-gray-50 dark:border-white/5 flex items-center space-x-3 transition-colors">
          <div className="w-10 h-10 bg-[#eef2ff] dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-blue-600 transition-colors">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">USDT Ratio</p>
            <p className="text-sm font-black text-gray-800 dark:text-gray-100">1 USDT ≈ {config?.usdtToInrRatio || 105} INR</p>
          </div>
        </div>
        <div className="bg-white dark:bg-[#141916] rounded-2xl p-4 shadow-sm border border-gray-50 dark:border-white/5 flex items-center space-x-3 transition-colors">
          <div className="w-10 h-10 bg-[#fffbeb] dark:bg-amber-900/20 rounded-xl flex items-center justify-center text-amber-600 transition-colors">
            <Gift size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">INR Bonus</p>
            <p className="text-sm font-black text-gray-800 dark:text-gray-100">{config?.inrBonusPercent || '3%'}+{config?.homeRewardText || '6 Ratio'}</p>
          </div>
        </div>
      </div>

      <div className="px-4 mb-6">
        <button 
          onClick={() => navigate('/profile')}
          className="w-full bg-[#2ecc71] text-white font-bold py-4 rounded-[1.5rem] flex items-center justify-center space-x-2 shadow-lg shadow-green-100 hover:bg-[#27ae60] transition-colors active:scale-95"
        >
          <CheckCircle2 size={20} />
          <span>Bind UPI Now</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 px-4 mb-8 pb-10">
        <MetricCard label="Balance" value={userData?.balance || 0} icon={<CircleDollarSign className="text-orange-500" size={14} />} color="orange" />
        <MetricCard label="Today Received" value={userData?.todayReceived || 0} icon={<TrendingUp className="text-blue-500" size={14} />} color="blue" />
        <MetricCard label="Total Orders" value={userData?.orderCount || 0} icon={<Gift className="text-purple-500" size={14} />} color="purple" isCurrency={false} />
        <MetricCard label="Team Commission" value={userData?.teamCommission || 0} icon={<Users className="text-emerald-500" size={14} />} color="emerald" />
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, color, isCurrency = true }: { label: string, value: number, icon: React.ReactNode, color: string, isCurrency?: boolean }) {
  const colorMap: Record<string, string> = {
    orange: 'bg-orange-50/50 dark:bg-orange-900/10 border-orange-100 dark:border-white/5',
    blue: 'bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-white/5',
    purple: 'bg-purple-50/50 dark:bg-purple-900/10 border-purple-100 dark:border-white/5',
    emerald: 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-white/5',
  };

  return (
    <div className={cn("p-4 rounded-[2rem] border transition-all hover:shadow-md", colorMap[color])}>
      <div className="flex items-center space-x-2 mb-3">
        <div className="w-6 h-6 rounded-lg bg-white dark:bg-[#141916] shadow-sm flex items-center justify-center transition-colors">
          {icon}
        </div>
        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none">{label}</p>
      </div>
      <p className="text-xl font-black text-gray-800 dark:text-gray-100 tracking-tight transition-colors">
        {isCurrency ? formatCurrency(value) : value}
      </p>
    </div>
  );
}
