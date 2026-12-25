import React, { useState, useEffect, useCallback } from 'react';
import Icon from '../components/Icon';
import { toast } from 'react-toastify';
import Navbar from '../components/layout/Navbar';
import ContactFormModal from '../components/contacts/ContactFormModal';
import DeleteConfirmModal from '../components/contacts/DeleteConfirmModal';
import contactService from '../services/contactService';

const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [deletingContact, setDeletingContact] = useState(null);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await contactService.getContacts(currentPage, pageSize, search);
      if (res.success) {
        setContacts(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      }
    } catch (err) {
      toast.error('Failed to load contacts.');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, search]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setCurrentPage(0);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleCreate = async (data) => {
    setFormLoading(true);
    try {
      await contactService.createContact(data);
      toast.success('Contact created!');
      setShowCreateModal(false);
      fetchContacts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create contact.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    setFormLoading(true);
    try {
      await contactService.updateContact(editingContact.id, data);
      toast.success('Contact updated!');
      setEditingContact(null);
      fetchContacts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update contact.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    setFormLoading(true);
    try {
      await contactService.deleteContact(deletingContact.id);
      toast.success('Contact deleted.');
      setDeletingContact(null);
      if (contacts.length === 1 && currentPage > 0) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchContacts();
      }
    } catch (err) {
      toast.error('Failed to delete contact.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await contactService.exportContacts();
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'contacts.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Contacts exported!');
    } catch {
      toast.error('Failed to export contacts.');
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const res = await contactService.importContacts(file);
      toast.success(res.message || 'Contacts imported!');
      fetchContacts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to import contacts.');
    }
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    const pages = [];
    const start = Math.max(0, currentPage - 2);
    const end = Math.min(totalPages - 1, currentPage + 2);

    for (let i = start; i <= end; i++) {
      pages.push(
        <button
          key={i}
          className={`page-btn ${i === currentPage ? 'active' : ''}`}
          onClick={() => setCurrentPage(i)}
        >
          {i + 1}
        </button>
      );
    }

    return (
      <div className="pagination">
        <button
          className="page-btn"
          disabled={currentPage === 0}
          onClick={() => setCurrentPage(0)}
        >
          «
        </button>
        <button
          className="page-btn"
          disabled={currentPage === 0}
          onClick={() => setCurrentPage(currentPage - 1)}
        >
          ‹
        </button>
        {pages}
        <button
          className="page-btn"
          disabled={currentPage === totalPages - 1}
          onClick={() => setCurrentPage(currentPage + 1)}
        >
          ›
        </button>
        <button
          className="page-btn"
          disabled={currentPage === totalPages - 1}
          onClick={() => setCurrentPage(totalPages - 1)}
        >
          »
        </button>
        <span className="pagination-info">
          {totalElements} contact{totalElements !== 1 ? 's' : ''}
        </span>
      </div>
    );
  };

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div className="page-header">
          <h1>Contacts</h1>
          <div className="import-export-bar">
            <button className="btn btn-secondary btn-sm" onClick={handleExport}>
              <Icon name="download" /> Export CSV
            </button>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              <Icon name="upload" /> Import CSV
              <input
                type="file"
                accept=".csv"
                style={{ display: 'none' }}
                onChange={handleImport}
              />
            </label>
            <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => setShowCreateModal(true)}>
              <Icon name="plus" /> New contact
            </button>
          </div>
        </div>

        <div className="search-bar">
          <Icon name="search" className="search-icon" />
          <input
            type="text"
            placeholder="Search by name..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          {searchInput && (
            <button className="btn btn-secondary btn-sm" onClick={() => setSearchInput('')}>
              Clear
            </button>
          )}
        </div>

        <div className="contacts-table-wrapper">
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <span className="spinner" />
            </div>
          ) : contacts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Icon name="inbox" size={36} /></div>
              <p>{search ? 'No contacts match your search.' : 'No contacts yet. Add your first one!'}</p>
            </div>
          ) : (
            <>
              <table className="contacts-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Title</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact) => (
                    <tr key={contact.id}>
                      <td>
                        <div className="contact-name-cell">
                          <div className="contact-avatar">
                            {getInitials(contact.firstName, contact.lastName)}
                          </div>
                          <span>
                            {contact.firstName} {contact.lastName}
                          </span>
                        </div>
                      </td>
                      <td>{contact.title || '—'}</td>
                      <td>
                        {contact.emails?.slice(0, 1).map((e) => (
                          <span key={e.id}>
                            {e.email}{' '}
                            <span className="badge">{e.label}</span>
                          </span>
                        )) || '—'}
                      </td>
                      <td>
                        {contact.phones?.slice(0, 1).map((p) => (
                          <span key={p.id}>
                            {p.phoneNumber}{' '}
                            <span className="badge">{p.label}</span>
                          </span>
                        )) || '—'}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditingContact(contact)}
                          >
                            <Icon name="edit" /> Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setDeletingContact(contact)}
                          >
                            <Icon name="trash" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {renderPagination()}
            </>
          )}
        </div>
      </main>

      {showCreateModal && (
        <ContactFormModal
          contact={null}
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreate}
          loading={formLoading}
        />
      )}

      {editingContact && (
        <ContactFormModal
          contact={editingContact}
          onClose={() => setEditingContact(null)}
          onSave={handleUpdate}
          loading={formLoading}
        />
      )}

      {deletingContact && (
        <DeleteConfirmModal
          contact={deletingContact}
          onClose={() => setDeletingContact(null)}
          onConfirm={handleDelete}
          loading={formLoading}
        />
      )}
    </div>
  );
};

export default ContactsPage;
