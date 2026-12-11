
import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function CounsellorLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    const counsellorName =
        [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
        user?.username ||
        'Counsellor';

    const doLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="d-flex counsellor-layout">

            {/* Mobile menu button */}
            <button
                className="mobile-menu-button"
                onClick={() => setMenuOpen(!menuOpen)}
            >
                ☰
            </button>

            <aside className={`counsellor-sidebar ${menuOpen ? 'sidebar-open' : ''}`}>

                <div className="counsellor-brand">
                    <h4>SemaSpace</h4>
                    <span>COUNSELLOR PORTAL</span>
                </div>

                <div className="counsellor-welcome">
                    <div className="counsellor-avatar">
                        {counsellorName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <small>WELCOME BACK</small>
                        <h6>{counsellorName}</h6>
                        <span>Student Wellness Counsellor</span>
                    </div>
                </div>

                <div className="counsellor-nav-heading">
                    YOUR WORKSPACE
                </div>

                <nav className="nav flex-column counsellor-nav">

                    <NavLink
                        to="/counsellor/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                            `nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span>⌂</span>
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/counsellor/cases"
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                            `nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span>♡</span>
                        Assigned Cases
                    </NavLink>

                    <NavLink
                        to="/counsellor/fund"
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                            `nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span>💙</span>
                        Wellness Support Fund
                    </NavLink>

                </nav>

                <div className="counsellor-sidebar-footer">
                    <p>Every student deserves support.</p>

                    <button
                        className="counsellor-logout"
                        onClick={doLogout}
                    >
                        ↪ Logout
                    </button>
                </div>

            </aside>

            <main className="flex-grow-1 counsellor-main">
                <Outlet />
            </main>

        </div>
    );
}
