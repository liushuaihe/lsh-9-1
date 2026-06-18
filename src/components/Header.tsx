import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Gamepad2, LogOut, Plus, User, LayoutDashboard, Award } from 'lucide-react';
import { reputationConfig, cn } from '../lib/constants';

export default function Header() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
              <Gamepad2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-lg font-bold text-gray-900">BetaHub</div>
              <div className="text-xs text-gray-500">独立游戏内测社区</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link to="/games" className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors">
              发现游戏
            </Link>
            <Link to="/leaderboard" className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors">
              排行榜
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {user?.role === 'developer' && (
                  <Link
                    to="/dashboard"
                    className="hidden items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors sm:inline-flex"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    开发者后台
                  </Link>
                )}
                {user?.role === 'developer' && (
                  <Link
                    to="/games/create"
                    className="hidden items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors sm:inline-flex"
                  >
                    <Plus className="h-4 w-4" />
                    发布游戏
                  </Link>
                )}
                <Link
                  to={`/profile/${user?.id}`}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-2 py-1.5 hover:bg-gray-50 transition-colors"
                >
                  <img
                    src={user?.avatar}
                    alt={user?.username}
                    className="h-8 w-8 rounded-full"
                  />
                  <div className="hidden text-left sm:block">
                    <div className="text-sm font-medium text-gray-900">{user?.username}</div>
                    {user?.role === 'player' && (
                      <div className={cn('text-xs', reputationConfig[user.reputationLevel].color)}>
                        {reputationConfig[user.reputationLevel].label} · {user.reputationScore}分
                      </div>
                    )}
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                  title="退出登录"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
                >
                  登录
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                >
                  注册
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
