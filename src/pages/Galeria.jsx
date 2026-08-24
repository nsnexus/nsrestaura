import { useState } from 'react';
import { FiGrid, FiDownload, FiTrash2, FiX, FiImage, FiArrowRight, FiClock, FiZap, FiDroplet, FiMaximize } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import ComparisonSlider from '../components/ComparisonSlider';
import useGallery from '../hooks/useGallery';
import './Galeria.css';

function Galeria() {
  const { items, removeItem, clearAll } = useGallery();
  const [selectedItem, setSelectedItem] = useState(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const handleDownload = async (url) => {
    try {
      const response = await fetch('http://localhost:3001/api/download-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `nsrevive_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, '_blank');
    }
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getOptionTags = (options) => {
    if (!options) return [];
    const tags = [];
    if (options.removeScratches) tags.push({ icon: FiZap, label: 'Riscos' });
    if (options.colorize) tags.push({ icon: FiDroplet, label: 'Colorização' });
    if (options.upscale) tags.push({ icon: FiMaximize, label: `Upscale ${options.upscaleScale || 2}x` });
    return tags;
  };

  // ======================== EMPTY STATE ========================
  if (items.length === 0) {
    return (
      <div className="galeria-container fade-in">
        <div className="page-header">
          <h1 className="page-title">Minha Galeria</h1>
          <p className="page-description">Visualize todas as fotos que você já restaurou.</p>
        </div>

        <div className="empty-state glass-panel">
          <div className="empty-icon-wrapper">
            <FiGrid className="empty-icon" />
          </div>
          <h3>Nenhuma foto restaurada ainda</h3>
          <p>Suas fotos restauradas aparecerão aqui automaticamente.</p>
          <Link to="/restaurar" className="btn btn-primary glow-active">
            <FiImage style={{ marginRight: '0.5rem' }} /> Restaurar uma foto <FiArrowRight style={{ marginLeft: '0.5rem' }} />
          </Link>
        </div>
      </div>
    );
  }

  // ======================== GALLERY STATE ========================
  return (
    <div className="galeria-container fade-in">
      <div className="page-header">
        <h1 className="page-title">Minha Galeria</h1>
        <p className="page-description">{items.length} foto{items.length !== 1 ? 's' : ''} restaurada{items.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="gallery-toolbar">
        {showConfirmClear ? (
          <div className="confirm-clear">
            <span>Tem certeza? Isso apagará todo o histórico.</span>
            <button className="btn btn-small" style={{ color: '#ef4444' }} onClick={() => { clearAll(); setShowConfirmClear(false); }}>
              Sim, apagar tudo
            </button>
            <button className="btn btn-secondary btn-small" onClick={() => setShowConfirmClear(false)}>
              Cancelar
            </button>
          </div>
        ) : (
          <button className="btn btn-secondary btn-small" onClick={() => setShowConfirmClear(true)}>
            <FiTrash2 style={{ marginRight: '0.4rem' }} /> Limpar galeria
          </button>
        )}
      </div>

      <div className="gallery-grid">
        {items.map(item => (
          <div key={item.id} className="gallery-card glass-panel" onClick={() => setSelectedItem(item)}>
            <div className="card-image-wrapper">
              <img src={item.resultUrl} alt="Foto restaurada" className="card-image" loading="lazy" />
              <div className="card-hover-overlay">
                <FiImage className="card-hover-icon" />
                <span>Comparar</span>
              </div>
            </div>
            <div className="card-info">
              <div className="card-date">
                <FiClock style={{ fontSize: '0.75rem' }} /> {formatDate(item.date)}
              </div>
              <div className="card-tags">
                {getOptionTags(item.options).map((tag, i) => (
                  <span key={i} className="card-tag">
                    <tag.icon style={{ fontSize: '0.65rem' }} /> {tag.label}
                  </span>
                ))}
              </div>
              <div className="card-actions">
                <button className="btn btn-small btn-primary" onClick={(e) => { e.stopPropagation(); handleDownload(item.resultUrl); }}>
                  <FiDownload />
                </button>
                <button className="btn btn-small btn-secondary" onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}>
                  <FiTrash2 />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ======================== MODAL ======================== */}
      {selectedItem && (
        <div className="modal-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedItem(null)}>
              <FiX />
            </button>
            
            <div className="modal-slider">
              <ComparisonSlider 
                beforeImage={selectedItem.originalUrl} 
                afterImage={selectedItem.resultUrl} 
              />
            </div>

            <div className="modal-info">
              <div className="modal-date">
                <FiClock /> {formatDate(selectedItem.date)}
              </div>
              <div className="modal-tags">
                {getOptionTags(selectedItem.options).map((tag, i) => (
                  <span key={i} className="card-tag">
                    <tag.icon style={{ fontSize: '0.7rem' }} /> {tag.label}
                  </span>
                ))}
              </div>
              <div className="modal-actions">
                <button className="btn btn-primary glow-active" onClick={() => handleDownload(selectedItem.resultUrl)}>
                  <FiDownload style={{ marginRight: '0.5rem' }} /> Download HD
                </button>
                <button className="btn btn-secondary" onClick={() => { removeItem(selectedItem.id); setSelectedItem(null); }}>
                  <FiTrash2 style={{ marginRight: '0.5rem' }} /> Remover
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Galeria;
