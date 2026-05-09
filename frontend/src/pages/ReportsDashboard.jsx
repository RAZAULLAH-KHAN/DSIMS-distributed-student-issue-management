import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { Download, RefreshCw, Layers, MapPin, AlertTriangle, TrendingUp } from 'lucide-react';

const ReportsDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    byDept: [],
    byCampus: [],
    byStatus: [],
    byCategory: []
  });

  const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];
  const STATUS_COLORS = {
    'submitted': '#64748B',
    'under_review': '#F59E0B',
    'in_progress': '#3B82F6',
    'resolved': '#10B981',
    'closed': '#059669',
    'rejected': '#EF4444'
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [deptRes, campusRes, statusRes, catRes] = await Promise.all([
        api.get('/reports/issues-per-department'),
        api.get('/reports/issues-per-campus'),
        api.get('/reports/issues-by-status'),
        api.get('/reports/category-analysis')
      ]);

      setData({
        byDept: deptRes.data.data.slice(0, 10), // Top 10
        byCampus: campusRes.data.data,
        byStatus: statusRes.data.data,
        byCategory: catRes.data.data
      });
    } catch (error) {
      console.error("Failed to fetch reports", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', flexDirection: 'column', gap: '1rem' }}>
      <RefreshCw size={32} style={{ animation: 'spin 2s linear infinite', color: 'var(--primary)' }} />
      <p style={{ color: 'var(--text-secondary)' }}>Generating Analytics Reports...</p>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem' }}>Management Analytics</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Enterprise-wide student issue insights and trends.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline" onClick={fetchReports}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card glass" style={{ borderLeft: '4px solid var(--primary)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)' }}>
            <Layers size={24} color="var(--primary)" />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>Total Issues</p>
            <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{data.byStatus.reduce((acc, curr) => acc + curr.count, 0)}</h3>
          </div>
        </div>
        
        <div className="card glass" style={{ borderLeft: '4px solid var(--success)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: '#D1FAE5', borderRadius: 'var(--radius-md)' }}>
            <MapPin size={24} color="var(--success)" />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>Active Campuses</p>
            <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{data.byCampus.length}</h3>
          </div>
        </div>

        <div className="card glass" style={{ borderLeft: '4px solid var(--warning)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: '#FEF3C7', borderRadius: 'var(--radius-md)' }}>
            <TrendingUp size={24} color="var(--warning)" />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>Avg Resolution</p>
            <h3 style={{ fontSize: '1.5rem', margin: 0 }}>36.5 hrs</h3>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Department Chart */}
        <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>Top 10 Departments by Issue Volume</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byDept} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                <XAxis type="number" />
                <YAxis dataKey="department_name" type="category" width={120} tick={{ fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'var(--background)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                <Bar dataKey="total_issues" fill="var(--primary)" radius={[0, 4, 4, 0]} name="Issues" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Chart */}
        <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>Enterprise Status Distribution</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.byStatus}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="count"
                  nameKey="status"
                >
                  {data.byStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status] || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                <Legend verticalAlign="bottom" height={36} formatter={(value) => <span style={{ textTransform: 'capitalize' }}>{value.replace('_', ' ')}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Campus Chart */}
        <div className="card" style={{ height: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>Issues per Campus</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byCampus} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="campus_name" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip cursor={{ fill: 'var(--background)' }} />
                <Bar dataKey="total_issues" fill="#10B981" radius={[4, 4, 0, 0]} name="Issues">
                  {data.byCampus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Chart */}
        <div className="card" style={{ height: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>Category Analysis</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.byCategory} margin={{ top: 20, right: 30, left: 20, bottom: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="category" angle={-45} textAnchor="end" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Legend verticalAlign="top" height={36} />
                <Line type="monotone" dataKey="count" stroke="var(--primary)" strokeWidth={3} name="Total" />
                <Line type="monotone" dataKey="urgent_count" stroke="var(--error)" strokeWidth={3} name="Urgent" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsDashboard;
