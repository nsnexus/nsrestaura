import { FiCamera, FiHeart } from 'react-icons/fi';

export default function Footer() {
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
