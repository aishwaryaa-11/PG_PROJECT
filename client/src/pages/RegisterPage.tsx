import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, School, GraduationCap, Calendar, Loader2, Sparkles, AlertCircle } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    college: '',
    course: '',
    year: '1st Year',
    adminPasscode: '',
  });

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in, redirect
  React.useEffect(() => {
    if (user) {
      const target = user.role === 'admin' ? '/admin-dashboard' : user.role === 'owner' ? '/owner-dashboard' : '/profile';
      navigate(target, { replace: true });
    }
  }, [user, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { name, email, password, role, college, course, year, adminPasscode } = formData;

    if (role === 'student') {
      if (!name || !email || !password || !college || !course || !year) {
        setError('Please fill in all the required fields.');
        return;
      }
    } else if (role === 'admin') {
      if (!name || !email || !password || !adminPasscode) {
        setError('Please fill in all the required fields.');
        return;
      }
      if (adminPasscode !== 'staymate_super_admin_passcode_2026') {
        setError('Incorrect Admin passcode.');
        return;
      }
    } else {
      if (!name || !email || !password) {
        setError('Please fill in all the required fields.');
        return;
      }
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name,
        email,
        password,
        role: role as 'student' | 'owner' | 'admin',
        ...(role === 'student' ? { college, course, year } : {}),
        ...(role === 'admin' ? { adminPasscode } : {}),
      });
      if (role === 'admin') {
        navigate('/admin-dashboard');
      } else if (role === 'owner') {
        navigate('/owner-dashboard');
      } else {
        navigate('/profile');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-primary-50/10 to-indigo-50/20 py-12">
      <div className="max-w-2xl w-full space-y-8 bg-white border border-slate-100 p-8 rounded-3xl shadow-xl shadow-slate-100/60 relative">
        <div className="absolute -top-10 -left-10 h-20 w-20 bg-primary-100/30 rounded-full blur-xl"></div>
        <div className="absolute -bottom-10 -right-10 h-20 w-20 bg-indigo-100/30 rounded-full blur-xl"></div>

        <div className="text-center">
          <div className="inline-flex items-center justify-center p-3 bg-primary-50 rounded-2xl mb-4 border border-primary-100 text-primary-600">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Create {formData.role === 'student' ? 'Student' : formData.role === 'admin' ? 'Admin' : 'Owner'} Account
          </h2>
          <p className="mt-2 text-sm text-slate-500 font-semibold">
            Join StayMate to connect with PGs and roommates
          </p>
        </div>

        {error && (
          <div className="flex items-center space-x-2.5 p-4 bg-rose-50 border border-rose-100 text-rose-700 text-sm font-semibold rounded-2xl">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* Role Selection Tabs */}
          <div className="bg-slate-100 p-1 rounded-2xl flex items-center space-x-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'student' })}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition duration-200 cursor-pointer text-center ${
                formData.role === 'student'
                  ? 'bg-white text-primary-600 shadow-md shadow-slate-200/50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'owner' })}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition duration-200 cursor-pointer text-center ${
                formData.role === 'owner'
                  ? 'bg-white text-primary-600 shadow-md shadow-slate-200/50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              PG Owner
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'admin' })}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition duration-200 cursor-pointer text-center ${
                formData.role === 'admin'
                  ? 'bg-white text-primary-600 shadow-md shadow-slate-200/50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Admin
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {formData.role === 'student' ? 'College Email Address' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={formData.role === 'student' ? "johndoe@college.edu" : formData.role === 'admin' ? "admin@staymate.com" : "owner@staymate.com"}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min 6 characters"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                />
              </div>
            </div>

            {formData.role === 'student' && (
              <>
                {/* College */}
                <div>
                  <label htmlFor="college" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    College / University
                  </label>
                  <div className="relative">
                    <School className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                    <input
                      id="college"
                      name="college"
                      type="text"
                      required={formData.role === 'student'}
                      value={formData.college}
                      onChange={handleChange}
                      placeholder="e.g. IIT Bombay"
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                    />
                  </div>
                </div>

                {/* Course */}
                <div>
                  <label htmlFor="course" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Course / Degree Program
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                    <input
                      id="course"
                      name="course"
                      type="text"
                      required={formData.role === 'student'}
                      value={formData.course}
                      onChange={handleChange}
                      placeholder="e.g. B.Tech Computer Science"
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                    />
                  </div>
                </div>

                {/* Year */}
                <div>
                  <label htmlFor="year" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Current Academic Year
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                    <select
                      id="year"
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition appearance-none cursor-pointer"
                    >
                      <option value="1st Year">1st Year (Freshman)</option>
                      <option value="2nd Year">2nd Year (Sophomore)</option>
                      <option value="3rd Year">3rd Year (Junior)</option>
                      <option value="4th Year">4th Year (Senior)</option>
                      <option value="5th Year+">5th Year+</option>
                    </select>
                  </div>
                </div>
              </>
            )}
            
            {formData.role === 'admin' && (
              <div className="col-span-1 md:col-span-2">
                <label htmlFor="adminPasscode" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Secret Admin Passcode
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                  <input
                    id="adminPasscode"
                    name="adminPasscode"
                    type="password"
                    required={formData.role === 'admin'}
                    value={formData.adminPasscode}
                    onChange={handleChange}
                    placeholder="Enter super-admin passcode"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-primary-200 hover:shadow-xl hover:shadow-primary-300 transition-all cursor-pointer disabled:opacity-50 mt-6"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Register as {formData.role === 'student' ? 'Student' : formData.role === 'admin' ? 'Admin' : 'PG Owner'}</span>
            )}
          </button>
        </form>

        <div className="text-center pt-4 border-t border-slate-100 mt-6">
          <p className="text-sm text-slate-500 font-semibold">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-bold">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
