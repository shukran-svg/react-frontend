import { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [menuOpen]);

  const doLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navigation = [
    { name: 'Dashboard', path: '/student/dashboard', icon: '⌂' },
    { name: 'Check-ins', path: '/student/checkins', icon: '♡' },
    { name: 'My Progress', path: '/student/progress', icon: '↗' },
    { name: 'Private Journal', path: '/student/journal', icon: '▤' },
    { name: 'Counselling', path: '/student/counselling', icon: '☏' },
    { name: 'Resources', path: '/student/resources', icon: '▣' },
    { name: 'Wellness Support Fund', path: '/student/fund', icon: '💙' },
  ];

  return (
    <div className="app-layout">

      {/* Mobile menu button */}
      <button
        type="button"
        className="mobile-menu-button"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="student-sidebar"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? '×' : '☰'}
      </button>

      {menuOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        id="student-sidebar"
        className={`app-sidebar ${menuOpen ? 'sidebar-open' : ''}`}
      >

        <div className="sidebar-brand">
          <div className="brand-logo">S</div>

          <div>
            <h4>SemaSpace</h4>
            <small>Your wellbeing matters</small>
          </div>
        </div>

        <div className="sidebar-section-title">
          MAIN MENU
        </div>

        <nav className="sidebar-navigation">

          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-support">
            <div className="support-icon">✦</div>
            <h6>Your wellbeing comes first.</h6>
            <p>Small steps can make a meaningful difference.</p>
          </div>

          <button
            className="sidebar-logout"
            onClick={doLogout}
          >
            <span>↪</span> Sign Out
          </button>

        </div>

      </aside>

      {/* Main content */}
      <main className="app-main">

        <header className="app-topbar">

          <div>
            <span className="topbar-label">STUDENT WELLNESS PORTAL</span>
            <h5>Welcome back, {user?.username || 'Student'}!</h5>
          </div>

          <div className="topbar-profile">
            <div className="profile-avatar">
              {user?.username?.charAt(0).toUpperCase() || 'S'}
            </div>

            <div className="profile-details">
              <strong>{user?.username || 'Student'}</strong>
              <small>Student Account</small>
            </div>
          </div>

        </header>

        <div className="page-content">
          <Outlet />
        </div>

        <footer className="app-footer">
          <span>© 2026 SemaSpace</span>
          <span>Your wellbeing. Your journey. Your space.</span>
        </footer>

      </main>

    </div>
  );
}
