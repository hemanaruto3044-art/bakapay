import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, Plus, ChevronRight, Smartphone, Landmark, Trash2, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, where, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { cn } from '../lib/utils';

export default function Tools() {
  const [activeTab, setActiveTab] = useState<'payin' | 'payout'>('payin');
  const [tools, setTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'users', auth.currentUser.uid, 'paymentTools'),
      where('type', '==', activeTab)
    );

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setTools(list);
        setLoading(false);
      },
      (err) => {
        console.error("Tools listener failed:", err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [activeTab]);

  const handleDelete = async (toolId: string) => {
    if (!auth.currentUser || !window.confirm('Delete this payment method?')) return;
    try {
      await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'paymentTools', toolId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete tool');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fbf9] dark:bg-[#0a0f0d] transition-colors relative">
      <header className="p-4 flex items-center bg-white dark:bg-[#141916] border-b border-gray-50 dark:border-white/5 sticky top-0 z-50">
        <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 text-gray-600 dark:text-gray-400">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-lg font-black pr-8 text-gray-800 dark:text-gray-100">Tools</h1>
      </header>

      <div className="bg-[#1a4731] p-3 shadow-md" id="tools_header">
        <div className="bg-white/10 rounded-2xl p-1 flex items-center">
          <button 
            onClick={() => setActiveTab('payin')}
            className={cn(
              "flex-1 py-3 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all",
              activeTab === 'payin' ? "bg-[#2ecc71] text-white shadow-lg shadow-green-900/20" : "text-white/60 hover:text-white/80"
            )}
          >
            Pay in
          </button>
          <button 
            onClick={() => setActiveTab('payout')}
            className={cn(
              "flex-1 py-3 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all",
              activeTab === 'payout' ? "bg-[#2ecc71] text-white shadow-lg shadow-green-900/20" : "text-white/60 hover:text-white/80"
            )}
          >
            Pay out
          </button>
        </div>
      </div>

      <div className="flex-1 p-6 pb-32">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-[#2ecc71] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tools.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-20" id="tools_empty_state">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-32 h-32 bg-white rounded-[2.5rem] shadow-xl shadow-gray-100 flex items-center justify-center mb-8 border border-gray-50"
            >
              <Wallet size={48} className="text-gray-200" />
            </motion.div>
            <h3 className="text-xl font-black text-gray-800 tracking-tight mb-2">No wallets added</h3>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest max-w-[180px] leading-relaxed">
              Add a {activeTab === 'payin' ? 'UPI' : 'Bank'} wallet to start
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {tools.map((tool) => (
                <motion.div 
                  key={tool.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white p-5 rounded-[2rem] border border-gray-50 shadow-xl shadow-gray-100 flex items-center justify-between group"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-[#f0f9f4] rounded-2xl flex items-center justify-center text-[#2ecc71]">
                      {activeTab === 'payin' ? <Smartphone size={24} /> : <Landmark size={24} />}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-gray-800">{tool.app}</h4>
                      <p className="text-[10px] font-bold text-gray-400 tracking-tight">
                        {activeTab === 'payin' ? tool.upiId : `${tool.bankName} • ${tool.accountNo.slice(-4)}`}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(tool.id)}
                    className="p-3 text-red-100 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate(activeTab === 'payin' ? '/add-pay-in' : '/add-pay-out')}
        className="fixed bottom-28 right-6 bg-[#2ecc71] text-white pl-5 pr-7 py-4 rounded-[1.8rem] shadow-2xl shadow-green-200 flex items-center space-x-3 z-50 border-2 border-white"
        id="add_tool_btn"
      >
        <div className="bg-white/20 p-1 rounded-lg">
          <Plus size={20} />
        </div>
        <span className="text-xs font-black uppercase tracking-[0.2em]">Add</span>
      </motion.button>
    </div>
  );
}
