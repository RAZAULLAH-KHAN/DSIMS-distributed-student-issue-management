import React, { useState } from 'react';
import { Bell, Shield, Moon, Globe, Save } from 'lucide-react';

const Settings = () => {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    emailNotifs: true,
    pushNotifs: false,
    darkMode: document.documentElement.getAttribute('data-theme') === 'dark',
    language: localStorage.getItem('language') || 'english'
  });

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    // Immediate application for visual feedback
    if (key === 'darkMode') {
      if (value) {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
      }
    }
    
    if (key === 'language') {
      localStorage.setItem('language', value);
      if (value === 'urdu') {
        document.documentElement.setAttribute('dir', 'rtl');
        document.documentElement.setAttribute('lang', 'ur');
        // Basic font change for Urdu
        document.body.style.fontFamily = "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', sans-serif";
      } else {
        document.documentElement.setAttribute('dir', 'ltr');
        document.documentElement.setAttribute('lang', 'en');
        document.body.style.fontFamily = "'Inter', -apple-system, sans-serif";
      }
    }
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', marginBottom: '0.5rem' }}>Settings</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your application preferences and settings.</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave}>
          <Save size={16} /> Save Changes
        </button>
      </div>

      {saved && (
        <div style={{ padding: '1rem', backgroundColor: '#D1FAE5', color: '#065F46', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', border: '1px solid #34D399' }}>
          Settings saved successfully!
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Notifications */}
        <div className="card">
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={20} color="var(--primary)" /> Notifications
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontWeight: 500, margin: 0 }}>Email Notifications</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>Receive updates about issue status via email.</p>
              </div>
              <input 
                type="checkbox" 
                checked={settings.emailNotifs} 
                onChange={(e) => handleChange('emailNotifs', e.target.checked)}
                style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--primary)', cursor: 'pointer' }}
              />
            </div>
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontWeight: 500, margin: 0 }}>Push Notifications</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>Receive browser push notifications.</p>
              </div>
              <input 
                type="checkbox" 
                checked={settings.pushNotifs} 
                onChange={(e) => handleChange('pushNotifs', e.target.checked)}
                style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--primary)', cursor: 'pointer' }}
              />
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="card">
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Moon size={20} color="var(--primary)" /> Appearance
          </h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontWeight: 500, margin: 0 }}>Dark Mode</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>Switch between light and dark theme.</p>
            </div>
            <input 
              type="checkbox" 
              checked={settings.darkMode} 
              onChange={(e) => handleChange('darkMode', e.target.checked)}
              style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
          </div>
        </div>

        {/* Language */}
        <div className="card">
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Globe size={20} color="var(--primary)" /> Language & Region
          </h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontWeight: 500, margin: 0 }}>System Language</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>Select your preferred language.</p>
            </div>
            <select 
              className="input" 
              style={{ width: 'auto', minWidth: '150px' }}
              value={settings.language}
              onChange={(e) => handleChange('language', e.target.value)}
            >
              <option value="english">English (US)</option>
              <option value="urdu">Urdu</option>
            </select>
          </div>
        </div>

        {/* Security */}
        <div className="card">
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={20} color="var(--primary)" /> Security
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button className="btn btn-outline" style={{ width: 'fit-content' }}>Change Password</button>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>
              Last changed: Never
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
