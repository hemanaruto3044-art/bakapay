import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, Copy, Landmark, Banknote, ShieldCheck, CheckCircle, Smartphone, AlertCircle, ArrowLeft } from 'lucide-react';
import { doc, getDoc, addDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { formatCurrency, cn } from '../lib/utils';

export default function PaymentGateway() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingTime, setProcessingTime] = useState(300); // 5 minutes
  const [utrNumber, setUtrNumber] = useState('');
  const [adminBank, setAdminBank] = useState<any>(null);
  const [userTools, setUserTools] = useState<any[]>([]);
  const [selectedToolId, setSelectedToolId] = useState('');
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      // Fetch Admin Bank
      const docRef = doc(db, 'system_config', 'settings');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setAdminBank(docSnap.data().adminBankDetails);
      }

      // Fetch User Pay-In Tools
      if (auth.currentUser) {
        const q = query(
          collection(db, 'users', auth.currentUser.uid, 'paymentTools'),
          where('type', '==', 'payin')
        );
        const snap = await getDocs(q);
        const tools = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setUserTools(tools);
        if (tools.length > 0) setSelectedToolId(tools[0].id);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) {
      alert('Order expired. Please try again.');
      navigate('/deposit');
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, navigate]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isProcessing && processingTime > 0) {
      timer = setInterval(() => setProcessingTime(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isProcessing, processingTime]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopyStatus(label);
    setTimeout(() => setCopyStatus(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (utrNumber.length !== 12) {
      alert('Please enter a valid 12-digit UTR number');
      return;
    }

    if (!selectedToolId) {
      alert('Please select the payment app you used to pay.');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const selectedTool = userTools.find(t => t.id === selectedToolId);
      await addDoc(collection(db, 'deposits'), {
        userId: auth.currentUser?.uid,
        amount: state?.amount || 0,
        utrNumber,
        userUpiId: selectedTool?.upiId || 'N/A',
        userApp: selectedTool?.app || 'N/A',
        status: 'pending',
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error(err);
      alert('Failed to submit. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fbf9] dark:bg-[#0a0f0d] transition-colors flex flex-col">
      <header className="p-4 flex items-center bg-white dark:bg-[#141916] border-b border-gray-50 dark:border-white/5 sticky top-0 z-50">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-600 dark:text-gray-400">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-lg font-black pr-8 text-gray-800 dark:text-gray-100">Checkout</h1>
      </header>

      <div className="flex-1 p-4 font-sans pb-20 overflow-y-auto">
        <AnimatePresence mode="wait">
        {!isProcessing ? (
          <motion.div
            key="payment-info"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="max-w-md mx-auto"
          >
            {/* Header Timer */}
            <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-red-100/50 border border-red-50 flex flex-col items-center mb-8">
              <span className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em] mb-2">Payment Deadline</span>
              <div className="flex items-center space-x-3 text-[#1a4731]">
                <Clock size={28} className="text-red-500 animate-pulse" />
                <span className="text-4xl font-black font-mono tracking-tighter">{formatTime(timeLeft)}</span>
              </div>
              <p className="text-[10px] text-gray-400 font-bold mt-2 uppercase tracking-widest">Time remaining to pay</p>
            </div>

            {/* Admin Bank Card */}
            <h2 className="text-lg font-black text-gray-800 mb-4 ml-1">Admin Bank Details</h2>
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-5 mb-8">
              <BankDetailItem 
                icon={<Landmark size={20} />} 
                label="Bank Name" 
                value={adminBank?.bankName || 'HDFC Bank'} 
                onCopy={() => copyToClipboard(adminBank?.bankName || 'HDFC Bank', 'Bank Name')} 
              />
              <BankDetailItem 
                icon={<Smartphone size={20} />} 
                label="Holder Name" 
                value={adminBank?.holderName || 'Bakapay Business'} 
                onCopy={() => copyToClipboard(adminBank?.holderName || 'Bakapay Business', 'Holder Name')} 
              />
              <BankDetailItem 
                icon={<Banknote size={20} />} 
                label="Account Number" 
                value={adminBank?.accountNumber || '50200012345678'} 
                onCopy={() => copyToClipboard(adminBank?.accountNumber || '50200012345678', 'Account No')} 
              />
              <BankDetailItem 
                icon={<ShieldCheck size={20} />} 
                label="IFSC Code" 
                value={adminBank?.ifscCode || 'HDFC0001234'} 
                onCopy={() => copyToClipboard(adminBank?.ifscCode || 'HDFC0001234', 'IFSC')} 
              />
              
              {copyStatus && (
                <div className="text-center text-[10px] text-[#2ecc71] font-bold uppercase tracking-widest">{copyStatus} Copied!</div>
              )}
            </div>

            {/* User Payment Source Section */}
            <div className="mb-8">
              <h2 className="text-lg font-black text-gray-800 mb-4 ml-1">Paid From</h2>
              {userTools.length === 0 ? (
                <div className="bg-orange-50 border border-dashed border-orange-200 rounded-3xl p-6 text-center">
                  <AlertCircle size={24} className="text-orange-500 mx-auto mb-2" />
                  <p className="text-xs font-bold text-orange-600 mb-4 tracking-tight">You haven't added any payment methods in "Tools".</p>
                  <button 
                    onClick={() => navigate('/add-pay-in')}
                    className="bg-orange-500 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase"
                  >
                    Add Method Now
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {userTools.map((tool) => (
                    <div 
                      key={tool.id}
                      onClick={() => setSelectedToolId(tool.id)}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-2xl cursor-pointer border-2 transition-all",
                        selectedToolId === tool.id ? "border-[#2ecc71] bg-[#f0f9f4]" : "border-gray-50 bg-white"
                      )}
                    >
                      <div className="flex items-center space-x-3">
                        <Smartphone size={18} className="text-gray-400" />
                        <div>
                          <p className="text-xs font-black text-gray-800">{tool.app}</p>
                          <p className="text-[10px] font-bold text-gray-400">{tool.upiId}</p>
                        </div>
                      </div>
                      <div className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                        selectedToolId === tool.id ? "border-[#2ecc71] bg-[#2ecc71]" : "border-gray-200"
                      )}>
                        {selectedToolId === tool.id && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* UTR Submission Form */}
            <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-xl shadow-green-100/30 border border-gray-50 p-8">
              <div className="mb-8">
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <ShieldCheck size={18} className="text-[#2ecc71]" />
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em]">Enter 12-Digit UTR Number</label>
                </div>
                <input
                  type="text"
                  required
                  maxLength={12}
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="0000 0000 0000"
                  className="w-full bg-[#f8fbf9] border-2 border-dashed border-gray-200 rounded-3xl py-6 px-4 text-center text-3xl font-black tracking-[0.25em] text-[#1a4731] focus:ring-0 focus:border-[#2ecc71] transition-colors"
                  id="utr_input"
                />
              </div>

              <div className="flex flex-col items-center space-y-6">
                <p className="text-[10px] text-center text-gray-400 font-bold px-4 leading-relaxed uppercase tracking-wider">
                  TRANSFER EXACTLY <span className="text-[#1a4731] font-black">{formatCurrency(state?.amount || 0)}</span> TO THE BANK ABOVE AND ENTER THE UTR NO.
                </p>
                <button
                  type="submit"
                  disabled={userTools.length === 0}
                  className="w-full bg-[#2ecc71] text-white font-black py-5 rounded-[1.8rem] shadow-xl shadow-green-300/30 hover:bg-[#27ae60] hover:scale-[1.02] active:scale-95 transition-all text-sm tracking-[0.2em] uppercase flex items-center justify-center space-x-3 disabled:grayscale disabled:opacity-50"
                >
                  <CheckCircle size={20} />
                  <span>Submit Payment</span>
                </button>
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="processing"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-md mx-auto flex flex-col items-center justify-center pt-20 text-center"
          >
            <div className="relative mb-8">
              <div className="w-32 h-32 border-8 border-gray-100 rounded-full" />
              <div className="absolute top-0 left-0 w-32 h-32 border-8 border-t-[#2ecc71] border-transparent rounded-full animate-spin" />
            </div>
            
            <h2 className="text-2xl font-black text-gray-800 mb-2">Verifying payment with Admin...</h2>
            <p className="text-gray-500 font-medium mb-8 leading-relaxed">Please wait 5 minutes. Do not close this page.</p>
            
            <div className="bg-[#1a4731] text-white px-10 py-6 rounded-3xl font-mono text-4xl font-black mb-8 shadow-2xl shadow-green-900/20">
              {formatTime(processingTime)}
            </div>
            
            <div className="bg-orange-50 border border-orange-100 p-4 rounded-2xl">
              <p className="text-xs font-bold text-orange-600 px-6">
                Important: Your request is being manually verified. Once confirmed, your balance will be updated automatically.
              </p>
            </div>
            
            <button 
              onClick={() => navigate('/dashboard')}
              className="mt-12 text-gray-400 font-bold hover:text-gray-600 transition-colors"
            >
              Cancel and Return to Home
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

function BankDetailItem({ icon, label, value, onCopy }: { icon: React.ReactNode, label: string, value: string, onCopy: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-gray-50 pb-4 last:border-0 last:pb-0">
      <div className="flex items-center space-x-4">
        <div className="text-gray-400">{icon}</div>
        <div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">{label}</p>
          <p className="text-sm font-bold text-gray-800">{value}</p>
        </div>
      </div>
      <button onClick={onCopy} className="p-2 bg-[#f0f9f4] text-[#2ecc71] rounded-lg active:scale-90 transition-transform">
        <Copy size={18} />
      </button>
    </div>
  );
}
