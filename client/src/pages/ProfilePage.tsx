import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, School, GraduationCap, Calendar, Mail, Edit3, Save, Loader2, Sparkles, LogOut, Check, AlertCircle } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    college: user?.college || '',
    course: user?.course || '',
    year: user?.year || '1st Year',
  });

  if (!user) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!formData.name || !formData.college || !formData.course || !formData.year) {
      setError('All fields are required.');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        name: formData.name,
        college: formData.college,
        course: formData.course,
        year: formData.year,
      });
      setIsEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Toast Notification */}
      {success && (
        <div className="fixed bottom-5 right-5 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center space-x-2 animate-bounce z-50">
          <Check className="h-5 w-5" />
          <span className="text-sm font-bold">Profile updated successfully!</span>
        </div>
      )}

      {/* Profile Container Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Card: Summary & Avatar */}
        <div className="lg:col-span-4 bg-white border border-slate-100 rounded-3xl p-6 text-center shadow-lg shadow-slate-100/50 h-fit">
          <div className="relative inline-block">
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-32 w-32 rounded-full object-cover mx-auto ring-4 ring-primary-100 shadow-md"
            />
            <div className="absolute bottom-0 right-0 bg-primary-600 text-white p-2 rounded-full shadow-lg border-2 border-white flex items-center justify-center">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900 mt-4 leading-tight">{user.name}</h2>
          <div className="inline-flex items-center bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-xs font-bold mt-2">
            Verified Student
          </div>

          <div className="border-t border-slate-100 my-6 pt-6 space-y-4">
            <div className="flex items-center justify-between text-sm text-slate-500 font-semibold">
              <span>Account Type</span>
              <span className="text-slate-800">Student</span>
            </div>
            <div className="flex items-center justify-between text-sm text-slate-500 font-semibold">
              <span>Member Since</span>
              <span className="text-slate-800">June 2026</span>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full py-3 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-2xl flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Right Card: Detailed Info / Form */}
        <div className="lg:col-span-8 bg-white border border-slate-100 rounded-3xl p-8 shadow-lg shadow-slate-100/50">
          <div className="flex justify-between items-center pb-6 border-b border-slate-100 mb-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">Personal Dashboard</h3>
              <p className="text-slate-500 text-sm font-semibold">Manage your profile details and preferences</p>
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center space-x-1 px-4 py-2 border border-slate-200 hover:border-primary-400 hover:bg-primary-50/20 rounded-xl text-sm font-bold text-slate-700 hover:text-primary-700 transition"
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>

          {error && (
            <div className="flex items-center space-x-2.5 p-4 bg-rose-50 border border-rose-100 text-rose-700 text-sm font-semibold rounded-2xl mb-6">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                    <input
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    College / University
                  </label>
                  <div className="relative">
                    <School className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                    <input
                      name="college"
                      type="text"
                      required
                      value={formData.college}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Course / Degree
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                    <input
                      name="course"
                      type="text"
                      required
                      value={formData.course}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Academic Year
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                    <select
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition appearance-none cursor-pointer"
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                      <option value="5th Year+">5th Year+</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      name: user.name || '',
                      college: user.college || '',
                      course: user.course || '',
                      year: user.year || '1st Year',
                    });
                  }}
                  className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-sm transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl text-sm flex items-center space-x-2 transition cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Display fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</span>
                  <div className="flex items-center space-x-2.5 text-slate-800 font-semibold">
                    <User className="h-4.5 w-4.5 text-primary-500" />
                    <span>{user.name}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</span>
                  <div className="flex items-center space-x-2.5 text-slate-800 font-semibold">
                    <Mail className="h-4.5 w-4.5 text-primary-500" />
                    <span>{user.email}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">College</span>
                  <div className="flex items-center space-x-2.5 text-slate-800 font-semibold">
                    <School className="h-4.5 w-4.5 text-primary-500" />
                    <span>{user.college}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course / Program</span>
                  <div className="flex items-center space-x-2.5 text-slate-800 font-semibold">
                    <GraduationCap className="h-4.5 w-4.5 text-primary-500" />
                    <span>{user.course}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Academic Year</span>
                  <div className="flex items-center space-x-2.5 text-slate-800 font-semibold">
                    <Calendar className="h-4.5 w-4.5 text-primary-500" />
                    <span>{user.year}</span>
                  </div>
                </div>
              </div>

              {/* Extra sections for high premium feel */}
              <div className="pt-4 space-y-4">
                <h4 className="text-md font-bold text-slate-900">Your Activity & Preferences</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 border border-dashed border-slate-200 hover:border-primary-400 rounded-2xl transition cursor-pointer flex flex-col justify-between">
                    <div>
                      <div className="text-sm font-bold text-slate-800 mb-1">Roommate Compatibility Quiz</div>
                      <div className="text-xs text-slate-500">Answer roommate matching questions about sleep, guests, and cleanliness.</div>
                    </div>
                    <button 
                      onClick={() => navigate('/roommates')}
                      className="text-left text-xs font-bold text-primary-600 hover:text-primary-700 mt-4"
                    >
                      Take Quiz →
                    </button>
                  </div>
                  <div className="p-4 border border-dashed border-slate-200 hover:border-primary-400 rounded-2xl transition cursor-pointer flex flex-col justify-between">
                    <div>
                      <div className="text-sm font-bold text-slate-800 mb-1">PG Bookings & Leads</div>
                      <div className="text-xs text-slate-500">Track properties you have shown interest in, or landlords who have contacted you.</div>
                    </div>
                    <button 
                      onClick={() => navigate('/dashboard')}
                      className="text-left text-xs font-bold text-primary-600 hover:text-primary-700 mt-4"
                    >
                      View Bookings →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
