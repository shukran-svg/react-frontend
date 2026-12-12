import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import loginImage from '../../assets/login.jpg';

export default function Register() {
    const [username, setUsername] = useState('');
    const [p1, setP1] = useState('');
    const [p2, setP2] = useState('');
    const [role, setRole] = useState('STUDENT');
    const [error, setError] = useState('');

    const { register, csrfReady } = useAuth();
    const navigate = useNavigate();

    const submit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const user = await register(username, p1, p2, role);
            navigate(
                user.role === 'ADMIN'
                    ? '/admin'
                    : user.role === 'COUNSELLOR'
                        ? '/counsellor'
                        : '/student/dashboard'
            );

        } catch (err) {
            if (
                err.response?.status === 403 &&
                err.response?.data?.detail?.includes?.('CSRF')
            ) {
                setError('Session expired, please refresh and try again.');
                return;
            }
            console.error('Register error:', err);
            const data = err.response?.data;
            const message =
                data?.errors ||
                data ||
                (err.code === 'ERR_NETWORK' || !err.response
                    ? 'Network error. Could not reach the backend.'
                    : `Server error (${err.response.status}).`);
            setError(JSON.stringify(message));
        }
    };

    return (
        <div className="login-page">

            <div className="login-card">

                {/* LEFT WELLNESS IMAGE */}
                <div className="login-visual">

                    <img
                        src={loginImage}
                        alt="Student wellness"
                        className="login-background-image"
                    />

                    <div className="login-image-overlay">

                        <div className="login-brand">
                            <h1>SemaSpace</h1>
                            <p>Your wellbeing. Our priority.</p>
                        </div>

                        <div className="login-message">


                        </div>

                        <div className="login-features">
                            <span>♡ Track your mood</span>
                            <span>✦ Practice mindfulness</span>
                            <span>☏ Find support</span>
                        </div>

                    </div>
                </div>

                {/* RIGHT REGISTRATION FORM */}
                <div className="login-form-section">

                    <div className="login-form-container">

                        <div className="login-mobile-brand">
                            <h2>SemaSpace</h2>
                            <p>Your wellbeing. Our priority.</p>
                        </div>

                        <div className="login-heading">

                            <span className="login-eyebrow">
                                STUDENT WELLNESS PORTAL
                            </span>

                            <h1>Create Account</h1>

                            <p>
                                Join SemaSpace and take the first
                                step towards caring for your wellbeing.
                            </p>

                        </div>

                        {error && (
                            <div className="alert alert-danger">
                                {error}
                            </div>
                        )}

                        {/* CSRF INITIALIZING */}
                        {!csrfReady && (
                            <div className="login-csrf-loading">
                                <span>Initializing secure session...</span>
                            </div>
                        )}

                        <form onSubmit={submit}>

                            <label className="form-label" htmlFor="register-role">
                                Account type
                            </label>

                            <select
                                id="register-role"
                                className="form-select login-input"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                required
                            >
                                <option value="STUDENT">Student</option>
                                <option value="COUNSELLOR">Counsellor</option>
                                <option value="ADMIN">Admin</option>
                            </select>

                            <label className="form-label" htmlFor="register-username">
                                Username
                            </label>

                            <input
                                id="register-username"
                                className="form-control login-input"
                                type="text"
                                placeholder="Choose a username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />

                            <label className="form-label" htmlFor="register-password">
                                Password
                            </label>

                            <input
                                id="register-password"
                                className="form-control login-input"
                                type="password"
                                placeholder="Create a password"
                                value={p1}
                                onChange={(e) => setP1(e.target.value)}
                                required
                            />

                            <label className="form-label" htmlFor="register-password-confirm">
                                Confirm Password
                            </label>

                            <input
                                id="register-password-confirm"
                                className="form-control login-input"
                                type="password"
                                placeholder="Enter your password again"
                                value={p2}
                                onChange={(e) => setP2(e.target.value)}
                                required
                            />

                            <button
                                type="submit"
                                className="login-submit-button"
                                disabled={!csrfReady}
                            >
                                Create Account →
                            </button>

                        </form>

                        <div className="login-register">
                            Already have an account?

                            <Link to="/login">
                                {' '}Sign in
                            </Link>
                        </div>

                        <div className="login-footer">
                            <span>© 2026 SemaSpace</span>


                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}