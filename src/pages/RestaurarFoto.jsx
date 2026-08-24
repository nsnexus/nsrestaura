import { useState, useRef } from 'react';
import { FiUploadCloud, FiStar, FiRefreshCw, FiCheckCircle, FiDownload } from 'react-icons/fi';
import ComparisonSlider from '../components/ComparisonSlider';
import useGallery from '../hooks/useGallery';
import './RestaurarFoto.css';

function RestaurarFoto() {
  const [file, setFile] = useState(null);
  const [rawFile, setRawFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [restoredResult, setRestoredResult] = useState(null);

  const fileInputRef = useRef(null);
  const { addItem } = useGallery();

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (selectedFile) => {
    if (!selectedFile.type.startsWith('image/')) {
      alert('Por favor, selecione uma imagem válida.');
      return;
    }
    
    setIsUploading(true);
    setRawFile(selectedFile);
    
    setTimeout(() => {
      const imageUrl = URL.createObjectURL(selectedFile);
      setFile(imageUrl);
      setIsUploading(false);
      setRestoredResult(null);
    }, 400);
  };

  const startRestoration = async () => {
    if (!rawFile) return;
    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append('image', rawFile);
      
      // Para limpar a foto inteira (remover riscos e manchas de toda a imagem, não apenas do rosto),
      // enviamos removeScratches = 'true'. Isso acionará o modelo da Microsoft no backend,
      // que é especializado em restaurar a foto por completo.
      formData.append('removeScratches', 'true');

      const response = await fetch('http://localhost:3001/api/restaurar', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erro na restauração');

      setRestoredResult(data.resultUrl);

      // Salva na galeria automaticamente
      addItem({
        originalUrl: file,
        resultUrl: data.resultUrl,
        type: 'restauracao'
      });

    } catch (error) {
      console.error(error);
      alert('Ocorreu um erro ao restaurar a imagem. Verifique se o servidor está rodando.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (!restoredResult) return;
    try {
      const response = await fetch('http://localhost:3001/api/download-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: restoredResult }),
      });

      if (!response.ok) throw new Error('Erro no download');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `foto_restaurada_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      window.open(restoredResult, '_blank');
    }
  };

  const resetAll = () => {
    setFile(null);
    setRawFile(null);
    setRestoredResult(null);
    setIsProcessing(false);
    setIsUploading(false);
  };

  // =====================================================
  // RESULTADO
  // =====================================================
  if (restoredResult) {
    return (
      <div className="restaurar-container fade-in">
        <div className="page-header">
          <h1 className="page-title">Foto Restaurada!</h1>
          <p className="page-description">Arraste o divisor para comparar o antes e depois.</p>
        </div>
        
        <div className="result-section">
          <ComparisonSlider beforeImage={file} afterImage={restoredResult} />
        </div>

        <div className="action-footer">
          <button className="btn btn-primary btn-large glow-active" id="btn-download" onClick={handleDownload}>
            <FiDownload /> Baixar Foto Restaurada
          </button>
          <button className="btn btn-secondary btn-large" onClick={resetAll}>
            Restaurar outra foto
          </button>
        </div>
      </div>
    );
  }

  // =====================================================
  // PROCESSANDO
  // =====================================================
  if (isProcessing) {
    return (
      <div className="restaurar-container fade-in">
        <div className="page-header">
          <h1 className="page-title">Restaurando sua foto...</h1>
          <p className="page-description">Nossa inteligência artificial está trabalhando. Isso pode levar alguns segundos.</p>
        </div>

        <div className="processing-visual glass-panel">
          <img src={file} alt="Processando" className="processing-image" />
          <div className="processing-overlay">
            <div className="processing-spinner-wrapper">
              <FiRefreshCw className="loading-spinner-large" />
            </div>
            <p className="processing-text">Analisando e restaurando...</p>
            <p className="processing-hint">Não feche esta página</p>
          </div>
        </div>
      </div>
    );
  }

  // =====================================================
  // UPLOAD
  // =====================================================
  return (
    <div className="restaurar-container fade-in">
      <div className="page-header">
        <h1 className="page-title">Restaurar Foto Antiga</h1>
        <p className="page-description">Envie uma foto antiga, danificada ou em baixa qualidade e nossa IA vai restaurá-la automaticamente.</p>
      </div>

      <div 
        className={`upload-section glass-panel ${isDragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !file && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          hidden 
          ref={fileInputRef} 
          accept="image/*" 
          onChange={handleFileInput} 
        />
        
        {isUploading ? (
          <div className="upload-loading">
            <FiRefreshCw className="loading-spinner" />
            <p>Carregando imagem...</p>
          </div>
        ) : file ? (
          <div className="file-preview">
            <img src={file} alt="Preview" className="preview-image" />
            <div className="preview-overlay">
              <FiCheckCircle className="success-icon" />
              <p>Imagem pronta para restaurar</p>
              <button 
                className="btn btn-secondary btn-small" 
                onClick={(e) => { e.stopPropagation(); resetAll(); }}
              >
                Trocar foto
              </button>
            </div>
          </div>
        ) : (
          <div className="upload-dropzone">
            <FiUploadCloud className="upload-icon" />
            <h3>Arraste sua foto para cá</h3>
            <p>ou clique para escolher do seu computador</p>
            <button className="btn btn-secondary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
              Escolher Foto
            </button>
          </div>
        )}
      </div>

      <div className="action-footer">
        <button 
          className="btn btn-primary btn-large glow-active" 
          disabled={!file}
          onClick={startRestoration}
          id="btn-start-restore"
        >
          <FiStar /> Restaurar Foto
        </button>
      </div>
    </div>
  );
}

export default RestaurarFoto;
