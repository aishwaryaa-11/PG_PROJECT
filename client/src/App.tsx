import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { DashboardPage } from './pages/DashboardPage';
import { PGListingsPage } from './pages/PGListingsPage';
import { RoommatesPage } from './pages/RoommatesPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { CommunityPage } from './pages/CommunityPage';
import { ChatPage } from './pages/ChatPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-50">
          <Navbar />
          
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/listings" element={<PGListingsPage />} />
              <Route
                path="/roommates"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <RoommatesPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              
              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/owner-dashboard"
                element={
                  <ProtectedRoute allowedRoles={['owner']}>
                    <OwnerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin-dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/chat"
                element={
                  <ProtectedRoute>
                    <ChatPage />
                  </ProtectedRoute>
                }
              />
              
              {/* Fallback route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          
          {/* Global Footer */}
          <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="space-y-4">
                <div className="text-white font-extrabold text-xl tracking-tight">StayMate</div>
                <p className="text-sm text-slate-500 font-medium">
                  Helping college students find the best PG stays, search matching roommates, and engage with peers seamlessly.
                </p>
              </div>
              <div>
                <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">Explore</h4>
                <ul className="space-y-2 text-sm font-semibold">
                  <li><a href="/listings" className="hover:text-white transition">PG Stays</a></li>
                  <li><a href="/roommates" className="hover:text-white transition">Roommates</a></li>
                  <li><a href="/marketplace" className="hover:text-white transition">Marketplace</a></li>
                  <li><a href="/community" className="hover:text-white transition">Community Board</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">Support</h4>
                <ul className="space-y-2 text-sm font-semibold">
                  <li><a href="#help" className="hover:text-white transition">Help Center</a></li>
                  <li><a href="#safety" className="hover:text-white transition">Safety Guidelines</a></li>
                  <li><a href="#terms" className="hover:text-white transition">Terms of Service</a></li>
                  <li><a href="#privacy" className="hover:text-white transition">Privacy Policy</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">StayMate Network</h4>
                <p className="text-xs text-slate-500 font-semibold mb-4 leading-relaxed">
                  Join our campus ambassador program to help students in your college find stays.
                </p>
                <button className="px-4 py-2 border border-slate-700 hover:border-slate-500 text-white rounded-xl text-xs font-bold transition">
                  Join Program
                </button>
              </div>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800 mt-8 pt-8 text-center text-xs font-medium text-slate-600">
              © {new Date().getFullYear()} StayMate Inc. All rights reserved. Built for students with ❤️
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
