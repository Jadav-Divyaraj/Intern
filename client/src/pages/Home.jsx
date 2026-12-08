import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

const POLL_MS = 5000;

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');
  const flashTimer = useRef(null);
  const { addItem } = useCart();

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      try {
        const data = await api.getProducts();
        if (!active) return;
        setProducts(data);
        setError('');
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Could not load products');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();
    const timer = setInterval(fetchProducts, POLL_MS);

    return () => {
      active = false;
      clearInterval(timer);
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, []);

  function handleAdd(product) {
    addItem(product);
    setFlash(`Added "${product.name}" to cart`);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(''), 1800);
  }

  return (
    <div>
      <section className="hero">
        <div>
          <h1>Fresh finds, delivered fast.</h1>
          <p className="muted">Browse our latest products and build your cart.</p>
        </div>
        <span className="live-badge">Live · updates every {POLL_MS / 1000}s</span>
      </section>

      {loading ? (
        <div className="state-box">Loading products…</div>
      ) : error ? (
        <div className="state-box error">{error}</div>
      ) : products.length === 0 ? (
        <div className="state-box">
          <h2>No products yet</h2>
          <p className="muted">Add products from the admin panel to see them here.</p>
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
