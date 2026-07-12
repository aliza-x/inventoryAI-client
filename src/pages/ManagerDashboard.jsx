import React, { useEffect, useState } from 'react';
import Topbar from '../components/Topbar';
import api from '../api';

const emptySupplier = { name: '', email: '', password: '', companyName: '', phone: '', address: '' };
const emptyProduct = { sku: '', name: '', category: '', unit: 'Pieces', supplier: '', description: '' };

const ManagerDashboard = () => {
  const [tab, setTab] = useState('suppliers');

  return (
    <div className="app-shell">
      <Topbar />
      <div className="page">
        <div className="tabs">
          <div className={`tab ${tab === 'suppliers' ? 'active' : ''}`} onClick={() => setTab('suppliers')}>
            Suppliers
          </div>
          <div className={`tab ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>
            Product Catalogue
          </div>
          <div className={`tab ${tab === 'requests' ? 'active' : ''}`} onClick={() => setTab('requests')}>
            Product Requests
          </div>
        </div>

        {tab === 'suppliers' && <SuppliersTab />}
        {tab === 'products' && <ProductsTab />}
        {tab === 'requests' && <RequestsTab />}
      </div>
    </div>
  );
};

// ---------- Suppliers ----------
const SuppliersTab = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptySupplier);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/suppliers');
    setSuppliers(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptySupplier);
    setError('');
    setShowModal(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({ ...emptySupplier, ...s });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/suppliers/${editing._id}`, form);
      } else {
        await api.post('/suppliers', form);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this supplier?')) return;
    await api.delete(`/suppliers/${id}`);
    load();
  };

  return (
    <div>
      <div className="section-header">
        <h2>Suppliers</h2>
        <button className="btn" onClick={openCreate}>
          + Add supplier
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading suppliers...</div>
      ) : suppliers.length === 0 ? (
        <div className="card empty-state">No suppliers yet. Add your first one.</div>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Email</th>
                <th>Phone</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  <td>{s.companyName || '—'}</td>
                  <td>{s.email}</td>
                  <td>{s.phone || '—'}</td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-secondary" onClick={() => openEdit(s)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(s._id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="card modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? 'Edit supplier' : 'Add supplier'}</h3>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              {!editing && (
                <>
                  <div className="field">
                    <label>Email</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                    />
                  </div>
                </>
              )}
              <div className="field">
                <label>Company name</label>
                <input
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Phone</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="field">
                <label>Address</label>
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="actions" style={{ marginTop: 18 }}>
                <button className="btn" type="submit">
                  {editing ? 'Save changes' : 'Create supplier'}
                </button>
                <button className="btn btn-secondary" type="button" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- Products ----------
const ProductsTab = () => {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const [prodRes, supRes] = await Promise.all([api.get('/products'), api.get('/suppliers')]);
    setProducts(prodRes.data);
    setSuppliers(supRes.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyProduct);
    setError('');
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ ...emptyProduct, ...p, supplier: p.supplier?._id || p.supplier });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/products/${editing._id}`, form);
      } else {
        await api.post('/products', form);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    load();
  };

  return (
    <div>
      <div className="section-header">
        <h2>Product Catalogue</h2>
        <button className="btn" onClick={openCreate} disabled={suppliers.length === 0}>
          + Add product
        </button>
      </div>

      {suppliers.length === 0 && !loading && (
        <div className="card empty-state" style={{ marginBottom: 16 }}>
          Add a supplier first before creating products.
        </div>
      )}

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="card empty-state">No products in the catalogue yet.</div>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Supplier</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.sku}</td>
                  <td>{p.name}</td>
                  <td>{p.category || '—'}</td>
                  <td>{p.unit}</td>
                  <td>{p.supplier?.name || '—'}</td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-secondary" onClick={() => openEdit(p)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(p._id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="card modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? 'Edit product' : 'Add product'}</h3>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              {!editing && (
                <div className="field">
                  <label>SKU</label>
                  <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
                </div>
              )}
              <div className="field">
                <label>Product name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="field">
                <label>Category</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <div className="field">
                <label>Unit</label>
                <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                  <option>Pieces</option>
                  <option>Meter</option>
                  <option>Roll</option>
                  <option>Kg</option>
                  <option>Litre</option>
                </select>
              </div>
              <div className="field">
                <label>Supplier</label>
                <select
                  required
                  value={form.supplier}
                  onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                >
                  <option value="">Select supplier</option>
                  {suppliers.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} {s.companyName ? `(${s.companyName})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="actions" style={{ marginTop: 18 }}>
                <button className="btn" type="submit">
                  {editing ? 'Save changes' : 'Create product'}
                </button>
                <button className="btn btn-secondary" type="button" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- Product Requests ----------
const RequestsTab = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/product-requests');
    setRequests(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleApprove = async (id) => {
    await api.put(`/product-requests/${id}/approve`);
    load();
  };

  const handleReject = async (id) => {
    await api.put(`/product-requests/${id}/reject`);
    load();
  };

  return (
    <div>
      <div className="section-header">
        <h2>Product Requests</h2>
      </div>

      {loading ? (
        <div className="loading">Loading requests...</div>
      ) : requests.length === 0 ? (
        <div className="card empty-state">No product requests from suppliers yet.</div>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Supplier</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r._id}>
                  <td>{r.name}</td>
                  <td>{r.category || '—'}</td>
                  <td>{r.unit}</td>
                  <td>{r.supplier?.name || '—'}</td>
                  <td>
                    <span className={`pill pill-${r.status}`}>{r.status}</span>
                  </td>
                  <td>
                    {r.status === 'pending' && (
                      <div className="actions">
                        <button className="btn" onClick={() => handleApprove(r._id)}>
                          Approve
                        </button>
                        <button className="btn btn-danger" onClick={() => handleReject(r._id)}>
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManagerDashboard;
