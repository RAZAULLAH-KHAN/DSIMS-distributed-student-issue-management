import React, { useState, useRef, useEffect } from 'react';
import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { Bell, User, LogOut, Settings as SettingsIcon } from 'lucide-react';

const Layout = () => {
  const { user, loading, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-container">
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header style={{ 
          height: '64px', 
          backgroundColor: 'var(--surface)', 
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 2rem'
        }}>
          <div>
            {/* Header left */}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            
            <div style={{ position: 'relative' }}>
              <button 
                className="btn btn-outline" 
                style={{ padding: '0.5rem', borderRadius: '50%', border: 'none', position: 'relative' }}
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
              >
                <Bell size={20} color="var(--text-secondary)" />
                <span style={{ 
                  position: 'absolute', top: '4px', right: '4px', width: '8px', height: '8px', 
                  backgroundColor: 'var(--error)', borderRadius: '50%' 
                }}></span>
              </button>
              
              {showNotifications && (
                <div className="card" style={{ 
                  position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', 
                  width: '300px', zIndex: 50, padding: 0, overflow: 'hidden' 
                }}>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
                    <h4 style={{ margin: 0 }}>Notifications</h4>
                  </div>
                  <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <p style={{ margin: 0, fontSize: '0.875rem' }}>You have 1 unread notification.</p>
                    <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'left' }}>
                      <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 500, color: 'var(--primary)' }}>System Update</p>
                      <p style={{ margin: 0, fontSize: '0.75rem' }}>Welcome to the new DSIMS portal.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <div 
                style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-md)' }}
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--background)'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600 }}>{user.name || user.email.split('@')[0]}</p>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                    {user.role.replace('_', ' ')}
                  </p>
                </div>
                <div style={{ 
                  width: '36px', height: '36px', borderRadius: '50%', 
                  backgroundColor: 'var(--primary)', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
                }}>
                  {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                </div>
              </div>

              {showProfileMenu && (
                <div className="card" style={{ 
                  position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', 
                  width: '200px', zIndex: 50, padding: '0.5rem' 
                }}>
                  <div style={{ padding: '0.5rem', borderBottom: '1px solid var(--border)', marginBottom: '0.5rem' }}>
                    <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 500 }}>{user.email}</p>
                  </div>
                  <button 
                    className="btn btn-outline" 
                    style={{ width: '100%', justifyContent: 'flex-start', border: 'none', padding: '0.5rem' }}
                    onClick={() => { setShowProfileMenu(false); navigate('/profile'); }}
                  >
                    <User size={16} /> My Profile
                  </button>
                  <button 
                    className="btn btn-outline" 
                    style={{ width: '100%', justifyContent: 'flex-start', border: 'none', padding: '0.5rem' }}
                    onClick={() => { setShowProfileMenu(false); navigate('/settings'); }}
                  >
                    <SettingsIcon size={16} /> Settings
                  </button>
                  <div style={{ height: '1px', backgroundColor: 'var(--border)', margin: '0.5rem 0' }}></div>
                  <button 
                    className="btn btn-outline" 
                    onClick={logout}
                    style={{ width: '100%', justifyContent: 'flex-start', border: 'none', padding: '0.5rem', color: 'var(--error)' }}
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
