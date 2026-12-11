
import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    const adminName =
        [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
        user?.username ||
        'Administrator';

    const doLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="admin-layout">

            {/* Mobile menu button */}
            <button
                className="mobile-menu-button"
                onClick={() => setMenuOpen(!menuOpen)}
            >
                ☰
            </button>

            {/* SIDEBAR */}
            <aside className={`admin-sidebar ${menuOpen ? 'sidebar-open' : ''}`}>

                <div className="admin-brand">
                    <h4>SemaSpace</h4>
                    <span>ADMINISTRATOR PORTAL</span>
                </div>

                <div className="admin-welcome">

                    <div className="admin-avatar">
                        {adminName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <small>WELCOME BACK</small>
                        <h6>{adminName}</h6>
                        <span>System Administrator</span>
                    </div>

                </div>

                <div className="admin-nav-heading">
                    YOUR WORKSPACE
                </div>

                <nav className="nav flex-column admin-nav">

                    <NavLink
                        to="/admin"
                        end
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                            `nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span>⌂</span>
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/admin/fund"
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                            `nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span>💙</span>
                        Wellness Support Fund
                    </NavLink>

                </nav>

                <div className="admin-sidebar-footer">

                    <p>
                        Supporting student wellbeing through
                        responsible management.
                    </p>

                    <button
                        className="admin-logout"
                        onClick={doLogout}
                    >
                        ↪ Logout
                    </button>

                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-main">
                <Outlet />
            </main>

        </div>
    );
}
