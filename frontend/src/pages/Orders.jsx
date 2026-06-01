import { useState, useEffect, useCallback, Fragment } from 'react';
import {
  getOrders,
  getOrder,
  createOrder,
  deleteOrder,
  getProducts,
  getCustomers,
} from '../services/api.js';
import Modal from '../components/Modal.jsx';
import DeleteConfirm from '../components/DeleteConfirm.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { showToast } from '../components/Toast.jsx';
import './Orders.css';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [expandedOrderData, setExpandedOrderData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [orderItems, setOrderItems] = useState([{ product_id: '', quantity: '' }]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await getOrders();
      setOrders(res.data);
    } catch (err) {
      showToast(err.message || 'Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchFormData = useCallback(async () => {
    try {
      const [custRes, prodRes] = await Promise.all([getCustomers(), getProducts()]);
      setCustomers(custRes.data);
      setProducts(prodRes.data);
    } catch (err) {
      showToast(err.message || 'Failed to load form data', 'error');
    }
  }, []);

  const openCreateView = async () => {
    setView('create');
    setSelectedCustomer('');
    setOrderItems([{ product_id: '', quantity: '' }]);
    setErrors({});
    await fetchFormData();
  };

  const backToList = () => {
    setView('list');
    setErrors({});
  };

  const handleToggleDetail = async (order) => {
    if (expandedOrder === order.id) {
      setExpandedOrder(null);
      setExpandedOrderData(null);
      return;
    }

    try {
      setExpandedOrder(order.id);
      setLoadingDetail(true);
      const res = await getOrder(order.id);
      setExpandedOrderData(res.data);
    } catch (err) {
      showToast(err.message || 'Failed to load order details', 'error');
      setExpandedOrder(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  const addItemRow = () => {
    setOrderItems((prev) => [...prev, { product_id: '', quantity: '' }]);
  };

  const removeItemRow = (index) => {
    if (orderItems.length <= 1) return;
    setOrderItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    setOrderItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
    if (errors[`item_${index}_${field}`]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[`item_${index}_${field}`];
        return next;
      });
    }
  };

  const getProductById = (id) => products.find((p) => p.id === Number(id));

  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => {
      const product = getProductById(item.product_id);
      if (product && item.quantity && Number(item.quantity) > 0) {
        return sum + product.price * Number(item.quantity);
      }
      return sum;
    }, 0);
  };

  const validate = () => {
    const errs = {};
    if (!selectedCustomer) errs.customer = 'Please select a customer';

    const hasItems = orderItems.some((item) => item.product_id && item.quantity);
    if (!hasItems) errs.items = 'Please add at least one item';

    orderItems.forEach((item, i) => {
      if (item.product_id || item.quantity) {
        if (!item.product_id) errs[`item_${i}_product_id`] = 'Select a product';
        if (!item.quantity || Number(item.quantity) < 1) {
          errs[`item_${i}_quantity`] = 'Qty must be ≥ 1';
        } else {
          const product = getProductById(item.product_id);
          if (product && Number(item.quantity) > product.quantity) {
            errs[`item_${i}_quantity`] = `Only ${product.quantity} in stock`;
          }
        }
      }
    });

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const items = orderItems
      .filter((item) => item.product_id && item.quantity)
      .map((item) => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
      }));

    const payload = {
      customer_id: Number(selectedCustomer),
      items,
    };

    try {
      setSubmitting(true);
      await createOrder(payload);
      showToast('Order created successfully', 'success');
      setView('list');
      fetchOrders();
    } catch (err) {
      showToast(err.message || 'Failed to create order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteOrder(deleteTarget.id);
      showToast('Order deleted successfully', 'success');
      setDeleteTarget(null);
      if (expandedOrder === deleteTarget.id) {
        setExpandedOrder(null);
        setExpandedOrderData(null);
      }
      fetchOrders();
    } catch (err) {
      showToast(err.message || 'Failed to delete order', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return <LoadingSpinner text="Loading orders..." />;
  }

  /* ====================== CREATE VIEW ====================== */
  if (view === 'create') {
    return (
      <div className="page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Create Order</h1>
            <p className="page-subtitle">Fill in the details to place a new order</p>
          </div>
          <button className="btn btn-secondary" onClick={backToList}>
            ← Back to Orders
          </button>
        </div>

        <form className="order-form" onSubmit={handleSubmit}>
          <div className="card order-form-section">
            <h3 className="order-form-section-title">Customer</h3>
            <div className="form-group">
              <label className="form-label">Select Customer</label>
              <select
                className={`form-select${errors.customer ? ' error' : ''}`}
                value={selectedCustomer}
                onChange={(e) => {
                  setSelectedCustomer(e.target.value);
                  if (errors.customer) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.customer;
                      return next;
                    });
                  }
                }}
              >
                <option value="">— Choose a customer —</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.email})
                  </option>
                ))}
              </select>
              {errors.customer && <span className="form-error">{errors.customer}</span>}
            </div>
          </div>

          <div className="card order-form-section">
            <div className="order-items-header">
              <h3 className="order-form-section-title">Order Items</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addItemRow}>
                + Add Item
              </button>
            </div>
            {errors.items && (
              <span className="form-error" style={{ marginBottom: 12, display: 'block' }}>
                {errors.items}
              </span>
            )}

            <div className="order-items-list">
              {orderItems.map((item, index) => {
                const selectedProduct = getProductById(item.product_id);
                return (
                  <div key={index} className="order-item-row">
                    <div className="order-item-product">
                      <label className="form-label">Product</label>
                      <select
                        className={`form-select${
                          errors[`item_${index}_product_id`] ? ' error' : ''
                        }`}
                        value={item.product_id}
                        onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                      >
                        <option value="">— Select product —</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — ₹{p.price.toFixed(2)}
                          </option>
                        ))}
                      </select>
                      {errors[`item_${index}_product_id`] && (
                        <span className="form-error">
                          {errors[`item_${index}_product_id`]}
                        </span>
                      )}
                    </div>

                    <div className="order-item-qty">
                      <label className="form-label">Quantity</label>
                      <input
                        type="number"
                        min="1"
                        className={`form-input${
                          errors[`item_${index}_quantity`] ? ' error' : ''
                        }`}
                        placeholder="0"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                      />
                      {errors[`item_${index}_quantity`] && (
                        <span className="form-error">
                          {errors[`item_${index}_quantity`]}
                        </span>
                      )}
                    </div>

                    <div className="order-item-stock">
                      {selectedProduct && (
                        <span className="stock-info">
                          Stock: <strong>{selectedProduct.quantity}</strong>
                        </span>
                      )}
                    </div>

                    <div className="order-item-subtotal">
                      {selectedProduct && item.quantity && Number(item.quantity) > 0 && (
                        <span className="subtotal-value">
                          ₹{(selectedProduct.price * Number(item.quantity)).toFixed(2)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-icon order-item-remove"
                      onClick={() => removeItemRow(index)}
                      disabled={orderItems.length <= 1}
                      title="Remove item"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card order-total-card">
            <div className="order-total-row">
              <span className="order-total-label">Total Amount</span>
              <span className="order-total-value">₹{calculateTotal().toFixed(2)}</span>
            </div>
          </div>

          <div className="order-form-actions">
            <button type="button" className="btn btn-secondary" onClick={backToList}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  /* ====================== LIST VIEW ====================== */
  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">{orders.length} total orders</p>
        </div>
        <button className="btn btn-primary" onClick={openCreateView}>
          <span>+</span> Create Order
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <span className="empty-state-icon">📋</span>
            <h3 className="empty-state-title">No orders yet</h3>
            <p className="empty-state-text">Create your first order to get started</p>
            <button
              className="btn btn-primary"
              style={{ marginTop: 16 }}
              onClick={openCreateView}
            >
              <span>+</span> Create Order
            </button>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isExpanded = expandedOrder === order.id;
                return (
                  <Fragment key={order.id}>
                    <tr
                      className={`order-row ${isExpanded ? 'order-row-expanded' : ''}`}
                      onClick={() => handleToggleDetail(order)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                        #{order.id}
                      </td>
                      <td>
                        {order.customer?.name || order.customer_name || `Customer #${order.customer_id}`}
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--accent-emerald)' }}>
                        ₹{(order.total_amount ?? order.total ?? 0).toFixed(2)}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            (order.status || 'pending') === 'completed'
                              ? 'badge-success'
                              : (order.status || 'pending') === 'cancelled'
                              ? 'badge-danger'
                              : 'badge-info'
                          }`}
                        >
                          {(order.status || 'pending').charAt(0).toUpperCase() +
                            (order.status || 'pending').slice(1)}
                        </span>
                      </td>
                      <td>{formatDate(order.created_at || order.date)}</td>
                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <div className="table-actions">
                          <button
                            className="btn btn-secondary btn-icon"
                            title="Delete"
                            onClick={() => setDeleteTarget(order)}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="order-detail-row">
                        <td colSpan={6}>
                          <div className="order-detail-panel">
                            {loadingDetail ? (
                              <div className="order-detail-loading">
                                <LoadingSpinner size="sm" text="Loading details..." />
                              </div>
                            ) : expandedOrderData ? (
                              <div className="order-detail-content">
                                <div className="order-detail-info">
                                  <div className="order-detail-info-item">
                                    <span className="order-detail-info-label">Customer</span>
                                    <span className="order-detail-info-value">
                                      {expandedOrderData.customer?.name ||
                                        expandedOrderData.customer_name ||
                                        '—'}
                                    </span>
                                  </div>
                                  <div className="order-detail-info-item">
                                    <span className="order-detail-info-label">Email</span>
                                    <span className="order-detail-info-value">
                                      {expandedOrderData.customer?.email || '—'}
                                    </span>
                                  </div>
                                  <div className="order-detail-info-item">
                                    <span className="order-detail-info-label">Order Date</span>
                                    <span className="order-detail-info-value">
                                      {formatDate(
                                        expandedOrderData.created_at || expandedOrderData.date
                                      )}
                                    </span>
                                  </div>
                                </div>

                                <div className="order-detail-items-table">
                                  <table className="data-table">
                                    <thead>
                                      <tr>
                                        <th>Product</th>
                                        <th>Quantity</th>
                                        <th>Unit Price</th>
                                        <th>Subtotal</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {(expandedOrderData.items || []).map((item, idx) => (
                                        <tr key={idx}>
                                          <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                                            {item.product?.name || item.product_name || `Product #${item.product_id}`}
                                          </td>
                                          <td>{item.quantity}</td>
                                          <td>
                                            ₹{(item.unit_price ?? item.price ?? 0).toFixed(2)}
                                          </td>
                                          <td style={{ fontWeight: 500, color: 'var(--accent-emerald)' }}>
                                            ₹{(
                                              (item.unit_price ?? item.price ?? 0) * item.quantity
                                            ).toFixed(2)}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                <div className="order-detail-total">
                                  <span>Total:</span>
                                  <span className="order-detail-total-value">
                                    ₹{(
                                      expandedOrderData.total_amount ??
                                      expandedOrderData.total ??
                                      0
                                    ).toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <DeleteConfirm
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Order"
        message={`Are you sure you want to delete Order #${deleteTarget?.id}? This action cannot be undone.`}
      />
    </div>
  );
}

