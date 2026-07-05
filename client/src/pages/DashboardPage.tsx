import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import {
  MapPin, Users, MessageSquare, Star, Heart,
  ArrowRight, TrendingUp, Bookmark, Plus, Tag, Search,
  Sparkles, Clock, ChevronRight, Zap, GraduationCap
} from 'lucide-react';
import type { PG } from './PGListingsPage';

export const DashboardPage: React.FC = () => {
  const { user, token } = useAuth();
  const [mySavedPGs, setMySavedPGs] = useState<PG[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  useEffect(() => {
    const fetchSavedPGs = async () => {
      if (user) {
        setLoadingSaved(true);
        try {
          const { data, error } = await supabase
            .from('saved_pgs')
            .select('pg_id, pg:pgs(*)')
            .eq('user_id', user.id);
            
          if (!error && data) {
            setMySavedPGs(data.map(d => ({
              ...d.pg,
              _id: (d.pg as any).id,
              isVerified: (d.pg as any).is_verified
            })) as any);
          }
        } catch (error) {
          console.error('Failed to fetch saved PGs details:', error);
        } finally {
          setLoadingSaved(false);
        }
      } else {
        setMySavedPGs([]);
      }
    };

    fetchSavedPGs();
  }, [user, token]);

  if (!user) return null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  // Mock stats data
  const stats = [
    {
      label: 'Saved PGs',
      value: mySavedPGs.length,
      change: mySavedPGs.length > 0 ? 'Active list' : 'None saved',
      icon: Bookmark,
      color: 'text-violet-600',
      bgColor: 'bg-violet-50',
      borderColor: 'border-violet-100',
      iconBg: 'bg-violet-100',
    },
    {
      label: 'Saved Roommates',
      value: 3,
      change: '+1 this week',
      icon: Heart,
      color: 'text-rose-600',
      bgColor: 'bg-rose-50',
      borderColor: 'border-rose-100',
      iconBg: 'bg-rose-100',
    },
    {
      label: 'Community Posts',
      value: 12,
      change: '+4 this month',
      icon: MessageSquare,
      color: 'text-sky-600',
      bgColor: 'bg-sky-50',
      borderColor: 'border-sky-100',
      iconBg: 'bg-sky-100',
    },
    {
      label: 'Marketplace Listings',
      value: 2,
      change: '1 active',
      icon: Tag,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-100',
      iconBg: 'bg-amber-100',
    },
  ];

  // Quick actions
  const quickActions = [
    {
      label: 'Find PG',
      description: 'Browse verified stays',
      icon: Search,
      link: '/listings',
      gradient: 'from-violet-600 to-purple-600',
      shadow: 'shadow-violet-200',
    },
    {
      label: 'Find Roommate',
      description: 'Match with peers',
      icon: Users,
      link: '/roommates',
      gradient: 'from-sky-600 to-cyan-600',
      shadow: 'shadow-sky-200',
    },
    {
      label: 'Create Post',
      description: 'Join discussions',
      icon: Plus,
      link: '/community',
      gradient: 'from-emerald-600 to-teal-600',
      shadow: 'shadow-emerald-200',
    },
    {
      label: 'Sell Item',
      description: 'List on marketplace',
      icon: Tag,
      link: '/marketplace',
      gradient: 'from-amber-500 to-orange-500',
      shadow: 'shadow-amber-200',
    },
  ];

  // Recommended PGs
  const recommendedPGs = [
    {
      id: 1,
      name: 'Stanza Living Dublin House',
      location: 'Near North Campus, Delhi',
      price: '8,500',
      sharing: 'Double Sharing',
      rating: 4.8,
      img: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=400',
      tags: ['AC', 'Wifi', 'Meals'],
      match: '95%',
    },
    {
      id: 2,
      name: 'Nestaway Cozy Haven',
      location: 'Koramangala, Bangalore',
      price: '11,000',
      sharing: 'Single Room',
      rating: 4.5,
      img: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=400',
      tags: ['Wifi', 'Laundry', 'Power Backup'],
      match: '88%',
    },
    {
      id: 3,
      name: 'Zolo Stay Elite Hostel',
      location: 'Katraj, Pune',
      price: '6,200',
      sharing: 'Triple Sharing',
      rating: 4.2,
      img: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=400',
      tags: ['Wifi', 'CCTV', 'Kitchen'],
      match: '82%',
    },
  ];

  // Recommended Roommates
  const recommendedRoommates = [
    {
      id: 1,
      name: 'Aditya Sen',
      college: 'BITS Pilani',
      course: 'B.E. Computer Science',
      year: '2nd Year',
      habits: ['Night Owl', 'Veg', 'Non-Smoker'],
      match: '96%',
      img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
      online: true,
    },
    {
      id: 2,
      name: 'Priya Mehta',
      college: 'SRM University',
      course: 'B.Tech Biotech',
      year: '3rd Year',
      habits: ['Early Bird', 'Social', 'Cooking'],
      match: '88%',
      img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
      online: false,
    },
    {
      id: 3,
      name: 'Varun Nair',
      college: 'Christ University',
      course: 'BBA Finance',
      year: '1st Year',
      habits: ['Night Owl', 'Clean Freak', 'Quiet'],
      match: '82%',
      img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
      online: true,
    },
  ];

  // Recent community activity
  const recentActivity = [
    {
      id: 1,
      author: 'Ravi Kumar',
      action: 'posted in',
      group: 'General Chat',
      title: 'Looking for a flatmate in Koramangala! Rent around 12k.',
      time: '2h ago',
      upvotes: 24,
      replies: 8,
    },
    {
      id: 2,
      author: 'Sneha Kapur',
      action: 'asked in',
      group: 'Hostel Discussion',
      title: 'Reviews for Stanza stays near DU North campus?',
      time: '5h ago',
      upvotes: 15,
      replies: 12,
    },
    {
      id: 3,
      author: 'Amit Roy',
      action: 'shared in',
      group: 'Marketplace',
      title: 'Graduating seniors selling CS textbook bundles — check it out!',
      time: '1d ago',
      upvotes: 45,
      replies: 3,
    },
    {
      id: 4,
      author: 'Meera Joshi',
      action: 'posted in',
      group: 'PG Reviews',
      title: 'Honest review of Zolo Stay Katraj after 6 months of living.',
      time: '2d ago',
      upvotes: 67,
      replies: 21,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* ====== Welcome Section ====== */}
      <section className="relative bg-gradient-to-br from-primary-600 via-indigo-600 to-violet-700 rounded-3xl p-8 md:p-10 text-white overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-xl"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4 blur-lg"></div>
        <div className="absolute top-8 right-12 w-20 h-20 bg-amber-400/10 rounded-full blur-md"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            <div className="relative">
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-16 w-16 md:h-20 md:w-20 rounded-2xl object-cover ring-4 ring-white/20 shadow-lg"
              />
              <div className="absolute -bottom-1 -right-1 bg-emerald-400 h-4 w-4 rounded-full border-2 border-white shadow-sm"></div>
            </div>
            <div>
              <p className="text-primary-200 text-sm font-semibold">{greeting} 👋</p>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{user.name}</h1>
              <div className="flex items-center space-x-2 mt-1.5">
                <GraduationCap className="h-4 w-4 text-primary-200" />
                <span className="text-sm text-primary-100 font-medium">{user.college} • {user.course} • {user.year}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              to="/profile"
              className="px-5 py-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 rounded-xl text-sm font-bold transition"
            >
              View Profile
            </Link>
            <Link
              to="/listings"
              className="px-5 py-2.5 bg-white text-primary-700 rounded-xl text-sm font-bold shadow-lg hover:shadow-xl transition hover:-translate-y-0.5"
            >
              Explore PGs
            </Link>
          </div>
        </div>
      </section>

      {/* ====== Statistics Cards ====== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className={`bg-white border ${stat.borderColor} rounded-2xl p-5 hover:shadow-lg transition-all hover:-translate-y-0.5 group`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2.5 rounded-xl ${stat.iconBg} ${stat.color} transition-transform group-hover:scale-110`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex items-center space-x-1 text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                  <TrendingUp className="h-3 w-3" />
                  <span>{stat.change}</span>
                </div>
              </div>
              <div className="text-3xl font-extrabold text-slate-900">{stat.value}</div>
              <div className="text-sm font-semibold text-slate-500 mt-0.5">{stat.label}</div>
            </div>
          );
        })}
      </section>

      {/* ====== Quick Actions ====== */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2">
              <Zap className="h-5 w-5 text-amber-500" />
              <span>Quick Actions</span>
            </h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Jump straight into what you need</p>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, i) => {
            const Icon = action.icon;
            return (
              <Link
                key={i}
                to={action.link}
                className={`relative bg-gradient-to-br ${action.gradient} rounded-2xl p-5 text-white overflow-hidden group hover:-translate-y-1 transition-all shadow-lg ${action.shadow} hover:shadow-xl`}
              >
                <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 group-hover:scale-125 transition-transform duration-500"></div>
                <Icon className="h-8 w-8 mb-3 opacity-90" />
                <div className="text-base font-extrabold">{action.label}</div>
                <div className="text-xs font-medium opacity-80 mt-0.5">{action.description}</div>
                <ArrowRight className="h-4 w-4 absolute bottom-5 right-5 opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* ====== Saved PG Accommodations ====== */}
      {mySavedPGs.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2">
                <Bookmark className="h-5 w-5 text-violet-500" />
                <span>Your Saved PGs</span>
              </h2>
              <p className="text-sm text-slate-500 font-medium mt-0.5">Stays you have bookmarked for comparison and booking</p>
            </div>
            <Link to="/listings" className="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center space-x-1 transition">
              <span>Manage List</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {loadingSaved ? (
              <div className="col-span-3 flex justify-center py-6">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600 border-r-2 border-slate-200"></div>
              </div>
            ) : (
              mySavedPGs.map((pg) => (
                <Link
                  key={pg._id}
                  to="/listings"
                  className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all group hover:-translate-y-0.5 flex flex-col justify-between"
                >
                <div>
                  <div className="relative h-40 overflow-hidden">
                    <img src={pg.photos[0]} alt={pg.name} className="w-full h-full object-cover group-hover:scale-103 transition duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full text-[10px] font-extrabold text-slate-800 flex items-center space-x-1 shadow-sm">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span>{pg.rating}</span>
                    </div>
                    <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm text-[9px] font-bold text-primary-700 uppercase tracking-wider px-2 py-0.5 rounded shadow-sm">
                      {pg.sharing}
                    </div>
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 truncate group-hover:text-primary-600 transition">{pg.name}</h3>
                    <div className="flex items-center space-x-1 text-slate-400 text-xs font-semibold">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{pg.location}</span>
                    </div>
                  </div>
                </div>
                <div className="px-4 pb-4 pt-3 border-t border-slate-50 flex justify-between items-center bg-slate-50/10">
                  <div>
                    <span className="text-lg font-extrabold text-slate-900">₹{pg.rent.toLocaleString()}</span>
                    <span className="text-xs font-semibold text-slate-400">/mo</span>
                  </div>
                  <span className="text-[10px] font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded border border-violet-100 uppercase tracking-wider">
                    {pg.gender}
                  </span>
                </div>
              </Link>
            )))}
          </div>
        </section>
      )}

      {/* ====== Recommended PGs ====== */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-primary-500" />
              <span>Recommended PGs</span>
            </h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Curated based on your college and preferences</p>
          </div>
          <Link to="/listings" className="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center space-x-1 transition">
            <span>View All</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendedPGs.map((pg) => (
            <div key={pg.id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all group hover:-translate-y-0.5">
              <div className="relative h-40 overflow-hidden">
                <img src={pg.img} alt={pg.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                {/* Match badge */}
                <div className="absolute top-3 left-3 bg-emerald-500 text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg shadow flex items-center space-x-1">
                  <Sparkles className="h-3 w-3" />
                  <span>{pg.match} Match</span>
                </div>
                {/* Rating */}
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full text-xs font-bold text-slate-800 flex items-center space-x-1 shadow-sm">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  <span>{pg.rating}</span>
                </div>
                {/* Sharing type */}
                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm text-[10px] font-bold text-primary-700 uppercase tracking-wider px-2.5 py-1 rounded-md shadow-sm">
                  {pg.sharing}
                </div>
              </div>
              <div className="p-5 space-y-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{pg.name}</h3>
                  <div className="flex items-center space-x-1 text-slate-500 mt-1 text-xs font-semibold">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{pg.location}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {pg.tags.map((tag, i) => (
                    <span key={i} className="text-[10px] bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-600 font-semibold">{tag}</span>
                  ))}
                </div>
                <div className="border-t border-slate-50 pt-3 flex justify-between items-center">
                  <div>
                    <span className="text-lg font-extrabold text-slate-900">₹{pg.price}</span>
                    <span className="text-xs font-semibold text-slate-400">/mo</span>
                  </div>
                  <button className="px-3.5 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold transition shadow-sm">
                    Book Visit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====== Recommended Roommates ====== */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2">
              <Users className="h-5 w-5 text-sky-500" />
              <span>Recommended Roommates</span>
            </h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Students who match your lifestyle and habits</p>
          </div>
          <Link to="/roommates" className="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center space-x-1 transition">
            <span>View All</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendedRoommates.map((mate) => (
            <div key={mate.id} className="bg-white border border-slate-100 rounded-2xl p-5 hover:shadow-lg transition-all hover:-translate-y-0.5 group">
              <div className="flex items-center space-x-4">
                <div className="relative shrink-0">
                  <img src={mate.img} alt={mate.name} className="h-14 w-14 rounded-xl object-cover ring-2 ring-slate-100" />
                  {mate.online && (
                    <div className="absolute -bottom-0.5 -right-0.5 bg-emerald-400 h-3.5 w-3.5 rounded-full border-2 border-white"></div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-extrabold text-slate-900 truncate">{mate.name}</h3>
                  <p className="text-xs font-semibold text-slate-500 truncate">{mate.college}</p>
                  <p className="text-[11px] text-slate-400 font-medium">{mate.course} • {mate.year}</p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-lg font-extrabold text-emerald-600">{mate.match}</div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">match</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {mate.habits.map((habit, i) => (
                  <span key={i} className="text-[10px] bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded-full text-indigo-700 font-semibold">{habit}</span>
                ))}
              </div>

              <div className="flex gap-2 mt-4 pt-3 border-t border-slate-50">
                <button className="flex-1 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center justify-center space-x-1.5">
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Chat</span>
                </button>
                <button className="px-3 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600 hover:text-rose-500 transition flex items-center justify-center">
                  <Heart className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====== Recent Community Activity ====== */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-emerald-500" />
              <span>Recent Community Activity</span>
            </h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Latest posts and discussions from the student network</p>
          </div>
          <Link to="/community" className="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center space-x-1 transition">
            <span>View All</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl divide-y divide-slate-50 shadow-sm overflow-hidden">
          {recentActivity.map((post) => (
            <div key={post.id} className="p-5 hover:bg-slate-50/50 transition cursor-pointer group">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400 mb-1.5">
                    <span className="text-slate-700 font-bold">{post.author}</span>
                    <span>{post.action}</span>
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">{post.group}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 group-hover:text-primary-600 transition leading-snug">{post.title}</h4>
                </div>
                <div className="shrink-0 flex items-center space-x-1 text-xs text-slate-400 font-medium whitespace-nowrap">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{post.time}</span>
                </div>
              </div>
              <div className="flex items-center space-x-5 mt-3 text-xs font-bold text-slate-400">
                <span className="flex items-center space-x-1 hover:text-primary-600 transition">
                  <span>▲</span>
                  <span>{post.upvotes}</span>
                </span>
                <span className="flex items-center space-x-1 hover:text-primary-600 transition">
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>{post.replies} replies</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
