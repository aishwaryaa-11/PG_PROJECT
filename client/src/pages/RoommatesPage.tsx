import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import { 
  Users, Filter, Search, BookOpen, Cigarette, 
  RefreshCw, X, MessageSquare, DollarSign, 
  Clock, Compass, Award, Smile, ShieldAlert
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
}

export const RoommatesPage: React.FC = () => {
  const { user, token, updateProfile } = useAuth();
  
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
  
  // Preferences Modal State
  const [showPrefModal, setShowPrefModal] = useState(false);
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
      const queryParams = new URLSearchParams();
      if (searchTerm) queryParams.append('search', searchTerm);
      if (maxBudget) queryParams.append('maxBudget', maxBudget.toString());
      if (foodFilter !== 'Any') queryParams.append('foodPreference', foodFilter);
      if (cleanFilter !== 'Any') queryParams.append('cleanliness', cleanFilter);
      if (smokeFilter !== 'Any') queryParams.append('smoking', smokeFilter);

      const res = await fetch(`${API_URL}/roommates?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const resData = await res.json();
      if (resData.success) {
        // Map _id or id
        const mapped: RoommateProfile[] = resData.data.map((r: any) => ({
          id: r._id || r.id,
          name: r.name,
          email: r.email,
          college: r.college || 'N/A',
          course: r.course || 'N/A',
          year: r.year || 'N/A',
          avatarUrl: r.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
          budget: r.budget,
          foodPreference: r.foodPreference,
          smoking: r.smoking,
          drinking: r.drinking,
          sleepTime: r.sleepTime,
          wakeTime: r.wakeTime,
          studyHabits: r.studyHabits,
          cleanliness: r.cleanliness,
          bio: r.bio
        }));
        setRoommates(mapped);
      } else {
        setError(resData.message || 'Failed to fetch roommates.');
      }
    } catch (err: any) {
      console.error(err);
      setError('Could not connect to the server. Please verify the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Run fetch on mount and filter changes
  useEffect(() => {
    if (token) {
      fetchRoommates();
    }
  }, [token, foodFilter, cleanFilter, smokeFilter]);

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
    // Fetch directly with fresh values
    setTimeout(() => {
      fetchRoommates();
    }, 50);
  };

  // Submit Preferences
  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingPref(true);
    setPrefError(null);
    try {
      const res = await fetch(`${API_URL}/roommates/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(prefFormData)
      });
      const data = await res.json();
      if (data.success) {
        // Trigger context update or local mock context sync
        // updateProfile allows partial user sync
        if (updateProfile) {
          await updateProfile(prefFormData);
        }
        setShowPrefModal(false);
        fetchRoommates();
      } else {
        setPrefError(data.message || 'Failed to update roommate profile.');
      }
    } catch (err: any) {
      setPrefError('Server connection error. Please try again.');
    } finally {
      setUpdatingPref(false);
    }
  };

  // Compatibility Score Calculator
  const calculateCompatibility = (roommate: RoommateProfile): number => {
    if (!user || !user.hasRoommateProfile) {
      // Return a base compatible score if the current user profile is incomplete
      return 75;
    }

    let score = 0;
    let factors = 0;

    // 1. Food preference (Veg, Non-Veg, Any)
    factors++;
    if (user.foodPreference === 'Any' || roommate.foodPreference === 'Any') {
      score += 100;
    } else if (user.foodPreference === roommate.foodPreference) {
      score += 100;
    }

    // 2. Smoking (Smoker, Non-Smoker)
    factors++;
    if (user.smoking === roommate.smoking) {
      score += 100;
    }

    // 3. Cleanliness (Clean Freak, Moderate, Messy)
    factors++;
    if (user.cleanliness === roommate.cleanliness) {
      score += 100;
    } else if (
      (user.cleanliness === 'Moderate' && (roommate.cleanliness === 'Clean Freak' || roommate.cleanliness === 'Messy')) ||
      (roommate.cleanliness === 'Moderate' && (user.cleanliness === 'Clean Freak' || user.cleanliness === 'Messy'))
    ) {
      score += 50;
    }

    // 4. Drinking
    factors++;
    if (user.drinking === roommate.drinking) {
      score += 100;
    } else if (
      (user.drinking === 'Occasional' && (roommate.drinking === 'Non-Drinker' || roommate.drinking === 'Regular')) ||
      (roommate.drinking === 'Occasional' && (user.drinking === 'Non-Drinker' || user.drinking === 'Regular'))
    ) {
      score += 60;
    }

    // 5. Sleep Schedule (simplified match of sleeping times)
    factors++;
    if (user.sleepTime === roommate.sleepTime) {
      score += 100;
    } else {
      score += 40; // close enough
    }

    return Math.round(score / factors);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner Section */}
        <div className="bg-gradient-to-r from-primary-600 to-indigo-600 rounded-3xl p-8 md:p-12 text-white shadow-xl shadow-primary-100 mb-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute bottom-0 left-1/3 -mb-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 max-w-2xl">
            <span className="bg-white/20 text-white font-bold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full backdrop-blur-md inline-block mb-4">
              Premium Matching Algorithm
            </span>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
              Find Roommates Who Share Your Vibe.
            </h1>
            <p className="mt-4 text-primary-100 font-medium text-base md:text-lg">
              StayMate calculates compatibility based on clean habits, sleep routines, dietary preferences, and budgets. Make campus living stress-free!
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button 
                onClick={() => setShowPrefModal(true)}
                className="px-6 py-3.5 bg-white text-primary-700 font-extrabold text-sm rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition duration-200 cursor-pointer"
              >
                {user?.hasRoommateProfile ? 'Edit My Roommate Profile' : 'Setup My Roommate Profile'}
              </button>
            </div>
          </div>
        </div>

        {/* Warning if profile is not completed */}
        {user && !user.hasRoommateProfile && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center space-x-3 mb-8 text-amber-800 text-sm font-semibold shadow-sm">
            <Compass className="h-5 w-5 text-amber-500 animate-pulse shrink-0" />
            <div className="flex-1">
              Setup your Roommate Profile preferences to calculate real-time compatibility scores with other students.
            </div>
            <button 
              onClick={() => setShowPrefModal(true)} 
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition"
            >
              Setup Now
            </button>
          </div>
        )}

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
                <button type="submit" className="absolute right-3 top-3 hover:text-primary-600 text-slate-400">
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
              <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-100 rounded-3xl shadow-sm">
                <RefreshCw className="h-10 w-10 text-primary-500 animate-spin mb-4" />
                <p className="text-slate-500 font-bold text-sm">Finding compatible profiles...</p>
              </div>
            ) : error ? (
              <div className="p-8 bg-rose-50 border border-rose-100 rounded-3xl text-center space-y-3">
                <ShieldAlert className="h-10 w-10 text-rose-500 mx-auto" />
                <h3 className="font-extrabold text-rose-900 text-lg">Server Connection Check</h3>
                <p className="text-rose-700 text-sm font-semibold max-w-md mx-auto">{error}</p>
                <button 
                  onClick={fetchRoommates}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition"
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
                {roommates.map((roommate) => {
                  const compScore = calculateCompatibility(roommate);
                  
                  return (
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
                              className="h-14 w-14 rounded-2xl object-cover ring-4 ring-primary-50"
                            />
                            <div>
                              <h3 className="font-extrabold text-slate-950 group-hover:text-primary-600 transition truncate max-w-[150px]">
                                {roommate.name}
                              </h3>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                {roommate.college}
                              </p>
                              <p className="text-[11px] font-semibold text-slate-500 truncate max-w-[150px]">
                                {roommate.course} ({roommate.year})
                              </p>
                            </div>
                          </div>
                          
                          {/* Match Circle */}
                          <div className="text-center">
                            <div className={`px-2.5 py-1 rounded-xl text-xs font-black border ${
                              compScore >= 85 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                : compScore >= 70 
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-100' 
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}>
                              {compScore}% Match
                            </div>
                          </div>
                        </div>

                        {/* Bio */}
                        {roommate.bio ? (
                          <p className="text-xs text-slate-600 font-medium leading-relaxed italic bg-slate-50 p-3 rounded-2xl border border-slate-100">
                            "{roommate.bio}"
                          </p>
                        ) : (
                          <div className="h-6"></div>
                        )}

                        {/* Preferences Details */}
                        <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-600 pt-1">
                          <div className="flex items-center space-x-1.5 bg-slate-50/50 p-2 rounded-xl border border-slate-100">
                            <DollarSign className="h-3.5 w-3.5 text-primary-500" />
                            <span>₹{roommate.budget}/mo</span>
                          </div>
                          <div className="flex items-center space-x-1.5 bg-slate-50/50 p-2 rounded-xl border border-slate-100">
                            <Smile className="h-3.5 w-3.5 text-primary-500" />
                            <span>{roommate.cleanliness}</span>
                          </div>
                          <div className="flex items-center space-x-1.5 bg-slate-50/50 p-2 rounded-xl border border-slate-100">
                            <BookOpen className="h-3.5 w-3.5 text-primary-500" />
                            <span>{roommate.foodPreference} Diet</span>
                          </div>
                          <div className="flex items-center space-x-1.5 bg-slate-50/50 p-2 rounded-xl border border-slate-100">
                            <Cigarette className="h-3.5 w-3.5 text-primary-500" />
                            <span>{roommate.smoking === 'Smoker' ? 'Smokes' : 'No Smoking'}</span>
                          </div>
                        </div>

                        {/* Additional schedule preferences */}
                        <div className="flex space-x-4 text-[10px] font-bold text-slate-400 uppercase pt-2">
                          <span className="flex items-center space-x-1">
                            <Clock className="h-3 w-3 text-slate-400" />
                            <span>Sleep: {roommate.sleepTime}</span>
                          </span>
                          <span>•</span>
                          <span>Study: {roommate.studyHabits}</span>
                        </div>
                      </div>

                      {/* CTA Buttons */}
                      <div className="border-t border-slate-100 pt-4 mt-6 flex gap-2">
                        <a 
                          href={`mailto:${roommate.email}?subject=StayMate%20Roommate%20Inquiry`}
                          className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-primary-50 flex items-center justify-center space-x-1.5"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>Contact Peer</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Preferences Setup Modal */}
      {showPrefModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            <button 
              onClick={() => setShowPrefModal(false)}
              className="absolute right-6 top-6 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center space-x-2.5 mb-6">
              <div className="p-2.5 bg-primary-50 text-primary-600 rounded-xl">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Roommate Profile Setup</h3>
                <p className="text-slate-500 font-semibold text-xs mt-0.5">Let peers know your lifestyle and habits</p>
              </div>
            </div>

            {prefError && (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold rounded-2xl mb-4">
                {prefError}
              </div>
            )}

            <form onSubmit={handleSavePreferences} className="space-y-4">
              
              {/* Bio */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Self Bio / Description
                </label>
                <textarea
                  rows={2}
                  value={prefFormData.bio}
                  onChange={(e) => setPrefFormData({ ...prefFormData, bio: e.target.value })}
                  placeholder="Tell peers about yourself, your hobbies, or what kind of flatmate you're looking for..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Budget */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Monthly Budget (₹)
                  </label>
                  <input
                    type="number"
                    value={prefFormData.budget}
                    onChange={(e) => setPrefFormData({ ...prefFormData, budget: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-semibold"
                  />
                </div>

                {/* Food Preference */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Food preference
                  </label>
                  <select
                    value={prefFormData.foodPreference}
                    onChange={(e) => setPrefFormData({ ...prefFormData, foodPreference: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                  >
                    <option value="Any">Any Food Choice</option>
                    <option value="Veg">Vegetarian</option>
                    <option value="Non-Veg">Non-Vegetarian</option>
                  </select>
                </div>

                {/* Cleanliness */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Cleanliness Level
                  </label>
                  <select
                    value={prefFormData.cleanliness}
                    onChange={(e) => setPrefFormData({ ...prefFormData, cleanliness: e.target.value as any })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                  >
                    <option value="Clean Freak">Clean Freak (Very Clean)</option>
                    <option value="Moderate">Moderate (Standard)</option>
                    <option value="Messy">Messy (Chill/Casual)</option>
                  </select>
                </div>

                {/* Smoking */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Smoking Habits
                  </label>
                  <select
                    value={prefFormData.smoking}
                    onChange={(e) => setPrefFormData({ ...prefFormData, smoking: e.target.value as any })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                  >
                    <option value="Non-Smoker">Non-Smoker</option>
                    <option value="Smoker">Smoker</option>
                  </select>
                </div>

                {/* Drinking */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Drinking Habits
                  </label>
                  <select
                    value={prefFormData.drinking}
                    onChange={(e) => setPrefFormData({ ...prefFormData, drinking: e.target.value as any })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                  >
                    <option value="Non-Drinker">Non-Drinker</option>
                    <option value="Occasional">Occasional Drinker</option>
                    <option value="Regular">Regular Drinker</option>
                  </select>
                </div>

                {/* Sleep Time */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Typical Bed Time
                  </label>
                  <select
                    value={prefFormData.sleepTime}
                    onChange={(e) => setPrefFormData({ ...prefFormData, sleepTime: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                  >
                    <option value="9:00 PM">9:00 PM</option>
                    <option value="10:00 PM">10:00 PM</option>
                    <option value="11:00 PM">11:00 PM</option>
                    <option value="12:00 AM">12:00 AM (Midnight)</option>
                    <option value="1:00 AM">1:00 AM</option>
                    <option value="2:00 AM+">2:00 AM or later</option>
                  </select>
                </div>

                {/* Wake Time */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Typical Wake Up Time
                  </label>
                  <select
                    value={prefFormData.wakeTime}
                    onChange={(e) => setPrefFormData({ ...prefFormData, wakeTime: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                  >
                    <option value="5:00 AM">5:00 AM</option>
                    <option value="6:00 AM">6:00 AM</option>
                    <option value="7:00 AM">7:00 AM</option>
                    <option value="8:00 AM">8:00 AM</option>
                    <option value="9:00 AM">9:00 AM</option>
                    <option value="10:00 AM+">10:00 AM or later</option>
                  </select>
                </div>

                {/* Study Habits */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Study Vibe
                  </label>
                  <select
                    value={prefFormData.studyHabits}
                    onChange={(e) => setPrefFormData({ ...prefFormData, studyHabits: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition cursor-pointer"
                  >
                    <option value="Quiet Library">Quiet Library Silence</option>
                    <option value="With Music">Listening to Music</option>
                    <option value="Group Study">Interactive Group Sessions</option>
                    <option value="Late Night">Late Night Grinding</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowPrefModal(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingPref}
                  className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-primary-100 cursor-pointer disabled:opacity-50"
                >
                  {updatingPref ? 'Saving...' : 'Save Preferences'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
