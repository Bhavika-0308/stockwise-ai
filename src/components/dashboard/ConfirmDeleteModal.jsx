import React, { useEffect } from 'react';
import { AlertTriangleIcon, CloseIcon } from '../Icons';

export default function ConfirmDeleteModal({
  product,
  onCancel,
  onConfirm,
  isDeleting,
  deleteError,
}) {
  useEffect(() => {
    if (!product) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, isDeleting, onCancel]);

  if (!product) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <div className="modal-delete-title-wrap">
            <span className="icon-box icon-box-amber" style={{ marginBottom: 0 }}>
              <AlertTriangleIcon />
            </span>
            <div>
              <h2 id="delete-modal-title" className="modal-title">
                Delete Product
              </h2>
              <p className="modal-subtitle">This action cannot be undone.</p>
            </div>
          </div>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close confirmation"
          >
            <CloseIcon />
          </button>
        </div>

        {deleteError && (
          <div className="auth-alert auth-alert-error" role="alert">
            <span>{deleteError}</span>
          </div>
        )}

        <p className="modal-confirm-text">
          Are you sure you want to remove <strong>{product.name}</strong> from
          your inventory?
        </p>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting && <span className="spinner" aria-hidden="true" />}
            {isDeleting ? 'Deleting...' : 'Delete Product'}
          </button>
        </div>
      </div>
    </div>
  );
}
