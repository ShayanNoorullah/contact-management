import React from 'react';
import Icon from '../Icon';

const DeleteConfirmModal = ({ contact, onClose, onConfirm, loading }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Delete Contact</h3>
          <button className="btn-icon" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>

        <p style={{ color: '#555', lineHeight: '1.5' }}>
          Are you sure you want to delete{' '}
          <strong>{contact?.firstName} {contact?.lastName}</strong>?
          This action cannot be undone.
        </p>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <span className="spinner" /> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
