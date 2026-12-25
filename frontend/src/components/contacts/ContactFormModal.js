import React, { useState, useEffect } from 'react';
import Icon from '../Icon';

const EMAIL_LABELS = ['work', 'personal', 'other'];
const PHONE_LABELS = ['work', 'home', 'personal', 'mobile', 'other'];

const emptyEmail = () => ({ email: '', label: 'work' });
const emptyPhone = () => ({ phoneNumber: '', label: 'mobile' });

const ContactFormModal = ({ contact, onClose, onSave, loading }) => {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    title: '',
    emails: [emptyEmail()],
    phones: [emptyPhone()],
  });

  useEffect(() => {
    if (contact) {
      setForm({
        firstName: contact.firstName || '',
        lastName: contact.lastName || '',
        title: contact.title || '',
        emails: contact.emails?.length ? contact.emails : [emptyEmail()],
        phones: contact.phones?.length ? contact.phones : [emptyPhone()],
      });
    }
  }, [contact]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Email handlers
  const handleEmailChange = (index, field, value) => {
    const updated = form.emails.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    setForm({ ...form, emails: updated });
  };

  const addEmail = () => setForm({ ...form, emails: [...form.emails, emptyEmail()] });

  const removeEmail = (index) => {
    setForm({ ...form, emails: form.emails.filter((_, i) => i !== index) });
  };

  // Phone handlers
  const handlePhoneChange = (index, field, value) => {
    const updated = form.phones.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    setForm({ ...form, phones: updated });
  };

  const addPhone = () => setForm({ ...form, phones: [...form.phones, emptyPhone()] });

  const removePhone = (index) => {
    setForm({ ...form, phones: form.phones.filter((_, i) => i !== index) });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      title: form.title.trim(),
      emails: form.emails.filter((e) => e.email.trim()),
      phones: form.phones.filter((p) => p.phoneNumber.trim()),
    };
    onSave(payload);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{contact ? 'Edit Contact' : 'New Contact'}</h3>
          <button className="btn-icon" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>First Name *</label>
              <input
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="Jane"
                required
              />
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="Smith"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Title / Position</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Software Engineer"
            />
          </div>

          {/* Email Fields */}
          <div className="section-label">Email Addresses</div>
          <div className="field-list">
            {form.emails.map((entry, index) => (
              <div className="field-row" key={index}>
                <input
                  className="flex-grow"
                  type="email"
                  placeholder="email@example.com"
                  value={entry.email}
                  onChange={(e) => handleEmailChange(index, 'email', e.target.value)}
                />
                <select
                  value={entry.label}
                  onChange={(e) => handleEmailChange(index, 'label', e.target.value)}
                >
                  {EMAIL_LABELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                {form.emails.length > 1 && (
                  <button type="button" className="btn-icon" onClick={() => removeEmail(index)} aria-label="Remove"><Icon name="trash" /></button>
                )}
              </div>
            ))}
          </div>
          <button type="button" className="add-field-btn" onClick={addEmail}>
            + Add Email
          </button>

          {/* Phone Fields */}
          <div className="section-label">Phone Numbers</div>
          <div className="field-list">
            {form.phones.map((entry, index) => (
              <div className="field-row" key={index}>
                <input
                  className="flex-grow"
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={entry.phoneNumber}
                  onChange={(e) => handlePhoneChange(index, 'phoneNumber', e.target.value)}
                />
                <select
                  value={entry.label}
                  onChange={(e) => handlePhoneChange(index, 'label', e.target.value)}
                >
                  {PHONE_LABELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                {form.phones.length > 1 && (
                  <button type="button" className="btn-icon" onClick={() => removePhone(index)} aria-label="Remove"><Icon name="trash" /></button>
                )}
              </div>
            ))}
          </div>
          <button type="button" className="add-field-btn" onClick={addPhone}>
            + Add Phone
          </button>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? <span className="spinner" /> : (contact ? 'Save Changes' : 'Create Contact')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactFormModal;
