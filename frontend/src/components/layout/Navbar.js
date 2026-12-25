import React from 'react';
import Icon from '../Icon';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : '?';

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        <span className="brand-mark"><Icon name="book" size={18} /></span> ContactHub
      </Link>
      <div className="navbar-nav">
        <Link
          to="/dashboard"
          className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
        >
          Dashboard
        </Link>
        <Link
          to="/contacts"
          className={`nav-link ${location.pathname === '/contacts' ? 'active' : ''}`}
        >
          Contacts
        </Link>
        <Link
          to="/profile"
          className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`}
        >
          <span className="nav-avatar">{initials}</span> {user?.firstName}
        </Link>
        <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
          <Icon name="logout" /> Sign out
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
