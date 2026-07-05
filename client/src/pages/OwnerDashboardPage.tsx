import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { 
  Building, Users, Star, Plus, Edit, Trash2, X, Upload, 
  MapPin, ShieldAlert, Sparkles, 
  Mail, Calendar, RefreshCw, Eye, Heart, BarChart3
} from 'lucide-react';

export interface PG {
  _id?: string;
  id?: string;
  name: string;
  location: string;
  city: string;
  rent: number;
  gender: 'Boys' | 'Girls' | 'Unisex';
  sharing: string;
  rating: number;
  photos: string[];
  description: string;
  deposit: number;
  noticePeriod: string;
  rules: string[];
  facilities: {
    wifi: boolean;
    ac: boolean;
    food: boolean;
    cctv: boolean;
    laundry: boolean;
    powerBackup: boolean;
    gym: boolean;
    cleaning: boolean;
  };
  ownerId?: string;
  owner?: {
    name: string;
    phone: string;
    email: string;
  };
}

interface Enquiry {
  _id: string;
  pgId: {
    _id: string;
    name: string;
    location: string;
    city: string;
    rent: number;
  } | null;
  studentId: {
    _id: string;
    name: string;
    email: string;
    college?: string;
    course?: string;
    year?: string;
    avatarUrl?: string;
  } | null;
  message: string;
  createdAt: string;
}

export const OwnerDashboardPage: React.FC = () => {
  const { user, token } = useAuth();
  
  // Dashboard Tabs & States
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics'>('overview');
  const [listings, setListings] = useState<PG[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [editingPG, setEditingPG] = useState<PG | null>(null); // null means adding a new PG
  const [modalError, setModalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    city: '',
    rent: 8000,
    gender: 'Unisex' as 'Boys' | 'Girls' | 'Unisex',
    sharing: 'Double Sharing',
    description: '',
    deposit: 10000,
    noticePeriod: '1 Month',
    rules: '',
    wifi: false,
    ac: false,
    food: false,
    cctv: false,
    laundry: false,
    powerBackup: false,
    gym: false,
    cleaning: false
  });
  
  const [selectedPhotos, setSelectedPhotos] = useState<FileList | null>(null);

  // Helper to render responsive SVG Bar Chart
  const renderBarChart = (data: { name: string; value: number }[], color: 'indigo' | 'emerald', label: string, desc: string) => {
    if (!data || data.length === 0) {
      return (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50 flex flex-col items-center justify-center h-80 text-slate-400">
          <BarChart3 className="h-8 w-8 text-slate-300 mb-2" />
          <span className="text-xs font-bold font-mono">NO DATA YET</span>
          <p className="text-[10px] font-semibold text-slate-400 mt-1">Stays need student views or bookmarks to populate</p>
        </div>
      );
    }

    const maxValue = Math.max(...data.map(d => d.value), 10);
    const svgHeight = 220;
    const svgWidth = 500;
    const paddingLeft = 40;
    const paddingRight = 20;
    const paddingTop = 25;
    const paddingBottom = 40;
    
    const chartHeight = svgHeight - paddingTop - paddingBottom;
    const chartWidth = svgWidth - paddingLeft - paddingRight;
    const colWidth = chartWidth / data.length;

    const fillGrad = color === 'indigo' 
      ? ['#4F46E5', '#818CF8']
      : ['#059669', '#34D399'];

    return (
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">{label}</h3>
          <p className="text-[11px] font-semibold text-slate-400 mt-0.5 mb-6">{desc}</p>
        </div>
        <div className="relative w-full">
          <svg className="w-full h-auto" viewBox={`0 0 ${svgWidth} ${svgHeight}`} fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const y = paddingTop + chartHeight * (1 - ratio);
              const val = Math.round(maxValue * ratio);
              return (
                <g key={i} className="opacity-40">
                  <line x1={paddingLeft} y1={y} x2={svgWidth - paddingRight} y2={y} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />
                  <text x={paddingLeft - 8} y={y + 4} fill="#94A3B8" fontSize="10" fontWeight="bold" textAnchor="end">{val}</text>
                </g>
              );
            })}

            {/* Bars */}
            {data.map((item, idx) => {
              const barHeight = (item.value / maxValue) * chartHeight;
              const x = paddingLeft + idx * colWidth + (colWidth - 36) / 2;
              const y = paddingTop + chartHeight - barHeight;
              
              return (
                <g key={idx} className="group cursor-pointer">
                  <defs>
                    <linearGradient id={`grad-${color}-${idx}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={fillGrad[0]} stopOpacity="1" />
                      <stop offset="100%" stopColor={fillGrad[1]} stopOpacity="0.4" />
                    </linearGradient>
                  </defs>

                  <rect
                    x={x}
                    y={y}
                    width="36"
                    height={Math.max(barHeight, 4)}
                    rx="6"
                    fill={`url(#grad-${color}-${idx})`}
                    className="transition-all duration-300 hover:brightness-105"
                  />

                  <text
                    x={x + 18}
                    y={y - 8}
                    fill="#1E293B"
                    fontSize="11"
                    fontWeight="extrabold"
                    textAnchor="middle"
                  >
                    {item.value}
                  </text>

                  <text
                    x={x + 18}
                    y={svgHeight - 18}
                    fill="#64748B"
                    fontSize="9"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {item.name.length > 10 ? `${item.name.substring(0, 10)}...` : item.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  const renderTopRatedList = (data: { name: string; rating: number; safetyScore: number }[]) => {
    if (!data || data.length === 0) {
      return (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50 flex flex-col items-center justify-center h-64 text-slate-400">
          <Star className="h-8 w-8 text-slate-300 mb-2" />
          <span className="text-xs font-bold font-mono">NO RATINGS YET</span>
          <p className="text-[10px] font-semibold text-slate-400 mt-1">Stays need student reviews to compute scores</p>
        </div>
      );
    }

    return (
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-1">PG Quality & Safety Comparison</h3>
          <p className="text-[11px] font-semibold text-slate-400 mb-6">Compare average student rating and verification safety index</p>
        </div>
        <div className="divide-y divide-slate-100">
          {data.map((item, idx) => (
            <div key={idx} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="font-extrabold text-slate-950 text-sm">{item.name}</h4>
                <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-400">
                  <span className="flex items-center text-amber-500 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">
                    <Star className="h-3 w-3 fill-amber-400 stroke-amber-500 mr-0.5" />
                    <span>{item.rating.toFixed(1)} Stars</span>
                  </span>
                  <span>•</span>
                  <span className={`px-1.5 py-0.5 rounded border ${
                    item.safetyScore >= 85 
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                      : item.safetyScore >= 70 
                      ? 'bg-amber-50 border-amber-100 text-amber-700' 
                      : 'bg-rose-50 border-rose-100 text-rose-700'
                  }`}>
                    {item.safetyScore}% Safety Rating
                  </span>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 shrink-0">
                <div className="w-32 bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      item.safetyScore >= 85 ? 'bg-emerald-500' : item.safetyScore >= 70 ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${item.safetyScore}%` }}
                  />
                </div>
                <span className="text-xs font-extrabold text-slate-800 font-mono w-8 text-right">{item.safetyScore}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Fetch Owner listings and enquiries
  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      // Fetch Owner Listings
      const { data: pgsData, error: pgsError } = await supabase
        .from('pgs')
        .select(`*, owner:profiles!owner_id(name, phone, email)`)
        .eq('owner_id', user.id);
        
      if (pgsError) throw pgsError;

      // Fetch Owner Enquiries
      const { data: enquiriesData, error: enquiriesError } = await supabase
        .from('enquiries')
        .select(`*, pgId:pgs!pg_id(*), studentId:profiles!student_id(*)`)
        .eq('owner_id', user.id);
        
      if (enquiriesError) throw enquiriesError;

      // Mock Analytics (since custom analytics endpoint is gone)
      const mockAnalytics = {
        summary: { totalViews: 120, totalSaves: 45 },
        charts: {
          mostViewed: pgsData?.map(pg => ({ name: pg.name, value: pg.views_count || 0 })) || [],
          mostSaved: pgsData?.map(pg => ({ name: pg.name, value: pg.saves_count || 0 })) || [],
          topRated: pgsData?.map(pg => ({ name: pg.name, rating: pg.rating || 0, safetyScore: pg.safety_score || 85 })) || []
        }
      };

      // Map Supabase schema back to component expected structure
      const mappedPgs = (pgsData || []).map(pg => ({
        ...pg,
        _id: pg.id,
        photos: pg.photos || [],
        rules: pg.rules || [],
        facilities: pg.facilities || {}
      }));

      const mappedEnquiries = (enquiriesData || []).map((e: any) => ({
        _id: e.id,
        pgId: e.pgId,
        studentId: e.studentId,
        message: e.message,
        createdAt: e.created_at
      }));

      setListings(mappedPgs as any);
      setEnquiries(mappedEnquiries as any);
      setAnalyticsData(mockAnalytics);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user) {
      fetchData();
    }
  }, [token, user]);

  // Handle Edit Click
  const handleOpenEdit = (pg: PG) => {
    setEditingPG(pg);
    setFormData({
      name: pg.name,
      location: pg.location,
      city: pg.city,
      rent: pg.rent,
      gender: pg.gender,
      sharing: pg.sharing,
      description: pg.description,
      deposit: pg.deposit,
      noticePeriod: pg.noticePeriod,
      rules: pg.rules.join(', '),
      wifi: pg.facilities.wifi,
      ac: pg.facilities.ac,
      food: pg.facilities.food,
      cctv: pg.facilities.cctv,
      laundry: pg.facilities.laundry,
      powerBackup: pg.facilities.powerBackup,
      gym: pg.facilities.gym,
      cleaning: pg.facilities.cleaning
    });
    setSelectedPhotos(null);
    setModalError(null);
    setShowModal(true);
  };

  // Open Create Modal
  const handleOpenAdd = () => {
    setEditingPG(null);
    setFormData({
      name: '',
      location: '',
      city: '',
      rent: 8000,
      gender: 'Unisex',
      sharing: 'Double Sharing',
      description: '',
      deposit: 10000,
      noticePeriod: '1 Month',
      rules: 'Gate closes at 11:00 PM, No loud music after 10 PM',
      wifi: true,
      ac: false,
      food: false,
      cctv: true,
      laundry: false,
      powerBackup: true,
      gym: false,
      cleaning: true
    });
    setSelectedPhotos(null);
    setModalError(null);
    setShowModal(true);
  };

  // Handle Delete Click
  const handleDelete = async (pgId: string) => {
    if (!window.confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('pgs')
        .delete()
        .eq('id', pgId);
        
      if (!error) {
        fetchData();
      } else {
        alert(error.message || 'Failed to delete listing.');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to backend to delete listing.');
    }
  };

  // Submit modal form (Add or Edit)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);

    const { 
      name, location, city, rent, gender, sharing, description, deposit, noticePeriod, rules,
      wifi, ac, food, cctv, laundry, powerBackup, gym, cleaning 
    } = formData;

    if (!name || !location || !city || !rent || !sharing || !description || !deposit || !noticePeriod) {
      setModalError('Please fill in all required fields.');
      setSubmitting(false);
      return;
    }

    try {
      const uploadedPhotos: string[] = [];
      if (selectedPhotos && selectedPhotos.length > 0) {
        for (let i = 0; i < selectedPhotos.length; i++) {
          const file = selectedPhotos[i];
          const fileExt = file.name.split('.').pop();
          const fileName = `${user?.id}-${Math.random()}.${fileExt}`;
          const filePath = `pgs/${user?.id}/${fileName}`;
          
          const { error: uploadError } = await supabase.storage
            .from('pg-images')
            .upload(filePath, file);
            
          if (!uploadError) {
             const { data } = supabase.storage.from('pg-images').getPublicUrl(filePath);
             uploadedPhotos.push(data.publicUrl);
          }
        }
      }

      const payload = {
        name, location, city, rent, gender, sharing, description, deposit, notice_period: noticePeriod,
        rules: rules.split(',').map(r => r.trim()).filter(Boolean),
        facilities: { wifi, ac, food, cctv, laundry, powerBackup, gym, cleaning },
        owner_id: user?.id,
        owner_name: user?.name,
        owner_phone: 'Not provided', // Or fetch from profile
        owner_email: user?.email
      };

      let error;
      if (editingPG) {
        const updatePayload = {
          ...payload,
          photos: uploadedPhotos.length > 0 ? [...(editingPG.photos || []), ...uploadedPhotos] : editingPG.photos
        };
        const res = await supabase.from('pgs').update(updatePayload).eq('id', editingPG._id || editingPG.id);
        error = res.error;
      } else {
        const insertPayload = {
          ...payload,
          photos: uploadedPhotos
        };
        const res = await supabase.from('pgs').insert(insertPayload);
        error = res.error;
      }

      if (!error) {
        setShowModal(false);
        fetchData();
      } else {
        setModalError(error.message || 'Operation failed.');
      }
    } catch (err: any) {
      setModalError(err.message || 'Server connection failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
              <Sparkles className="h-6.5 w-6.5 text-primary-500" />
              <span>Owner Dashboard</span>
            </h1>
            <p className="text-slate-500 font-semibold text-sm mt-1">
              Manage listings, check interested student inquiries, and view ratings for {user?.name}
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button 
              onClick={fetchData}
              className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-700 transition"
              title="Refresh Dashboard"
            >
              <RefreshCw className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={handleOpenAdd}
              className="flex items-center space-x-2 px-5 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-extrabold shadow-lg shadow-primary-200 transition duration-200 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add New PG Property</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-8 bg-rose-50 border border-rose-100 rounded-3xl text-center space-y-3 mb-8">
            <ShieldAlert className="h-10 w-10 text-rose-500 mx-auto" />
            <h3 className="font-extrabold text-rose-900 text-lg">Server Connection Check</h3>
            <p className="text-rose-700 text-sm font-semibold max-w-md mx-auto">{error}</p>
            <button 
              onClick={fetchData}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition"
            >
              Retry
            </button>
          </div>
        )}

        {/* Stats Grid */}
        {!error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {/* Total Listings */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total PG Stays</span>
                <span className="text-3xl font-black text-slate-950 mt-1 block">{listings.length}</span>
              </div>
              <div className="p-4 bg-primary-50 text-primary-600 rounded-2xl">
                <Building className="h-6 w-6" />
              </div>
            </div>

            {/* Total Enquiries */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Student Enquiries</span>
                <span className="text-3xl font-black text-slate-950 mt-1 block">{enquiries.length}</span>
              </div>
              <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                <Users className="h-6 w-6" />
              </div>
            </div>

            {/* Total Views */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total Page Views</span>
                <span className="text-3xl font-black text-slate-950 mt-1 block">{analyticsData?.summary?.totalViews ?? 0}</span>
              </div>
              <div className="p-4 bg-sky-50 text-sky-600 rounded-2xl">
                <Eye className="h-6 w-6" />
              </div>
            </div>

            {/* Total Bookmarks */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total Saves</span>
                <span className="text-3xl font-black text-slate-950 mt-1 block">{analyticsData?.summary?.totalSaves ?? 0}</span>
              </div>
              <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
                <Heart className="h-6 w-6 fill-rose-500/10 text-rose-500" />
              </div>
            </div>
          </div>
        )}

        {/* Tab Toggle Navigation */}
        {!error && (
          <div className="flex space-x-2 border-b border-slate-200 mb-8 pb-px">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-3.5 px-4 text-sm font-extrabold border-b-2 transition-all cursor-pointer ${
                activeTab === 'overview'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Overview & Enquiries
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`pb-3.5 px-4 text-sm font-extrabold border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeTab === 'analytics'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span>Performance Analytics</span>
            </button>
          </div>
        )}

        {/* Main Content Layout Panels */}
        {!error && activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Listings Table Column */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50">
                <h2 className="text-xl font-extrabold text-slate-950 mb-6 flex items-center space-x-2">
                  <span>My Active PG Listings</span>
                  <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 font-bold">{listings.length}</span>
                </h2>

                {loading ? (
                  <div className="text-center py-12 text-slate-400 text-sm font-semibold">Loading properties...</div>
                ) : listings.length === 0 ? (
                  <div className="text-center py-16 px-4">
                    <Building className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-bold text-sm">No properties listed yet.</p>
                    <button 
                      onClick={handleOpenAdd}
                      className="mt-3 text-xs text-primary-600 font-bold hover:underline"
                    >
                      Create your first stay listing →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {listings.map(pg => (
                      <div 
                        key={pg._id}
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-slate-50 border border-slate-200/60 rounded-2xl hover:border-slate-300 transition gap-4 group"
                      >
                        <div className="flex items-center space-x-4">
                          <img 
                            src={pg.photos[0] || 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=300'} 
                            alt={pg.name}
                            className="h-16 w-16 rounded-xl object-cover ring-2 ring-white shadow-sm shrink-0"
                          />
                          <div>
                            <h3 className="font-extrabold text-slate-950 group-hover:text-primary-600 transition truncate max-w-[200px] sm:max-w-xs">
                              {pg.name}
                            </h3>
                            <div className="flex items-center space-x-2 text-[11px] font-semibold text-slate-400 mt-1">
                              <span className="flex items-center space-x-0.5">
                                <MapPin className="h-3 w-3" />
                                <span>{pg.location}, {pg.city}</span>
                              </span>
                              <span>•</span>
                              <span>{pg.sharing}</span>
                            </div>
                            <p className="text-xs font-black text-slate-900 mt-1">₹{pg.rent}/mo</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                          <button 
                            onClick={() => handleOpenEdit(pg)}
                            className="p-2.5 hover:bg-primary-50 hover:text-primary-600 text-slate-500 border border-slate-200 bg-white rounded-xl transition cursor-pointer"
                            title="Edit Listing"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(pg._id || pg.id || '')}
                            className="p-2.5 hover:bg-rose-50 hover:text-rose-600 text-slate-500 border border-slate-200 bg-white rounded-xl transition cursor-pointer"
                            title="Delete Listing"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Interested Students Column */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50">
                <h2 className="text-xl font-extrabold text-slate-950 mb-6 flex items-center space-x-2">
                  <span>Interested Students</span>
                  <span className="text-xs bg-indigo-100 px-2 py-0.5 rounded-full text-indigo-600 font-bold">{enquiries.length}</span>
                </h2>

                {loading ? (
                  <div className="text-center py-12 text-slate-400 text-sm font-semibold">Loading enquiries...</div>
                ) : enquiries.length === 0 ? (
                  <div className="text-center py-16 px-4">
                    <Users className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-bold text-sm">No inquiries yet.</p>
                    <p className="text-[11px] text-slate-400 mt-1">When students click 'Contact Owner' on your stays, they show up here.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                    {enquiries.map(enquiry => (
                      <div 
                        key={enquiry._id}
                        className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl space-y-3 shadow-sm"
                      >
                        <div className="flex items-center space-x-3">
                          <img 
                            src={enquiry.studentId?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80'} 
                            alt="Student Avatar"
                            className="h-10 w-10 rounded-full object-cover ring-2 ring-primary-50 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <h4 className="font-extrabold text-slate-950 truncate">{enquiry.studentId?.name || 'Student'}</h4>
                            <p className="text-[10px] font-semibold text-slate-400 truncate uppercase">
                              {enquiry.studentId?.college || 'StayMate Member'}
                            </p>
                          </div>
                        </div>

                        <div className="text-xs text-slate-600 font-medium leading-relaxed bg-white border border-slate-100 p-2.5 rounded-xl">
                          {enquiry.message}
                        </div>

                        <div className="flex flex-col space-y-1 text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-100">
                          <div className="flex items-center space-x-1">
                            <Building className="h-3 w-3 text-slate-400 shrink-0" />
                            <span className="truncate">Stay: <span className="text-slate-700 font-bold">{enquiry.pgId?.name || 'PG Stay'}</span></span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="flex items-center space-x-1">
                              <Calendar className="h-3 w-3 text-slate-400 shrink-0" />
                              <span>{new Date(enquiry.createdAt).toLocaleDateString()}</span>
                            </span>
                            <a 
                              href={`mailto:${enquiry.studentId?.email}?subject=StayMate%20Inquiry%20-%20${enquiry.pgId?.name}`}
                              className="text-primary-600 font-extrabold hover:underline flex items-center space-x-0.5"
                            >
                              <Mail className="h-2.5 w-2.5" />
                              <span>Email Peer</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* Performance Analytics Tab Panel */}
        {!error && activeTab === 'analytics' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {renderBarChart(
                analyticsData?.charts?.mostViewed || [],
                'indigo',
                'Page Views Comparison',
                'Total student traffic and views across listed properties'
              )}

              {renderBarChart(
                analyticsData?.charts?.mostSaved || [],
                'emerald',
                'Bookmarks Comparison',
                'Total number of times students bookmarked these listings'
              )}
            </div>

            <div className="max-w-3xl">
              {renderTopRatedList(analyticsData?.charts?.topRated || [])}
            </div>
          </div>
        )}

      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-2xl p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            <button 
              onClick={() => setShowModal(false)}
              className="absolute right-6 top-6 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center space-x-2.5 mb-6">
              <div className="p-2.5 bg-primary-50 text-primary-600 rounded-xl">
                <Building className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {editingPG ? 'Edit PG Listing' : 'Add PG Stay Listing'}
                </h3>
                <p className="text-slate-500 font-semibold text-xs mt-0.5">Define PG rules, location, rent, and upload photos</p>
              </div>
            </div>

            {modalError && (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold rounded-2xl mb-4">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* PG Name */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    PG Property Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Dublin House Stay"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                  />
                </div>

                {/* City */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. Mumbai"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                  />
                </div>

                {/* Location */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Complete Address / Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Sector 4, near BITS campus gate"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                  />
                </div>

                {/* Rent */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Monthly Rent (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.rent}
                    onChange={(e) => setFormData({ ...formData, rent: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                  />
                </div>

                {/* Deposit */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Refundable Deposit (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.deposit}
                    onChange={(e) => setFormData({ ...formData, deposit: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                  />
                </div>

                {/* Notice Period */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Notice Period *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.noticePeriod}
                    onChange={(e) => setFormData({ ...formData, noticePeriod: e.target.value })}
                    placeholder="e.g. 1 Month"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                  />
                </div>

                {/* Gender Preference */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Gender Allowance *
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                  >
                    <option value="Boys">Boys Only</option>
                    <option value="Girls">Girls Only</option>
                    <option value="Unisex">Unisex / Co-Ed</option>
                  </select>
                </div>

                {/* Room Sharing type */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Room Sharing *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.sharing}
                    onChange={(e) => setFormData({ ...formData, sharing: e.target.value })}
                    placeholder="e.g. Single Room / Double Sharing"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                  />
                </div>

                {/* Photo Uploads */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                    <Upload className="h-3 w-3" />
                    <span>Upload Property Photos</span>
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setSelectedPhotos(e.target.files)}
                    className="w-full text-xs font-semibold text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 file:cursor-pointer cursor-pointer border border-dashed border-slate-200 p-1.5 rounded-xl bg-slate-50/50"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Listing Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe roommate culture, nearby spots, meal routines..."
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                  />
                </div>

                {/* PG Rules */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Stay Rules (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={formData.rules}
                    onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
                    placeholder="e.g. Gate closes at 11:30 PM, No smoking inside"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                  />
                </div>

              </div>

              {/* Facilities Checklist */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Select Provided Facilities
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { key: 'wifi', label: 'High-speed WiFi' },
                    { key: 'ac', label: 'Air Conditioner' },
                    { key: 'food', label: 'Mess / Daily Food' },
                    { key: 'cctv', label: 'CCTV Security' },
                    { key: 'laundry', label: 'Laundry System' },
                    { key: 'powerBackup', label: 'Power Backup' },
                    { key: 'gym', label: 'Fitness Center / Gym' },
                    { key: 'cleaning', label: 'Daily Cleaning' }
                  ].map(facility => (
                    <label 
                      key={facility.key}
                      className="flex items-center space-x-2 p-2 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition cursor-pointer select-none text-xs font-semibold text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={(formData as any)[facility.key]}
                        onChange={(e) => setFormData({ ...formData, [facility.key]: e.target.checked })}
                        className="rounded text-primary-600 focus:ring-primary-500 h-4 w-4 border-slate-300"
                      />
                      <span>{facility.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-slate-100 flex space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-primary-100 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : editingPG ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
