import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth, db } from './lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

// Pages
import Splash from './pages/Splash';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Deposit from './pages/Deposit';
import Withdraw from './pages/Withdraw';
import PaymentGateway from './pages/PaymentGateway';
import Tools from './pages/Tools';
import AddPayIn from './pages/AddPayIn';
import AddPayOut from './pages/AddPayOut';
import Teams from './pages/Teams';
import Profile from './pages/Profile';
import History from './pages/History';
import AdminPanel from './pages/AdminPanel';
import AdminLogin from './pages/AdminLogin';

// Components
import Layout from './components/Layout';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userStatus, setUserStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeUserDoc: () => void;
    
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      
      if (u) {
        unsubscribeUserDoc = onSnapshot(doc(db, 'users', u.uid), (snap) => {
          if (snap.exists()) {
            setUserStatus(snap.data().status || 'active');
          }
          setLoading(false);
        }, () => {
          setLoading(false);
        });
      } else {
        setUserStatus(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeUserDoc) unsubscribeUserDoc();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f5fcf9]">
        <div className="w-12 h-12 border-4 border-[#2ecc71] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (userStatus === 'banned') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-red-50 p-6 text-center">
        <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
        </div>
        <h1 className="text-2xl font-black text-gray-900 mb-2 tracking-tighter">ACCOUNT BANNED</h1>
        <p className="text-gray-500 max-w-xs mb-8 text-sm font-bold">Your account has been suspended for violating our terms of service.</p>
        <button 
          onClick={() => signOut(auth)}
          className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Splash />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
        
        {/* Protected Routes */}
        <Route element={<ProtectedRoute user={user} />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/deposit" element={<Deposit />} />
            <Route path="/withdraw" element={<Withdraw />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          
          <Route path="/payment-gateway" element={<PaymentGateway />} />
          <Route path="/add-pay-in" element={<AddPayIn />} />
          <Route path="/add-pay-out" element={<AddPayOut />} />
          <Route path="/history" element={<History />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Route>
        <Route path="/admin-login" element={<AdminLogin />} />
      </Routes>
    </BrowserRouter>
  );
}

function ProtectedRoute({ user }: { user: User | null }) {
  if (!user) return <Navigate to="/login" />;
  return <React.Fragment><OutletWrapper /></React.Fragment>;
}

// Helper to handle Outlet rendering in a functional way
import { Outlet } from 'react-router-dom';
function OutletWrapper() {
  return <Outlet />;
}
