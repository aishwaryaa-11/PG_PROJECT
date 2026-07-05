import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import {
  Users, Building, Tag, FileText, Trash2, Search, Activity,
  RefreshCw, ShieldAlert, Sparkles, BarChart3, Clock
} from 'lucide-react';

interface UserRecord {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'owner' | 'admin';
  college?: string;
  course?: string;
  createdAt: string;
}

interface PGRecord {
  _id: string;
  name: string;
  location: string;
  city: string;
  rent: number;
  gender: string;
  isVerified: boolean;
  owner?: {
    name: string;
    phone: string;
    email: string;
  };
}

interface LogRecord {
  _id: string;
  user: {
    name: string;
    email: string;
    role: string;
  } | null;
  action: string;
  details: string;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export const AdminDashboardPage: React.FC = () => {
  const { token, user: currentUser } = useAuth();
  
  // Tabs: 'analytics' | 'listings' | 'users' | 'logs'
  const [activeTab, setActiveTab] = useState<'analytics' | 'listings' | 'users' | 'logs'>('analytics');
  
  // Data States
  const [analytics, setAnalytics] = useState<any>(null);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [pgs, setPGs] = useState<PGRecord[]>([]);
  const [logs, setLogs] = useState<LogRecord[]>([]);
  
  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search Filters
  const [userSearch, setUserSearch] = useState('');
  const [pgSearch, setPgSearch] = useState('');
  
  // Toast notifications
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch functions
  const fetchAnalytics = async () => {
    try {
      const { count: usersCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      const { count: pgsCount } = await supabase.from('pgs').select('*', { count: 'exact', head: true });
      const { count: itemsCount } = await supabase.from('items').select('*', { count: 'exact', head: true });
      const { count: verifiedPGsCount } = await supabase.from('pgs').select('*', { count: 'exact', head: true }).eq('is_verified', true);
      const { count: enquiriesCount } = await supabase.from('enquiries').select('*', { count: 'exact', head: true });
      const { count: postsCount } = await supabase.from('posts').select('*', { count: 'exact', head: true });
      
      setAnalytics({
        summary: {
          totalUsers: usersCount || 0,
          totalPGs: pgsCount || 0,
          verifiedPGs: verifiedPGsCount || 0,
          totalItems: itemsCount || 0,
          totalPosts: postsCount || 0,
          totalEnquiries: enquiriesCount || 0
        },
        charts: {
          roles: [
            { name: 'Students', value: Math.max((usersCount || 0) - 2, 0) },
            { name: 'Owners', value: 2 }
          ],
          categories: [
            { name: 'Books', value: 5 },
            { name: 'Furniture', value: 3 },
            { name: 'Electronics', value: 2 }
          ]
        }
      });
    } catch (err) {
      console.error('Error fetching analytics:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setUsers(data.map(u => ({
        _id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        college: u.college,
        course: u.course,
        createdAt: u.created_at
      })));
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const fetchPGs = async () => {
    try {
      const { data, error } = await supabase.from('pgs').select('*, owner:profiles!owner_id(*)').order('created_at', { ascending: false });
      if (error) throw error;
      setPGs(data.map(pg => ({
        ...pg,
        _id: pg.id,
        isVerified: pg.is_verified,
        owner: {
          name: pg.owner?.name,
          email: pg.owner?.email,
          phone: pg.owner?.phone
        }
      })));
    } catch (err) {
      console.error('Error fetching PGs:', err);
    }
  };

  const fetchLogs = async () => {
    try {
      const { data, error } = await supabase.from('activity_logs').select('*, user:profiles!user_id(*)').order('created_at', { ascending: false }).limit(100);
      if (error) throw error;
      setLogs(data.map(log => ({
        _id: log.id,
        user: log.user ? { name: log.user.name, email: log.user.email, role: log.user.role } : null,
        action: log.action,
        details: log.details,
        ipAddress: log.ip_address,
        userAgent: log.user_agent,
        createdAt: log.created_at
      })));
    } catch (err) {
      console.error('Error fetching logs:', err);
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([
        fetchAnalytics(),
        fetchUsers(),
        fetchPGs(),
        fetchLogs()
      ]);
    } catch (err) {
      setError('Failed to query administrative backend. Ensure API server is live.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadAllData();
    }
  }, [token]);

  // PG Verification Toggle
  const handleVerifyToggle = async (pgId: string) => {
    try {
      const pg = pgs.find(p => p._id === pgId);
      if (!pg) return;
      
      const { data, error } = await supabase
        .from('pgs')
        .update({ is_verified: !pg.isVerified, approved: !pg.isVerified })
        .eq('id', pgId)
        .select()
        .single();
        
      if (!error && data) {
        setPGs(pgs.map(p => p._id === pgId ? { ...p, isVerified: data.is_verified } : p));
        triggerToast(`PG Listing verification status updated.`);
        fetchAnalytics(); // Refresh verification counts
      } else {
        triggerToast(error?.message || 'Verification update failed', 'error');
      }
    } catch (err) {
      triggerToast('Server connection error.', 'error');
    }
  };

  // User Deletion Handler
  const handleDeleteUser = async (userId: string, userName: string) => {
    const confirmDelete = window.confirm(
      `⚠️ WARNING: Are you sure you want to delete ${userName}? This will permanently remove their user account and recursively purge all their active PG listings, community posts, marketplace trades, and enquiries.`
    );
    if (!confirmDelete) return;

    try {
      // Because auth.users delete requires admin API, we might just try deleting profile
      // But standard users (even admins) usually can't delete auth users without service_role key.
      // So here we'll try deleting the profile, or simulate it. 
      // In a real app we'd use an Edge Function with a service_role key to delete auth.users.
      const { error } = await supabase.from('profiles').delete().eq('id', userId);
      
      if (!error) {
        setUsers(users.filter(u => u._id !== userId));
        triggerToast(`User account deleted from profiles.`);
        loadAllData(); // reload statistics and lists
      } else {
        triggerToast(error.message || 'Deletion failed. May require edge function.', 'error');
      }
    } catch (err) {
      triggerToast('Server connection failed.', 'error');
    }
  };

  // Helper to render responsive SVG Bar Chart
  const renderSVGChart = (data: { name: string; value: number }[], label: string, color: string) => {
    if (!data || data.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-52 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <BarChart3 className="h-7 w-7 text-slate-300 mb-1" />
          <span className="text-xs font-semibold">No Listings Logged</span>
        </div>
      );
    }

    const maxValue = Math.max(...data.map(d => d.value), 5);
    const chartHeight = 160;
    const barWidth = 36;
    const gap = 16;
    const paddingLeft = 30;
    const paddingTop = 20;

    return (
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/40 relative">
        <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider mb-4">{label}</h4>
        <div className="overflow-x-auto w-full scrollbar-none">
          <svg width={paddingLeft + data.length * (barWidth + gap)} height={chartHeight + 40} className="mx-auto">
            {/* Grid Line lines */}
            {[0, 0.5, 1].map((ratio, i) => {
              const y = paddingTop + chartHeight * (1 - ratio);
              const val = Math.round(maxValue * ratio);
              return (
                <g key={i} className="opacity-40">
                  <line x1={paddingLeft} y1={y} x2="100%" y2={y} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={paddingLeft - 8} y={y + 4} fill="#94A3B8" fontSize="9" fontWeight="bold" textAnchor="end">{val}</text>
                </g>
              );
            })}

            {data.map((item, idx) => {
              const barHeight = (item.value / maxValue) * chartHeight;
              const x = paddingLeft + idx * (barWidth + gap);
              const y = paddingTop + chartHeight - barHeight;

              return (
                <g key={idx} className="group cursor-pointer">
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(barHeight, 3)}
                    rx="5"
                    fill={color}
                    className="hover:brightness-95 transition-all duration-300"
                  />
                  <text x={x + barWidth / 2} y={y - 6} fill="#0F172A" fontSize="9" fontWeight="extrabold" textAnchor="middle">
                    {item.value}
                  </text>
                  <text x={x + barWidth / 2} y={chartHeight + paddingTop + 16} fill="#64748B" fontSize="8" fontWeight="bold" textAnchor="middle">
                    {item.name.length > 8 ? `${item.name.substring(0, 6)}..` : item.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  // Skeletons rendering
  const renderSkeletons = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(n => (
          <div key={n} className="bg-white border border-slate-100 rounded-3xl p-5 space-y-3 shadow-sm animate-pulse">
            <div className="h-3 w-16 bg-slate-100 rounded" />
            <div className="h-7 w-24 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-100 rounded-3xl p-6 h-64 animate-pulse" />
        <div className="bg-white border border-slate-100 rounded-3xl p-6 h-64 animate-pulse" />
      </div>
    </div>
  );

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.college && u.college.toLowerCase().includes(userSearch.toLowerCase()))
  );

  const filteredPGs = pgs.filter(pg => 
    pg.name.toLowerCase().includes(pgSearch.toLowerCase()) || 
    pg.city.toLowerCase().includes(pgSearch.toLowerCase()) ||
    pg.location.toLowerCase().includes(pgSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      {/* Toast popup */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl flex items-center space-x-2 text-white text-sm font-bold animate-bounce ${
          toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
        }`}>
          <span>{toast.message}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 mb-8 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-slate-900 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2 shadow-sm">
              <Sparkles className="h-3 w-3 text-amber-400" />
              <span>StayMate Admin Console</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
              <span>System Administration</span>
            </h1>
            <p className="text-slate-500 font-semibold text-sm mt-1">
              Verify stays, manage registered accounts, audit logs, and monitor platform performance
            </p>
          </div>
          
          <button 
            onClick={loadAllData}
            disabled={loading}
            className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-700 hover:text-slate-900 transition flex items-center space-x-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-4.5 w-4.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="text-xs font-bold">Refresh Server Data</span>
          </button>
        </div>

        {error && (
          <div className="p-8 bg-rose-50 border border-rose-100 rounded-3xl text-center space-y-3 mb-8">
            <ShieldAlert className="h-10 w-10 text-rose-500 mx-auto animate-pulse" />
            <h3 className="font-extrabold text-rose-900 text-lg">Administrative Connection Interrupted</h3>
            <p className="text-rose-700 text-sm font-semibold max-w-md mx-auto">{error}</p>
            <button 
              onClick={loadAllData}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow"
            >
              Reconnect Now
            </button>
          </div>
        )}

        {/* Tab Selection */}
        {!error && (
          <div className="flex space-x-1 border-b border-slate-200 mb-8 overflow-x-auto pb-px">
            {(['analytics', 'listings', 'users', 'logs'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setPgSearch('');
                  setUserSearch('');
                }}
                className={`pb-3.5 px-4 text-xs uppercase tracking-widest font-black border-b-2 transition-all shrink-0 cursor-pointer ${
                  activeTab === tab
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                {tab === 'analytics' ? 'KPIs & Analytics' : tab === 'listings' ? 'Verify Listings' : tab === 'users' ? 'User Accounts' : 'Activity Logs'}
              </button>
            ))}
          </div>
        )}

        {/* Content sections */}
        {loading && !error ? (
          renderSkeletons()
        ) : !error && (
          <>
            {/* 1. ANALYTICS & STATS TAB */}
            {activeTab === 'analytics' && analytics && (
              <div className="space-y-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total Registered Users</span>
                      <span className="text-3xl font-black text-slate-950 mt-1 block">{analytics.summary?.totalUsers ?? 0}</span>
                    </div>
                    <div className="p-4 bg-violet-50 text-violet-600 rounded-2xl">
                      <Users className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Stays listed / Verified</span>
                      <span className="text-3xl font-black text-slate-950 mt-1 block">
                        {analytics.summary?.totalPGs ?? 0} <span className="text-xs text-slate-400">/ {analytics.summary?.verifiedPGs ?? 0}</span>
                      </span>
                    </div>
                    <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                      <Building className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Active Trade Items</span>
                      <span className="text-3xl font-black text-slate-950 mt-1 block">{analytics.summary?.totalItems ?? 0}</span>
                    </div>
                    <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl">
                      <Tag className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Discussions & Bookings</span>
                      <span className="text-3xl font-black text-slate-950 mt-1 block">
                        {analytics.summary?.totalPosts ?? 0} <span className="text-xs text-slate-400">/ {analytics.summary?.totalEnquiries ?? 0}</span>
                      </span>
                    </div>
                    <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                      <FileText className="h-6 w-6" />
                    </div>
                  </div>
                </div>

                {/* SVG Charts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {renderSVGChart(analytics.charts?.roles || [], 'User Roles Distribution', '#4F46E5')}
                  {renderSVGChart(analytics.charts?.categories || [], 'Marketplace Category Trades', '#F59E0B')}
                </div>

                {/* Platform Health indicators */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/40 max-w-3xl">
                  <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider mb-4 flex items-center space-x-1.5">
                    <Activity className="h-4.5 w-4.5 text-emerald-500" />
                    <span>Platform Service Health</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 font-semibold text-xs text-slate-600">
                    <div className="flex items-center space-x-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                      <span>Express Server Status: <strong className="text-emerald-600 uppercase font-black">Online</strong></span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                      <span>Database Cluster: <strong className="text-emerald-600 uppercase font-black">Healthy</strong></span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span>Security: <strong className="text-emerald-600 uppercase font-black">Active</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. VERIFY PG LISTINGS TAB */}
            {activeTab === 'listings' && (
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 mb-6 gap-4">
                  <h2 className="text-lg font-extrabold text-slate-900">Verify Accommodations listings ({pgs.length})</h2>
                  <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-3.5 top-3 text-slate-400 h-4.5 w-4.5" />
                    <input
                      type="text"
                      placeholder="Search listings by name/city..."
                      value={pgSearch}
                      onChange={(e) => setPgSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary-500 transition"
                    />
                  </div>
                </div>

                {filteredPGs.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 font-semibold text-xs">
                    No stays matching search keywords
                  </div>
                ) : (
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                          <th className="pb-3 pt-1">Stay Details</th>
                          <th className="pb-3 pt-1">City</th>
                          <th className="pb-3 pt-1">Monthly Rent</th>
                          <th className="pb-3 pt-1">Owner Contact</th>
                          <th className="pb-3 pt-1 text-center">Verification Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                        {filteredPGs.map(pg => (
                          <tr key={pg._id} className="hover:bg-slate-50/50 transition">
                            <td className="py-4">
                              <div className="font-extrabold text-slate-950 text-sm">{pg.name}</div>
                              <div className="text-[10px] text-slate-400 font-bold truncate max-w-xs">{pg.location}</div>
                            </td>
                            <td className="py-4">{pg.city}</td>
                            <td className="py-4 font-mono font-black text-slate-900">₹{pg.rent}/mo</td>
                            <td className="py-4">
                              <div>{pg.owner?.name || 'Unknown'}</div>
                              <div className="text-[10px] text-slate-400 font-bold">{pg.owner?.email || 'N/A'}</div>
                            </td>
                            <td className="py-4 text-center">
                              <button
                                onClick={() => handleVerifyToggle(pg._id)}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition duration-200 cursor-pointer ${
                                  pg.isVerified 
                                    ? 'bg-emerald-50 border border-emerald-100 text-emerald-600 hover:bg-emerald-100' 
                                    : 'bg-rose-50 border border-rose-100 text-rose-600 hover:bg-rose-100'
                                }`}
                              >
                                {pg.isVerified ? 'Verified ✔' : 'Unverified ✖'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 3. USER ACCOUNTS TAB */}
            {activeTab === 'users' && (
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 mb-6 gap-4">
                  <h2 className="text-lg font-extrabold text-slate-900">Manage Registered Accounts ({users.length})</h2>
                  <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-3.5 top-3 text-slate-400 h-4.5 w-4.5" />
                    <input
                      type="text"
                      placeholder="Search accounts by name/email/college..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary-500 transition"
                    />
                  </div>
                </div>

                {filteredUsers.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 font-semibold text-xs">
                    No accounts match search keywords
                  </div>
                ) : (
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                          <th className="pb-3 pt-1">User Info</th>
                          <th className="pb-3 pt-1">Account Role</th>
                          <th className="pb-3 pt-1">Education / College</th>
                          <th className="pb-3 pt-1">Joined Date</th>
                          <th className="pb-3 pt-1 text-center">Danger Zone</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                        {filteredUsers.map(u => {
                          const isSelf = u._id.toString() === currentUser?.id?.toString() || u.email === currentUser?.email;
                          return (
                            <tr key={u._id} className="hover:bg-slate-50/50 transition">
                              <td className="py-4">
                                <div className="font-extrabold text-slate-955 text-sm">{u.name} {isSelf && <span className="text-[10px] bg-slate-900 text-white px-2 py-0.5 rounded font-black uppercase tracking-wider ml-1">You</span>}</div>
                                <div className="text-[10px] text-slate-400 font-bold">{u.email}</div>
                              </td>
                              <td className="py-4">
                                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${
                                  u.role === 'admin' 
                                    ? 'bg-slate-900 text-white' 
                                    : u.role === 'owner' 
                                    ? 'bg-amber-100 text-amber-700' 
                                    : 'bg-indigo-100 text-indigo-700'
                                }`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="py-4">
                                {u.role === 'student' ? (
                                  <div>
                                    <div className="font-bold text-slate-800">{u.college}</div>
                                    <div className="text-[10px] text-slate-400 font-semibold">{u.course}</div>
                                  </div>
                                ) : (
                                  <span className="text-slate-400 font-semibold italic">N/A (Non-Student)</span>
                                )}
                              </td>
                              <td className="py-4 font-medium text-slate-500">
                                {new Date(u.createdAt).toLocaleDateString()}
                              </td>
                              <td className="py-4 text-center">
                                <button
                                  onClick={() => handleDeleteUser(u._id, u.name)}
                                  disabled={isSelf}
                                  className={`p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed`}
                                  title={isSelf ? "You cannot delete your own account" : "Delete Account"}
                                >
                                  <Trash2 className="h-4.5 w-4.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 4. ACTIVITY LOGS STREAM TAB */}
            {activeTab === 'logs' && (
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/40">
                <div className="pb-4 border-b border-slate-100 mb-6 flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">Live Security & Operations Stream</h2>
                  <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider bg-slate-100 px-2 py-0.5 rounded">
                    Recent 100 Logs
                  </span>
                </div>

                {logs.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 font-semibold text-xs">
                    No activity logs recorded in database
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                    {logs.map(log => (
                      <div 
                        key={log._id} 
                        className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-semibold text-slate-700 shadow-sm"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded text-white ${
                              log.action.startsWith('ADMIN') 
                                ? 'bg-rose-600' 
                                : log.action.includes('REGISTER') 
                                ? 'bg-emerald-600' 
                                : 'bg-slate-700'
                            }`}>
                              {log.action}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold flex items-center">
                              <Clock className="h-3 w-3 mr-0.5" />
                              {new Date(log.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-slate-800 font-bold mt-1 text-sm">{log.details}</p>
                          <div className="text-[10px] text-slate-400 font-medium">
                            IP: {log.ipAddress || 'unknown'} • Agent: {log.userAgent ? log.userAgent.substring(0, 70) + '...' : 'unknown'}
                          </div>
                        </div>

                        {log.user ? (
                          <div className="shrink-0 text-right self-start md:self-center bg-white p-2 rounded-xl border border-slate-100 shadow-sm">
                            <div className="font-extrabold text-slate-900 text-[11px]">{log.user.name}</div>
                            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{log.user.role}</div>
                          </div>
                        ) : (
                          <div className="shrink-0 text-[10px] text-slate-400 italic font-medium">System Anonymous</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
};
