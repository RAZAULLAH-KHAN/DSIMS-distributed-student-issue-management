import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Clock, CheckCircle, AlertTriangle, XCircle, Search } from 'lucide-react';

const StudentDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, resolved: 0, pending: 0 });

  useEffect(() => {
    fetchMyIssues();
  }, []);

  const fetchMyIssues = async () => {
    try {
      setLoading(true);
      const res = await api.get('/issues/my-issues');
      const fetchedIssues = res.data.issues || [];
      setIssues(fetchedIssues);
      
      // Calculate simple stats
      setStats({
        total: fetchedIssues.length,
        resolved: fetchedIssues.filter(i => i.status === 'resolved' || i.status === 'closed').length,
        pending: fetchedIssues.filter(i => i.status !== 'resolved' && i.status !== 'closed' && i.status !== 'rejected').length
      });
    } catch (error) {
      console.error("Failed to fetch issues", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'resolved':
      case 'closed':
        return <span className="badge badge-success">{status.replace('_', ' ')}</span>;
      case 'in_progress':
      case 'under_review':
        return <span className="badge badge-info">{status.replace('_', ' ')}</span>;
      case 'rejected':
        return <span className="badge badge-error">{status}</span>;
      default:
        return <span className="badge badge-warning">{status}</span>;
    }
  };

  const getPriorityBadge = (priority) => {
    switch(priority) {
      case 'urgent':
      case 'high':
        return <span style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><AlertTriangle size={14} /> {priority}</span>;
      case 'medium':
        return <span style={{ color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={14} /> {priority}</span>;
      default:
        return <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle size={14} /> {priority}</span>;
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading your dashboard...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem' }}>Student Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Welcome back! Here's the status of your reported issues.</p>
        </div>
        <a href="/create-issue" className="btn btn-primary">Report New Issue</a>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderRadius: 'var(--radius-lg)' }}>
            <ListTodo size={24} />
          </div>
          <div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>Total Issues</p>
            <h3 style={{ fontSize: '1.5rem' }}>{stats.total}</h3>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: '#FEF3C7', color: '#D97706', borderRadius: 'var(--radius-lg)' }}>
            <Clock size={24} />
          </div>
          <div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>Pending</p>
            <h3 style={{ fontSize: '1.5rem' }}>{stats.pending}</h3>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: '#D1FAE5', color: '#059669', borderRadius: 'var(--radius-lg)' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>Resolved</p>
            <h3 style={{ fontSize: '1.5rem' }}>{stats.resolved}</h3>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.25rem', margin: 0 }}>My Recent Issues</h3>
        </div>
        
        {issues.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p>You haven't reported any issues yet.</p>
            <a href="/create-issue" className="btn btn-outline" style={{ marginTop: '1rem' }}>Report your first issue</a>
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {issues.map(issue => (
                  <tr key={issue._id}>
                    <td style={{ fontWeight: 500 }}>{issue.title}</td>
                    <td>{issue.department_id?.name || 'Unknown'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{issue.category.replace('_', ' ')}</td>
                    <td>{getPriorityBadge(issue.priority)}</td>
                    <td>{getStatusBadge(issue.status)}</td>
                    <td>{new Date(issue.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// Lucide icon helper
import { ListTodo } from 'lucide-react';

export default StudentDashboard;
