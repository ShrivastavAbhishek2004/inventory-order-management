import './DeleteConfirm.css';

export default function DeleteConfirm({ isOpen, onClose, onConfirm, title, message, loading }) {
  if (!isOpen) return null;

  return (
    <div className="delete-overlay" onClick={onClose}>
      <div className="delete-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="delete-icon-wrapper">
          <span className="delete-icon">⚠️</span>
        </div>
        <h3 className="delete-title">{title || 'Confirm Delete'}</h3>
        <p className="delete-message">
          {message || 'Are you sure you want to delete this item? This action cannot be undone.'}
        </p>
        <div className="delete-actions">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
