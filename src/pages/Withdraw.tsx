import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft, Landmark, Wallet, AlertCircle, 
  ChevronRight, CheckCircle2, History 
} from 'lucide-react';
import { 
  collection, query, where, getDocs, doc, getDoc,
  onSnapshot, addDoc, serverTimestamp, updateDoc, increment 
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { formatCurrency, cn } from '../lib/utils';

export default function Withdraw() {
  const [amount, setAmount] = useState('');
  const [userData, setUserData] = useState<any>(null);
  const [payoutTools, setPayoutTools] = useState<any[]>([]);
  const [selectedToolId, setSelectedToolId] = useState('');
  const [config, setConfig] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;
    
    // Config
    const fetchConfig = async () => {
      const docRef = doc(db, 'system_config', 'settings');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setConfig(docSnap.data());
      }
    };
    fetchConfig();

    // User Data
    const unsubscribe = onSnapshot(doc(db, 'users', auth.currentUser.uid), 
      (doc) => {
        setUserData(doc.data());
      },
      (err) => console.error("Withdraw user listener failed:", err)
    );

    // Payout Tools
    const fetchTools = async () => {
      const q = query(
        collection(db, 'users', auth.currentUser.uid, 'paymentTools'),
        where('type', '==', 'payout')
      );
      const snap = await getDocs(q);
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setPayoutTools(list);
      if (list.length > 0) setSelectedToolId(list[0].id);
    };
    fetchTools();

    return () => unsubscribe();
  }, []);

  const handleWithdraw = async () => {
    const val = parseFloat(amount);
    const minLimit = config?.minSellLimit || 100;
    const maxLimit = config?.maxSellLimit || 50000;

    if (!val || val < minLimit) return alert(`Minimum withdrawal is ₹${minLimit}`);
    if (val > maxLimit) return alert(`Maximum withdrawal is ₹${maxLimit}`);
    if (val > (userData?.balance || 0)) return alert('Insufficient balance');
    if (!selectedToolId) return alert('Please select a payout method');

    setIsSubmitting(true);
    try {
      const tool = payoutTools.find(t => t.id === selectedToolId);
      
      // 1. Create withdrawal request
      await addDoc(collection(db, 'withdrawals'), {
        userId: auth.currentUser?.uid,
        amount: val,
        accountNo: tool.accountNo,
        ifsc: tool.ifsc,
        bankName: tool.bankName,
        status: 'pending',
        timestamp: serverTimestamp(),
      });

      // 2. Deduct from user balance
      const userRef = doc(db, 'users', auth.currentUser!.uid);
      await updateDoc(userRef, {
        balance: increment(-val)
      });

      alert('Withdrawal request submitted successfully and balance deducted.');
      navigate('/history');
    } catch (err) {
      console.error(err);
      alert('Failed to submit request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fbf9] dark:bg-[#0a0f0d] flex flex-col transition-colors">
      <header className="p-4 flex items-center bg-white dark:bg-[#141916] border-b border-gray-50 dark:border-white/5 transition-colors">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-600 dark:text-gray-400">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-lg font-black pr-8 text-gray-800 dark:text-gray-100">Withdrawal</h1>
      </header>

      <div className="flex-1 p-6 space-y-8 overflow-y-auto pb-32">
        {/* Balance Display */}
        <div className="bg-white dark:bg-[#141916] rounded-[2rem] p-6 shadow-sm border border-gray-50 dark:border-white/5 flex items-center justify-between transition-colors">
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Withdrawable Balance</p>
            <p className="text-3xl font-black text-[#1a4731] dark:text-[#2ecc71] transition-colors">{formatCurrency(userData?.balance || 0)}</p>
          </div>
          <div className="w-12 h-12 bg-[#f0f9f4] dark:bg-green-900/10 rounded-2xl flex items-center justify-center text-[#2ecc71] transition-colors">
            <Wallet size={24} />
          </div>
        </div>

        {/* Amount Input */}
        <div className="space-y-4">
          <label className="text-xs font-black text-gray-800 dark:text-gray-200 uppercase tracking-widest ml-1">Withdraw Amount</label>
          <div className="relative">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-[#2ecc71]">₹</span>
            <input 
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-white dark:bg-[#141916] border-2 border-gray-50 dark:border-white/5 rounded-[2rem] py-6 pl-12 pr-6 text-3xl font-black focus:ring-2 focus:ring-[#2ecc71] dark:text-white transition-all placeholder:text-gray-300 dark:placeholder:text-gray-700"
            />
          </div>
          <p className="text-[10px] font-bold text-gray-400 text-center uppercase tracking-widest">
            Limit: ₹{config?.minSellLimit || 100} - ₹{config?.maxSellLimit || 50000}
          </p>
              {/* Bank Selection */}
        <div className="space-y-4">
          <div className="flex items-center justify-between ml-1">
            <label className="text-xs font-black text-gray-800 dark:text-gray-200 uppercase tracking-widest">Select Account</label>
            <button 
              onClick={() => navigate('/add-pay-out')}
              className="text-[10px] font-black text-[#2ecc71] uppercase tracking-wider underline underline-offset-4"
            >
              Add New
            </button>
          </div>
          
          {payoutTools.length === 0 ? (
            <div className="bg-orange-50 dark:bg-orange-900/10 border border-dashed border-orange-200 dark:border-orange-900/30 rounded-[2rem] p-8 text-center transition-colors">
              <AlertCircle size={32} className="text-orange-500 mx-auto mb-3" />
              <p className="text-xs font-bold text-orange-600 dark:text-orange-400 mb-4 opacity-80 uppercase tracking-tight">No bank accounts added yet.</p>
              <button 
                onClick={() => navigate('/add-pay-out')}
                className="bg-[#2ecc71] text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-green-100 dark:shadow-green-900/10"
              >
                Add Account
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {payoutTools.map((tool) => (
                <div 
                  key={tool.id}
                  onClick={() => setSelectedToolId(tool.id)}
                  className={cn(
                    "flex items-center justify-between p-5 rounded-[2rem] cursor-pointer border-2 transition-all",
                    selectedToolId === tool.id 
                      ? "border-[#2ecc71] bg-[#f0f9f4] dark:bg-green-900/10" 
                      : "border-gray-50 dark:border-white/5 bg-white dark:bg-[#141916]"
                  )}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-[#f8fbf9] dark:bg-black/20 rounded-xl flex items-center justify-center text-gray-400 dark:text-gray-600 transition-colors">
                      <Landmark size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-gray-800 dark:text-gray-200">{tool.bankName}</p>
                      <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 tracking-wider">A/C: **** {tool.accountNo.slice(-4)}</p>
                    </div>
                  </div>
                  <div className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                    selectedToolId === tool.id ? "border-[#2ecc71] bg-[#2ecc71]" : "border-gray-100 dark:border-white/10"
                  )}>
                    {selectedToolId === tool.id && <CheckCircle2 size={14} className="text-white" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Withdrawal Info */}
        <div className="bg-[#f0f9f4] dark:bg-green-900/10 rounded-3xl p-6 border border-[#e0f2e9] dark:border-green-900/20 space-y-3 transition-colors">
          <div className="flex items-start space-x-3">
            <AlertCircle size={16} className="text-[#2ecc71] mt-0.5" />
            <p className="text-[10px] font-bold text-gray-600 dark:text-gray-400 leading-relaxed uppercase tracking-widest">
              Withdrawals are processed within 24 hours. Fees may apply depending on your bank.
            </p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-[#141916] border-t border-gray-50 dark:border-white/5 max-w-md mx-auto transition-colors">
        <button 
          onClick={handleWithdraw}
          disabled={isSubmitting || payoutTools.length === 0}
          className="w-full bg-[#2ecc71] text-white font-black py-5 rounded-[1.8rem] shadow-xl shadow-green-100 dark:shadow-green-900/10 flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50 disabled:grayscale"
        >
          {isSubmitting ? 'PROCESSING...' : 'REQUEST WITHDRAWAL'}
        </button>
      </div>
   </div>
    </div>
  );
}
