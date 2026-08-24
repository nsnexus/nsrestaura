import '../index.css';
import '../App.css';
import Header from '../components/Header';
import Footer from '../components/Footer';

export const metadata = {
  title: 'NSRevive',
  description: 'Restaure fotos antigas com IA',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="app-container">
          <Header />
          <main className="main-content">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
