import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Loader2, Sparkles, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in, redirect to dashboard or profile
  React.useEffect(() => {
    if (user) {
      const target = user.role === 'admin' ? '/admin-dashboard' : user.role === 'owner' ? '/owner-dashboard' : '/profile';
      navigate(target, { replace: true });
    }
  }, [user, navigate]);

  // Read state to redirect user back to original page
  const getDefaultTarget = () => {
    if (!user) return '/profile';
    if (user.role === 'admin') return '/admin-dashboard';
    if (user.role === 'owner') return '/owner-dashboard';
    return '/profile';
  };
  const from = (location.state as any)?.from?.pathname || getDefaultTarget();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Incorrect email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-primary-50/10 to-indigo-50/20 py-12">
      <div className="max-w-md w-full space-y-8 bg-white border border-slate-100 p-8 rounded-3xl shadow-xl shadow-slate-100/60 relative">
        <div className="absolute -top-10 -left-10 h-20 w-20 bg-primary-100/30 rounded-full blur-xl"></div>
        <div className="absolute -bottom-10 -right-10 h-20 w-20 bg-indigo-100/30 rounded-full blur-xl"></div>

        <div className="text-center">
          <div className="inline-flex items-center justify-center p-3 bg-primary-50 rounded-2xl mb-4 border border-primary-100 text-primary-600">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Welcome Back</h2>
          <p className="mt-2 text-sm text-slate-500 font-semibold">
            Login to your Student account
          </p>
        </div>

        {error && (
          <div className="flex items-center space-x-2.5 p-4 bg-rose-50 border border-rose-100 text-rose-700 text-sm font-semibold rounded-2xl">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="password" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Password
                </label>
                <a href="#forgot" className="text-xs font-bold text-primary-600 hover:text-primary-700">
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-primary-200 hover:shadow-xl hover:shadow-primary-300 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Login</span>
            )}
          </button>
        </form>

        <div className="text-center pt-4 border-t border-slate-100 mt-6">
          <p className="text-sm text-slate-500 font-semibold">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-600 hover:text-primary-700 font-bold">
              Register now
            </Link>
          </p>
        </div>

        {/* Demo Credentials Suggestion */}
        <div className="mt-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs text-slate-500 space-y-1">
          <div className="font-bold text-slate-700 mb-1">💡 Pro-tip for testing:</div>
          <div>No account yet? Go to <Link to="/register" className="text-primary-600 hover:underline">Register</Link> to create one, or type credentials after registering to see authentication persist in your browser.</div>
        </div>
      </div>
    </div>
  );
};
