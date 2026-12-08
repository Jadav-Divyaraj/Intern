import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

const POLL_MS = 5000;

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const flashTimer = useRef(null);
  const { addItem } = useCart();

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        const [data, cats] = await Promise.all([
          api.getProducts({ search, category }),
          api.getCategories(),
        ]);
        if (!active) return;
        setProducts(data);
        setCategories(cats);
        setError('');
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Could not load products');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchData();
    const timer = setInterval(fetchData, POLL_MS);

    return () => {
      active = false;
      clearInterval(timer);
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, [search, category]);

  function resetFilters() {
    setSearchInput('');
    setSearch('');
    setCategory('All');
  }

  function handleAdd(product) {
    addItem(product);
    setFlash(`Added "${product.name}" to cart`);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(''), 1800);
  }

  const hasFilters = Boolean(search) || category !== 'All';

  return (
    <div>
      <section className="hero">
        <div>
          <h1>Fresh finds, delivered fast.</h1>
          <p className="muted">Browse our latest products and build your cart.</p>
        </div>
        <span className="live-badge">Live · updates every {POLL_MS / 1000}s</span>
      </section>

      <div className="toolbar">
        <div className="search-box">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
          />
          {searchInput ? (
            <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setSearchInput('')}>
              ×
            </button>
          ) : null}
        </div>

        <div className="chips" role="group" aria-label="Filter by category">
          {['All', ...categories].map((c) => (
            <button
              key={c}
              type="button"
              className={category === c ? 'chip active' : 'chip'}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {!loading && !error ? (
        <div className="result-count">
          {products.length} product{products.length !== 1 ? 's' : ''}
          {hasFilters ? ' found' : ''}
          {hasFilters ? (
            <button type="button" className="link-btn reset-link" onClick={resetFilters}>
              Clear filters
            </button>
          ) : null}
        </div>
      ) : null}

      {loading ? (
        <div className="state-box">Loading products…</div>
      ) : error ? (
        <div className="state-box error">{error}</div>
      ) : products.length === 0 ? (
        <div className="state-box">
          <h2>{hasFilters ? 'No matching products' : 'No products yet'}</h2>
          <p className="muted">
            {hasFilters
              ? 'Try a different search term or category.'
              : 'Add products from the admin panel to see them here.'}
          </p>
          {hasFilters ? (
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Clear filters
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} onAdd={handleAdd} />
          ))}
        </div>
      )}

      {flash ? <div className="toast">{flash}</div> : null}
    </div>
  );
}
