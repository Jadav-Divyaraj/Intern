import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPrice } from '../utils/format.js';

const EMPTY_FORM = { name: '', category: '', price: '', description: '', image: '', stock: '' };

export default function AdminDashboard() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleAuthError = useCallback(
    (err) => {
      if (err.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return true;
      }
      return false;
    },
    [logout, navigate]
  );

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getProducts();
      setProducts(data);
      setError('');
    } catch (err) {
      if (!handleAuthError(err)) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [handleAuthError]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  function startEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      category: product.category || '',
      price: String(product.price),
      description: product.description || '',
      image: product.image || '',
      stock: String(product.stock ?? 0),
    });
    setNotice('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      category: form.category.trim() || 'Uncategorized',
      price: Number(form.price),
      description: form.description.trim(),
      image: form.image.trim(),
      stock: Number(form.stock) || 0,
    };

    try {
      if (editingId) {
        await api.updateProduct(editingId, payload, token);
        setNotice('Product updated');
      } else {
        await api.createProduct(payload, token);
        setNotice('Product added');
      }
      resetForm();
      await fetchProducts();
    } catch (err) {
      if (!handleAuthError(err)) {
        const extra = err.errors?.map((x) => x.message).join(', ');
        setError(extra || err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    setError('');
    setNotice('');
    try {
      await api.deleteProduct(id, token);
      if (editingId === id) resetForm();
      setNotice('Product deleted');
      await fetchProducts();
    } catch (err) {
      if (!handleAuthError(err)) setError(err.message);
    }
  }

  return (
    <div className="admin-page">
      <div className="page-head">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted">Add, edit and remove products.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => { logout(); navigate('/admin/login'); }}>
          Log out
        </button>
      </div>

      {error ? <div className="alert error">{error}</div> : null}
      {notice ? <div className="alert success">{notice}</div> : null}

      <div className="admin-layout">
        <form className="card-form" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit product' : 'Add product'}</h2>

          <label className="field">
            <span>Name</span>
            <input name="name" value={form.name} onChange={handleChange} required maxLength={120} />
          </label>

          <label className="field">
            <span>Category</span>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Audio"
              maxLength={60}
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Price (USD)</span>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
              />
            </label>

            <label className="field">
              <span>Stock</span>
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                min="0"
                step="1"
              />
            </label>
          </div>

          <label className="field">
            <span>Image URL</span>
            <input
              type="text"
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="/images/my-product.jpg or https://example.com/image.jpg"
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={2000}
            />
          </label>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add product'}
            </button>
            {editingId ? (
              <button type="button" className="btn btn-ghost" onClick={resetForm}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        <section className="product-list">
          <h2>Products ({products.length})</h2>

          {loading ? (
            <div className="state-box">Loading…</div>
          ) : products.length === 0 ? (
            <div className="state-box">No products yet. Add your first one.</div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div className="table-product">
                          <div className="table-thumb">
                            {p.image ? <img src={p.image} alt="" /> : <span>—</span>}
                          </div>
                          <div>
                            <strong>{p.name}</strong>
                            {p.description ? <div className="muted small clamp">{p.description}</div> : null}
                          </div>
                        </div>
                      </td>
                      <td>
                        {p.category ? <span className="tag">{p.category}</span> : <span className="muted">—</span>}
                      </td>
                      <td>{formatPrice(p.price)}</td>
                      <td>{p.stock}</td>
                      <td>
                        <div className="row-actions">
                          <button type="button" className="btn btn-sm" onClick={() => startEdit(p)}>
                            Edit
                          </button>
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(p._id)}>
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
        </section>
      </div>
    </div>
  );
}
