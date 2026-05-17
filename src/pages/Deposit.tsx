import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { collection, query, onSnapshot, doc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { formatCurrency, cn } from '../lib/utils';
import { ArrowLeft, Play, TrendingUp } from 'lucide-react';

export default function Deposit() {
  const [tab, setTab] = useState<'INR' | 'USDT'>('INR');
  const [plans, setPlans] = useState<any[]>([]);
  const [balance, setBalance] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, 'investment_plans'));
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const allPlans = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setPlans(allPlans.filter((p: any) => p.enabled !== false));
      },
      (err) => console.error("Deposit plans listener failed:", err)
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!auth.currentUser) return;
    const unsubscribe = onSnapshot(doc(db, 'users', auth.currentUser.uid), 
      (doc) => {
        setBalance(doc.data()?.balance || 0);
      },
      (err) => console.error("Deposit balance listener failed:", err)
    );
    return () => unsubscribe();
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fbf9] dark:bg-[#0a0f0d] transition-colors">
      <header className="p-4 flex items-center bg-white dark:bg-[#141916] border-b border-gray-50 dark:border-white/5 sticky top-0 z-50">
        <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 text-gray-600 dark:text-gray-400">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-lg font-black pr-8 text-gray-800 dark:text-gray-100">Deposit</h1>
      </header>

      {/* Top Banner Tab Switcher */}
      <div className="bg-[#1a4731] p-4 flex space-x-4 shadow-md" id="deposit_tabs">
        <TabButton active={tab === 'INR'} onClick={() => setTab('INR')} label="INR" />
        <TabButton active={tab === 'USDT'} onClick={() => setTab('USDT')} label="USDT" />
      </div>

      <div className="p-4" id="deposit_content">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-[#2ecc71] to-[#27ae60] rounded-[2.5rem] p-8 text-white shadow-xl shadow-green-100 flex justify-between items-center mb-8 relative overflow-hidden" id="balance_card">
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70 mb-2">Total Balance</p>
            <p className="text-4xl font-black tracking-tight">{formatCurrency(balance)}</p>
          </div>
          <motion.div 
            animate={{ rotate: 360 }} 
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-xl"
          />
          <div className="relative z-10 w-14 h-14 bg-white/20 rounded-2xl backdrop-blur-md flex items-center justify-center border border-white/30">
            <TrendingUp size={28} />
          </div>
        </div>

        {/* Video Tutorial Link */}
        <div className="bg-[#f0f9f4] dark:bg-green-900/10 rounded-3xl p-5 border border-[#e0f2e9] dark:border-green-900/20 flex items-center justify-between mb-10 group cursor-pointer hover:bg-white dark:hover:bg-[#141916] transition-all active:scale-[0.98]" id="video_tutorial">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white dark:bg-[#141916] text-[#2ecc71] rounded-2xl shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
              <Play size={20} fill="currentColor" className="ml-1" />
            </div>
            <div>
              <p className="text-sm font-black text-gray-800 dark:text-gray-100 tracking-tight">How Buy Quota?</p>
              <p className="text-[10px] font-bold text-[#2ecc71] uppercase tracking-wider">Watch Step-by-Step Guide</p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full border border-[#2ecc71]/20 flex items-center justify-center text-[#2ecc71]">
            <Play size={14} />
          </div>
        </div>

        {/* Investment Plans Grid */}
        <div className="grid grid-cols-1 gap-6 mb-24" id="plans_grid">
          {plans.length === 0 ? (
            <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 text-gray-300">
                <TrendingUp size={32} />
              </div>
              <p className="text-sm font-bold text-gray-400">Loading investment plans...</p>
            </div>
          ) : (
            plans.map((plan) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-[#141916] rounded-[2.5rem] p-8 border border-gray-100 dark:border-white/5 shadow-sm relative overflow-hidden group hover:shadow-xl hover:shadow-green-50/50 dark:hover:shadow-green-900/10 transition-all"
              >
                <div className="absolute -right-10 -top-10 w-40 h-40 bg-[#f0f9f4] dark:bg-green-900/10 rounded-full group-hover:scale-125 transition-transform duration-700 opacity-50" />
                
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className="bg-[#2ecc71]/10 text-[#2ecc71] w-fit px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2 border border-[#2ecc71]/20">Standard Plan</div>
                      <h3 className="text-2xl font-black text-gray-800 dark:text-gray-100 tracking-tight">{plan.title || 'Starter Investment'}</h3>
                    </div>
                    <div className="flex items-center space-x-1 bg-orange-50 dark:bg-orange-950/30 px-2 py-1 rounded-lg">
                      <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
                      <span className="text-[9px] font-black text-orange-500 uppercase tracking-tighter">Hot</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <PlanMetric label="Price" value={formatCurrency(plan.price || 0)} />
                    <PlanMetric label="Profit" value={`${plan.profitPercent || 0}%`} highlight />
                    <PlanMetric label="Reward" value={formatCurrency(Number(plan.extraReward) || 0)} />
                  </div>

                  <button 
                    onClick={() => navigate('/payment-gateway', { state: { amount: plan.price || 0 } })}
                    className="w-full bg-[#2ecc71] text-white font-black py-5 rounded-[1.8rem] shadow-lg shadow-green-100 hover:bg-[#27ae60] hover:scale-[1.02] active:scale-95 transition-all text-sm tracking-widest uppercase"
                  >
                    BUY NOW
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex-1 py-3 rounded-2xl text-xs font-black tracking-widest uppercase transition-all",
        active ? "bg-[#2ecc71] text-white shadow-lg shadow-green-900/20" : "text-gray-400 bg-white/5 hover:bg-white/10"
      )}
    >
      {label}
    </button>
  );
}

function PlanMetric({ label, value, highlight = false }: { label: string, value: string, highlight?: boolean }) {
  return (
    <div className="bg-[#f8fbf9] dark:bg-black/20 p-3 rounded-2xl border border-gray-50 dark:border-white/5 transition-colors">
      <p className="text-[8px] font-black text-gray-400 uppercase tracking-tighter mb-1">{label}</p>
      <p className={cn("text-[11px] font-black tracking-tighter transition-colors", highlight ? "text-[#2ecc71]" : "text-gray-800 dark:text-gray-100")}>{value}</p>
    </div>
  );
}
