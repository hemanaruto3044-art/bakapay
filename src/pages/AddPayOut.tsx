import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Landmark, User, CreditCard, ShieldCheck } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { cn } from '../lib/utils';

const PAYOUT_OPTIONS = [
  { id: 'mobikwik', name: 'Mobikwik', limit: '10-10000' },
  { id: 'paytm', name: 'Paytm', limit: '100-100000' },
  { id: 'phonepe', name: 'PhonePe', limit: '10-10000' },
  { id: 'freecharge', name: 'Freecharge', limit: '10-10000' },
];

export default function AddPayOut() {
  const [selected, setSelected] = useState('mobikwik');
  const [accountNo, setAccountNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleAdd = async () => {
    if (!accountNo || !bankName || !ifsc) return alert('Please fill all fields');
    if (!auth.currentUser) return;

    setIsSubmitting(true);
    try {
      const selectedMerchant = PAYOUT_OPTIONS.find(m => m.id === selected);
      await addDoc(collection(db, 'users', auth.currentUser.uid, 'paymentTools'), {
        type: 'payout',
        app: selectedMerchant?.name || selected,
        accountNo,
        bankName,
        ifsc,
        createdAt: serverTimestamp(),
      });
      navigate('/tools');
    } catch (err) {
      console.error(err);
      alert('Failed to add payout method');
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
        <h1 className="flex-1 text-center text-lg font-bold pr-8">Add Payout Method</h1>
      </header>

      <div className="flex-1 p-4 space-y-8 overflow-y-auto pb-40">
        <div className="grid grid-cols-2 gap-3">
          {PAYOUT_OPTIONS.map((opt) => (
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
              <div className="w-10 h-10 bg-white rounded-xl shadow-sm mb-2 flex items-center justify-center font-bold text-xs text-[#2ecc71]">Logo</div>
              <h3 className="text-[10px] font-black text-gray-800">{opt.name}</h3>
              <p className="text-[8px] font-bold text-gray-400 mt-0.5">{opt.limit}</p>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <h2 className="text-sm font-black text-gray-800 flex items-center"><Landmark size={18} className="mr-2 text-[#2ecc71]" /> Bank Information</h2>
          
          <div className="space-y-4">
            <InputField 
              icon={<CreditCard size={18} />} 
              label="Account Number" 
              value={accountNo} 
              onChange={setAccountNo} 
              placeholder="Enter account number" 
            />
            <InputField 
              icon={<Landmark size={18} />} 
              label="Bank Name" 
              value={bankName} 
              onChange={setBankName} 
              placeholder="e.g. HDFC Bank" 
            />
            <InputField 
              icon={<ShieldCheck size={18} />} 
              label="IFSC Code" 
              value={ifsc} 
              onChange={setIfsc} 
              placeholder="HDFC0001234" 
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
          {isSubmitting ? 'SAVING...' : 'CONFIRM ADD'}
        </button>
      </div>
    </div>
  );
}

function InputField({ icon, label, value, onChange, placeholder }: any) {
  return (
    <div>
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center mb-1 ml-1">
        {icon} <span className="ml-2">{label}</span>
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#f8fbf9] border-none rounded-xl py-3.5 px-4 text-sm font-bold focus:ring-2 focus:ring-[#2ecc71]"
        placeholder={placeholder}
      />
    </div>
  );
}
