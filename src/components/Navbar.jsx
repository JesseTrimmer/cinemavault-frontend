import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { logout, user } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">🎬 CinemaVault</Link>
      <div className="navbar-links">
        <Link to="/" className={isActive('/')}>Library</Link>
        <Link to="/watchlist" className={isActive('/watchlist')}>Watchlist</Link>
        <Link to="/stats" className={isActive('/stats')}>Stats</Link>
        <Link to="/people" className={isActive('/people')}>People</Link>
      </div>
      <div className="navbar-right">
        <span className="navbar-user">👤 {user?.username}</span>
        <button onClick={logout} className="navbar-logout">Logout</button>
      </div>
    </nav>
  );
}