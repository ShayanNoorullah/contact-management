import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../components/layout/Navbar';
import ChangePasswordModal from '../components/auth/ChangePasswordModal';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';

const ProfilePage = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await authService.getProfile();
        if (res.success) {
          setProfile(res.data);
          updateUser(res.data);
        }
      } catch (err) {
        toast.error('Failed to load profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.info('You have been logged out.');
  };

  const displayData = profile || user;

  const initials = displayData
    ? `${displayData.firstName?.[0] || ''}${displayData.lastName?.[0] || ''}`.toUpperCase()
    : '?';

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div className="page-header">
          <h1>My Profile</h1>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <span className="spinner" />
          </div>
        ) : (
          <div className="profile-card">
            <div className="profile-avatar">{initials}</div>

            <div className="profile-name">
              {displayData?.firstName} {displayData?.lastName}
            </div>
            <div className="profile-meta">
              Member since {formatDate(displayData?.createdAt)}
            </div>

            <div className="profile-info-row">
              <span className="profile-info-label">Email</span>
              <span>{displayData?.email || '—'}</span>
            </div>
            <div className="profile-info-row">
              <span className="profile-info-label">Phone</span>
              <span>{displayData?.phoneNumber || '—'}</span>
            </div>

            <div className="profile-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setShowPasswordModal(true)}
              >
                <Icon name="lock" /> Change Password
              </button>
              <button className="btn btn-danger" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        )}
      </main>

      {showPasswordModal && (
        <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />
      )}
    </div>
  );
};

export default ProfilePage;
