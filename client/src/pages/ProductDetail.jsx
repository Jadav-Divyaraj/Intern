import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';

export default function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [imgError, setImgError] = useState(false);
  const [flash, setFlash] = useState('');
  const flashTimer = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setQty(1);
    setImgError(false);

    api
      .getProduct(id)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.status === 404 ? 'This product could not be found.' : err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, [id]);

  useEffect(() => {
    if (product) document.title = `${product.name} — ShopStack`;
    return () => {
      document.title = 'ShopStack';
    };
  }, [product]);

  function handleAdd() {
    if (!product) return;
    addItem(product, qty);
    setFlash(`Added ${qty} × ${product.name} to cart`);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(''), 1800);
  }

  if (loading) {
    return (
      <div className="detail-loading">
        <div className="detail-skeleton-media" />
        <div className="detail-skeleton-info">
          <div className="skeleton-line w-60" />
          <div className="skeleton-line w-30" />
          <div className="skeleton-line" />
          <div className="skeleton-line w-80" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="state-box">
        <h1>Product unavailable</h1>
        <p className="muted">{error || 'This product could not be found.'}</p>
        <Link className="btn btn-primary" to="/">
          Back to store
        </Link>
      </div>
    );
  }

  const out = Number(product.stock) <= 0;
  const maxQty = out ? 1 : Number(product.stock);

  return (
    <div className="detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Store</Link>
        <span>/</span>
        <span className="muted">{product.name}</span>
      </nav>

      <div className="detail">
        <div className="detail-media">
          {product.image && !imgError ? (
            <img src={product.image} alt={product.name} onError={() => setImgError(true)} />
          ) : (
            <div className="placeholder">No image</div>
          )}
        </div>

        <div className="detail-info">
          <div className="detail-status-row">
            {product.category ? <span className="tag">{product.category}</span> : null}
            <span className={out ? 'stock out' : 'stock'}>
              {out ? 'Out of stock' : `In stock · ${product.stock} available`}
            </span>
          </div>

          <h1 className="detail-title">{product.name}</h1>
          <div className="detail-price">{formatPrice(product.price)}</div>

          {product.description ? (
            <p className="detail-desc">{product.description}</p>
          ) : (
            <p className="detail-desc muted">No description provided for this product.</p>
          )}

          <div className="detail-buy">
            <div className="qty detail-qty">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={out || qty <= 1}
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                disabled={out || qty >= maxQty}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary detail-add"
              disabled={out}
              onClick={handleAdd}
            >
              {out ? 'Out of stock' : `Add ${qty} to Cart`}
            </button>
          </div>

          <div className="detail-meta">
            <div>
              <span>Subtotal</span>
              <strong>{formatPrice(product.price * qty)}</strong>
            </div>
            <div>
              <span>Shipping</span>
              <strong>Free</strong>
            </div>
          </div>

          <Link className="back-link" to="/">
            ← Continue shopping
          </Link>
        </div>
      </div>

      {flash ? <div className="toast">{flash}</div> : null}
    </div>
  );
}
