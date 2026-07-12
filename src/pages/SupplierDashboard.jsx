import React, { useEffect, useState } from 'react';
import Topbar from '../components/Topbar';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const emptyRequest = { name: '', category: '', unit: 'Pieces', description: '' };

const SupplierDashboard = () => {
  const [tab, setTab] = useState('products');

  return (
    <div className="app-shell">
      <Topbar />
      <div className="page">
        <div className="tabs">
          <div className={`tab ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>
            My Products
          </div>
          <div className={`tab ${tab === 'requests' ? 'active' : ''}`} onClick={() => setTab('requests')}>
            My Requests
          </div>
        </div>

        {tab === 'products' && <MyProducts />}
        {tab === 'requests' && <MyRequests />}
      </div>
    </div>
  );
};

const MyProducts = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get(`/products?supplier=${user._id}`);
      setProducts(data);
      setLoading(false);
    };
    load();
  }, [user._id]);

  return (
    <div>
      <div className="section-header">
        <h2>Products assigned to you</h2>
      </div>
      {loading ? (
        <div className="loading">Loading...</div>
      ) : products.length === 0 ? (
        <div className="card empty-state">No products assigned to you yet.</div>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Category</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.sku}</td>
                  <td>{p.name}</td>
                  <td>{p.category || '—'}</td>
                  <td>{p.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyRequest);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/product-requests');
    setRequests(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/product-requests', form);
      setForm(emptyRequest);
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    }
  };

  return (
    <div>
      <div className="section-header">
        <h2>My product requests</h2>
        <button className="btn" onClick={() => setShowModal(true)}>
          + Request new product
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : requests.length === 0 ? (
        <div className="card empty-state">You haven't requested any new products yet.</div>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r._id}>
                  <td>{r.name}</td>
                  <td>{r.category || '—'}</td>
                  <td>{r.unit}</td>
                  <td>
                    <span className={`pill pill-${r.status}`}>{r.status}</span>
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
            <h3>Request a new product</h3>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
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
                <label>Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="actions" style={{ marginTop: 18 }}>
                <button className="btn" type="submit">
                  Submit request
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

export default SupplierDashboard;
