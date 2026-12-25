import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import { DEMO } from '../services/api';
import { DEMO_CREDENTIALS } from '../demo/backend';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const signIn = async (user, pass) => {
    setError('');
    setLoading(true);

    try {
      const res = await authService.login(user, pass);
      if (res.success) {
        login(res.data, res.data.token);
        toast.success('Welcome back!');
        navigate('/contacts');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    signIn(username, password);
  };

  const openDemo = () => signIn(DEMO_CREDENTIALS.username, DEMO_CREDENTIALS.password);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back</h2>
        <p className="subtitle">Sign in to your account</p>

        {DEMO && (
          <div className="demo-hint">
            <div>
              <strong>Try the demo</strong>
              <span>Sample contacts, saved only in this browser.</span>
            </div>
            <button type="button" className="btn btn-primary btn-sm demo-btn" onClick={openDemo} disabled={loading}>
              Open demo
            </button>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email or Phone Number</label>
            <input
              type="text"
              placeholder="Enter email or phone"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/register">Register here</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
