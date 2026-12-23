import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/', label: 'Dashboard', icon: '📊', roles: ['PRO', 'FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'] },
  { path: '/admissions', label: 'Admissions', icon: '🎓', roles: ['PRO', 'FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'] },
  { path: '/leads', label: 'Leads', icon: '📋', roles: ['PRO', 'FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'] },
  { path: '/students', label: 'Students', icon: '🎒', roles: ['PRO', 'FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'] },
  { path: '/students/dashboard', label: 'Student Dashboard', icon: '🧑‍🎓', roles: ['PRO', 'FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'] },
  { path: '/report/pro', label: 'PRO Report', icon: '👤', roles: ['PRO', 'FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'] },
  { path: '/report/field-officer', label: 'Field Officer Report', icon: '👥', roles: ['FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'] },
  { path: '/report/executive', label: 'Executive Report', icon: '📈', roles: ['ADMISSION_HEAD', 'DIRECTOR'] },
  { path: '/courses', label: 'Courses', icon: '📚', roles: ['PRO', 'FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'] },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();

  const visibleItems = navItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-primary-900 text-white z-30
          transform transition-transform duration-200
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:relative lg:translate-x-0 lg:flex lg:flex-col
        `}
      >
        {/* Logo area */}
        <div className="h-16 flex items-center px-6 border-b border-primary-800">
          <div className="w-8 h-8 bg-aiet-gold rounded-lg flex items-center justify-center mr-3">
            <span className="text-primary-900 text-sm font-bold">A</span>
          </div>
          <div>
            <div className="font-bold text-white text-sm leading-tight">AIET / NSDPI</div>
            <div className="text-primary-300 text-xs">Admission Tracker</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {visibleItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-700 text-white'
                    : 'text-primary-200 hover:bg-primary-800 hover:text-white'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        {user && (
          <div className="p-4 border-t border-primary-800">
            <div className="text-xs text-primary-300 truncate">{user.email}</div>
          </div>
        )}
      </aside>
    </>
  );
}
