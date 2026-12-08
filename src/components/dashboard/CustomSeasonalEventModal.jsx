import React, { useEffect, useState } from 'react';
import { CloseIcon } from '../Icons';

const DEFAULT_CATEGORY_OPTIONS = [
  'All',
  'Dairy',
  'Bakery',
  'Beverages',
  'Pantry',
  'Produce',
  'Snacks',
  'Personal Care',
  'Household',
  'Other',
];

const emptyForm = {
  name: '',
  startDate: '',
  endDate: '',
  targetCategory: 'All',
  defaultPercent: '20',
  description: '',
};

export default function CustomSeasonalEventModal({
  isOpen,
  availableCategories = [],
  onClose,
  onSubmit,
  isSubmitting,
  submitError,
}) {
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setFormData(emptyForm);
      setErrors({});
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const categoryOptions = Array.from(
    new Set([...DEFAULT_CATEGORY_OPTIONS, ...availableCategories])
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!formData.name.trim()) {
      nextErrors.name = 'Event name is required.';
    }
    if (!formData.startDate) {
      nextErrors.startDate = 'Start date is required.';
    }
    if (!formData.endDate) {
      nextErrors.endDate = 'End date is required.';
    } else if (formData.startDate && formData.endDate < formData.startDate) {
      nextErrors.endDate = 'End date cannot be earlier than start date.';
    }

    const pct = Number(formData.defaultPercent);
    if (
      String(formData.defaultPercent).trim() === '' ||
      Number.isNaN(pct) ||
      pct < 0 ||
      pct > 200
    ) {
      nextErrors.defaultPercent =
        'Expected demand increase must be between 0% and 200%.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      name: formData.name.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      targetCategory: formData.targetCategory || 'All',
      defaultPercent: pct,
      description: formData.description.trim(),
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="seasonal-modal-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="seasonal-modal-title" className="modal-title">
              Add Custom Seasonal Event
            </h2>
            <p className="modal-subtitle">
              Select event dates and configure an expected demand increase
              percentage (saved in Cloud Firestore).
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <CloseIcon />
          </button>
        </div>

        {submitError && (
          <div className="auth-alert auth-alert-error" role="alert">
            <span>{submitError}</span>
          </div>
        )}

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="event-name" className="form-label">
              Event Name
            </label>
            <input
              id="event-name"
              name="name"
              type="text"
              className={`form-input${errors.name ? ' form-input-error' : ''}`}
              placeholder="e.g. Local Harvest Fair"
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="modal-grid-2">
            <div className="form-group">
              <label htmlFor="event-start-date" className="form-label">
                Start Date
              </label>
              <input
                id="event-start-date"
                name="startDate"
                type="date"
                className={`form-input${
                  errors.startDate ? ' form-input-error' : ''
                }`}
                value={formData.startDate}
                onChange={handleChange}
              />
              {errors.startDate && (
                <span className="field-error">{errors.startDate}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="event-end-date" className="form-label">
                End Date
              </label>
              <input
                id="event-end-date"
                name="endDate"
                type="date"
                className={`form-input${
                  errors.endDate ? ' form-input-error' : ''
                }`}
                value={formData.endDate}
                onChange={handleChange}
              />
              {errors.endDate && (
                <span className="field-error">{errors.endDate}</span>
              )}
            </div>
          </div>

          <div className="modal-grid-2">
            <div className="form-group">
              <label htmlFor="event-category" className="form-label">
                Target Category
              </label>
              <select
                id="event-category"
                name="targetCategory"
                className="form-input"
                value={formData.targetCategory}
                onChange={handleChange}
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="event-percent" className="form-label">
                Expected Demand Increase (%)
              </label>
              <input
                id="event-percent"
                name="defaultPercent"
                type="number"
                min="0"
                max="200"
                step="1"
                className={`form-input${
                  errors.defaultPercent ? ' form-input-error' : ''
                }`}
                value={formData.defaultPercent}
                onChange={handleChange}
              />
              {errors.defaultPercent && (
                <span className="field-error">{errors.defaultPercent}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="event-description" className="form-label">
              Planning Notes (Optional)
            </label>
            <input
              id="event-description"
              name="description"
              type="text"
              className="form-input"
              placeholder="Notes on expected customer traffic or key items"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting && <span className="spinner" aria-hidden="true" />}
              {isSubmitting ? 'Saving Event...' : 'Save Custom Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
