import { useAuth } from '../context/AuthContext';

const roleBadgeColor = {
  DIRECTOR: 'bg-purple-100 text-purple-800',
  ADMISSION_HEAD: 'bg-blue-100 text-blue-800',
  FIELD_OFFICER: 'bg-green-100 text-green-800',
  PRO: 'bg-orange-100 text-orange-800',
};

export default function Navbar({ onMenuToggle }) {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="text-gray-500 hover:text-gray-700 lg:hidden"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">A</span>
          </div>
          <div>
            <span className="font-bold text-primary-800 text-sm">AIET</span>
            <span className="text-gray-400 text-sm"> / NSDPI</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${roleBadgeColor[user.role]}`}>
              {user.role.replace('_', ' ')}
            </span>
            <span className="text-sm text-gray-700 font-medium">{user.name}</span>
            <button
              onClick={logout}
              className="text-sm text-gray-500 hover:text-red-600 transition-colors"
            >
              Sign out
            </button>
          </>
        )}
      </div>
    </header>
  );
}
