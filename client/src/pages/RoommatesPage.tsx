import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { 
  Users, Filter, Search, BookOpen, Cigarette, 
  RefreshCw, X, MessageSquare, DollarSign, 
  Compass, Award, Smile, ShieldAlert,
  Sparkles, Check, HelpCircle, Loader2
} from 'lucide-react';

interface RoommateProfile {
  id: string;
  name: string;
  email: string;
  college: string;
  course: string;
  year: string;
  avatarUrl: string;
  budget: number;
  foodPreference: 'Veg' | 'Non-Veg' | 'Any';
  smoking: 'Smoker' | 'Non-Smoker';
  drinking: 'Occasional' | 'Regular' | 'Non-Drinker';
  sleepTime: string;
  wakeTime: string;
  studyHabits: string;
  cleanliness: 'Clean Freak' | 'Moderate' | 'Messy';
  bio: string;
  compatibilityScore?: number;
  matchReasons?: string[];
  matchDimensions?: {
    budget: number;
    diet: number;
    cleanliness: number;
    smoking: number;
    drinking: number;
    sleep: number;
    study: number;
  };
}

export const RoommatesPage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  
  // States
  const [roommates, setRoommates] = useState<RoommateProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [maxBudget, setMaxBudget] = useState(30000);
  const [foodFilter, setFoodFilter] = useState('Any');
  const [cleanFilter, setCleanFilter] = useState('Any');
  const [smokeFilter, setSmokeFilter] = useState('Any');
  
  // Preferences Wizard State
  const [showPrefModal, setShowPrefModal] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [prefFormData, setPrefFormData] = useState({
    budget: user?.budget || 10000,
    foodPreference: user?.foodPreference || 'Any',
    smoking: user?.smoking || 'Non-Smoker',
    drinking: user?.drinking || 'Non-Drinker',
    sleepTime: user?.sleepTime || '11:00 PM',
    wakeTime: user?.wakeTime || '7:00 AM',
    studyHabits: user?.studyHabits || 'Quiet Library',
    cleanliness: user?.cleanliness || 'Moderate',
    bio: user?.bio || ''
  });
  
  const [updatingPref, setUpdatingPref] = useState(false);
  const [prefError, setPrefError] = useState<string | null>(null);

  // Match Details Dialog State
  const [selectedMatchExplanation, setSelectedMatchExplanation] = useState<RoommateProfile | null>(null);

  // Sync profile data when user auth state loads
  useEffect(() => {
    if (user) {
      setPrefFormData({
        budget: user.budget || 10000,
        foodPreference: user.foodPreference || 'Any',
        smoking: user.smoking || 'Non-Smoker',
        drinking: user.drinking || 'Non-Drinker',
        sleepTime: user.sleepTime || '11:00 PM',
        wakeTime: user.wakeTime || '7:00 AM',
        studyHabits: user.studyHabits || 'Quiet Library',
        cleanliness: user.cleanliness || 'Moderate',
        bio: user.bio || ''
      });
    }
  }, [user]);

  // Fetch Roommates
  const fetchRoommates = async () => {
    setLoading(true);
    setError(null);
    try {
      if (user?.hasRoommateProfile) {
        // If user has a profile, we want to fetch recommendations (with compatibility scores) via Edge Function
        const { data: funcData, error } = await supabase.functions.invoke('roommate-match');
        if (error) throw error;
        
        let results = funcData.data || [];
        
        // Client-side filtering if needed
        if (maxBudget) {
          results = results.filter((r: any) => r.budget <= maxBudget);
        }
        if (foodFilter !== 'Any') {
          results = results.filter((r: any) => r.foodPreference === foodFilter);
        }
        if (cleanFilter !== 'Any') {
          results = results.filter((r: any) => r.cleanliness === cleanFilter);
        }
        if (smokeFilter !== 'Any') {
          results = results.filter((r: any) => r.smoking === smokeFilter);
        }
        setRoommates(results);
      } else {
        // Just fetch random roommates since user has no profile to match against
        let query = supabase.from('profiles').select('*').eq('role', 'student').eq('has_roommate_profile', true);
        if (maxBudget) query = query.lte('budget', maxBudget);
        
        const { data, error } = await query.limit(20);
        if (error) throw error;
        
        const mappedData = data.map(r => ({
           id: r.id,
           name: r.name,
           email: r.email,
           college: r.college || 'N/A',
           course: r.course || 'N/A',
           year: r.year || 'N/A',
           avatarUrl: r.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
           budget: r.budget,
           bio: r.bio,
           foodPreference: r.food_preference,
           smoking: r.smoking,
           drinking: r.drinking,
           sleepTime: r.sleep_time,
           wakeTime: r.wake_time,
           studyHabits: r.study_habits,
           cleanliness: r.cleanliness
        }));
        setRoommates(mappedData as any);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Could not fetch roommates. Is the edge function deployed?');
    } finally {
      setLoading(false);
    }
  };

  // Run fetch on mount and filter changes
  useEffect(() => {
    if (user) {
      fetchRoommates();
    }
  }, [user, foodFilter, cleanFilter, smokeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRoommates();
  };

  // Reset Filters
  const handleResetFilters = () => {
    setSearchTerm('');
    setMaxBudget(30000);
    setFoodFilter('Any');
    setCleanFilter('Any');
    setSmokeFilter('Any');
    setTimeout(() => {
      fetchRoommates();
    }, 50);
  };

  // Submit Preferences Wizard
  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingPref(true);
    setPrefError(null);
    try {
      const payload = {
        budget: prefFormData.budget,
        food_preference: prefFormData.foodPreference,
        smoking: prefFormData.smoking,
        drinking: prefFormData.drinking,
        sleep_time: prefFormData.sleepTime,
        wake_time: prefFormData.wakeTime,
        study_habits: prefFormData.studyHabits,
        cleanliness: prefFormData.cleanliness,
        bio: prefFormData.bio,
        has_roommate_profile: true
      };

      const { error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', user!.id);

      if (!error) {
        // Re-sync Auth Context (since it caches `user`)
        await updateProfile(payload as any);
        setShowPrefModal(false);
        setWizardStep(1);
        fetchRoommates();
      } else {
        setPrefError(error.message || 'Failed to update roommate profile.');
      }
    } catch (err: any) {
      console.error(err);
      setPrefError(err.message || 'Network error.');
    } finally {
      setUpdatingPref(false);
    }
  };

  // Skeletons Loader
  const renderSkeletons = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[1, 2, 3, 4].map(n => (
        <div key={n} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm animate-pulse space-y-4">
          <div className="flex items-center space-x-3.5">
            <div className="h-14 w-14 rounded-2xl bg-slate-100 shrink-0" />
            <div className="space-y-2 flex-grow">
              <div className="h-4.5 bg-slate-200 rounded w-1/2" />
              <div className="h-3 bg-slate-100 rounded w-1/3" />
            </div>
          </div>
          <div className="h-12 bg-slate-50 rounded-2xl" />
          <div className="grid grid-cols-2 gap-2 pt-2">
            <div className="h-8 bg-slate-100 rounded" />
            <div className="h-8 bg-slate-100 rounded" />
          </div>
        </div>
      ))}
    </div>
  );

  // Get Top Recommendations (compatibilityScore >= 80)
  const topRecommendations = roommates.filter(r => r.compatibilityScore && r.compatibilityScore >= 80).slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner Section */}
        <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-primary-700 rounded-3xl p-8 md:p-12 text-white shadow-xl shadow-indigo-100 mb-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute bottom-0 left-1/3 -mb-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-white/15 text-white font-extrabold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full backdrop-blur-md mb-4 border border-white/10">
              <Sparkles className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
              <span>StayMate Intelligence Matching</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
              Find Roommates Aligned With Your Lifestyle
            </h1>
            <p className="mt-4 text-indigo-100 font-medium text-base md:text-lg">
              Our system analyzes cleanliness standards, sleep schedules, dietary choices, and budgets to recommend your most compatible flatmates.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button 
                onClick={() => {
                  setWizardStep(1);
                  setShowPrefModal(true);
                }}
                className="px-6 py-3.5 bg-white text-indigo-700 font-black text-sm rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition duration-200 cursor-pointer"
              >
                {user?.hasRoommateProfile ? 'Refine Questionnaire Wizard' : 'Complete Lifestyle Questionnaire'}
              </button>
            </div>
          </div>
        </div>

        {/* Warning Callout */}
        {user && !user.hasRoommateProfile && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 text-amber-800 text-sm font-semibold shadow-sm">
            <div className="flex items-center space-x-3">
              <Compass className="h-5.5 w-5.5 text-amber-500 animate-pulse shrink-0" />
              <span>Fill out the roommate questionnaire to match with others.</span>
            </div>
            <button 
              onClick={() => {
                setWizardStep(1);
                setShowPrefModal(true);
              }} 
              className="px-4.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition shadow"
            >
              Setup Now
            </button>
          </div>
        )}

        {/* Top Recommendations Dashboard panel */}
        {!loading && !error && user?.hasRoommateProfile && topRecommendations.length > 0 && (
          <div className="mb-10 bg-slate-900 text-white rounded-3xl p-6 md:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/10 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-300 mb-5">
                <Sparkles className="h-4.5 w-4.5 text-amber-400 fill-amber-400" />
                <span>AI Recommended Top Roommates</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {topRecommendations.map(mate => (
                  <div 
                    key={mate.id} 
                    className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-5 hover:border-slate-700 transition duration-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <img src={mate.avatarUrl} alt={mate.name} className="h-11 w-11 rounded-xl object-cover ring-2 ring-indigo-500/30" />
                          <div className="min-w-0">
                            <h4 className="font-extrabold text-white text-sm truncate">{mate.name}</h4>
                            <p className="text-[9px] text-slate-400 font-bold truncate uppercase">{mate.college}</p>
                          </div>
                        </div>
                        <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                          {mate.compatibilityScore}%
                        </span>
                      </div>
                      
                      <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2 italic mb-4">
                        "{mate.bio || 'Ready to match and find a stay!'}"
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {mate.matchReasons?.slice(0, 2).map((reason, idx) => (
                          <span key={idx} className="text-[9px] font-bold bg-indigo-950/80 text-indigo-300 px-2 py-0.5 rounded-md border border-indigo-900/30">
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex space-x-2 pt-3 border-t border-slate-900">
                      <button 
                        onClick={() => setSelectedMatchExplanation(mate)}
                        className="flex-grow py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition"
                      >
                        Why Match?
                      </button>
                      <a 
                        href={`mailto:${mate.email}?subject=StayMate%20Roommate%20Inquiry`}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main Filters & Listing Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Filters Sidebar */}
          <div className="lg:col-span-1 bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50 h-fit space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="font-extrabold text-slate-800 flex items-center space-x-2">
                <Filter className="h-4.5 w-4.5 text-primary-500" />
                <span>Refine Match</span>
              </h2>
              <button 
                onClick={handleResetFilters}
                className="text-xs text-slate-400 hover:text-primary-600 font-bold flex items-center space-x-1 transition"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Keyword Search
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Name or College..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                />
                <button type="submit" className="absolute right-3 top-3 hover:text-primary-600 text-slate-400 cursor-pointer">
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Budget Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-500 uppercase tracking-wider">Max Monthly Budget</span>
                <span className="text-primary-600">₹{maxBudget.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="3000"
                max="40000"
                step="500"
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                onMouseUp={fetchRoommates}
                onTouchEnd={fetchRoommates}
                className="w-full accent-primary-600 cursor-pointer h-1.5 bg-slate-100 rounded-lg appearance-none"
              />
            </div>

            {/* Food Preference */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Dietary Preference
              </label>
              <select
                value={foodFilter}
                onChange={(e) => setFoodFilter(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="Any">Any Choice</option>
                <option value="Veg">Pure Vegetarian</option>
                <option value="Non-Veg">Non-Vegetarian</option>
              </select>
            </div>

            {/* Cleanliness */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Cleanliness Vibe
              </label>
              <select
                value={cleanFilter}
                onChange={(e) => setCleanFilter(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="Any">Any Cleanliness</option>
                <option value="Clean Freak">Clean Freak (Squeaky Clean)</option>
                <option value="Moderate">Moderate (Neat & Tidy)</option>
                <option value="Messy">Messy (Chill & Casual)</option>
              </select>
            </div>

            {/* Smoking */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Smoking Habits
              </label>
              <select
                value={smokeFilter}
                onChange={(e) => setSmokeFilter(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="Any">Any Habit</option>
                <option value="Non-Smoker">Non-Smoker</option>
                <option value="Smoker">Smoker</option>
              </select>
            </div>
          </div>

          {/* Roommates Grid */}
          <div className="lg:col-span-3 space-y-6">
            {loading ? (
              renderSkeletons()
            ) : error ? (
              <div className="p-8 bg-rose-50 border border-rose-100 rounded-3xl text-center space-y-3">
                <ShieldAlert className="h-10 w-10 text-rose-500 mx-auto" />
                <h3 className="font-extrabold text-rose-900 text-lg">Server Connection Check</h3>
                <p className="text-rose-700 text-sm font-semibold max-w-md mx-auto">{error}</p>
                <button 
                  onClick={fetchRoommates}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow"
                >
                  Retry API Fetch
                </button>
              </div>
            ) : roommates.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-100 rounded-3xl shadow-sm px-6 text-center">
                <Users className="h-12 w-12 text-slate-300 mb-4" />
                <h3 className="font-extrabold text-slate-950 text-lg">No Matching Roommates</h3>
                <p className="text-slate-500 font-medium text-sm mt-1 max-w-sm">
                  We couldn't find other roommate listings matching your selected budget or filter criteria.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-6 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition shadow"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {roommates.map((roommate) => (
                  <div 
                    key={roommate.id}
                    className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md hover:shadow-lg transition duration-200 flex flex-col justify-between hover:-translate-y-0.5 group relative"
                  >
                    <div className="space-y-4">
                      {/* Header Details */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3.5">
                          <img 
                            src={roommate.avatarUrl} 
                            alt={roommate.name} 
                            className="h-14 w-14 rounded-2xl object-cover ring-4 ring-primary-50 shrink-0"
                          />
                          <div>
                            <h3 className="font-extrabold text-slate-955 group-hover:text-primary-600 transition truncate max-w-[150px]">
                              {roommate.name}
                            </h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate max-w-[150px]">
                              {roommate.college}
                            </p>
                            <p className="text-[11px] font-semibold text-slate-500 truncate max-w-[150px]">
                              {roommate.course} ({roommate.year})
                            </p>
                          </div>
                        </div>
                        
                        {/* Match Badge */}
                        <div className="text-center shrink-0">
                          <button
                            onClick={() => setSelectedMatchExplanation(roommate)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black border flex items-center space-x-1 cursor-pointer transition hover:brightness-95 ${
                              (roommate.compatibilityScore ?? 75) >= 85 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                : (roommate.compatibilityScore ?? 75) >= 70 
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-100' 
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                            title="Click to see matching details"
                          >
                            <span>{(roommate.compatibilityScore ?? 75)}% Match</span>
                            <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                          </button>
                        </div>
                      </div>
                      
                      {/* Bio Quote */}
                      {roommate.bio ? (
                        <p className="text-xs text-slate-600 font-medium leading-relaxed italic bg-slate-50 p-3 rounded-2xl border border-slate-100 line-clamp-3">
                          "{roommate.bio}"
                        </p>
                      ) : (
                        <div className="h-6"></div>
                      )}

                      {/* Visual Compatibility Charts / Progress Bars */}
                      {roommate.matchDimensions && (
                        <div className="space-y-2 pt-1">
                          <div className="flex justify-between items-center text-[9px] font-extrabold text-slate-400 uppercase">
                            <span>Budget similarity</span>
                            <span className="font-mono">{roommate.matchDimensions.budget}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${roommate.matchDimensions.budget}%` }} />
                          </div>

                          <div className="flex justify-between items-center text-[9px] font-extrabold text-slate-400 uppercase">
                            <span>Habits compatibility</span>
                            <span className="font-mono">{Math.round((roommate.matchDimensions.cleanliness + roommate.matchDimensions.sleep + roommate.matchDimensions.study) / 3)}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${Math.round((roommate.matchDimensions.cleanliness + roommate.matchDimensions.sleep + roommate.matchDimensions.study) / 3)}%` }} />
                          </div>
                        </div>
                      )}

                      {/* Summary details list */}
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-600 pt-2 border-t border-slate-50">
                        <div className="flex items-center space-x-1.5">
                          <DollarSign className="h-3.5 w-3.5 text-primary-500 shrink-0" />
                          <span>₹{roommate.budget}/mo</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Smile className="h-3.5 w-3.5 text-primary-500 shrink-0" />
                          <span>{roommate.cleanliness}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-primary-500 shrink-0" />
                          <span>{roommate.foodPreference} Diet</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Cigarette className="h-3.5 w-3.5 text-primary-500 shrink-0" />
                          <span className="truncate">{roommate.smoking === 'Smoker' ? 'Smoker' : 'Non-Smoker'}</span>
                        </div>
                      </div>
                    </div>

                    {/* CTA Buttons */}
                    <div className="border-t border-slate-100 pt-4 mt-6 flex gap-2">
                      <a 
                        href={`mailto:${roommate.email}?subject=StayMate%20Roommate%20Inquiry`}
                        className="flex-grow py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-primary-50 flex items-center justify-center space-x-1.5"
                      >
                        <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                        <span>Send Email</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Multi-step Lifestyle Questionnaire Wizard Modal */}
      {showPrefModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            <button 
              onClick={() => {
                setShowPrefModal(false);
                setWizardStep(1);
              }}
              className="absolute right-6 top-6 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center space-x-2.5 mb-6">
              <div className="p-2.5 bg-primary-50 text-primary-600 rounded-xl">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Roommate Questionnaire</h3>
                <p className="text-slate-500 font-semibold text-xs mt-0.5">Step {wizardStep} of 4 • Define your college living habits</p>
              </div>
            </div>

            {prefError && (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold rounded-2xl mb-4">
                {prefError}
              </div>
            )}

            {/* Step Progress indicators */}
            <div className="flex items-center space-x-1.5 mb-6">
              {[1, 2, 3, 4].map(s => (
                <div key={s} className={`h-1.5 flex-grow rounded-full transition-all duration-300 ${
                  wizardStep >= s ? 'bg-primary-600' : 'bg-slate-100'
                }`} />
              ))}
            </div>

            <form onSubmit={handleSavePreferences}>
              
              {/* STEP 1: Description & Budget */}
              {wizardStep === 1 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Self Bio / Short Description
                    </label>
                    <textarea
                      rows={3}
                      value={prefFormData.bio}
                      onChange={(e) => setPrefFormData({ ...prefFormData, bio: e.target.value })}
                      placeholder="e.g. CS major, quiet but social, loves gaming and values a neat environment..."
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-semibold"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Max Monthly Room Rent Budget (₹)
                    </label>
                    <input
                      type="number"
                      value={prefFormData.budget}
                      onChange={(e) => setPrefFormData({ ...prefFormData, budget: Number(e.target.value) })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-bold"
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: Food & Cleanliness */}
              {wizardStep === 2 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Dietary preference
                    </label>
                    <select
                      value={prefFormData.foodPreference}
                      onChange={(e) => setPrefFormData({ ...prefFormData, foodPreference: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                    >
                      <option value="Any">Any Diet Choice</option>
                      <option value="Veg">Vegetarian</option>
                      <option value="Non-Veg">Non-Vegetarian</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Cleanliness Level
                    </label>
                    <select
                      value={prefFormData.cleanliness}
                      onChange={(e) => setPrefFormData({ ...prefFormData, cleanliness: e.target.value as any })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                    >
                      <option value="Clean Freak">Clean Freak (Extremely Clean)</option>
                      <option value="Moderate">Moderate (Standard Cleanliness)</option>
                      <option value="Messy">Messy (Chill & Casual)</option>
                    </select>
                  </div>
                </div>
              )}

              {/* STEP 3: Habits & study */}
              {wizardStep === 3 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Smoking Preference
                    </label>
                    <select
                      value={prefFormData.smoking}
                      onChange={(e) => setPrefFormData({ ...prefFormData, smoking: e.target.value as any })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                    >
                      <option value="Non-Smoker">Non-Smoker</option>
                      <option value="Smoker">Smoker</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Drinking Preference
                    </label>
                    <select
                      value={prefFormData.drinking}
                      onChange={(e) => setPrefFormData({ ...prefFormData, drinking: e.target.value as any })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                    >
                      <option value="Non-Drinker">Non-Drinker</option>
                      <option value="Occasional">Occasional Drinker</option>
                      <option value="Regular">Regular Drinker</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Study environment vibe
                    </label>
                    <select
                      value={prefFormData.studyHabits}
                      onChange={(e) => setPrefFormData({ ...prefFormData, studyHabits: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                    >
                      <option value="Quiet Library">Quiet Library silence</option>
                      <option value="With Music">Listening to background music</option>
                      <option value="Group Study">Interactive Group discussion</option>
                      <option value="Late Night">Late Night grinding</option>
                    </select>
                  </div>
                </div>
              )}

              {/* STEP 4: Schedule */}
              {wizardStep === 4 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Average Bed Time
                    </label>
                    <select
                      value={prefFormData.sleepTime}
                      onChange={(e) => setPrefFormData({ ...prefFormData, sleepTime: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                    >
                      <option value="9:00 PM">9:00 PM</option>
                      <option value="10:00 PM">10:00 PM</option>
                      <option value="11:00 PM">11:00 PM</option>
                      <option value="12:00 AM">12:00 AM (Midnight)</option>
                      <option value="1:00 AM">1:00 AM</option>
                      <option value="2:00 AM+">2:00 AM or later</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Average Wake Time
                    </label>
                    <select
                      value={prefFormData.wakeTime}
                      onChange={(e) => setPrefFormData({ ...prefFormData, wakeTime: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                    >
                      <option value="5:00 AM">5:00 AM</option>
                      <option value="6:00 AM">6:00 AM</option>
                      <option value="7:00 AM">7:00 AM</option>
                      <option value="8:00 AM">8:00 AM</option>
                      <option value="9:00 AM">9:00 AM</option>
                      <option value="10:00 AM+">10:00 AM or later</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex space-x-3 mt-6">
                {wizardStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setWizardStep(wizardStep - 1)}
                    className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Back
                  </button>
                )}
                
                {wizardStep < 4 ? (
                  <button
                    type="button"
                    onClick={() => setWizardStep(wizardStep + 1)}
                    className="flex-grow py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-100 cursor-pointer text-center"
                  >
                    Next Step
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={updatingPref}
                    className="flex-grow py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-primary-100 cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-1"
                  >
                    {updatingPref ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Saving Profiles...</span>
                      </>
                    ) : (
                      <span>Save & Match</span>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WHY WE MATCH MODAL EXPLANATION */}
      {selectedMatchExplanation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl relative">
            <button 
              onClick={() => setSelectedMatchExplanation(null)}
              className="absolute right-6 top-6 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center space-x-3.5 mb-6">
              <img src={selectedMatchExplanation.avatarUrl} alt={selectedMatchExplanation.name} className="h-12 w-12 rounded-xl object-cover ring-2 ring-indigo-500/20" />
              <div>
                <h3 className="text-base font-extrabold text-slate-950">Matching with {selectedMatchExplanation.name}</h3>
                <span className="text-xs font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                  {selectedMatchExplanation.compatibilityScore}% overall match
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-1.5">
                Key Match Factors
              </div>
              <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                {selectedMatchExplanation.matchReasons?.map((reason, i) => (
                  <div key={i} className="flex items-start space-x-2 text-xs font-semibold text-slate-700 bg-slate-50/50 p-2.5 rounded-xl border border-slate-150/50">
                    <Check className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{reason}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-150/50 mt-6 text-center">
              <button 
                onClick={() => setSelectedMatchExplanation(null)}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Close Explanation
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
