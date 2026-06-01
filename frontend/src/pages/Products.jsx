import { useState, useEffect, useMemo } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/api.js';
import Modal from '../components/Modal.jsx';
import DeleteConfirm from '../components/DeleteConfirm.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { showToast } from '../components/Toast.jsx';
import './Products.css';

const emptyForm = { name: '', sku: '', price: '', quantity: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await getProducts();
      setProducts(res.data);
    } catch (err) {
      showToast(err.message || 'Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      sku: product.sku,
      price: String(product.price),
      quantity: String(product.quantity),
    });
    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingProduct(null);
    setForm(emptyForm);
    setErrors({});
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.sku.trim()) errs.sku = 'SKU is required';
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0)
      errs.price = 'Price must be greater than 0';
    if (form.quantity === '' || isNaN(form.quantity) || Number(form.quantity) < 0)
      errs.quantity = 'Quantity must be 0 or greater';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: parseFloat(form.price),
      quantity: parseInt(form.quantity, 10),
    };

    try {
      setSubmitting(true);
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        showToast('Product updated successfully', 'success');
      } else {
        await createProduct(payload);
        showToast('Product created successfully', 'success');
      }
      closeModal();
      fetchProducts();
    } catch (err) {
      showToast(err.message || 'Operation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteProduct(deleteTarget.id);
      showToast('Product deleted successfully', 'success');
      setDeleteTarget(null);
      fetchProducts();
    } catch (err) {
      showToast(err.message || 'Failed to delete product', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading products..." />;
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">{products.length} products in inventory</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <span>+</span> Add Product
        </button>
      </div>

      <div className="products-toolbar">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <span className="empty-state-icon">📦</span>
            <h3 className="empty-state-title">
              {search ? 'No products match your search' : 'No products yet'}
            </h3>
            <p className="empty-state-text">
              {search
                ? 'Try adjusting your search terms'
                : 'Get started by adding your first product'}
            </p>
            {!search && (
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={openAddModal}>
                <span>+</span> Add Product
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Quantity</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                    {product.name}
                  </td>
                  <td>
                    <code className="sku-code">{product.sku}</code>
                  </td>
                  <td style={{ fontWeight: 500, color: 'var(--accent-emerald)' }}>
                    ${product.price.toFixed(2)}
                  </td>
                  <td>
                    <span
                      className={
                        product.quantity <= 5
                          ? 'stock-badge stock-critical'
                          : product.quantity <= 10
                          ? 'stock-badge stock-low'
                          : 'stock-badge stock-ok'
                      }
                    >
                      {product.quantity}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="table-actions">
                      <button
                        className="btn btn-secondary btn-icon"
                        title="Edit"
                        onClick={() => openEditModal(product)}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-secondary btn-icon"
                        title="Delete"
                        onClick={() => setDeleteTarget(product)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
      >
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label">Product Name</label>
            <input
              type="text"
              className={`form-input${errors.name ? ' error' : ''}`}
              placeholder="Enter product name"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">SKU</label>
            <input
              type="text"
              className={`form-input${errors.sku ? ' error' : ''}`}
              placeholder="Enter SKU code"
              value={form.sku}
              onChange={(e) => handleChange('sku', e.target.value)}
            />
            {errors.sku && <span className="form-error">{errors.sku}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className={`form-input${errors.price ? ' error' : ''}`}
                placeholder="0.00"
                value={form.price}
                onChange={(e) => handleChange('price', e.target.value)}
              />
              {errors.price && <span className="form-error">{errors.price}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input
                type="number"
                min="0"
                className={`form-input${errors.quantity ? ' error' : ''}`}
                placeholder="0"
                value={form.quantity}
                onChange={(e) => handleChange('quantity', e.target.value)}
              />
              {errors.quantity && <span className="form-error">{errors.quantity}</span>}
            </div>
          </div>

          <div className="modal-form-actions">
            <button type="button" className="btn btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? 'Saving...'
                : editingProduct
                ? 'Update Product'
                : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteConfirm
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
      />
    </div>
  );
}
