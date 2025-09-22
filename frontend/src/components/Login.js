import React, { useState } from 'react';
import './Login.css';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('faculty'); // Default role is faculty
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
    
        try {
            if (role === 'admin') {
                // Hardcoded admin credentials
                if (email === 'admin@gmail.com' && password === 'admin123') {
                    localStorage.setItem('token', 'admin_token');
                    localStorage.setItem('isLoggedIn', 'true');
                    localStorage.setItem('role', 'admin');
                    navigate('/admin');
                    window.dispatchEvent(new Event("storage")); // Ensure Navbar updates
                    alert('Login successful!'); // Only alert, no localStorage message
                    return;
                } else {
                    setError('Invalid admin credentials');
                    return;
                }
            }
    
            // Send login request to backend for faculty
            const response = await axios.post('http://localhost:5000/login', { email, password });
    
            // Store only essential login info (no success message in localStorage)
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('role', 'faculty');
    
            navigate('/dashboard');  // Redirect to dashboard
            window.dispatchEvent(new Event("storage")); // Ensure Navbar updates
            alert('Login successful!'); // Only alert, no localStorage message
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        }
    };
    

    return (
        <div className="login-container">
            <div className="login-box">
                <h1>Login</h1>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>Role</label>
                        <select value={role} onChange={(e) => setRole(e.target.value)}>
                            <option value="faculty">Faculty</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <div className="input-group">
                        <label>Email</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && <p className="error">{error}</p>}
                    <button type="submit" className="login-btn">Login</button>
                </form>

                {role === 'faculty' && (
                    <p className="signup-link">Don't have an account? <a href="/signup">Sign Up</a></p>
                )}
            </div>
        </div>
    );
};

export default Login;