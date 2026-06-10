import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config';
import {
  MapPin, Star, Heart, Search, Filter, X, ChevronLeft, ChevronRight,
  Wifi, Wind, Utensils, ShieldCheck, Activity, Phone, Mail,
  MessageSquare, Check, Sparkles, AlertCircle
} from 'lucide-react';

export interface Review {
  _id?: string;
  author: string;
  avatar: string;
  rating: number;
  date: string;
  comment: string;
}

export interface PG {
  _id: string;
  name: string;
  location: string;
  city: string;
  rent: number;
  gender: 'Boys' | 'Girls' | 'Unisex';
  sharing: string;
  rating: number;
  photos: string[];
  description: string;
  rules: string[];
  deposit: number;
  noticePeriod: string;
  facilities: {
    ac: boolean;
    wifi: boolean;
    food: boolean;
    cctv: boolean;
    laundry: boolean;
    powerBackup: boolean;
    gym: boolean;
    cleaning: boolean;
  };
  reviews: Review[];
  owner: {
    name: string;
    phone: string;
    email: string;
  };
  viewsCount?: number;
  savesCount?: number;
  reportsCount?: number;
  isVerified?: boolean;
  safetyScore?: number;
}

export const PGListingsPage: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [maxRent, setMaxRent] = useState(16000);
  const [genderFilter, setGenderFilter] = useState<'All' | 'Boys' | 'Girls' | 'Unisex'>('All');
  const [acFilter, setAcFilter] = useState(false);
  const [wifiFilter, setWifiFilter] = useState(false);
  const [foodFilter, setFoodFilter] = useState(false);

  // PG Listings State
  const [pgsList, setPGsList] = useState<PG[]>([]);
  const [loadingPGs, setLoadingPGs] = useState(true);

  // Carousel photo indices for each PG (indexed by PG ID)
  const [carouselIndices, setCarouselIndices] = useState<Record<string, number>>({});

  // Saved PGs list state
  const [savedPGIds, setSavedPGIds] = useState<string[]>([]);

  // Selected PG for Details Modal
  const [selectedPG, setSelectedPG] = useState<PG | null>(null);

  // Owner Contact Message State
  const [contactMessage, setContactMessage] = useState('');
  const [messageSent, setMessageSent] = useState(false);
  const [sendingEnquiry, setSendingEnquiry] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);

  // Active detail modal main picture index
  const [activeDetailPhotoIndex, setActiveDetailPhotoIndex] = useState(0);

  // Fetch PGs from API
  const fetchPGs = async () => {
    setLoadingPGs(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (maxRent) params.append('maxRent', maxRent.toString());
      if (genderFilter !== 'All') params.append('gender', genderFilter);
      if (acFilter) params.append('ac', 'true');
      if (wifiFilter) params.append('wifi', 'true');
      if (foodFilter) params.append('food', 'true');

      const res = await fetch(`${API_URL}/pgs?${params.toString()}`);
      const resData = await res.json();
      if (resData.success) {
        setPGsList(resData.data);
      }
    } catch (error) {
      console.error('Failed to fetch PGs:', error);
    } finally {
      setLoadingPGs(false);
    }
  };

  // Trigger search and filters
  useEffect(() => {
    fetchPGs();
  }, [searchTerm, maxRent, genderFilter, acFilter, wifiFilter, foodFilter]);

  // Load Saved PG IDs for logged in user
  useEffect(() => {
    const fetchSavedPGIds = async () => {
      if (user && token) {
        try {
          const res = await fetch(`${API_URL}/pgs/saved`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
          const resData = await res.json();
          if (resData.success) {
            setSavedPGIds(resData.data.map((pg: any) => pg._id));
          }
        } catch (error) {
          console.error('Failed to fetch saved PG ids:', error);
        }
      } else {
        setSavedPGIds([]);
      }
    };

    fetchSavedPGIds();
  }, [user, token]);

  // Handle Save / Bookmark PG
  const handleSaveToggle = async (e: React.MouseEvent, pgId: string) => {
    e.stopPropagation();
    if (!user || !token) {
      alert('Please log in to save and track PG accommodations!');
      navigate('/login', { state: { from: '/listings' } });
      return;
    }

    try {
      const res = await fetch(`${API_URL}/pgs/${pgId}/save`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const resData = await res.json();
      if (resData.success) {
        setSavedPGIds(resData.data);
      }
    } catch (error) {
      console.error('Failed to toggle save PG:', error);
    }
  };

  // Carousel control in listings card
  const handleNextPhoto = (e: React.MouseEvent, pg: PG) => {
    e.stopPropagation();
    const currentIndex = carouselIndices[pg._id] || 0;
    const nextIndex = (currentIndex + 1) % pg.photos.length;
    setCarouselIndices({ ...carouselIndices, [pg._id]: nextIndex });
  };

  const handlePrevPhoto = (e: React.MouseEvent, pg: PG) => {
    e.stopPropagation();
    const currentIndex = carouselIndices[pg._id] || 0;
    const prevIndex = (currentIndex - 1 + pg.photos.length) % pg.photos.length;
    setCarouselIndices({ ...carouselIndices, [pg._id]: prevIndex });
  };

  // Handle owner message submit
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMessage.trim() || !selectedPG || !token) return;
    
    setSendingEnquiry(true);
    setEnquiryError(null);
    try {
      const res = await fetch(`${API_URL}/pgs/${selectedPG._id}/enquire`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: contactMessage })
      });
      const resData = await res.json();
      if (resData.success) {
        setMessageSent(true);
        setContactMessage('');
        setTimeout(() => {
          setMessageSent(false);
        }, 5000);
      } else {
        setEnquiryError(resData.message || 'Failed to send enquiry.');
      }
    } catch (err) {
      console.error(err);
      setEnquiryError('Network error. Please verify database connection.');
    } finally {
      setSendingEnquiry(false);
    }
  };

  // Handle Report PG
  const handleReportPG = async () => {
    if (!selectedPG) return;
    
    if (!user || !token) {
      alert('Please log in to submit a report for this PG stay.');
      navigate('/login', { state: { from: '/listings' } });
      return;
    }

    const confirmReport = window.confirm(
      `Are you sure you want to report "${selectedPG.name}"? Only submit reports for incorrect locations, photos, facilities, or safety issues.`
    );
    if (!confirmReport) return;

    try {
      const res = await fetch(`${API_URL}/pgs/${selectedPG._id}/report`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const resData = await res.json();
      if (resData.success) {
        alert('Thank you for reporting. Our safety team will audit this PG stay listing.');
        
        // Update local state for selectedPG
        const updatedPG = {
          ...selectedPG,
          reportsCount: resData.reportsCount,
          safetyScore: resData.safetyScore,
        };
        setSelectedPG(updatedPG);

        // Also update in pgsList so the search results reflect it immediately
        setPGsList((prevList) =>
          prevList.map((item) => (item._id === selectedPG._id ? updatedPG : item))
        );
      } else {
        alert(resData.message || 'Failed to submit report. Please try again.');
      }
    } catch (error) {
      console.error('Failed to report PG:', error);
      alert('Network error while submitting report. Please try again.');
    }
  };

  const openDetailsModal = (pg: PG) => {
    setSelectedPG(pg);
    setActiveDetailPhotoIndex(0);
    setMessageSent(false);
    setContactMessage('');
    
    // Auto-fetch fresh details (which triggers backend viewsCount increment)
    const fetchFreshDetails = async () => {
      try {
        const res = await fetch(`${API_URL}/pgs/${pg._id}`);
        const resData = await res.json();
        if (resData.success) {
          setSelectedPG(resData.data);
          setPGsList((prevList) =>
            prevList.map((item) => (item._id === pg._id ? resData.data : item))
          );
        }
      } catch (err) {
        console.error('Error fetching details / auto-incrementing view:', err);
      }
    };
    fetchFreshDetails();
  };

  const closeDetailsModal = () => {
    setSelectedPG(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Page Header */}
      <div className="text-center md:text-left pb-6 border-b border-slate-100 mb-8 space-y-2">
        <div className="inline-flex items-center space-x-2 bg-primary-50 px-3 py-1 rounded-full text-xs font-bold text-primary-700">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Verified Accommodations</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">PG Accommodations</h1>
        <p className="text-slate-500 font-semibold text-sm max-w-2xl">
          Browse, filter, and lock in the best verified Paying Guest (PG) stays tailored for students.
        </p>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* ====== SIDEBAR FILTER PANEL ====== */}
        <div className="lg:col-span-1 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm h-fit space-y-6 sticky top-20">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-slate-900 flex items-center space-x-2">
              <Filter className="h-4.5 w-4.5 text-primary-600" />
              <span>Filters</span>
            </h3>
            {(searchTerm || maxRent !== 16000 || genderFilter !== 'All' || acFilter || wifiFilter || foodFilter) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setMaxRent(16000);
                  setGenderFilter('All');
                  setAcFilter(false);
                  setWifiFilter(false);
                  setFoodFilter(false);
                }}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 transition"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Search Box */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Search</label>
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="PG name or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
              />
            </div>
          </div>

          {/* Rent Range Slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Max Monthly Rent</label>
              <span className="text-sm font-extrabold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-lg border border-primary-100">
                ₹{maxRent.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min="5000"
              max="16000"
              step="500"
              value={maxRent}
              onChange={(e) => setMaxRent(Number(e.target.value))}
              className="w-full accent-primary-600 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-bold">
              <span>₹5k</span>
              <span>₹10k</span>
              <span>₹16k+</span>
            </div>
          </div>

          {/* Gender Filter Buttons */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gender Preference</label>
            <div className="grid grid-cols-2 gap-2">
              {(['All', 'Boys', 'Girls', 'Unisex'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setGenderFilter(g)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                    genderFilter === g
                      ? 'bg-primary-600 border-primary-600 text-white shadow-sm shadow-primary-200'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Amenities Switches */}
          <div className="space-y-3 pt-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Amenities</label>
            
            {/* WiFi Toggle */}
            <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition">
              <div className="flex items-center space-x-2.5">
                <div className="p-1.5 bg-sky-100 text-sky-600 rounded-lg">
                  <Wifi className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold text-slate-700">WiFi Included</span>
              </div>
              <input
                type="checkbox"
                checked={wifiFilter}
                onChange={(e) => setWifiFilter(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500 accent-primary-600"
              />
            </label>

            {/* AC Toggle */}
            <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition">
              <div className="flex items-center space-x-2.5">
                <div className="p-1.5 bg-violet-100 text-violet-600 rounded-lg">
                  <Wind className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold text-slate-700">Air Conditioner (AC)</span>
              </div>
              <input
                type="checkbox"
                checked={acFilter}
                onChange={(e) => setAcFilter(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500 accent-primary-600"
              />
            </label>

            {/* Meals Toggle */}
            <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition">
              <div className="flex items-center space-x-2.5">
                <div className="p-1.5 bg-amber-100 text-amber-600 rounded-lg">
                  <Utensils className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold text-slate-700">Meals Included (Food)</span>
              </div>
              <input
                type="checkbox"
                checked={foodFilter}
                onChange={(e) => setFoodFilter(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500 accent-primary-600"
              />
            </label>
          </div>
        </div>

        {/* ====== LISTINGS GRID ====== */}
        <div className="lg:col-span-3 space-y-6">
          
          <div className="flex items-center justify-between text-sm text-slate-500 font-semibold px-1">
            <span>Showing <strong className="text-slate-800">{pgsList.length}</strong> verified properties</span>
          </div>

          {loadingPGs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm space-y-4 pb-6 animate-pulse">
                  <div className="h-52 bg-slate-100 w-full" />
                  <div className="px-6 space-y-2">
                    <div className="h-3.5 bg-slate-100 w-1/4 rounded" />
                    <div className="h-5 bg-slate-200 w-3/4 rounded" />
                    <div className="h-4 bg-slate-100 w-full rounded" />
                  </div>
                  <div className="px-6 pt-4 border-t border-slate-50 flex justify-between items-center">
                    <div className="h-6 bg-slate-200 w-20 rounded" />
                    <div className="h-8 bg-slate-300 w-24 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : pgsList.length === 0 ? (
            <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center space-y-4 shadow-sm">
              <div className="inline-flex p-4 bg-slate-50 rounded-full text-slate-400">
                <AlertCircle className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">No PG Accommodations Found</h3>
              <p className="text-sm text-slate-500 font-medium max-w-md mx-auto">
                We couldn't find any listings matching your current filter choices. Try clearing some filters or loosening your budget slider.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setMaxRent(16000);
                  setGenderFilter('All');
                  setAcFilter(false);
                  setWifiFilter(false);
                  setFoodFilter(false);
                }}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold transition hover:bg-slate-800"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pgsList.map((pg) => {
                const activePhotoIndex = carouselIndices[pg._id] || 0;
                const isSaved = savedPGIds.includes(pg._id);

                return (
                  <div
                    key={pg._id}
                    onClick={() => openDetailsModal(pg)}
                    className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5 group flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      {/* Image Slider Wrapper */}
                      <div className="relative h-52 overflow-hidden bg-slate-100">
                        <img
                          src={pg.photos[activePhotoIndex]}
                          alt={pg.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>

                        {/* Image Slide controls */}
                        {pg.photos.length > 1 && (
                          <>
                            <button
                              onClick={(e) => handlePrevPhoto(e, pg)}
                              className="absolute left-3 top-1/2 -translate-y-1/2 p-1 bg-white/90 backdrop-blur-sm hover:bg-white rounded-full text-slate-700 shadow-sm transition opacity-0 group-hover:opacity-100"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => handleNextPhoto(e, pg)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 bg-white/90 backdrop-blur-sm hover:bg-white rounded-full text-slate-700 shadow-sm transition opacity-0 group-hover:opacity-100"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                            {/* Dot Indicators */}
                            <div className="absolute bottom-3 right-3 flex space-x-1">
                              {pg.photos.map((_, i) => (
                                <div
                                  key={i}
                                  className={`h-1.5 w-1.5 rounded-full transition-all ${
                                    activePhotoIndex === i ? 'bg-white w-3' : 'bg-white/50'
                                  }`}
                                />
                              ))}
                            </div>
                          </>
                        )}

                        {/* Badges on top */}
                        <div className="absolute top-4 left-4 flex flex-col space-y-1.5">
                          {/* Gender preference */}
                          <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-sm border ${
                            pg.gender === 'Boys'
                              ? 'bg-blue-500 border-blue-600 text-white'
                              : pg.gender === 'Girls'
                              ? 'bg-rose-500 border-rose-600 text-white'
                              : 'bg-violet-600 border-violet-700 text-white'
                          }`}>
                            {pg.gender} Only
                          </span>
                          {/* Verification badge */}
                          {pg.isVerified && (
                            <span className="inline-flex items-center space-x-1 text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-sm border bg-emerald-600 border-emerald-700 text-white w-fit">
                              <ShieldCheck className="h-3 w-3 fill-emerald-600/10 text-white" />
                              <span>Verified</span>
                            </span>
                          )}
                        </div>

                        {/* Rating Badge */}
                        <div className="absolute top-4 right-14 bg-white/90 backdrop-blur-md px-2.5 py-0.5 rounded-full text-xs font-bold text-slate-800 flex items-center space-x-1 shadow-sm">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span>{pg.rating}</span>
                        </div>

                        {/* Save PG Button */}
                        <button
                          onClick={(e) => handleSaveToggle(e, pg._id)}
                          className={`absolute top-3 right-3 p-2 bg-white/95 hover:bg-white rounded-full transition-all duration-300 shadow-md ${
                            isSaved ? 'text-rose-500 scale-110' : 'text-slate-400 hover:text-rose-500'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${isSaved ? 'fill-rose-500' : ''}`} />
                        </button>
                      </div>

                      {/* Content Card Body */}
                      <div className="p-6 space-y-4">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-primary-600 uppercase tracking-wider bg-primary-50 px-2 py-0.5 rounded">
                              {pg.sharing}
                            </span>
                            {pg.safetyScore !== undefined && (
                              <div className="flex items-center space-x-1" title={`Safety Score: ${pg.safetyScore}%`}>
                                <div className={`w-2 h-2 rounded-full ${
                                  pg.safetyScore >= 85 ? 'bg-emerald-500' : pg.safetyScore >= 70 ? 'bg-amber-500' : 'bg-rose-500'
                                }`} />
                                <span className="text-[10px] font-bold text-slate-600">Safety: {pg.safetyScore}%</span>
                              </div>
                            )}
                            <span className="text-xs text-slate-400 font-semibold">{pg.city}</span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 mt-2 line-clamp-1 group-hover:text-primary-600 transition">
                            {pg.name}
                          </h3>
                          <div className="flex items-start space-x-1 text-slate-500 mt-1.5 text-xs font-semibold">
                            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{pg.location}</span>
                          </div>
                        </div>

                        {/* Quick Facilities Tags */}
                        <div className="flex items-center space-x-3 text-slate-400 pt-1 border-t border-slate-50">
                          {pg.facilities.wifi && (
                            <div className="flex items-center space-x-1 text-xs font-bold text-sky-600" title="WiFi Included">
                              <Wifi className="h-3.5 w-3.5" />
                              <span>WiFi</span>
                            </div>
                          )}
                          {pg.facilities.ac && (
                            <div className="flex items-center space-x-1 text-xs font-bold text-violet-600" title="AC Available">
                              <Wind className="h-3.5 w-3.5" />
                              <span>AC</span>
                            </div>
                          )}
                          {pg.facilities.food && (
                            <div className="flex items-center space-x-1 text-xs font-bold text-amber-600" title="Meals Included">
                              <Utensils className="h-3.5 w-3.5" />
                              <span>Meals</span>
                            </div>
                          )}
                          {pg.facilities.cleaning && (
                            <div className="flex items-center space-x-1 text-xs font-bold text-emerald-600" title="Cleaning Included">
                              <Activity className="h-3.5 w-3.5" />
                              <span>Cleaning</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Pricing Block */}
                    <div className="px-6 pb-6 pt-4 border-t border-slate-50 flex justify-between items-center bg-slate-50/20">
                      <div>
                        <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">Rent / Month</span>
                        <span className="text-xl font-extrabold text-slate-900">₹{pg.rent.toLocaleString()}</span>
                        <span className="text-xs font-semibold text-slate-400">/mo</span>
                      </div>
                      <button className="px-4.5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition shadow-sm hover:shadow shadow-primary-200">
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ====== DETAIL MODAL VIEW ====== */}
      {selectedPG && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-slate-900/40 backdrop-blur-sm animate-fade-in animate-duration-200">
          <div className="relative bg-white w-full max-w-5xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-100">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <span className="text-xs font-bold text-primary-700 bg-primary-50 px-2.5 py-1 rounded-full border border-primary-100">
                  {selectedPG.sharing}
                </span>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full text-white ${
                  selectedPG.gender === 'Boys'
                    ? 'bg-blue-500'
                    : selectedPG.gender === 'Girls'
                    ? 'bg-rose-500'
                    : 'bg-violet-600'
                }`}>
                  {selectedPG.gender} Only
                </span>
              </div>
              <button
                onClick={closeDetailsModal}
                className="p-1.5 border border-slate-100 hover:bg-slate-50 hover:border-slate-200 text-slate-400 hover:text-slate-600 rounded-xl transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content Scroll Area */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
              
              {/* Left Column (Photos, Description, Reviews) */}
              <div className="md:col-span-7 space-y-6">
                
                {/* Photo Gallery with Slider */}
                <div className="space-y-3">
                  <div className="relative h-64 md:h-80 bg-slate-100 rounded-2xl overflow-hidden shadow-sm">
                    <img
                      src={selectedPG.photos[activeDetailPhotoIndex]}
                      alt={selectedPG.name}
                      className="w-full h-full object-cover transition-all"
                    />
                    
                    {/* Carousel controls */}
                    {selectedPG.photos.length > 1 && (
                      <>
                        <button
                          onClick={() => {
                            setActiveDetailPhotoIndex((prev) => (prev - 1 + selectedPG.photos.length) % selectedPG.photos.length);
                          }}
                          className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-white/95 hover:bg-white rounded-full text-slate-700 shadow transition"
                        >
                          <ChevronLeft className="h-4.5 w-4.5" />
                        </button>
                        <button
                          onClick={() => {
                            setActiveDetailPhotoIndex((prev) => (prev + 1) % selectedPG.photos.length);
                          }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/95 hover:bg-white rounded-full text-slate-700 shadow transition"
                        >
                          <ChevronRight className="h-4.5 w-4.5" />
                        </button>
                      </>
                    )}
                  </div>
                  
                  {/* Thumbnail Row */}
                  <div className="flex space-x-2">
                    {selectedPG.photos.map((url, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveDetailPhotoIndex(i)}
                        className={`h-12 w-20 rounded-lg overflow-hidden border-2 transition ${
                          activeDetailPhotoIndex === i ? 'border-primary-500 scale-102 shadow-sm' : 'border-slate-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={url} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <h3 className="text-lg font-extrabold text-slate-900">About Property</h3>
                  <p className="text-slate-600 text-sm leading-relaxed font-semibold">
                    {selectedPG.description}
                  </p>
                </div>

                {/* Facilities / Amenities Checklist */}
                <div className="space-y-3">
                  <h3 className="text-lg font-extrabold text-slate-900">Amenities & Facilities</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {Object.entries(selectedPG.facilities).map(([key, value]) => {
                      const facilityNames: Record<string, string> = {
                        ac: 'Air Conditioning',
                        wifi: 'High-Speed Wi-Fi',
                        food: 'Home-Style Meals',
                        cctv: 'CCTV Security',
                        laundry: 'Laundry Facility',
                        powerBackup: 'Power Backup',
                        gym: 'Fitness Gym',
                        cleaning: 'Regular Cleaning'
                      };
                      return (
                        <div
                          key={key}
                          className={`flex items-center space-x-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                            value
                              ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                              : 'bg-slate-50 border-slate-100 text-slate-400'
                          }`}
                        >
                          {value ? (
                            <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          ) : (
                            <X className="h-4 w-4 text-slate-300 shrink-0" />
                          )}
                          <span>{facilityNames[key] || key}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Reviews Stream */}
                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <h3 className="text-lg font-extrabold text-slate-900">Reviews & Ratings</h3>
                    <div className="flex items-center space-x-1 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100 text-sm font-extrabold text-amber-700">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span>{selectedPG.rating} out of 5</span>
                    </div>
                  </div>
                  <div className="space-y-4 divide-y divide-slate-50">
                    {selectedPG.reviews && selectedPG.reviews.length > 0 ? (
                      selectedPG.reviews.map((rev, idx) => (
                        <div key={rev._id || idx} className="pt-4 first:pt-0 space-y-2">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center space-x-3">
                              <img src={rev.avatar} alt={rev.author} className="h-9 w-9 rounded-xl object-cover" />
                              <div>
                                <div className="text-sm font-bold text-slate-800">{rev.author}</div>
                                <div className="text-[10px] text-slate-400 font-semibold">{rev.date}</div>
                              </div>
                            </div>
                            <div className="flex space-x-0.5 bg-amber-50 px-2 py-0.5 rounded text-xs font-bold text-amber-600">
                              <span>★</span>
                              <span>{rev.rating}</span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed italic">{rev.comment}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 font-bold py-2 italic text-center">No student reviews written yet.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column (Rent Pricing, Rules, Contact Form) */}
              <div className="md:col-span-5 space-y-6">
                
                {/* PG Identity */}
                <div>
                  <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">{selectedPG.name}</h2>
                  <div className="flex items-start space-x-1 text-slate-500 mt-1.5 text-xs font-semibold">
                    <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{selectedPG.location}</span>
                  </div>
                </div>

                {/* Pricing Block */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Monthly Rent</span>
                    <div className="text-right">
                      <span className="text-2xl font-extrabold text-slate-900">₹{selectedPG.rent.toLocaleString()}</span>
                      <span className="text-xs font-semibold text-slate-400">/mo</span>
                    </div>
                  </div>
                  <div className="border-t border-slate-200/60 pt-3 space-y-2 text-xs font-bold text-slate-600">
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-400">Security Deposit</span>
                      <span className="text-slate-800">₹{selectedPG.deposit.toLocaleString()} (Refundable)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-400">Notice Period</span>
                      <span className="text-slate-800">{selectedPG.noticePeriod}</span>
                    </div>
                  </div>
                </div>

                {/* Safety & Trust Verification */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                      <ShieldCheck className="h-5 w-5 text-primary-600" />
                      <span>Safety & Trust</span>
                    </h3>
                    {selectedPG.isVerified ? (
                      <span className="inline-flex items-center space-x-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-md">
                        <Check className="h-3 w-3 text-emerald-600" />
                        <span>Verified PG</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 bg-slate-50 border border-slate-200 text-slate-500 rounded-md">
                        <span>Pending Verification</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-4">
                    {/* SVG Circular Safety Score Ring */}
                    <div className="relative w-12 h-12 shrink-0">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <circle
                          cx="18"
                          cy="18"
                          r="16"
                          className="text-slate-100"
                          strokeWidth="3.5"
                          stroke="currentColor"
                          fill="none"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="16"
                          className={
                            (selectedPG.safetyScore || 85) >= 85
                              ? 'text-emerald-500'
                              : (selectedPG.safetyScore || 85) >= 70
                              ? 'text-amber-500'
                              : 'text-rose-500'
                          }
                          strokeDasharray={`${selectedPG.safetyScore || 85} 100`}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xs font-extrabold text-slate-800">{selectedPG.safetyScore || 85}</span>
                        <span className="text-[6px] text-slate-400 font-bold uppercase">Score</span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="text-xs font-bold text-slate-700">
                        StayMate Safety Score: {
                          (selectedPG.safetyScore || 85) >= 85 ? 'Excellent' : (selectedPG.safetyScore || 85) >= 70 ? 'Moderate' : 'Needs Review'
                        }
                      </div>
                      <p className="text-[10px] text-slate-400 font-semibold leading-normal">
                        Calculated using verified status, user reviews, and safety reports.
                      </p>
                    </div>
                  </div>

                  {/* Score breakdown helper */}
                  <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-3 space-y-2 text-[10px] font-bold text-slate-500">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-400">Base Rating Factor</span>
                      <span className="text-slate-600">70 pts</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-400">Verification Status</span>
                      <span className={selectedPG.isVerified ? 'text-emerald-600' : 'text-slate-400'}>
                        {selectedPG.isVerified ? '+20 pts' : '0 pts'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-400">Reviews Quality</span>
                      <span className={selectedPG.rating >= 4.0 ? 'text-emerald-600' : 'text-slate-400'}>
                        {selectedPG.rating >= 4.5 ? '+10 pts' : selectedPG.rating >= 4.0 ? '+5 pts' : '0 pts'}
                      </span>
                    </div>
                    {selectedPG.reportsCount !== undefined && selectedPG.reportsCount > 0 && (
                      <div className="flex justify-between items-center border-t border-slate-100 pt-1.5 mt-1">
                        <span className="text-rose-500 font-bold">Unsafety Reports penalty</span>
                        <span className="text-rose-600 font-extrabold">-{selectedPG.reportsCount * 12} pts</span>
                      </div>
                    )}
                  </div>

                  {/* Report Property Button */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleReportPG}
                      className="w-full py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 hover:border-rose-300 text-rose-700 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-sm"
                    >
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>Report Listing Issue</span>
                    </button>
                  </div>
                </div>

                {/* PG Rules */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">House Rules</h3>
                  <ul className="space-y-2 text-xs font-semibold text-slate-600">
                    {selectedPG.rules.map((rule, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <span className="text-primary-500 mt-0.5">•</span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Contact Owner Widget */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
                  <h3 className="text-md font-extrabold text-slate-900 flex items-center space-x-2">
                    <ShieldCheck className="h-5 w-5 text-emerald-500" />
                    <span>Contact Verified Owner</span>
                  </h3>
                  
                  {/* Owner Avatar & Details */}
                  <div className="flex items-center space-x-3.5 pb-3 border-b border-slate-100">
                    <div className="h-10 w-10 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center font-bold text-indigo-700 text-sm">
                      {selectedPG.owner.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-800">{selectedPG.owner.name}</div>
                      <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Property Owner</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs font-bold text-slate-600">
                    <a
                      href={`tel:${selectedPG.owner.phone}`}
                      className="flex items-center space-x-3 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition"
                    >
                      <Phone className="h-4 w-4 text-slate-400" />
                      <span>{selectedPG.owner.phone}</span>
                    </a>
                    <a
                      href={`mailto:${selectedPG.owner.email}`}
                      className="flex items-center space-x-3 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition"
                    >
                      <Mail className="h-4 w-4 text-slate-400" />
                      <span className="truncate">{selectedPG.owner.email}</span>
                    </a>
                  </div>

                  {/* Quick message form */}
                  <form onSubmit={handleSendMessage} className="space-y-3 pt-2">
                    <textarea
                      placeholder={
                        user
                          ? `Hi ${selectedPG.owner.name}, I am interested in visiting this PG. Please let me know when we can schedule...`
                          : "Please log in to contact this owner directly."
                      }
                      disabled={!user || sendingEnquiry}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      rows={3}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    />

                    {enquiryError && (
                      <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold rounded-xl flex items-center space-x-2">
                        <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                        <span>{enquiryError}</span>
                      </div>
                    )}

                    {messageSent ? (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center space-x-1.5">
                        <Check className="h-4 w-4 text-emerald-600" />
                        <span>Message Sent to Owner!</span>
                      </div>
                    ) : (
                      <button
                        type="submit"
                        disabled={!user || !contactMessage.trim() || sendingEnquiry}
                        className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                      >
                        {sendingEnquiry ? (
                          <span>Sending...</span>
                        ) : (
                          <>
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>Send Booking Enquiry</span>
                          </>
                        )}
                      </button>
                    )}
                  </form>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}
    </div>
  );
};
