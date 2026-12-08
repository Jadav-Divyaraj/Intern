import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';

export default function Cart() {
  const { items, increment, decrement, removeItem, clear, subtotal, count } = useCart();

  if (items.length === 0) {
    return (
      <div className="state-box">
        <h1>Your cart is empty</h1>
        <p className="muted">Add some products to get started.</p>
        <Link className="btn btn-primary" to="/">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="page-head">
        <h1>Your Cart</h1>
        <span className="muted">{count} item{count !== 1 ? 's' : ''}</span>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div className="cart-item" key={item.id}>
              <div className="cart-thumb">
                {item.image ? (
                  <img src={item.image} alt={item.name} />
                ) : (
                  <div className="placeholder">No image</div>
                )}
              </div>

              <div className="cart-info">
                <h3>{item.name}</h3>
                <span className="muted">{formatPrice(item.price)} each</span>
              </div>

              <div className="qty">
                <button type="button" aria-label="Decrease quantity" onClick={() => decrement(item.id)}>
                  −
                </button>
                <span>{item.qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => increment(item.id)}
                  disabled={typeof item.stock === 'number' && item.qty >= item.stock}
                >
                  +
                </button>
              </div>

              <div className="line-total">{formatPrice(item.price * item.qty)}</div>

              <button type="button" className="remove-btn" onClick={() => removeItem(item.id)}>
                Remove
              </button>
            </div>
          ))}

          <button type="button" className="link-btn clear-btn" onClick={clear}>
            Clear cart
          </button>
        </div>

        <aside className="summary">
          <h2>Summary</h2>
          <div className="summary-row">
            <span>Items</span>
            <span>{count}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <Link className="btn btn-primary btn-block" to="/">
            Continue shopping
          </Link>
          <p className="muted small">Checkout is not part of this demo.</p>
        </aside>
      </div>
    </div>
  );
}
