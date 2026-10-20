import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-mark">L</span>
          <span>Lending Platform</span>
        </Link>

        <nav className={`navbar-links ${isMenuOpen ? "is-open" : ""}`}>
          <Link to="/#home" onClick={() => setIsMenuOpen(false)}>Home</Link>
          <Link to="/#services" onClick={() => setIsMenuOpen(false)}>Loans</Link>
          <Link to="/#how-it-works" onClick={() => setIsMenuOpen(false)}>How It Works</Link>

          {user ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <span className="navbar-user">Hi, {user.name.split(" ")[0]}</span>
              <button className="navbar-login" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/signup" onClick={() => setIsMenuOpen(false)}>Sign Up</Link>
              <Link to="/login" className="navbar-login" onClick={() => setIsMenuOpen(false)}>Login</Link>
            </>
          )}
        </nav>

        <button className="navbar-toggle" aria-label="Toggle navigation menu" aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen((open) => !open)}>
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;