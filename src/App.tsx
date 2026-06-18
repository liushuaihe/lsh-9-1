import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import GameList from './pages/GameList';
import GameDetail from './pages/GameDetail';
import CreateGame from './pages/CreateGame';
import DeveloperDashboard from './pages/DeveloperDashboard';
import CodeManager from './pages/CodeManager';
import ReportList from './pages/ReportList';
import ReportDetail from './pages/ReportDetail';
import Profile from './pages/Profile';
import MyCodes from './pages/MyCodes';
import SubmitReport from './pages/SubmitReport';
import Leaderboard from './pages/Leaderboard';
import { useAuthStore } from './stores/authStore';

export default function App() {
  const { checkAuth, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (localStorage.getItem('auth_token')) {
      checkAuth();
    }
  }, [checkAuth]);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route
            path="*"
            element={
              <>
                <Header />
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/games" element={<GameList />} />
                  <Route path="/games/:id" element={<GameDetail />} />
                  <Route path="/games/create" element={<CreateGame />} />
                  <Route path="/dashboard" element={<DeveloperDashboard />} />
                  <Route path="/dashboard/games/:id/codes" element={<CodeManager />} />
                  <Route path="/dashboard/games/:id/reports" element={<ReportList />} />
                  <Route path="/reports/:id" element={<ReportDetail />} />
                  <Route path="/profile/:id" element={<Profile />} />
                  <Route path="/my-codes" element={<MyCodes />} />
                  <Route path="/submit-report/:codeId" element={<SubmitReport />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route
                    path="*"
                    element={
                      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
                        <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">页面不存在</h2>
                        <p className="text-gray-500 mb-6">你访问的页面不存在或已被移除</p>
                        <Link
                          to="/"
                          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                          返回首页
                        </Link>
                      </div>
                    }
                  />
                </Routes>
              </>
            }
          />
        </Routes>
      </div>
    </Router>
    );
  }
