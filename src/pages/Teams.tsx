import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Share2, Copy, Users, TrendingUp, ChevronRight, Facebook, Twitter, Phone as WhatsApp, Globe, Check, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { formatCurrency, cn } from '../lib/utils';

export default function Teams() {
  const [userData, setUserData] = useState<any>(null);
  const [copyStatus, setCopyStatus] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;
    const unsubscribe = onSnapshot(doc(db, 'users', auth.currentUser.uid), 
      (doc) => {
        setUserData(doc.data());
      },
      (err) => console.error("Teams user listener failed:", err)
    );
    return () => unsubscribe();
  }, []);

  const referralLink = `${window.location.origin}/register?ref=${userData?.referralCode || ''}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopyStatus(true);
    setTimeout(() => setCopyStatus(false), 2000);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fbf9] dark:bg-[#0a0f0d] transition-colors">
      <header className="p-4 flex items-center bg-white dark:bg-[#141916] border-b border-gray-50 dark:border-white/5 sticky top-0 z-50">
        <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 text-gray-600 dark:text-gray-400">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-lg font-black pr-8 text-gray-800 dark:text-gray-100">My Team</h1>
      </header>
      {/* Commission Header */}
      <div className="bg-gradient-to-br from-[#2ecc71] to-[#1a4731] p-8 text-white rounded-b-[3rem] shadow-2xl shadow-green-100" id="teams_header">
        <div className="flex flex-col items-center text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-2">Total Team Commission</p>
          <p className="text-5xl font-black tracking-tight mb-8">₹{(userData?.teamCommission || 0).toFixed(2)}</p>
          
          <div className="flex w-full space-x-3">
            <button className="flex-1 bg-white text-[#2ecc71] py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all">
              View Commission
            </button>
            <button className="flex-1 bg-white/20 backdrop-blur-md text-white py-4 rounded-2xl text-xs font-black uppercase tracking-widest border border-white/20 active:scale-95 transition-all">
              Sublines (0)
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Team Data Grid */}
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-green-50 p-6 mb-8 border border-gray-50">
          <div className="flex items-center space-x-2 mb-6">
            <TrendingUp size={18} className="text-[#2ecc71]" />
            <h3 className="text-[10px] font-black text-gray-800 uppercase tracking-widest">Team Data Report</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <DataItem label="Today" value="₹0.00" />
            <DataItem label="Yesterday" value="₹0.00" />
            <DataItem label="Weekly" value="₹0.00" />
            <DataItem label="Monthly" value="₹0.00" />
          </div>
        </div>

        {/* QR Code Section */}
        <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 p-8 flex flex-col items-center mb-8">
          <h3 className="text-xs font-black text-gray-800 mb-8 uppercase tracking-[0.2em]">Share QR Code</h3>
          
          <div className="p-6 bg-[#f8fbf9] rounded-[3rem] border-2 border-dashed border-[#2ecc71]/20 shadow-inner mb-8 relative">
            <QRCodeSVG 
              value={referralLink} 
              size={180} 
              level="H" 
              includeMargin={true}
              imageSettings={{
                src: "https://i.ibb.co/LX63Kydz/file-00000000089071fab5d14781f8b43673.png",
                x: undefined, y: undefined, height: 40, width: 40, excavate: true,
              }}
            />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 py-1 rounded shadow-sm border border-gray-100">
               <span className="text-[8px] font-black text-[#2ecc71] uppercase tracking-tighter">bakapay</span>
            </div>
          </div>

          <div className="w-full flex items-center space-x-2 bg-[#f8fbf9] p-3 rounded-2xl border border-gray-100">
            <div className="flex-1 overflow-hidden">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-2">Invitation Link</p>
              <p className="text-[9px] font-bold text-gray-800 overflow-hidden whitespace-nowrap px-2 opacity-60 italic">{referralLink}</p>
            </div>
            <button 
              onClick={copyLink}
              className={cn(
                "p-4 rounded-xl transition-all shadow-md active:scale-90",
                copyStatus ? "bg-[#2ecc71] text-white" : "bg-[#2ecc71] text-white"
              )}
            >
              {copyStatus ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
        </div>

        {/* Social Sharing */}
        <div className="flex justify-center space-x-6 mb-10">
          <SocialIcon icon={<WhatsApp size={22} />} color="bg-[#25D366]" />
          <SocialIcon icon={<Send size={22} />} color="bg-[#0088cc]" />
          <SocialIcon icon={<Facebook size={22} />} color="bg-[#1877F2]" />
          <SocialIcon icon={<Share2 size={22} />} color="bg-gray-800" />
        </div>

        {/* My Team Report Card */}
        <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm mb-20">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-sm font-black text-gray-800 tracking-tight uppercase tracking-widest">My Team Report</h4>
            <div className="bg-[#2ecc71]/10 px-3 py-1 rounded-full">
              <span className="text-[10px] font-black text-[#2ecc71] uppercase">Real-time</span>
            </div>
          </div>
          <div className="space-y-4">
            <LevelRow label="Level A (Direct)" commission="10%" count={0} bg="bg-blue-50" color="text-blue-600" />
            <LevelRow label="Level B (Indirect)" commission="5%" count={0} bg="bg-purple-50" color="text-purple-600" />
          </div>
        </div>
      </div>
    </div>
  );
}

function SocialIcon({ icon, color }: { icon: React.ReactNode, color: string }) {
  return (
    <motion.button 
      whileHover={{ scale: 1.1 }} 
      whileTap={{ scale: 0.9 }}
      className={cn("w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg", color)}
    >
      {icon}
    </motion.button>
  );
}

function DataItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-[#f8fbf9] p-4 rounded-2xl border border-gray-50 flex flex-col items-center">
      <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter mb-1">{label}</p>
      <p className="text-sm font-black text-[#1a4731]">{value}</p>
    </div>
  );
}

function LevelRow({ label, commission, count, bg, color }: { label: string, commission: string, count: number, bg: string, color: string }) {
  return (
    <div className={cn("flex items-center justify-between p-5 rounded-3xl border border-transparent hover:border-gray-100 transition-all cursor-pointer", bg)}>
      <div className="flex items-center space-x-4">
        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-xs", color.replace('text', 'bg'))}>
          {label.charAt(6)}
        </div>
        <div>
          <span className="text-xs font-black text-gray-800 block">{label}</span>
          <span className={cn("text-[9px] font-black uppercase tracking-widest", color)}>Comm: {commission}</span>
        </div>
      </div>
      <div className="flex items-center space-x-3">
        <div className="text-right">
          <span className="text-xs font-black text-gray-400 block uppercase">Members</span>
          <span className="text-lg font-black text-gray-800">{count}</span>
        </div>
        <ChevronRight size={16} className="text-gray-300" />
      </div>
    </div>
  );
}
