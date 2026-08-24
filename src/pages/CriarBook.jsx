import { useState, useRef } from 'react';
import { FiUploadCloud, FiStar, FiRefreshCw, FiCheckCircle, FiDownload } from 'react-icons/fi';
import './CriarBook.css';

const THEMES = [
  { id: 'professional', label: 'Retrato Corporativo', prompt: 'a professional corporate portrait, cinematic lighting, highly detailed, business suit, studio background' },
  { id: 'astronaut', label: 'Astronauta', prompt: 'a person wearing an astronaut suit in space, hyperrealistic, 8k, sci-fi movie still' },
  { id: 'cyberpunk', label: 'Cyberpunk', prompt: 'cyberpunk character, neon city background, highly detailed, futuristic clothing, synthwave style' },
  { id: 'vintage', label: 'Anos 80', prompt: 'vintage 1980s photograph, retro clothes, polaroid style, faded colors, nostalgic' }
];

function CriarBook() {
  const [file, setFile] = useState(null);
  const [rawFile, setRawFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState(null);
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0]);
  
  const fileInputRef = useRef(null);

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
      setGeneratedResult(null);
    }, 500);
  };

  const startGeneration = async () => {
    if (!rawFile) return;
    setIsGenerating(true);

    try {
      const formData = new FormData();
      formData.append('image', rawFile);
      formData.append('themePrompt', selectedTheme.prompt);

      const response = await fetch('http://localhost:3001/api/criar-book', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro na geração');
      }

      setGeneratedResult(data.resultUrl); 
    } catch (error) {
      console.error(error);
      alert('Ocorreu um erro ao gerar o book. Verifique o servidor e a API key.');
    } finally {
      setIsGenerating(false);
    }
  };

  const resetAll = () => {
    setFile(null);
    setGeneratedResult(null);
    setIsGenerating(false);
    setIsUploading(false);
  };

  if (generatedResult) {
    return (
      <div className="book-container">
        <div className="page-header">
          <h1 className="page-title">Book Gerado!</h1>
          <p className="page-description">Sua nova foto com tema {selectedTheme.label} está pronta.</p>
        </div>
        
        <div className="result-section">
          <img src={generatedResult} alt="Book Gerado" className="generated-image" />
        </div>

        <div className="action-footer">
          <a href={generatedResult} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-large glow-active">
            <FiDownload style={{ marginRight: '8px' }} /> Baixar Imagem
          </a>
          <button className="btn btn-secondary btn-large" style={{ marginLeft: '1rem' }} onClick={resetAll}>
            Criar outra
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="book-container">
      <div className="page-header">
        <h1 className="page-title">Criar Book Temático</h1>
        <p className="page-description">Faça upload de uma foto de rosto e escolha um tema para gerar imagens incríveis com IA.</p>
      </div>

      <div className="content-grid">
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
                <p>Rosto detectado</p>
                <button 
                  className="btn btn-secondary btn-small" 
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                >
                  Trocar Foto
                </button>
              </div>
            </div>
          ) : (
            <div className="upload-dropzone">
              <FiUploadCloud className="upload-icon" />
              <h3>Arraste uma foto de rosto</h3>
              <p>Uma foto com boa iluminação funciona melhor!</p>
              <button className="btn btn-secondary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                Selecionar Arquivo
              </button>
            </div>
          )}
        </div>

        <div className={`themes-section ${!file ? 'disabled' : ''}`}>
          <h3 className="section-title">Escolha o Tema</h3>
          <div className="themes-grid">
            {THEMES.map(theme => (
              <div 
                key={theme.id} 
                className={`theme-card glass-panel ${selectedTheme.id === theme.id ? 'active' : ''}`}
                onClick={() => file && setSelectedTheme(theme)}
              >
                <div className="theme-content">
                  <h4>{theme.label}</h4>
                </div>
                {selectedTheme.id === theme.id && <FiCheckCircle className="theme-check" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="action-footer">
        <button 
          className="btn btn-primary btn-large glow-active" 
          disabled={!file || isGenerating}
          onClick={startGeneration}
        >
          {isGenerating ? (
            <>
              <FiRefreshCw className="loading-spinner" /> Gerando (pode levar alguns segundos)...
            </>
          ) : (
            <>
              <FiStar /> Gerar Book Temático
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default CriarBook;
