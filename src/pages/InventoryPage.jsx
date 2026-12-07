import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import ProductFormModal from '../components/dashboard/ProductFormModal';
import ConfirmDeleteModal from '../components/dashboard/ConfirmDeleteModal';
import {
  AlertTriangleIcon,
  BoxesIcon,
  CheckCircleIcon,
  DollarSignIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from '../components/Icons';
import {
  addProduct,
  deleteProduct,
  getFirestoreErrorMessage,
  subscribeToProducts,
  updateProduct,
} from '../services/productService';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export default function InventoryPage() {
  const { currentUser } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!currentUser?.uid) return undefined;

    setLoading(true);
    setLoadError('');

    const unsubscribe = subscribeToProducts(
      currentUser.uid,
      (items) => {
        setProducts(items);
        setLoading(false);
        setLoadError('');
      },
      (error) => {
        setLoadError(
          getFirestoreErrorMessage(
            error,
            'Failed to load inventory products from Cloud Firestore.'
          )
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser?.uid, retryToken]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((item) => item.category).filter(Boolean))
    ).sort();
    return ['All', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const queryText = searchTerm.trim().toLowerCase();

    return products.filter((item) => {
      const matchesName = item.name?.toLowerCase().includes(queryText);
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      return matchesName && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const summary = useMemo(() => {
    let totalValue = 0;
    let lowStockCount = 0;

    products.forEach((item) => {
      const stock = Number(item.currentStock) || 0;
      const minStock = Number(item.minStock) || 0;
      const price = Number(item.unitPrice) || 0;

      totalValue += stock * price;
      if (stock <= minStock) {
        lowStockCount += 1;
      }
    });

    return {
      totalProducts: products.length,
      totalValue,
      lowStockCount,
    };
  }, [products]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormError('');
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSaving) return;
    setIsFormOpen(false);
    setEditingProduct(null);
    setFormError('');
  };

  const handleSaveProduct = async (productData) => {
    if (!currentUser?.uid) return;

    setIsSaving(true);
    setFormError('');

    try {
      if (editingProduct) {
        await updateProduct(currentUser.uid, editingProduct.id, productData);
        setFeedback({
          type: 'success',
          text: `"${productData.name}" was updated successfully.`,
        });
      } else {
        await addProduct(currentUser.uid, productData);
        setFeedback({
          type: 'success',
          text: `"${productData.name}" was added to your inventory.`,
        });
      }
      setIsFormOpen(false);
      setEditingProduct(null);
    } catch (error) {
      setFormError(
        getFirestoreErrorMessage(
          error,
          'Could not save product to Cloud Firestore. Please try again.'
        )
      );
    } finally {
      setIsSaving(false);
    }
  };

  const openDeleteModal = (product) => {
    setDeleteError('');
    setDeletingProduct(product);
  };

  const handleConfirmDelete = async () => {
    if (!currentUser?.uid || !deletingProduct) return;

    setIsDeleting(true);
    setDeleteError('');

    try {
      const deletedName = deletingProduct.name;
      await deleteProduct(currentUser.uid, deletingProduct.id);
      setDeletingProduct(null);
      setFeedback({
        type: 'success',
        text: `"${deletedName}" was removed from your inventory.`,
      });
    } catch (error) {
      setDeleteError(
        getFirestoreErrorMessage(
          error,
          'Could not delete product from Cloud Firestore. Please try again.'
        )
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
  };

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Inventory Management</h1>
          <p className="dash-page-subtitle">
            Manage your store products, track low-stock alerts, and monitor
            total inventory value in real time.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <PlusIcon size={18} />
          Add Product
        </button>
      </div>

      {feedback && (
        <div
          className={`auth-alert auth-alert-${feedback.type} inv-feedback-banner`}
          role="status"
        >
          <div className="inv-feedback-content">
            <CheckCircleIcon size={18} />
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            className="inv-feedback-dismiss"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <section className="inv-stats-grid" aria-label="Inventory summary">
        <StatCard
          label="Total Products"
          value={loading ? '...' : String(summary.totalProducts)}
          note="Active items stored in your catalog"
          accent="navy"
          icon={<BoxesIcon />}
        />
        <StatCard
          label="Total Inventory Value"
          value={loading ? '...' : currencyFormatter.format(summary.totalValue)}
          note="Sum of current stock × unit price"
          accent="teal"
          icon={<DollarSignIcon />}
        />
        <StatCard
          label="Low Stock Products"
          value={loading ? '...' : String(summary.lowStockCount)}
          note="Products at or below minimum stock"
          accent="amber"
          icon={<AlertTriangleIcon />}
        />
      </section>

      {/* Search & Category Filter Toolbar */}
      <section className="dash-card">
        <div className="inv-toolbar">
          <div className="inv-search-wrap">
            <span className="inv-search-icon">
              <SearchIcon size={17} />
            </span>
            <input
              type="search"
              className="form-input inv-search-input"
              placeholder="Search products by name..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search products by name"
            />
          </div>

          <div className="inv-filter-wrap">
            <label htmlFor="category-filter" className="inv-filter-label">
              Category:
            </label>
            <select
              id="category-filter"
              className="form-input inv-filter-select"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === 'All' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="inv-loading-state" aria-busy="true">
            <span className="spinner spinner-lg" aria-hidden="true" />
            <p className="auth-subtitle">Loading your inventory from Cloud Firestore...</p>
          </div>
        ) : loadError ? (
          /* Error State */
          <div className="inv-error-state" role="alert">
            <div className="auth-alert auth-alert-error" style={{ justifyContent: 'center' }}>
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRetryToken((prev) => prev + 1)}
            >
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          /* Empty Database State */
          <EmptyState
            title="No Products in Your Inventory Yet"
            description="Add your first store product to start tracking stock levels, low-stock warnings, and total inventory value."
            actionTo={null}
            secondaryAction={
              <button
                type="button"
                className="btn btn-primary"
                onClick={openAddModal}
              >
                <PlusIcon size={18} />
                Add Your First Product
              </button>
            }
          />
        ) : filteredProducts.length === 0 ? (
          /* Empty Filter State */
          <EmptyState
            title="No Matching Products Found"
            description="No products matched your current search or category filter."
            actionTo={null}
            secondaryAction={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            }
          />
        ) : (
          /* Product Table */
          <div className="dash-table-wrap">
            <table className="dash-table inv-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Current Stock</th>
                  <th>Minimum Stock</th>
                  <th>Unit Price</th>
                  <th>Daily Sales</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const isLowStock =
                    Number(product.currentStock) <= Number(product.minStock);

                  return (
                    <tr
                      key={product.id}
                      className={isLowStock ? 'inv-row-low-stock' : ''}
                    >
                      <td>
                        <div className="dash-table-primary">{product.name}</div>
                      </td>
                      <td>
                        <span className="inv-category-tag">{product.category}</span>
                      </td>
                      <td>
                        <strong>{product.currentStock}</strong>
                      </td>
                      <td>{product.minStock}</td>
                      <td>{currencyFormatter.format(Number(product.unitPrice) || 0)}</td>
                      <td>{product.dailySales} / day</td>
                      <td>
                        <span
                          className={`badge ${
                            isLowStock ? 'badge-amber' : 'badge-green'
                          }`}
                        >
                          {isLowStock ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>
                      <td>
                        <div className="inv-actions-cell">
                          <button
                            type="button"
                            className="inv-action-btn"
                            onClick={() => openEditModal(product)}
                            aria-label={`Edit ${product.name}`}
                            title="Edit product"
                          >
                            <EditIcon size={16} />
                          </button>
                          <button
                            type="button"
                            className="inv-action-btn inv-action-delete"
                            onClick={() => openDeleteModal(product)}
                            aria-label={`Delete ${product.name}`}
                            title="Delete product"
                          >
                            <TrashIcon size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ProductFormModal
        isOpen={isFormOpen}
        initialProduct={editingProduct}
        onClose={closeFormModal}
        onSubmit={handleSaveProduct}
        isSubmitting={isSaving}
        submitError={formError}
      />

      <ConfirmDeleteModal
        product={deletingProduct}
        onCancel={() => !isDeleting && setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        deleteError={deleteError}
      />
    </div>
  );
}
