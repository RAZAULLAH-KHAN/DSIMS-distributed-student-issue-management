import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';

const CreateIssue = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'infrastructure',
    priority: 'low',
    department_id: '',
    is_anonymous: false
  });

  useEffect(() => {
    // Fetch departments for the student's campus
    const fetchDepartments = async () => {
      try {
        if (user?.campus_id) {
          const res = await api.get(`/departments?campus_id=${user.campus_id}`);
          setDepartments(res.data);
          if (res.data.length > 0) {
            setFormData(prev => ({ ...prev, department_id: res.data[0]._id }));
          }
        }
      } catch (err) {
        console.error("Failed to fetch departments", err);
      }
    };
    
    fetchDepartments();
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await api.post('/issues', formData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit issue. Please try again.');
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <div className="card glass" style={{ textAlign: 'center', padding: '3rem', maxWidth: '500px' }}>
          <CheckCircle size={64} color="var(--success)" style={{ margin: '0 auto 1.5rem auto' }} />
          <h2 style={{ marginBottom: '1rem' }}>Issue Reported Successfully!</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Your issue has been logged and assigned to the respective department. You can track its status from your dashboard.
          </p>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <button 
        onClick={() => navigate('/dashboard')} 
        className="btn btn-outline"
        style={{ marginBottom: '1.5rem', border: 'none', padding: '0.5rem 0' }}
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>
      
      <div className="card">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Report a New Issue</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Please provide clear details about the issue to help us resolve it quickly.
        </p>

        {error && (
          <div style={{ 
            backgroundColor: '#FEE2E2', 
            color: '#991B1B', 
            padding: '1rem', 
            borderRadius: 'var(--radius-md)', 
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            border: '1px solid #F87171'
          }}>
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label" htmlFor="title">Issue Title</label>
            <input 
              id="title"
              name="title"
              type="text" 
              className="input" 
              placeholder="E.g. WiFi down in Block A"
              value={formData.title}
              onChange={handleChange}
              required
              maxLength={100}
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="department_id">Department</label>
            <select 
              id="department_id"
              name="department_id"
              className="input" 
              value={formData.department_id}
              onChange={handleChange}
              required
            >
              <option value="" disabled>Select Department</option>
              {departments.map(dept => (
                <option key={dept._id} value={dept._id}>{dept.name} ({dept.type})</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="input-label" htmlFor="category">Category</label>
              <select 
                id="category"
                name="category"
                className="input" 
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="infrastructure">Infrastructure</option>
                <option value="academic">Academic</option>
                <option value="financial">Financial</option>
                <option value="hostel">Hostel</option>
                <option value="library">Library</option>
                <option value="canteen">Canteen</option>
                <option value="sports">Sports</option>
                <option value="transport">Transport</option>
                <option value="IT_support">IT Support</option>
                <option value="examination">Examination</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="priority">Priority</label>
              <select 
                id="priority"
                name="priority"
                className="input" 
                value={formData.priority}
                onChange={handleChange}
                required
              >
                <option value="low">Low (Routine maintenance)</option>
                <option value="medium">Medium (Affects some users)</option>
                <option value="high">High (Major disruption)</option>
                <option value="urgent">Urgent (Safety/Security issue)</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="description">Detailed Description</label>
            <textarea 
              id="description"
              name="description"
              className="input" 
              placeholder="Please describe the issue in detail..."
              rows={5}
              value={formData.description}
              onChange={handleChange}
              required
              style={{ resize: 'vertical' }}
            />
          </div>

          <div className="input-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', marginBottom: '2rem' }}>
            <input 
              id="is_anonymous"
              name="is_anonymous"
              type="checkbox" 
              checked={formData.is_anonymous}
              onChange={handleChange}
              style={{ width: '1rem', height: '1rem', accentColor: 'var(--primary)' }}
            />
            <label htmlFor="is_anonymous" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              Submit anonymously (your name will be hidden from department admins)
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button 
              type="button" 
              className="btn btn-outline" 
              onClick={() => navigate('/dashboard')}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateIssue;
