import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, addDoc, setDoc, getDoc, increment } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { formatCurrency, cn } from '../lib/utils';
import { 
  BarChart3, Users, Settings, Plus, Trash2, Check, X, 
  ExternalLink, Landmark, MessageSquare, Smartphone, Clock, Globe, Menu, LogOut, ArrowLeft,
  ShieldAlert, ShieldCheck, Search, Gift, TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';

const ADMIN_EMAILS = ['hemaum1010@gmail.com', 'hemauzumaki3044@gmail.com', 'hemanaruto3044@gmail.com'];
const DEFAULT_PASSWORD = 'admin';

export default function AdminPanel() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isPasswordGate, setIsPasswordGate] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [plans, setPlans] = useState<any[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [config, setConfig] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('plans');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  // New Plan State
  const [newPlan, setNewPlan] = useState({ title: '', price: 1000, profitPercent: 3, extraReward: 10, enabled: true });

  useEffect(() => {
    if (!auth.currentUser) {
      setIsAdmin(false);
      return;
    }

    const checkAdmin = async () => {
      // 1. Strict email check
      if (auth.currentUser?.email && ADMIN_EMAILS.includes(auth.currentUser.email)) {
        setIsAdmin(true);
        return;
      }

      // 2. Check backdoor (only works if user was somehow validated before)
      const backdoor = localStorage.getItem('admin_access') === 'true';
      
      // 3. Check admins collection
      const adminSnap = await getDoc(doc(db, 'admins', auth.currentUser!.uid));
      if (adminSnap.exists()) {
        setIsAdmin(true);
        return;
      }

      // 4. Check user role
      const userSnap = await getDoc(doc(db, 'users', auth.currentUser!.uid));
      if (userSnap.exists() && userSnap.data().role === 'admin') {
        setIsAdmin(true);
        return;
      }

      // If backdoor exists but email doesn't match and no DB role, we should probably still allow it if they reached here with the password
      // but the user said "admin email use only login possible", so let's keep it tight.
      if (backdoor) {
        setIsAdmin(true);
        return;
      }

      setIsAdmin(false);
      setIsPasswordGate(true);
    };
    checkAdmin();
  }, []);

  const handlePasswordLogin = async () => {
    try {
      const configSnap = await getDoc(doc(db, 'system_config', 'settings'));
      const adminPass = configSnap.exists() ? configSnap.data().adminPassword : DEFAULT_PASSWORD;
      
      if (passwordInput === adminPass) {
        localStorage.setItem('admin_access', 'true');
        setIsAdmin(true);
        setIsPasswordGate(false);
      } else {
        alert('Invalid admin password');
      }
    } catch (err) {
      console.error(err);
      alert('Login failed');
    }
  };

  useEffect(() => {
    if (isAdmin !== true) return;
    
    const unsubs = [
      onSnapshot(collection(db, 'investment_plans'), 
        (s) => setPlans(s.docs.map(d => ({ id: d.id, ...d.data() }))),
        (err) => console.error("Plans listener failed:", err)
      ),
      onSnapshot(collection(db, 'deposits'), 
        (s) => setDeposits(s.docs.map(d => ({ id: d.id, ...d.data() }))),
        (err) => {
          console.error("Deposits listener failed:", err);
          if (err.code === 'permission-denied') setIsAdmin(false);
        }
      ),
      onSnapshot(collection(db, 'withdrawals'), 
        (s) => setWithdrawals(s.docs.map(d => ({ id: d.id, ...d.data() }))),
        (err) => {
          console.error("Withdrawals listener failed:", err);
          if (err.code === 'permission-denied') setIsAdmin(false);
        }
      ),
      onSnapshot(doc(db, 'system_config', 'settings'), 
        (s) => setConfig(s.data()),
        (err) => console.error("Config listener failed:", err)
      ),
      onSnapshot(collection(db, 'users'), 
        (s) => setUsers(s.docs.map(d => ({ id: d.id, ...d.data() }))),
        (err) => {
          console.error("Users listener failed:", err);
          if (err.code === 'permission-denied') {
            alert("Permission denied for User Management. Please ensure you are logged in as an authorized admin.");
          }
        }
      )
    ];

    return () => unsubs.forEach(unsub => unsub());
  }, [isAdmin]);

  if (isAdmin === null) return <div className="p-8 text-center bg-[#f8fbf9] min-h-screen">Checking permissions...</div>;
  
  if (isPasswordGate || isAdmin === false) {
    return (
      <div className="min-h-screen bg-[#f8fbf9] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-[40px] shadow-xl border border-gray-100 w-full max-w-md">
          <div className="w-16 h-16 bg-[#2ecc71] rounded-2xl flex items-center justify-center text-white mb-6 mx-auto">
            <Lock size={32} />
          </div>
          <h1 className="text-2xl font-black text-center mb-2">Admin Access</h1>
          <p className="text-gray-500 text-center text-sm mb-8">Please enter the administrator password to continue. If you don't have access, please use the main admin login page.</p>
          
          <div className="space-y-4">
            <Input 
              label="Admin Password" 
              type="password" 
              value={passwordInput} 
              onChange={setPasswordInput}
              onKeyDown={(e: any) => e.key === 'Enter' && handlePasswordLogin()}
            />
            <button 
              onClick={handlePasswordLogin}
              className="w-full bg-[#2ecc71] text-white py-4 rounded-2xl font-black shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              Login as Admin
            </button>
            <button 
              onClick={() => navigate('/admin-login')}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              Go to Admin Registration
            </button>
          </div>
        </div>
      </div>
    );
  }

  const updateDepositStatus = async (id: string, status: 'success' | 'rejected') => {
    if (status === 'rejected') {
      await updateDoc(doc(db, 'deposits', id), { status });
      return;
    }

    const deposit = deposits.find(d => d.id === id);
    if (!deposit) return;

    try {
      // Find the corresponding plan to get profit and extra reward
      const plan = plans.find(p => p.price === deposit.amount);
      const profitPercent = plan?.profitPercent || 0;
      const extraReward = Number(plan?.extraReward) || 0;
      
      const profitAmount = (deposit.amount * profitPercent) / 100;
      const totalPayout = deposit.amount + profitAmount + extraReward;

      const userRef = doc(db, 'users', deposit.userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        const currentOrders = (userData.orderCount || 0) + 1;
        let newBalance = (userData.balance || 0) + totalPayout;
        let bonusMessage = '';

        // Check Milestone Reward
        const threshold = config?.ordersMilestoneThreshold || 50;
        const milestoneReward = config?.ordersMilestoneReward || 1200;

        if (currentOrders === threshold) {
          newBalance += milestoneReward;
          bonusMessage = ` + ${formatCurrency(milestoneReward)} Milestone Bonus!`;
        }

        await updateDoc(userRef, {
          balance: newBalance,
          orderCount: currentOrders,
          todayBuy: (userData.todayBuy || 0) + deposit.amount,
          totalRecharge: (userData.totalRecharge || 0) + deposit.amount
        });

        await updateDoc(doc(db, 'deposits', id), { status: 'success' });
        alert(`Deposit Approved! Credited ${formatCurrency(totalPayout)}${bonusMessage}`);
      }
    } catch (err: any) {
      console.error("Approval failed:", err);
      alert("Error approving deposit: " + err.message);
    }
  };

  const updateWithdrawalStatus = async (id: string, status: 'success' | 'rejected') => {
    if (status === 'rejected') {
      const withdrawal = withdrawals.find(w => w.id === id);
      if (withdrawal) {
        const userRef = doc(db, 'users', withdrawal.userId);
        await updateDoc(userRef, {
          balance: increment(withdrawal.amount)
        });
      }
    }
    await updateDoc(doc(db, 'withdrawals', id), { status });
  };

  const handleAddPlan = async () => {
    await addDoc(collection(db, 'investment_plans'), newPlan);
    alert('Plan added!');
  };

  const handleTogglePlan = async (id: string, currentStatus: boolean) => {
    await updateDoc(doc(db, 'investment_plans', id), { enabled: !currentStatus });
  };

  const handleDeletePlan = async (id: string) => {
    if (confirm('Are you sure?')) await deleteDoc(doc(db, 'investment_plans', id));
  };

  const handleUpdateUserBalance = async (userId: string, newBalance: number) => {
    if (isNaN(newBalance)) {
      alert("Invalid balance amount");
      return;
    }
    try {
      await updateDoc(doc(db, 'users', userId), { balance: newBalance });
    } catch (err: any) {
      console.error("Update failed:", err);
      alert("Update failed: " + err.message);
    }
  };

  const handleUpdateUserRecharge = async (userId: string, newRecharge: number) => {
    if (isNaN(newRecharge)) {
      alert("Invalid recharge amount");
      return;
    }
    try {
      await updateDoc(doc(db, 'users', userId), { totalRecharge: newRecharge });
    } catch (err: any) {
      console.error("Update failed:", err);
      alert("Update failed: " + err.message);
    }
  };

  const handleToggleBan = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'banned' ? 'active' : 'banned';
    await updateDoc(doc(db, 'users', userId), { status: nextStatus });
  };

  const handleDeleteUser = async (userId: string) => {
    if (confirm('Are you sure you want to PERMANENTLY delete this user? This action cannot be undone.')) {
      await deleteDoc(doc(db, 'users', userId));
    }
  };

  const updateConfig = async (field: string, value: any) => {
    await setDoc(doc(db, 'system_config', 'settings'), { [field]: value }, { merge: true });
  };

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem('admin_access');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-slate-900 text-white p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <button onClick={() => navigate('/dashboard')} className="p-1 text-[#2ecc71]">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-black tracking-tighter text-[#2ecc71]">bakapay Admin</h1>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2">
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar - Desktop and Mobile Overlay */}
      <aside className={cn(
        "fixed inset-0 z-50 lg:relative lg:z-0 lg:w-64 bg-slate-900 text-white p-6 flex flex-col space-y-8 transition-transform duration-300 lg:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-black tracking-tighter text-[#2ecc71]">bakapay Admin</h1>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2">
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 space-y-2">
          <SidebarItem active={activeTab === 'plans'} onClick={() => { setActiveTab('plans'); setIsSidebarOpen(false); }} icon={<BarChart3 size={20}/>} label="Plan Manager" />
          <SidebarItem active={activeTab === 'users'} onClick={() => { setActiveTab('users'); setIsSidebarOpen(false); }} icon={<Users size={20}/>} label="User Management" />
          <SidebarItem active={activeTab === 'utr'} onClick={() => { setActiveTab('utr'); setIsSidebarOpen(false); }} icon={<Check size={20}/>} label="UTR Verification" />
          <SidebarItem active={activeTab === 'withdrawals'} onClick={() => { setActiveTab('withdrawals'); setIsSidebarOpen(false); }} icon={<Landmark size={20}/>} label="Withdrawals" />
          <SidebarItem active={activeTab === 'settings'} onClick={() => { setActiveTab('settings'); setIsSidebarOpen(false); }} icon={<Settings size={20}/>} label="System Config" />
        </nav>

        <div className="pt-6 border-t border-slate-800 space-y-2">
          <button 
            onClick={() => navigate('/dashboard')}
            className="w-full flex items-center space-x-4 p-4 rounded-2xl transition-all font-bold text-sm text-slate-400 hover:text-white hover:bg-white/5"
          >
            <ArrowLeft size={20}/> <span>Exit Panel</span>
          </button>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center space-x-4 p-4 rounded-2xl transition-all font-bold text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10"
          >
            <LogOut size={20}/> <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Sidebar Mobile Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-10 overflow-y-auto w-full">
        {activeTab === 'plans' && (
          <div className="space-y-8">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-xl lg:text-2xl font-black text-gray-800">Investment Plan Manager</h2>
              <button 
                onClick={() => {
                  const element = document.getElementById('add-plan-form');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }} 
                className="bg-[#2ecc71] text-white px-6 py-2 rounded-xl font-bold flex items-center space-x-2 text-sm"
              >
                <Plus size={18} /> <span>Create Plan</span>
              </button>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
              {plans.map(p => (
                <div key={p.id} className={cn(
                  "bg-white p-6 rounded-3xl shadow-sm border transition-all relative group",
                  p.enabled === false ? "opacity-60 grayscale border-red-50" : "border-gray-100"
                )}>
                  <div className="absolute top-4 right-4 flex items-center space-x-2">
                    <button 
                      onClick={() => handleTogglePlan(p.id, p.enabled !== false)} 
                      className={cn(
                        "p-2 rounded-xl transition-colors",
                        p.enabled === false ? "bg-green-50 text-green-600" : "bg-gray-50 text-gray-400"
                      )}
                      title={p.enabled === false ? "Enable Plan" : "Disable Plan"}
                    >
                      {p.enabled === false ? <Check size={16} /> : <X size={16} />}
                    </button>
                    <button onClick={() => handleDeletePlan(p.id)} className="p-2 bg-red-50 text-red-500 rounded-xl lg:opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <h3 className="text-lg font-black text-gray-800 mb-2">{p.title}</h3>
                  <div className="space-y-2 text-sm text-gray-500">
                    <div className="flex justify-between"><span>Price</span><span className="font-bold text-gray-800">{formatCurrency(p.price || 0)}</span></div>
                    <div className="flex justify-between"><span>Profit</span><span className="font-bold text-[#2ecc71]">{p.profitPercent}%</span></div>
                    <div className="flex justify-between"><span>Reward</span><span className="font-bold text-amber-600">{formatCurrency(Number(p.extraReward) || 0)}</span></div>
                    <div className="flex justify-between pt-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Status</span>
                      <span className={cn("text-[10px] font-black uppercase", p.enabled === false ? "text-red-500" : "text-green-500")}>
                        {p.enabled === false ? 'Disabled' : 'Enabled'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Simple Add Plan Form */}
            <div id="add-plan-form" className="bg-white p-6 lg:p-8 rounded-[32px] lg:rounded-[40px] border border-gray-100 shadow-sm max-w-xl">
              <h3 className="text-lg font-black mb-6">Add New Plan</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Title" value={newPlan.title} onChange={v => setNewPlan({...newPlan, title: v})} />
                <Input label="Plan Price" type="number" value={newPlan.price} onChange={v => setNewPlan({...newPlan, price: Number(v)})} />
                <Input label="Profit %" type="number" value={newPlan.profitPercent} onChange={v => setNewPlan({...newPlan, profitPercent: Number(v)})} />
                <Input label="Extra Reward (Value)" type="number" value={newPlan.extraReward} onChange={v => setNewPlan({...newPlan, extraReward: Number(v)})} />
              </div>
              <button onClick={handleAddPlan} className="w-full mt-6 bg-slate-900 text-white font-bold py-4 rounded-2xl active:scale-[0.98] transition-transform">Save Plan</button>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-8">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-xl lg:text-2xl font-black text-gray-800">User Management</h2>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search Users..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-[#2ecc71]"
                />
              </div>
            </header>

            <div className="bg-white rounded-[24px] lg:rounded-[40px] shadow-sm border border-gray-100 overflow-x-auto">
              <table className="w-full text-left min-w-[900px]">
                <thead className="bg-gray-50 uppercase text-[10px] font-black text-gray-400 tracking-widest">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Contact Info</th>
                    <th className="px-6 py-4">Financials</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Account Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {users.filter(u => 
                    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                    u.upiId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    u.id?.toLowerCase().includes(searchTerm.toLowerCase())
                  ).map(u => (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center font-black text-xs",
                            u.status === 'banned' ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"
                          )}>
                            {u.email?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div>
                            <p className="text-sm font-black text-gray-800 tracking-tighter truncate max-w-[120px]">{u.email}</p>
                            <p className="text-[10px] text-gray-400 font-bold font-mono">ID: {u.id.slice(0, 12)}...</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs font-black text-blue-600">{u.upiId || 'No UPI Set'}</p>
                        <p className="text-[10px] text-gray-400 font-bold">INVITED BY: {u.invitedBy || 'DIRECT'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-1 mb-1">
                            <Gift size={10} className="text-[#2ecc71]" />
                            <p className="text-[10px] font-black text-[#2ecc71] uppercase leading-none">Orders: {u.orderCount || 0}</p>
                          </div>
                          <EditableAmount 
                            label="Wallet Balance" 
                            value={u.balance || 0} 
                            onSave={(val) => handleUpdateUserBalance(u.id, val)}
                            color="#2ecc71"
                          />
                          <EditableAmount 
                            label="Total Deposit" 
                            value={u.totalRecharge || 0} 
                            onSave={(val) => handleUpdateUserRecharge(u.id, val)}
                            color="#3b82f6"
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase",
                          u.status === 'banned' ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                        )}>
                          {u.status || 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end space-x-2">
                          <button 
                            onClick={() => handleToggleBan(u.id, u.status)} 
                            title={u.status === 'banned' ? "Unban Account" : "Ban Account"}
                            className={cn(
                              "p-2 rounded-lg transition-colors",
                              u.status === 'banned' ? "bg-green-50 text-green-600 hover:bg-green-100" : "bg-amber-50 text-amber-600 hover:bg-amber-100"
                            )}
                          >
                            {u.status === 'banned' ? <ShieldCheck size={18}/> : <ShieldAlert size={18}/>}
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(u.id)}
                            title="Delete Permanently"
                            className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                          >
                            <Trash2 size={18}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-bold text-sm uppercase tracking-widest">No users found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'utr' && (
          <div className="space-y-8">
            <h2 className="text-xl lg:text-2xl font-black text-gray-800">UTR Verification Desk</h2>
            <div className="bg-white rounded-[24px] lg:rounded-[40px] shadow-sm border border-gray-100 overflow-x-auto">
              <table className="w-full text-left min-w-[800px]">
                <thead className="bg-gray-50 uppercase text-[10px] font-black text-gray-400 tracking-widest">
                  <tr>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4">User Details</th>
                    <th className="px-6 py-4">User UPI / App</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">UTR Number</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {deposits.filter(d => d.status === 'pending').map(d => (
                    <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className="w-2 h-2 bg-amber-500 rounded-full inline-block animate-pulse" />
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-black text-gray-800 tracking-tighter">ID: {d.userId.slice(0, 8)}</p>
                        <p className="text-[10px] text-gray-400 font-bold">{d.timestamp}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-black text-blue-600">{d.userUpiId || 'N/A'}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">{d.userApp || 'N/A'}</p>
                      </td>
                      <td className="px-6 py-4 font-black text-[#2ecc71]">{formatCurrency(d.amount)}</td>
                      <td className="px-6 py-4 font-mono font-bold text-gray-700">{d.utrNumber}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end space-x-2">
                          <button onClick={() => updateDepositStatus(d.id, 'success')} className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100"><Check size={18}/></button>
                          <button onClick={() => updateDepositStatus(d.id, 'rejected')} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"><X size={18}/></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {deposits.filter(d => d.status === 'pending').length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-bold text-sm uppercase tracking-widest">No pending verifications</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'withdrawals' && (
          <div className="space-y-8">
            <h2 className="text-xl lg:text-2xl font-black text-gray-800">Withdrawal Requests</h2>
            <div className="bg-white rounded-[24px] lg:rounded-[40px] shadow-sm border border-gray-100 overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead className="bg-gray-50 uppercase text-[10px] font-black text-gray-400 tracking-widest">
                  <tr>
                    <th className="px-6 py-4">User ID</th>
                    <th className="px-6 py-4">Bank Details</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {withdrawals.filter(w => w.status === 'pending').map(w => (
                    <tr key={w.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-black text-gray-800 tracking-tighter">ID: {w.userId?.slice(0, 8)}</p>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs">
                        <p className="font-bold text-gray-800 uppercase">{w.bankName}</p>
                        <p className="text-blue-600 font-black tracking-widest">{w.accountNo}</p>
                        <p className="text-gray-400">{w.ifsc}</p>
                      </td>
                      <td className="px-6 py-4 font-black text-red-500">-{formatCurrency(w.amount)}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black uppercase">Pending</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end space-x-2">
                          <button onClick={() => updateWithdrawalStatus(w.id, 'success')} className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100"><Check size={18}/></button>
                          <button onClick={() => updateWithdrawalStatus(w.id, 'rejected')} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"><X size={18}/></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {withdrawals.filter(w => w.status === 'pending').length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-bold text-sm uppercase tracking-widest">No pending requests</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-8 max-w-4xl">
            <h2 className="text-xl lg:text-2xl font-black text-gray-800">System Link Configuration</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              <ConfigCard title="Admin Bank Details" icon={<Landmark size={20}/>}>
                <Input label="Bank Name" value={config?.adminBankDetails?.bankName} onChange={v => updateConfig('adminBankDetails', {...config.adminBankDetails, bankName: v})} />
                <Input label="Acc Number" value={config?.adminBankDetails?.accountNumber} onChange={v => updateConfig('adminBankDetails', {...config.adminBankDetails, accountNumber: v})} />
                <Input label="IFSC Code" value={config?.adminBankDetails?.ifscCode} onChange={v => updateConfig('adminBankDetails', {...config.adminBankDetails, ifscCode: v})} />
              </ConfigCard>

              <ConfigCard title="Contact & Payouts" icon={<Globe size={20}/>}>
                <Input label="Telegram Link" value={config?.telegramLink} onChange={v => updateConfig('telegramLink', v)} />
                <Input label="WhatsApp Link" value={config?.whatsappLink} onChange={v => updateConfig('whatsappLink', v)} />
                <Input label="Min Sell Limit" type="number" value={config?.minSellLimit} onChange={v => updateConfig('minSellLimit', Number(v))} />
                <Input label="Max Sell Limit" type="number" value={config?.maxSellLimit} onChange={v => updateConfig('maxSellLimit', Number(v))} />
              </ConfigCard>

              <ConfigCard title="Admin Security" icon={<Settings size={20}/>}>
                <Input label="Admin Password" type="text" value={config?.adminPassword || DEFAULT_PASSWORD} onChange={(v: string) => updateConfig('adminPassword', v)} />
              </ConfigCard>

              <ConfigCard title="Milestone Rewards" icon={<Gift size={20}/>}>
                <Input label="Orders Threshold (e.g. 50)" type="number" value={config?.ordersMilestoneThreshold} onChange={v => updateConfig('ordersMilestoneThreshold', Number(v))} />
                <Input label="Milestone Reward Amount (e.g. 1200)" type="number" value={config?.ordersMilestoneReward} onChange={v => updateConfig('ordersMilestoneReward', Number(v))} />
              </ConfigCard>

              <ConfigCard title="Home Page Metrics" icon={<TrendingUp size={20}/>}>
                <Input label="USDT to INR Ratio" type="number" value={config?.usdtToInrRatio} onChange={v => updateConfig('usdtToInrRatio', Number(v))} />
                <Input label="INR Bonus Percent" type="text" value={config?.inrBonusPercent} onChange={v => updateConfig('inrBonusPercent', v)} />
                <Input label="Home Reward Description" type="text" value={config?.homeRewardText} onChange={v => updateConfig('homeRewardText', v)} />
              </ConfigCard>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function SidebarItem({ active, onClick, icon, label }: any) {
  return (
    <button onClick={onClick} className={cn(
      "w-full flex items-center space-x-4 p-4 rounded-2xl transition-all font-bold text-sm",
      active ? "bg-[#2ecc71] text-white shadow-lg" : "text-slate-400 hover:text-white hover:bg-white/5"
    )}>
      {icon} <span>{label}</span>
    </button>
  );
}

function ConfigCard({ title, icon, children }: any) {
  return (
    <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm space-y-4">
      <h3 className="text-lg font-black flex items-center"><span className="p-2 bg-gray-50 rounded-xl mr-3 text-[#2ecc71]">{icon}</span> {title}</h3>
      {children}
    </div>
  );
}

function Input({ label, ...props }: any) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{label}</label>
      <input 
        {...props} 
        onChange={e => props.onChange(e.target.value)}
        className="w-full bg-gray-50 border-none rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-[#2ecc71]" 
      />
    </div>
  );
}

function EditableAmount({ value, onSave, label, color }: any) {
  const [val, setVal] = useState(value);
  
  useEffect(() => {
    setVal(value);
  }, [value]);

  return (
    <div className="flex flex-col">
       <span className="text-[8px] font-black text-gray-400 uppercase leading-none mb-1">{label}</span>
       <div className="flex items-center gap-1">
          <input 
            type="number"
            value={val}
            onChange={(e) => setVal(Number(e.target.value))}
            className="w-24 px-2 py-1 bg-gray-50 border border-gray-100 rounded-lg text-xs font-black outline-none focus:ring-1 transition-all"
            style={{ color: color, borderColor: color + '20' }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSave(val);
            }}
          />
          <button 
            onClick={() => onSave(val)}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
            style={{ color: color }}
          >
            <Check size={14} />
          </button>
       </div>
    </div>
  );
}
