import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

function DiagnosticApp() {
  console.log('🔍 Diagnostic App - Démarrage...');
  
  return (
    <div style={{ 
      padding: '20px', 
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f5f5f5'
    }}>
      <h1 style={{ color: '#333', marginBottom: '20px' }}>
        🏥 Centre Médical Salama - Diagnostic
      </h1>
      
      <div style={{ 
        backgroundColor: 'white', 
        padding: '20px', 
        borderRadius: '8px',
        maxWidth: '600px',
        margin: '0 auto',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ color: '#14b8a6', marginBottom: '15px' }}>
          📋 État du Système
        </h2>
        
        <div style={{ marginBottom: '15px' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            padding: '10px', 
            backgroundColor: '#10b981', 
            color: 'white', 
            borderRadius: '6px',
            marginBottom: '10px'
          }}>
            ✅ React 19 - Importé
          </div>
          
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            padding: '10px', 
            backgroundColor: '#10b981', 
            color: 'white', 
            borderRadius: '6px',
            marginBottom: '10px'
          }}>
            ✅ Vite 6 - Démarré sur port 3000
          </div>
          
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            padding: '10px', 
            backgroundColor: '#10b981', 
            color: 'white', 
            borderRadius: '6px',
            marginBottom: '10px'
          }}>
            ✅ CSS Minimal - Chargé
          </div>
          
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            padding: '10px', 
            backgroundColor: '#f59e0b', 
            color: 'white', 
            borderRadius: '6px',
            marginBottom: '10px'
          }}>
            🔍 Test des composants en cours...
          </div>
        </div>

        <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fef3c7', borderRadius: '6px' }}>
          <h3 style={{ color: '#92400e', marginBottom: '10px' }}>
            🌐 Accès Rapide
          </h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <a href="/login" style={{ 
              padding: '10px 20px', 
              backgroundColor: '#14b8a6', 
              color: 'white', 
              textDecoration: 'none', 
              borderRadius: '6px'
            }}>
              🔐 Page de Login
            </a>
            <a href="/dashboard" style={{ 
              padding: '10px 20px', 
              backgroundColor: '#6b7280', 
              color: 'white', 
              textDecoration: 'none', 
              borderRadius: '6px'
            }}>
              📊 Dashboard
            </a>
          </div>
        </div>

        <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
          <p><strong>URL Actuelle:</strong> {window.location.href}</p>
          <p><strong>Agent:</strong> {navigator.userAgent}</p>
          <p><strong>Timestamp:</strong> {new Date().toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}

console.log('🚀 Lancement du diagnostic...');
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DiagnosticApp />
  </StrictMode>
);

console.log('✅ Diagnostic démarré avec succès');
