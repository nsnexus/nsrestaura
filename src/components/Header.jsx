"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiCamera, FiImage, FiBook, FiLayout } from 'react-icons/fi';

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="header glass-panel">
      <div className="header-container">
        <div className="logo-container">
          <FiCamera className="logo-icon glow-active" />
          <Link href="/" className="logo-text">NSRevive</Link>
        </div>
        <nav className="nav-links">
          <Link href="/restaurar" className={`nav-link ${pathname === '/restaurar' ? 'active' : ''}`}>
            <FiImage /> Restaurar
          </Link>
          <Link href="/book" className={`nav-link ${pathname === '/book' ? 'active' : ''}`}>
            <FiBook /> Criar Book
          </Link>
          <Link href="/galeria" className={`nav-link ${pathname === '/galeria' ? 'active' : ''}`}>
            <FiLayout /> Galeria
          </Link>
        </nav>
      </div>
    </header>
  );
}
