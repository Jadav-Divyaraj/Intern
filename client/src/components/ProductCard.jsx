import { useState } from 'react';
import { formatPrice } from '../utils/format.js';

export default function ProductCard({ product, onAdd }) {
  const [imgError, setImgError] = useState(false);
  const out = Number(product.stock) <= 0;

  return (
    <article className="card">
      <div className="card-img">
        {product.image && !imgError ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="placeholder">No image</div>
        )}
      </div>

      <div className="card-body">
        <h3 className="card-title">{product.name}</h3>
        {product.description ? <p className="muted clamp">{product.description}</p> : null}

        <div className="card-row">
          <span className="price">{formatPrice(product.price)}</span>
          <span className={out ? 'stock out' : 'stock'}>{out ? 'Out of stock' : `${product.stock} in stock`}</span>
        </div>

        <button type="button" className="btn btn-primary btn-block" disabled={out} onClick={() => onAdd(product)}>
          {out ? 'Out of stock' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}
