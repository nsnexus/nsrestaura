"use client";

import Link from 'next/link';
import { FiStar, FiArrowRight, FiZap, FiDroplet, FiMaximize, FiImage } from 'react-icons/fi';
import useGallery from '../../hooks/useGallery';
import './Home.css';

export default function Home() {
  const { count } = useGallery();

  return (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-content fade-up-1">
          <span className="label-text hero-badge glass-panel">
            <FiZap style={{ marginRight: '0.35rem' }} /> AI Powered
          </span>
          <h1 className="page-title hero-title">Dê nova vida<br />às suas memórias</h1>
          <p className="page-description">
            A tecnologia de IA mais avançada para restaurar, colorizar e melhorar fotos antigas. Transforme suas lembranças em arte com um clique.
          </p>
          {count > 0 && (
            <div className="hero-stat">
              <FiImage /> <strong>{count}</strong> foto{count !== 1 ? 's' : ''} já restaurada{count !== 1 ? 's' : ''}
            </div>
          )}
          <div className="hero-actions">
            <Link href="/restaurar" className="btn btn-primary btn-large glow-active">
              <FiStar /> Começar Agora <FiArrowRight />
            </Link>
            <Link href="/galeria" className="btn btn-secondary btn-large">
              Ver Galeria
            </Link>
          </div>
        </div>
        
        <div className="hero-visual glass-panel fade-up-2">
          <div className="hero-glow-orb orb-1"></div>
          <div className="hero-glow-orb orb-2"></div>
          <div className="comparison-mock">
            <div className="mock-before">
              <div className="mock-scratches"></div>
              <span>Antes</span>
            </div>
            <div className="mock-after">
              <div className="mock-shimmer"></div>
              <span>Depois (AI)</span>
            </div>
            <div className="slider-handle">
              <div className="slider-handle-dot"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="features-grid">
        <div className="feature-card glass-panel fade-up-3">
          <div className="feature-icon-wrapper">
            <FiZap className="feature-icon" />
          </div>
          <h3>Restauração</h3>
          <p>Remove riscos, manchas e rasgos com CodeFormer, a IA mais avançada para faces.</p>
        </div>
        <div className="feature-card glass-panel fade-up-4">
          <div className="feature-icon-wrapper">
            <FiDroplet className="feature-icon" />
          </div>
          <h3>Colorização</h3>
          <p>Adiciona cores realistas a fotos em preto e branco com DeOldify.</p>
        </div>
        <div className="feature-card glass-panel fade-up-5">
          <div className="feature-icon-wrapper">
            <FiMaximize className="feature-icon" />
          </div>
          <h3>Upscale HD</h3>
          <p>Aumenta a resolução até 4x com Real-ESRGAN, sem perda de qualidade.</p>
        </div>
      </div>

      <div className="pipeline-showcase glass-panel fade-up-6">
        <h3 className="showcase-title">Pipeline Inteligente</h3>
        <p className="showcase-desc">Combine restauração, colorização e upscale em um único clique. A IA processa cada etapa na ordem ideal.</p>
        <div className="showcase-steps">
          <div className="showcase-step">
            <div className="showcase-step-icon"><FiZap /></div>
            <span>Restaurar</span>
          </div>
          <div className="showcase-arrow">→</div>
          <div className="showcase-step">
            <div className="showcase-step-icon"><FiDroplet /></div>
            <span>Colorizar</span>
          </div>
          <div className="showcase-arrow">→</div>
          <div className="showcase-step">
            <div className="showcase-step-icon"><FiMaximize /></div>
            <span>Upscale</span>
          </div>
        </div>
      </div>
    </div>
  );
}
