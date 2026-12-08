import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { count } = useCart();
  const { isAuthenticated, logout } = useAuth();

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="brand">
          Shop<span>Stack</span>
        </Link>

        <nav className="nav">
          <NavLink to="/" end className="nav-link">
            Store
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/admin" className="nav-link">
                Admin
              </NavLink>
              <button type="button" className="link-btn" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <NavLink to="/admin/login" className="nav-link">
              Admin
            </NavLink>
          )}

          <Link to="/cart" className="cart-link">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span>Cart</span>
            {count > 0 && <span className="cart-badge">{count}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}
