import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';

export default function ProductCard({ product, onAdd }) {
  const [imgError, setImgError] = useState(false);
  const out = Number(product.stock) <= 0;
  const detailUrl = `/product/${product._id ?? product.id}`;

  return (
    <article className="card">
      <Link to={detailUrl} className="card-img card-img-link" aria-label={`View ${product.name}`}>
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
      </Link>

      <div className="card-body">
        {product.category ? <span className="tag">{product.category}</span> : null}
        <h3 className="card-title">
          <Link to={detailUrl}>{product.name}</Link>
        </h3>
        {product.description ? <p className="muted clamp">{product.description}</p> : null}

        <div className="card-row">
          <span className="price">{formatPrice(product.price)}</span>
          <span className={out ? 'stock out' : 'stock'}>{out ? 'Out of stock' : `${product.stock} in stock`}</span>
        </div>

        <button type="button" className="btn btn-primary btn-block" disabled={out} onClick={() => onAdd(product)}>
          {out ? 'Out of stock' : 'Add to Cart'}
        </button>
        <Link to={detailUrl} className="details-link">
          View details
        </Link>
      </div>
    </article>
  );
}
