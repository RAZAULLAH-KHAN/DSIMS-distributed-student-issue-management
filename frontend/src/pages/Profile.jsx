import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Building, Edit2, Save } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || user?.email?.split('@')[0] || 'User');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    // In a real app, this would hit an API to update the profile
    setIsEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.875rem', marginBottom: '0.5rem' }}>My Profile</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Manage your personal information and account details.</p>

      {saved && (
        <div style={{ padding: '1rem', backgroundColor: '#D1FAE5', color: '#065F46', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', border: '1px solid #34D399' }}>
          Profile updated successfully!
        </div>
      )}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ 
            width: '80px', height: '80px', borderRadius: '50%', 
            backgroundColor: 'var(--primary-light)', color: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold',
            fontSize: '2rem'
          }}>
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            {isEditing ? (
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input 
                  type="text" 
                  className="input" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  style={{ fontSize: '1.25rem', padding: '0.25rem 0.5rem' }}
                />
                <button className="btn btn-primary" onClick={handleSave} style={{ padding: '0.25rem 0.75rem' }}>
                  <Save size={16} /> Save
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>{name}</h2>
                <button className="btn btn-outline" onClick={() => setIsEditing(true)} style={{ padding: '0.25rem 0.5rem' }}>
                  <Edit2 size={14} /> Edit
                </button>
              </div>
            )}
            <p style={{ color: 'var(--text-secondary)', margin: '0.25rem 0 0 0', textTransform: 'capitalize' }}>
              {user?.role?.replace('_', ' ')}
            </p>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem' }}>Account Details</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={16} /> Email Address
              </p>
              <p style={{ fontWeight: 500 }}>{user?.email}</p>
            </div>
            
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Shield size={16} /> Role
              </p>
              <p style={{ fontWeight: 500, textTransform: 'capitalize' }}>{user?.role?.replace('_', ' ')}</p>
            </div>

            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Building size={16} /> Campus ID
              </p>
              <p style={{ fontWeight: 500 }}>{user?.campus_id || 'Not assigned'}</p>
            </div>

            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Building size={16} /> Department ID
              </p>
              <p style={{ fontWeight: 500 }}>{user?.department_id || 'Not assigned'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
