import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Users, AlertCircle, CheckCircle, Clock, 
  Search, Filter, ChevronLeft, ChevronRight 
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, pending: 0, resolved: 0, critical: 0 });
  
  // Filtering and Pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  
  // Status update states
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const res = await api.get('/issues/department?limit=1000');
      const fetchedIssues = res.data.issues || [];
      setIssues(fetchedIssues);
      
      setStats({
        total: res.data.total || fetchedIssues.length,
        pending: fetchedIssues.filter(i => ['submitted', 'under_review', 'in_progress'].includes(i.status)).length,
        resolved: fetchedIssues.filter(i => ['resolved', 'closed'].includes(i.status)).length,
        critical: fetchedIssues.filter(i => i.priority === 'urgent' && i.status !== 'resolved' && i.status !== 'closed').length
      });
    } catch (error) {
      console.error("Failed to fetch department issues", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (issueId, newStatus) => {
    try {
      setUpdating(issueId);
      await api.patch(`/issues/${issueId}/status`, { new_status: newStatus });
      // Refresh issues silently
      const res = await api.get('/issues/department?limit=1000');
      setIssues(res.data.issues || []);
    } catch (error) {
      alert("Failed to update status");
      console.error(error);
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'resolved':
      case 'closed': return 'badge-success';
      case 'in_progress':
      case 'under_review': return 'badge-info';
      case 'rejected': return 'badge-error';
      default: return 'badge-warning';
    }
  };

  // Apply filters
  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          issue._id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || issue.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Apply pagination
  const totalPages = Math.ceil(filteredIssues.length / itemsPerPage);
  const paginatedIssues = filteredIssues.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus]);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading department dashboard...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem' }}>Department Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage issues for your department.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--primary)' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Issues</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '0.5rem' }}>
            <h3 style={{ fontSize: '1.875rem', lineHeight: 1 }}>{stats.total}</h3>
            <Users size={24} color="var(--primary)" opacity={0.8} />
          </div>
        </div>
        
        <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--warning)' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Pending Action</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '0.5rem' }}>
            <h3 style={{ fontSize: '1.875rem', lineHeight: 1 }}>{stats.pending}</h3>
            <Clock size={24} color="var(--warning)" opacity={0.8} />
          </div>
        </div>
        
        <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--error)' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Critical / Urgent</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '0.5rem' }}>
            <h3 style={{ fontSize: '1.875rem', lineHeight: 1 }}>{stats.critical}</h3>
            <AlertCircle size={24} color="var(--error)" opacity={0.8} />
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--success)' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Resolved</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '0.5rem' }}>
            <h3 style={{ fontSize: '1.875rem', lineHeight: 1 }}>{stats.resolved}</h3>
            <CheckCircle size={24} color="var(--success)" opacity={0.8} />
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--background)', flexWrap: 'wrap', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.125rem', margin: 0 }}>Department Issues ({filteredIssues.length})</h3>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '0.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
              <input 
                type="text" 
                placeholder="Search title or ID..." 
                className="input" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '2rem', padding: '0.375rem 0.5rem 0.375rem 2rem', fontSize: '0.875rem', width: '200px' }} 
              />
            </div>
            <select 
              className="input" 
              style={{ padding: '0.375rem 2rem 0.375rem 0.5rem', fontSize: '0.875rem' }}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
        
        <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Issue ID & Title</th>
                <th>Priority</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedIssues.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    No issues found matching your criteria.
                  </td>
                </tr>
              ) : (
                paginatedIssues.map(issue => (
                  <tr key={issue._id}>
                    <td>
                      <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{issue.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>ID: {issue._id.substring(issue._id.length - 6)}</div>
                    </td>
                    <td>
                      <span style={{ 
                        color: issue.priority === 'urgent' ? 'var(--error)' : 
                               issue.priority === 'high' ? '#EA580C' : 
                               issue.priority === 'medium' ? 'var(--warning)' : 'var(--success)',
                        fontWeight: 500,
                        textTransform: 'capitalize'
                      }}>
                        {issue.priority}
                      </span>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{issue.category.replace('_', ' ')}</td>
                    <td>{new Date(issue.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(issue.status)}`}>
                        {issue.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <select 
                        className="input" 
                        style={{ padding: '0.25rem 2rem 0.25rem 0.5rem', fontSize: '0.75rem', width: '130px' }}
                        value={issue.status}
                        onChange={(e) => handleStatusChange(issue._id, e.target.value)}
                        disabled={updating === issue._id}
                      >
                        <option value="submitted">Submitted</option>
                        <option value="under_review">Under Review</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--surface)' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredIssues.length)} of {filteredIssues.length} issues
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                className="btn btn-outline" 
                style={{ padding: '0.375rem 0.75rem' }}
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <button 
                className="btn btn-outline" 
                style={{ padding: '0.375rem 0.75rem' }}
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
