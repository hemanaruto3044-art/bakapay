import React, { useState, useEffect } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Home, Wallet, Download, Users, User, MessageCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function Layout() {
  const [config, setConfig] = useState<any>(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'system_config', 'settings'), (snap) => {
      if (snap.exists()) setConfig(snap.data());
    });
    return () => unsub();
  }, []);

  return (
    <div className="min-h-screen bg-[#f5fcf9] dark:bg-[#0a0f0d] pb-24 transition-colors">
      {/* Main Content */}
      <main className="max-w-md mx-auto min-h-screen relative shadow-2xl bg-white dark:bg-[#141916] lg:rounded-3xl lg:my-8 lg:overflow-hidden">
        <Outlet />
      </main>

      {/* Floating WhatsApp Icon */}
      {config?.whatsappLink && (
        <a 
          href={config.whatsappLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="fixed bottom-28 right-6 w-14 h-14 bg-[#25D366] rounded-full shadow-lg flex items-center justify-center text-white z-50 hover:scale-110 active:scale-95 transition-transform"
          id="whatsapp_floating_icon"
        >
          <MessageCircle size={32} />
        </a>
      )}

      {/* Sticky Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#141916] border-t border-gray-100 dark:border-white/5 px-2 py-3 flex justify-around items-center z-50 max-w-md mx-auto" id="bottom_nav">
        <NavItem to="/dashboard" icon={<Home size={22} />} label="Home" />
        <NavItem to="/deposit" icon={<Download size={22} />} label="Deposit" />
        <NavItem to="/tools" icon={<Wallet size={22} />} label="Tools" />
        <NavItem to="/teams" icon={<Users size={22} />} label="Teams" />
        <NavItem to="/profile" icon={<User size={22} />} label="Assets" />
      </nav>
    </div>
  );
}

function NavItem({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) {
  return (
    <NavLink 
      to={to} 
      className={({ isActive }) => cn(
        "flex flex-col items-center space-y-1 transition-colors",
        isActive ? "text-[#2ecc71]" : "text-gray-400"
      )}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
      <div className={cn("w-1 h-1 rounded-full", "bg-[#2ecc71] opacity-0 transition-opacity", "group-[.active]:opacity-100")} />
    </NavLink>
  );
}
