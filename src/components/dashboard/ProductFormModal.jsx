import React, { useEffect, useState } from 'react';
import { CloseIcon } from '../Icons';

const DEFAULT_CATEGORIES = [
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
  category: 'Pantry',
  currentStock: '',
  minStock: '',
  unitPrice: '',
  dailySales: '',
};

export default function ProductFormModal({
  isOpen,
  initialProduct,
  onClose,
  onSubmit,
  isSubmitting,
  submitError,
}) {
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const isEditMode = Boolean(initialProduct);

  useEffect(() => {
    if (!isOpen) return;

    if (initialProduct) {
      setFormData({
        name: initialProduct.name || '',
        category: initialProduct.category || 'Pantry',
        currentStock: String(initialProduct.currentStock ?? ''),
        minStock: String(initialProduct.minStock ?? ''),
        unitPrice: String(initialProduct.unitPrice ?? ''),
        dailySales: String(initialProduct.dailySales ?? ''),
      });
    } else {
      setFormData(emptyForm);
    }
    setErrors({});
  }, [isOpen, initialProduct]);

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

  const categories =
    initialProduct?.category && !DEFAULT_CATEGORIES.includes(initialProduct.category)
      ? [initialProduct.category, ...DEFAULT_CATEGORIES]
      : DEFAULT_CATEGORIES;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.name.trim()) {
      nextErrors.name = 'Product name is required.';
    }
    if (!formData.category.trim()) {
      nextErrors.category = 'Category is required.';
    }

    const numericFields = [
      { key: 'currentStock', label: 'Current stock' },
      { key: 'minStock', label: 'Minimum stock' },
      { key: 'unitPrice', label: 'Unit price' },
      { key: 'dailySales', label: 'Daily sales' },
    ];

    numericFields.forEach(({ key, label }) => {
      const raw = String(formData[key]).trim();
      const num = Number(raw);
      if (raw === '' || Number.isNaN(num)) {
        nextErrors[key] = `${label} is required.`;
      } else if (num < 0) {
        nextErrors[key] = `${label} cannot be negative.`;
      }
    });

    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      name: formData.name.trim(),
      category: formData.category.trim(),
      currentStock: Number(formData.currentStock),
      minStock: Number(formData.minStock),
      unitPrice: Number(formData.unitPrice),
      dailySales: Number(formData.dailySales),
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="product-modal-title" className="modal-title">
              {isEditMode ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="modal-subtitle">
              {isEditMode
                ? 'Update product stock levels, pricing, and daily sales rate.'
                : 'Enter product details to save to your store inventory.'}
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
          <div className="modal-grid-2">
            <div className="form-group">
              <label htmlFor="prod-name" className="form-label">
                Product Name
              </label>
              <input
                id="prod-name"
                name="name"
                type="text"
                className={`form-input${errors.name ? ' form-input-error' : ''}`}
                placeholder="e.g. Whole Milk (1L)"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="prod-category" className="form-label">
                Category
              </label>
              <select
                id="prod-category"
                name="category"
                className={`form-input${errors.category ? ' form-input-error' : ''}`}
                value={formData.category}
                onChange={handleChange}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <span className="field-error">{errors.category}</span>
              )}
            </div>
          </div>

          <div className="modal-grid-2">
            <div className="form-group">
              <label htmlFor="prod-current-stock" className="form-label">
                Current Stock
              </label>
              <input
                id="prod-current-stock"
                name="currentStock"
                type="number"
                min="0"
                step="1"
                className={`form-input${errors.currentStock ? ' form-input-error' : ''}`}
                placeholder="0"
                value={formData.currentStock}
                onChange={handleChange}
              />
              {errors.currentStock && (
                <span className="field-error">{errors.currentStock}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="prod-min-stock" className="form-label">
                Minimum Stock
              </label>
              <input
                id="prod-min-stock"
                name="minStock"
                type="number"
                min="0"
                step="1"
                className={`form-input${errors.minStock ? ' form-input-error' : ''}`}
                placeholder="0"
                value={formData.minStock}
                onChange={handleChange}
              />
              {errors.minStock && (
                <span className="field-error">{errors.minStock}</span>
              )}
            </div>
          </div>

          <div className="modal-grid-2">
            <div className="form-group">
              <label htmlFor="prod-unit-price" className="form-label">
                Unit Price ($)
              </label>
              <input
                id="prod-unit-price"
                name="unitPrice"
                type="number"
                min="0"
                step="0.01"
                className={`form-input${errors.unitPrice ? ' form-input-error' : ''}`}
                placeholder="0.00"
                value={formData.unitPrice}
                onChange={handleChange}
              />
              {errors.unitPrice && (
                <span className="field-error">{errors.unitPrice}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="prod-daily-sales" className="form-label">
                Daily Sales (Units/Day)
              </label>
              <input
                id="prod-daily-sales"
                name="dailySales"
                type="number"
                min="0"
                step="0.1"
                className={`form-input${errors.dailySales ? ' form-input-error' : ''}`}
                placeholder="0"
                value={formData.dailySales}
                onChange={handleChange}
              />
              {errors.dailySales && (
                <span className="field-error">{errors.dailySales}</span>
              )}
            </div>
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
              {isSubmitting
                ? isEditMode
                  ? 'Saving...'
                  : 'Adding...'
                : isEditMode
                ? 'Save Changes'
                : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
