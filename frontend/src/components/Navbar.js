import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(localStorage.getItem('isLoggedIn') === 'true');
    const [role, setRole] = useState(localStorage.getItem('role'));
    const [successMessage, setSuccessMessage] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const handleStorageChange = () => {
            setIsLoggedIn(localStorage.getItem('isLoggedIn') === 'true');
            setRole(localStorage.getItem('role'));
        };

        window.addEventListener('storage', handleStorageChange);

        const message = localStorage.getItem('successMessage');
        if (message) {
            setSuccessMessage(message);
            localStorage.removeItem('successMessage');

            setTimeout(() => {
                setSuccessMessage('');
            }, 3000);
        }

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('role');
        setIsLoggedIn(false);
        setRole('');
        navigate('/');
        window.dispatchEvent(new Event("storage"));
    };

    return (
        <>
            {successMessage && <div className="success-alert">{successMessage}</div>}

            <nav className="navbar">
                <div className="nav-logo">Faculty: Research & Paper Monitoring Hub</div>
                <div className="nav-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                    &#9776;
                </div>
                <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
                    {/* Home link is always visible */}
                    <li><Link to="/" onClick={() => setMenuOpen(false)}>Home</Link></li>

                    {/* Links for Admin */}
                    {isLoggedIn && role === 'admin' && (
                        <>
                            <li><Link to="/admin" onClick={() => setMenuOpen(false)}>Dashboard</Link></li>
                            <li><button onClick={handleLogout} className="nav-button">Logout</button></li>
                        </>
                    )}

                    {/* Links for Faculty */}
                    {isLoggedIn && role === 'faculty' && (
                        <>
                            <li><Link to="/contact" onClick={() => setMenuOpen(false)}>Contact</Link></li>
                            <li><Link to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link></li>
                            <li><button onClick={handleLogout} className="nav-button">Logout</button></li>
                        </>
                    )}

                    {/* Links for non-logged-in users */}
                    {!isLoggedIn && (
                        <>
                            <li><Link to="/contact" onClick={() => setMenuOpen(false)}>Contact</Link></li>
                            <li><Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link></li>
                            <li><Link to="/signup" onClick={() => setMenuOpen(false)}>Signup</Link></li>
                        </>
                    )}
                </ul>
            </nav>
        </>
    );
};

export default Navbar;