import React, { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Lock, Loader2, GraduationCap, UserCog, Crown } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, user } = useAuth();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    const result = await login(email, password);
    
    if (!result.success) {
      setError(result.message);
    }
    setIsLoading(false);
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #2563EB 100%)',
      padding: '1rem'
    }}>
      <div style={{ maxWidth: '480px', width: '100%' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            width: '72px',
            height: '72px',
            borderRadius: '18px',
            backgroundColor: 'rgba(255,255,255,0.2)',
            backdropFilter: 'blur(10px)',
            color: 'white',
            marginBottom: '1rem'
          }}>
            <ShieldCheck size={36} />
          </div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'white', fontWeight: 700 }}>Welcome to DSIMS</h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1rem' }}>Distributed Student Issue Management System</p>
        </div>

        {/* Login Card */}
        <div className="card" style={{ padding: '2.5rem 2rem', borderRadius: '16px' }}>
          <h2 style={{ fontSize: '1.25rem', textAlign: 'center', marginBottom: '0.5rem' }}>Sign In</h2>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            Enter your credentials to access your portal
          </p>

          {error && (
            <div style={{ 
              backgroundColor: '#FEE2E2', 
              color: '#991B1B', 
              padding: '0.75rem', 
              borderRadius: 'var(--radius-md)', 
              marginBottom: '1.5rem',
              fontSize: '0.875rem',
              border: '1px solid #F87171'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label" htmlFor="email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '50%', left: '0.75rem', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                  <Mail size={18} />
                </div>
                <input 
                  id="email"
                  type="email" 
                  className="input" 
                  placeholder="you@namal.edu.pk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: '1.5rem' }}>
              <label className="input-label" htmlFor="password">Password</label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '50%', left: '0.75rem', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                  <Lock size={18} />
                </div>
                <input 
                  id="password"
                  type="password" 
                  className="input" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
              disabled={isLoading}
            >
              {isLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Sign In'}
            </button>
          </form>
          
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
                Register here
              </Link>
            </p>
          </div>
        </div>

        {/* Role Info Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginTop: '1.5rem' }}>
          <div style={{ 
            padding: '1rem 0.75rem', 
            borderRadius: '12px', 
            backgroundColor: 'rgba(255,255,255,0.15)', 
            backdropFilter: 'blur(10px)',
            textAlign: 'center',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <GraduationCap size={28} color="white" style={{ marginBottom: '0.5rem' }} />
            <h4 style={{ color: 'white', fontSize: '0.8rem', margin: 0, fontWeight: 600 }}>Student</h4>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.7rem', margin: '0.25rem 0 0 0' }}>Report & track issues</p>
          </div>
          <div style={{ 
            padding: '1rem 0.75rem', 
            borderRadius: '12px', 
            backgroundColor: 'rgba(255,255,255,0.15)', 
            backdropFilter: 'blur(10px)',
            textAlign: 'center',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <UserCog size={28} color="white" style={{ marginBottom: '0.5rem' }} />
            <h4 style={{ color: 'white', fontSize: '0.8rem', margin: 0, fontWeight: 600 }}>Dept. Admin</h4>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.7rem', margin: '0.25rem 0 0 0' }}>Manage dept. issues</p>
          </div>
          <div style={{ 
            padding: '1rem 0.75rem', 
            borderRadius: '12px', 
            backgroundColor: 'rgba(255,255,255,0.15)', 
            backdropFilter: 'blur(10px)',
            textAlign: 'center',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <Crown size={28} color="#FBBF24" style={{ marginBottom: '0.5rem' }} />
            <h4 style={{ color: 'white', fontSize: '0.8rem', margin: 0, fontWeight: 600 }}>Management</h4>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.7rem', margin: '0.25rem 0 0 0' }}>Analytics & reports</p>
          </div>
        </div>
        
        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>
          © 2026 DSIMS — Namal University. All rights reserved.
        </p>
      </div>
      
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Login;
