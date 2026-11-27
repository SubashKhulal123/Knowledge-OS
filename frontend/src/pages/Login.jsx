import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!email || !password) {
            alert('Please fill in all fields');
            return;
        }

        setLoading(true);
        const result = await login({ email, password });
        setLoading(false);
        
        if (result.success) {
            navigate('/dashboard');
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#0F0E17', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <div className="glass-card" style={{ padding: '32px', width: '100%', maxWidth: '448px' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{ 
                        width: '64px', 
                        height: '64px', 
                        background: 'linear-gradient(135deg, #6C63FF, #FF6584)', 
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px',
                        animation: 'float 3s ease-in-out infinite'
                    }}>
                        <span style={{ fontSize: '24px' }}>🧠</span>
                    </div>
                    <h2 style={{ fontSize: '28px', fontWeight: 'bold' }} className="gradient-text">Welcome Back</h2>
                    <p style={{ color: '#A0A0B0', marginTop: '8px' }}>Sign in to continue</p>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '16px' }}>
                        <input 
                            type="email" 
                            placeholder="Email address" 
                            className="input-field"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div style={{ marginBottom: '24px' }}>
                        <input 
                            type="password" 
                            placeholder="Password" 
                            className="input-field"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button 
                        type="submit" 
                        className="btn-primary" 
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>
                
                <p style={{ textAlign: 'center', color: '#A0A0B0', marginTop: '24px' }}>
                    Don't have an account?{' '}
                    <Link to="/register" style={{ color: '#6C63FF', textDecoration: 'none' }}>
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;