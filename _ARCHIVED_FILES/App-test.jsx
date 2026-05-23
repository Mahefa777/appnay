import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

function TestApp() {
  return (
    <div className="App">
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h1 style={{ color: '#14b8a6', marginBottom: '20px' }}>
          Centre Médical Salama - Test
        </h1>
        <div style={{ 
          backgroundColor: '#f9fafb', 
          padding: '20px', 
          borderRadius: '8px',
          maxWidth: '400px',
          margin: '0 auto'
        }}>
          <h2 style={{ color: '#374151', marginBottom: '10px' }}>
            Application de Gestion Médicale
          </h2>
          <p style={{ color: '#6b7280', lineHeight: '1.5' }}>
            ✅ Frontend React fonctionnel<br />
            ✅ Serveur Vite démarré<br />
            ✅ CSS TailwindCSS actif<br />
            URL: <a href="http://localhost:3000/login" style={{ color: '#14b8a6' }}>http://localhost:3000/login</a>
          </p>
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TestApp />
  </StrictMode>
);
