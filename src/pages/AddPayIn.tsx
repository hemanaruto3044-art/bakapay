import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Smartphone } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { cn } from '../lib/utils';

const MERCHANT_OPTIONS = [
  { id: 'paytm', name: 'Paytm Business', limit: '1-50000', color: 'bg-blue-50' },
  { id: 'phonepe', name: 'PhonePe', limit: '10-10000', color: 'bg-purple-50' },
  { id: 'bharatpe', name: 'BharatPe Business', limit: '1-50000', color: 'bg-gray-100' },
  { id: 'mobikwik', name: 'Mobikwik', limit: '10-100000', color: 'bg-[#eef2ff]' },
  { id: 'freecharge', name: 'Freecharge', limit: '99-100000', color: 'bg-red-50' },
  { id: 'gpay', name: 'Google Pay Business', limit: '99-50001', color: 'bg-blue-50' },
];

export default function AddPayIn() {
  const [selected, setSelected] = useState('paytm');
  const [upiId, setUpiId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleAdd = async () => {
    if (!upiId) return alert('Please enter UPI ID');
    if (!auth.currentUser) return;

    setIsSubmitting(true);
    try {
      const selectedMerchant = MERCHANT_OPTIONS.find(m => m.id === selected);
      await addDoc(collection(db, 'users', auth.currentUser.uid, 'paymentTools'), {
        type: 'payin',
        app: selectedMerchant?.name || selected,
        upiId,
        createdAt: serverTimestamp(),
      });
      navigate('/tools');
    } catch (err) {
      console.error(err);
      alert('Failed to add payment method');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="p-4 flex items-center border-b border-gray-50">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-600">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold pr-8">Add Pay-In Method</h1>
      </header>

      <div className="flex-1 p-4 space-y-6 overflow-y-auto pb-40">
        <div className="space-y-3">
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Select Payment App</h2>
          <div className="grid grid-cols-2 gap-3">
            {MERCHANT_OPTIONS.map((opt) => (
              <div 
                key={opt.id}
                onClick={() => setSelected(opt.id)}
                className={cn(
                  "p-4 rounded-2xl cursor-pointer border-2 transition-all flex flex-col items-center text-center",
                  selected === opt.id ? "border-[#2ecc71] bg-[#f0f9f4]" : "border-gray-50 bg-[#f8fbf9]"
                )}
              >
                <div className={cn(
                  "w-4 h-4 rounded-full border-2 mb-2 self-end",
                  selected === opt.id ? "border-[#2ecc71] bg-[#2ecc71]" : "border-gray-200"
                )} />
                <div className="w-10 h-10 bg-white rounded-xl shadow-sm mb-2 flex items-center justify-center font-bold text-xs text-[#2ecc71]">
                  {opt.name.charAt(0)}
                </div>
                <h3 className="text-[10px] font-black text-gray-800">{opt.name}</h3>
                <p className="text-[8px] font-bold text-gray-400 mt-0.5">{opt.limit}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xs font-black text-gray-800 flex items-center"><Smartphone size={18} className="mr-2 text-[#2ecc71]" /> Payment Details</h2>
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1 block">UPI ID / VPA</label>
            <input 
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="example@bank"
              className="w-full bg-[#f8fbf9] border-none rounded-2xl py-4 px-4 text-sm font-bold focus:ring-2 focus:ring-[#2ecc71]"
            />
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-50 max-w-md mx-auto">
        <button 
          onClick={handleAdd}
          disabled={isSubmitting}
          className="w-full bg-[#2ecc71] text-white font-black py-4 rounded-2xl shadow-xl shadow-green-100 flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
        >
          {isSubmitting ? 'SAVING...' : 'ADD METHOD'}
        </button>
      </div>
    </div>
  );
}
