import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../cart';

export default function Nav() {
  const { count } = useCart();
  return (
    <header className="site-nav">
      <div className="shell site-nav-inner">
        <Link to="/" className="brand">
          HUME<span>PIPE</span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/catalog">Catalogue</NavLink>
          <NavLink to="/admin">Admin</NavLink>
          <Link to="/cart" className="cart-pill">
            Cart · {count}
          </Link>
        </nav>
      </div>
    </header>
  );
}
