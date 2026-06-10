import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, ShieldCheck, HeartHandshake, Compass, BookOpen, ArrowRight, Star } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pg' | 'roommate'>('pg');
  const [searchLocation, setSearchLocation] = useState('');
  const [budget, setBudget] = useState('5000');
  const [sharing, setSharing] = useState('Double');
  const [gender, setGender] = useState('Any');

  const features = [
    {
      title: 'Verified Student Profiles',
      description: 'Connect securely. All users verify their college registration to keep the environment safe and reliable.',
      icon: ShieldCheck,
      color: 'text-emerald-500 bg-emerald-50 border-emerald-100',
      link: '/register',
    },
    {
      title: 'Smart PG Listings',
      description: 'Filter search by single/double sharing, AC, food inclusion, rules, and proximity to your campus.',
      icon: Compass,
      color: 'text-primary-500 bg-primary-50 border-primary-100',
      link: '/listings',
    },
    {
      title: 'Roommate Compatibility',
      description: 'Match with peers based on habits: sleep schedule, food choices, clean habits, and field of study.',
      icon: HeartHandshake,
      color: 'text-indigo-500 bg-indigo-50 border-indigo-100',
      link: '/roommates',
    },
    {
      title: 'Student Marketplace',
      description: 'Buy or sell books, electronics, study materials, or furniture locally from graduating students.',
      icon: BookOpen,
      color: 'text-amber-500 bg-amber-50 border-amber-100',
      link: '/marketplace',
    },
  ];

  const pgStats = [
    { label: 'Verified PGs', value: '1,200+' },
    { label: 'Happy Students', value: '8,500+' },
    { label: 'Top Colleges', value: '45+' },
    { label: 'Roommate Matches', value: '3,100+' },
  ];

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      {/* Hero Section */}
      <header className="relative bg-gradient-to-br from-slate-50 via-primary-50/20 to-indigo-50/30 pt-16 pb-24 md:pt-24 md:pb-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Slogan & Hero Copy */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center space-x-2 bg-primary-50 border border-primary-100 px-3 py-1.5 rounded-full text-xs font-semibold text-primary-700">
              <span className="flex h-2 w-2 rounded-full bg-primary-500 animate-ping"></span>
              <span>Exclusive Student Network</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Find Your Perfect{' '}
              <span className="bg-gradient-to-r from-primary-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                PG and Roommate.
              </span>
            </h1>
            
            <p className="text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 font-medium">
              Join thousands of college students making hostel search simple. Filter by amenities, matching lifestyle habits, and college location in seconds.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 px-8 py-3.5 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl font-bold transition shadow-lg shadow-primary-200 hover:shadow-xl hover:shadow-primary-300 hover:-translate-y-0.5"
              >
                <span>Get Started Now</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/listings"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-2xl font-bold transition hover:shadow-md hover:-translate-y-0.5"
              >
                <span>Explore PG Directory</span>
              </Link>
            </div>
          </div>

          {/* Hero Form / Visual Graphic */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/70 p-6 sm:p-8 relative">
              {/* Abs Decorator */}
              <div className="absolute -top-6 -right-6 h-12 w-12 bg-amber-400/20 rounded-full blur-xl"></div>
              <div className="absolute -bottom-6 -left-6 h-16 w-16 bg-primary-400/20 rounded-full blur-2xl"></div>

              {/* Form Tabs */}
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl mb-6">
                <button
                  onClick={() => setActiveTab('pg')}
                  className={`py-2 text-sm font-bold rounded-lg transition-all ${
                    activeTab === 'pg'
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Find PG Stays
                </button>
                <button
                  onClick={() => setActiveTab('roommate')}
                  className={`py-2 text-sm font-bold rounded-lg transition-all ${
                    activeTab === 'roommate'
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Find Roommates
                </button>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    College / Area
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="e.g., Delhi University, IIT, Christ University"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {activeTab === 'pg' ? 'Max Monthly Budget' : 'Preferred Budget Limit'}
                    </label>
                    <span className="text-sm font-bold text-primary-600">₹{budget}/mo</span>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type="range"
                      min="3000"
                      max="25000"
                      step="500"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary-600"
                    />
                  </div>
                </div>

                {activeTab === 'pg' ? (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Sharing Preference
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Single', 'Double', 'Triple'].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSharing(opt)}
                          className={`py-2.5 border text-xs font-bold rounded-xl transition ${
                            sharing === opt
                              ? 'bg-primary-600 border-primary-600 text-white shadow font-extrabold'
                              : 'border-slate-200 hover:border-primary-400 hover:bg-primary-50/20 text-slate-700'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Roommate Gender
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Male', 'Female', 'Any'].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setGender(opt)}
                          className={`py-2.5 border text-xs font-bold rounded-xl transition ${
                            gender === opt
                              ? 'bg-primary-600 border-primary-600 text-white shadow font-extrabold'
                              : 'border-slate-200 hover:border-primary-400 hover:bg-primary-50/20 text-slate-700'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    if (activeTab === 'pg') {
                      navigate(`/listings?search=${encodeURIComponent(searchLocation)}&budget=${budget}&sharing=${sharing}`);
                    } else {
                      navigate(`/roommates?search=${encodeURIComponent(searchLocation)}&budget=${budget}&gender=${gender}`);
                    }
                  }}
                  className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-primary-200 hover:shadow-xl hover:shadow-primary-300 transition-all cursor-pointer mt-4"
                >
                  <Search className="h-5 w-5" />
                  <span>Search Match</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      <section className="bg-white border-y border-slate-100 py-10 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {pgStats.map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-3xl md:text-4xl font-extrabold text-slate-900 bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="text-sm font-semibold text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
            Engineered Specifically for College Students
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto text-base font-medium">
            Finding a flatmate or rental home away from campus shouldn't be stressful. We built StayMate to eliminate all friction.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-12">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 text-left flex flex-col justify-between group"
                >
                  <div>
                    <div className={`h-12 w-12 flex items-center justify-center rounded-xl border ${feature.color} mb-4 transition-transform group-hover:scale-105`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed">{feature.description}</p>
                  </div>
                  <div 
                    onClick={() => navigate(feature.link)}
                    className="pt-4 mt-4 border-t border-slate-50 flex items-center text-xs font-bold text-primary-600 hover:text-primary-700 cursor-pointer"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="h-3.5 w-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center space-y-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
              Loved by Students Nationwide
            </h2>
            <p className="text-slate-600 mt-2 font-medium">
              See how StayMate helped other students find their perfect home away from home.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                text: "StayMate made matching with a roommate incredibly easy! I found a final-year CS major who shares the exact same study hours as me.",
                name: "Aarav Sharma",
                college: "IIT Bombay",
                rating: 5,
                img: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120"
              },
              {
                text: "Finding a PG near campus with reliable WiFi and breakfast included used to take weeks. With StayMate, I booked one in 3 days.",
                name: "Ananya Iyer",
                college: "Delhi University",
                rating: 5,
                img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120"
              },
              {
                text: "The student marketplace helper is a lifesaver. I bought a study desk and a bicycle from a senior who was moving out.",
                name: "Rohan Das",
                college: "Christ University",
                rating: 5,
                img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120"
              }
            ].map((test, index) => (
              <div key={index} className="bg-slate-50 p-8 rounded-2xl border border-slate-100 flex flex-col justify-between text-left relative">
                <div className="absolute top-6 right-8 text-primary-500/20 text-6xl font-serif select-none">“</div>
                <div>
                  <div className="flex space-x-1 mb-4">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-600 font-medium italic relative z-10 leading-relaxed">
                    "{test.text}"
                  </p>
                </div>
                <div className="flex items-center space-x-3 mt-6 pt-4 border-t border-slate-200/50">
                  <img src={test.img} alt={test.name} className="h-10 w-10 rounded-full object-cover" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{test.name}</h4>
                    <p className="text-xs font-semibold text-slate-500">{test.college}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="bg-gradient-to-br from-primary-600 to-indigo-700 py-16 text-center text-white px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            Ready to Find Your StayMate?
          </h2>
          <p className="text-primary-100 text-base md:text-lg max-w-lg mx-auto font-medium">
            Sign up today using your college email address and start exploring verified PGs and roommate listings!
          </p>
          <div className="pt-4">
            <Link
              to="/register"
              className="inline-flex items-center space-x-2 bg-white hover:bg-slate-50 text-primary-700 font-bold px-8 py-4 rounded-2xl shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <span>Create Free Student Profile</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
