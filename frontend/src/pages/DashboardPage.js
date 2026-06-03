import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import contactService from '../services/contactService';
import authService from '../services/authService';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ total: 0, recent: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, contactsRes] = await Promise.all([
          authService.getProfile(),
          contactService.getContacts(0, 5),
        ]);
        setProfile(profileRes.data.data);
        const contactData = contactsRes.data;
        setStats({
          total: contactData.data?.totalElements ?? 0,
          recent: contactData.data?.content ?? [],
        });
      } catch {
        toast.error('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const displayProfile = profile || user;
  const initials = displayProfile
    ? `${displayProfile.firstName?.[0] ?? ''}${displayProfile.lastName?.[0] ?? ''}`.toUpperCase()
    : '?';

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-screen">Loading dashboard...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">
              Welcome back, {displayProfile?.firstName ?? 'User'} 👋
            </h1>
            <p className="dashboard-subtitle">Here's an overview of your contact management system.</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="dashboard-stats">
          <div className="stat-card stat-card--blue">
            <div className="stat-card__icon">📋</div>
            <div className="stat-card__info">
              <span className="stat-card__number">{stats.total}</span>
              <span className="stat-card__label">Total Contacts</span>
            </div>
          </div>
          <div className="stat-card stat-card--purple">
            <div className="stat-card__icon">🕐</div>
            <div className="stat-card__info">
              <span className="stat-card__number">{stats.recent.length}</span>
              <span className="stat-card__label">Recent Contacts</span>
            </div>
          </div>
          <div className="stat-card stat-card--green">
            <div className="stat-card__icon">👤</div>
            <div className="stat-card__info">
              <span className="stat-card__number">{displayProfile?.email ? 'Email' : 'Phone'}</span>
              <span className="stat-card__label">Login Method</span>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Recent Contacts */}
          <div className="dashboard-card">
            <div className="dashboard-card__header">
              <h2 className="dashboard-card__title">Recent Contacts</h2>
              <button className="btn-link" onClick={() => navigate('/contacts')}>
                View all →
              </button>
            </div>
            {stats.recent.length === 0 ? (
              <div className="dashboard-empty">
                <p>No contacts yet.</p>
                <button className="btn btn-primary" onClick={() => navigate('/contacts')}>
                  Add your first contact
                </button>
              </div>
            ) : (
              <ul className="recent-contacts-list">
                {stats.recent.map((contact) => {
                  const ci = `${contact.firstName?.[0] ?? ''}${contact.lastName?.[0] ?? ''}`.toUpperCase();
                  const primaryEmail = contact.emails?.[0]?.email ?? '—';
                  return (
                    <li key={contact.id} className="recent-contact-item">
                      <div className="recent-contact-avatar">{ci}</div>
                      <div className="recent-contact-info">
                        <span className="recent-contact-name">
                          {contact.firstName} {contact.lastName}
                        </span>
                        {contact.title && (
                          <span className="recent-contact-title">{contact.title}</span>
                        )}
                        <span className="recent-contact-email">{primaryEmail}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* User Profile Summary */}
          <div className="dashboard-card">
            <div className="dashboard-card__header">
              <h2 className="dashboard-card__title">Your Profile</h2>
              <button className="btn-link" onClick={() => navigate('/profile')}>
                Manage →
              </button>
            </div>
            <div className="profile-summary">
              <div className="profile-summary__avatar">{initials}</div>
              <div className="profile-summary__name">
                {displayProfile?.firstName} {displayProfile?.lastName}
              </div>
              {displayProfile?.email && (
                <div className="profile-summary__detail">
                  <span className="profile-summary__label">Email</span>
                  <span className="profile-summary__value">{displayProfile.email}</span>
                </div>
              )}
              {displayProfile?.phoneNumber && (
                <div className="profile-summary__detail">
                  <span className="profile-summary__label">Phone</span>
                  <span className="profile-summary__value">{displayProfile.phoneNumber}</span>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
              <h3 className="quick-actions__title">Quick Actions</h3>
              <div className="quick-actions__buttons">
                <button className="btn btn-primary" onClick={() => navigate('/contacts')}>
                  📋 Manage Contacts
                </button>
                <button className="btn btn-secondary" onClick={() => navigate('/profile')}>
                  🔒 Change Password
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
