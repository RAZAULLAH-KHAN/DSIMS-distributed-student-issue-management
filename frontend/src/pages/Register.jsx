import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { 
  ShieldCheck, Mail, Lock, Loader2, User, Phone, 
  Hash, BookOpen, Building, GraduationCap, UserCog, CheckCircle 
} from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('student'); // 'student' or 'department_admin'
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Shared fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Student-specific fields
  const [studentId, setStudentId] = useState('');
  const [semester, setSemester] = useState('');
  const [contactNo, setContactNo] = useState('');
  
  // Campus & Department
  const [campuses, setCampuses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [campusId, setCampusId] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  // Fetch campuses on mount
  useEffect(() => {
    const fetchCampuses = async () => {
      try {
        const res = await api.get('/campuses');
        setCampuses(res.data || []);
      } catch (err) {
        console.error('Failed to fetch campuses', err);
      }
    };
    fetchCampuses();
  }, []);

  // Fetch departments when campus changes
  useEffect(() => {
    if (!campusId) {
      setDepartments([]);
      setDepartmentId('');
      return;
    }
    const fetchDepartments = async () => {
      try {
        const res = await api.get(`/departments?campus_id=${campusId}`);
        setDepartments(res.data || []);
        setDepartmentId('');
      } catch (err) {
        console.error('Failed to fetch departments', err);
      }
    };
    fetchDepartments();
  }, [campusId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (!campusId || !departmentId) {
      setError('Please select a campus and department.');
      return;
    }

    setIsLoading(true);

    try {
      if (role === 'student') {
        await api.post('/auth/register', {
          student_id: studentId,
          name,
          email,
          password,
          campus_id: campusId,
          department_id: departmentId,
          semester: parseInt(semester) || 1,
          contact_no: contactNo
        });
        setSuccess('Registration successful! Please check your email for verification (check server console for the verification link).');
      } else {
        // Department admin registration
        await api.post('/auth/register-admin', {
          name,
          email,
          password,
          campus_id: campusId,
          department_id: departmentId
        });
        setSuccess('Admin registration successful! You can now sign in.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #2563EB 100%)',
      padding: '2rem 1rem'
    }}>
      <div style={{ maxWidth: '520px', width: '100%' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            width: '64px',
            height: '64px',
            borderRadius: '16px',
            backgroundColor: 'rgba(255,255,255,0.2)',
            backdropFilter: 'blur(10px)',
            color: 'white',
            marginBottom: '0.75rem'
          }}>
            <ShieldCheck size={32} />
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem', color: 'white', fontWeight: 700 }}>Create Account</h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>Register for DSIMS Portal</p>
        </div>

        {/* Register Card */}
        <div className="card" style={{ padding: '2rem', borderRadius: '16px' }}>
          
          {/* Role Selector */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <button
              type="button"
              onClick={() => setRole('student')}
              style={{
                flex: 1,
                padding: '0.875rem',
                borderRadius: '12px',
                border: role === 'student' ? '2px solid var(--primary)' : '2px solid var(--border)',
                backgroundColor: role === 'student' ? 'var(--primary-light)' : 'transparent',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s ease'
              }}
            >
              <GraduationCap size={24} color={role === 'student' ? 'var(--primary)' : 'var(--text-tertiary)'} />
              <span style={{ fontWeight: 600, fontSize: '0.875rem', color: role === 'student' ? 'var(--primary)' : 'var(--text-secondary)' }}>Student</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('department_admin')}
              style={{
                flex: 1,
                padding: '0.875rem',
                borderRadius: '12px',
                border: role === 'department_admin' ? '2px solid var(--primary)' : '2px solid var(--border)',
                backgroundColor: role === 'department_admin' ? 'var(--primary-light)' : 'transparent',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s ease'
              }}
            >
              <UserCog size={24} color={role === 'department_admin' ? 'var(--primary)' : 'var(--text-tertiary)'} />
              <span style={{ fontWeight: 600, fontSize: '0.875rem', color: role === 'department_admin' ? 'var(--primary)' : 'var(--text-secondary)' }}>Dept. Admin</span>
            </button>
          </div>

          {/* Success message */}
          {success && (
            <div style={{ 
              backgroundColor: '#D1FAE5', color: '#065F46', padding: '1rem', borderRadius: 'var(--radius-md)', 
              marginBottom: '1.5rem', fontSize: '0.875rem', border: '1px solid #34D399',
              display: 'flex', alignItems: 'center', gap: '0.5rem'
            }}>
              <CheckCircle size={18} /> {success}
            </div>
          )}

          {/* Error message */}
          {error && (
            <div style={{ 
              backgroundColor: '#FEE2E2', color: '#991B1B', padding: '0.75rem', 
              borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.875rem', 
              border: '1px solid #F87171'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '50%', left: '0.75rem', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                  <User size={18} />
                </div>
                <input type="text" className="input" placeholder="Muhammad Ali" value={name} onChange={(e) => setName(e.target.value)} style={{ paddingLeft: '2.5rem' }} required />
              </div>
            </div>

            {/* Email */}
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '50%', left: '0.75rem', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                  <Mail size={18} />
                </div>
                <input type="email" className="input" placeholder="you@namal.edu.pk" value={email} onChange={(e) => setEmail(e.target.value)} style={{ paddingLeft: '2.5rem' }} required />
              </div>
            </div>

            {/* Student-specific fields */}
            {role === 'student' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="input-group">
                    <label className="input-label">Student ID</label>
                    <div style={{ position: 'relative' }}>
                      <div style={{ position: 'absolute', top: '50%', left: '0.75rem', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                        <Hash size={18} />
                      </div>
                      <input type="text" className="input" placeholder="2021-CS-001" value={studentId} onChange={(e) => setStudentId(e.target.value)} style={{ paddingLeft: '2.5rem' }} required />
                    </div>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Semester</label>
                    <div style={{ position: 'relative' }}>
                      <div style={{ position: 'absolute', top: '50%', left: '0.75rem', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                        <BookOpen size={18} />
                      </div>
                      <input type="number" className="input" placeholder="6" min="1" max="8" value={semester} onChange={(e) => setSemester(e.target.value)} style={{ paddingLeft: '2.5rem' }} required />
                    </div>
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Contact Number</label>
                  <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '50%', left: '0.75rem', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                      <Phone size={18} />
                    </div>
                    <input type="text" className="input" placeholder="03XX-XXXXXXX" value={contactNo} onChange={(e) => setContactNo(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
                  </div>
                </div>
              </>
            )}

            {/* Campus & Department */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="input-group">
                <label className="input-label">Campus</label>
                <select className="input" value={campusId} onChange={(e) => setCampusId(e.target.value)} required>
                  <option value="">Select Campus</option>
                  {campuses.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Department</label>
                <select className="input" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} required disabled={!campusId}>
                  <option value="">Select Department</option>
                  {departments.map(d => (
                    <option key={d._id} value={d._id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Password */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="input-group">
                <label className="input-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '50%', left: '0.75rem', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                    <Lock size={18} />
                  </div>
                  <input type="password" className="input" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={{ paddingLeft: '2.5rem' }} required />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '50%', left: '0.75rem', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                    <Lock size={18} />
                  </div>
                  <input type="password" className="input" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ paddingLeft: '2.5rem' }} required />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '0.75rem', fontSize: '1rem', marginTop: '0.5rem' }}
              disabled={isLoading}
            >
              {isLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : `Register as ${role === 'student' ? 'Student' : 'Dept. Admin'}`}
            </button>
          </form>
          
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
                Sign In
              </Link>
            </p>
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

export default Register;
