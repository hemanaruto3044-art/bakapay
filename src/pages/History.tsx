import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { motion } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { formatCurrency, cn } from '../lib/utils';
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, Clock } from 'lucide-react';

export default function History() {
  const [tab, setTab] = useState<'buy' | 'sell'>('buy');
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;
    const collectionName = tab === 'buy' ? 'deposits' : 'withdrawals';
    const q = query(
      collection(db, collectionName),
      where('userId', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (err) => {
        console.error("History listener failed:", err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [tab]);

  return (
    <div className="min-h-screen bg-[#f8fbf9] flex flex-col">
      <header className="bg-white p-4 flex items-center shadow-sm relative z-10">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-600">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold pr-8">Transaction History</h1>
      </header>

      {/* Tabs - Sticky */}
      <div className="sticky top-0 z-40 bg-white px-4 flex border-b border-gray-100 shadow-sm">
        <TabButton 
          active={tab === 'buy'} 
          onClick={() => setTab('buy')} 
          label="Buy History" 
          sublabel="(Deposits)"
          icon={<ArrowDownLeft size={16}/>} 
        />
        <TabButton 
          active={tab === 'sell'} 
          onClick={() => setTab('sell')} 
          label="Sell History" 
          sublabel="(Withdrawals)"
          icon={<ArrowUpRight size={16}/>} 
        />
      </div>

      {/* List */}
      <div className="flex-1 p-6 space-y-6 overflow-y-auto pb-20">
        {loading ? (
          <div className="flex justify-center pt-20">
            <div className="w-10 h-10 border-4 border-[#2ecc71] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 bg-gray-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6">
              <Clock size={32} className="text-gray-300" />
            </div>
            <p className="text-gray-400 font-black uppercase text-[10px] tracking-[0.3em] opacity-60">No history found</p>
          </div>
        ) : (
          transactions.map((tx) => (
            <div key={tx.id} className="bg-white rounded-[2.5rem] p-6 shadow-xl shadow-gray-100/50 border border-gray-50 overflow-hidden relative group">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 opacity-60">Transaction Amount</p>
                  <p className="text-3xl font-black text-gray-800 tracking-tight">₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                </div>
                <StatusBadge status={tx.status} />
              </div>
              
              <div className="space-y-4 pt-6 border-t border-gray-50">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                  <span className="text-gray-400">Date & Time</span>
                  <span className="text-gray-800">
                    {tx.timestamp?.seconds 
                      ? new Date(tx.timestamp.seconds * 1000).toLocaleString() 
                      : typeof tx.timestamp === 'string' 
                        ? new Date(tx.timestamp).toLocaleString()
                        : 'Invalid Date'}
                  </span>
                </div>

                {tab === 'buy' ? (
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                    <span className="text-gray-400">UTR Number</span>
                    <span className="text-[#2ecc71] font-mono tracking-tighter bg-green-50 px-3 py-1 rounded-lg border border-green-100/50">
                      {tx.utrNumber}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-4 pt-4">
                    <div className="p-4 bg-[#f8fbf9] rounded-2xl border border-gray-100 flex flex-col space-y-3">
                      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                        <span className="text-gray-400">Bank Account</span>
                        <span className="text-gray-800 font-mono tracking-tighter">
                          {tx.accountNo?.slice(-4).padStart(12, '*')}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                        <span className="text-gray-400">Bank Name</span>
                        <span className="text-blue-600">{tx.bankName}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest border-t border-dashed border-gray-200 pt-3">
                        <span className="text-gray-400">IFSC Code</span>
                        <span className="text-gray-600 font-mono">{tx.ifsc}</span>
                      </div>
                    </div>
                    
                    <p className="text-[9px] font-bold text-gray-400 text-center uppercase tracking-widest opacity-60">
                      Standard Payout Procedure Applied
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, label, sublabel, icon }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex-1 py-5 transition-all flex flex-col items-center justify-center space-y-1 relative",
        active ? "text-[#2ecc71]" : "text-gray-400"
      )}
    >
      <div className="flex items-center space-x-2">
        {icon}
        <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      </div>
      <span className="text-[9px] font-bold opacity-60">{sublabel}</span>
      {active && (
        <motion.div 
          layoutId="activeTab"
          className="absolute bottom-0 left-4 right-4 h-1 bg-[#2ecc71] rounded-full"
        />
      )}
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    pending: "bg-amber-50 text-amber-500 border-amber-100",
    success: "bg-green-50 text-[#2ecc71] border-green-100",
    rejected: "bg-red-50 text-red-500 border-red-100",
  };
  return (
    <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border", styles[status] || styles.pending)}>
      {status}
    </span>
  );
}
