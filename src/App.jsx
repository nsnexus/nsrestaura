import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { FiCamera, FiImage, FiBook, FiLayout, FiGithub, FiHeart } from 'react-icons/fi';
import Home from './pages/Home';
import RestaurarFoto from './pages/RestaurarFoto';
import CriarBook from './pages/CriarBook';
import Galeria from './pages/Galeria';
import './App.css';

function Header() {
  const location = useLocation();

  return (
    <header className="header glass-panel">
      <div className="header-container">
        <div className="logo-container">
          <FiCamera className="logo-icon glow-active" />
          <Link to="/" className="logo-text">NSRevive</Link>
        </div>
        <nav className="nav-links">
          <Link to="/restaurar" className={`nav-link ${location.pathname === '/restaurar' ? 'active' : ''}`}>
            <FiImage /> Restaurar
          </Link>
          <Link to="/book" className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}>
            <FiBook /> Criar Book
          </Link>
          <Link to="/galeria" className={`nav-link ${location.pathname === '/galeria' ? 'active' : ''}`}>
            <FiLayout /> Galeria
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <FiCamera className="footer-logo-icon" />
          <span className="footer-brand-text">NSRevive</span>
        </div>
        <div className="footer-info">
          <span className="footer-tech">
            Powered by CodeFormer · DeOldify · Real-ESRGAN · InstantID
          </span>
        </div>
        <div className="footer-credits">
          <span>Feito com <FiHeart className="footer-heart" /> por NS Team</span>
        </div>
      </div>
    </footer>
  );
}

function App() {
  return (
    <Router>
      <div className="app-container">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/restaurar" element={<RestaurarFoto />} />
            <Route path="/book" element={<CriarBook />} />
            <Route path="/galeria" element={<Galeria />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
