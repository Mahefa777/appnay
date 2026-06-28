import React from 'react';

export default function AppDiagnostic() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: '#14b8a6', fontSize: '2rem' }}>Diagnostic Application</h1>
      
      <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
        <h2>État des composants</h2>
        <ul>
          <li>✅ React fonctionne</li>
          <li>✅ JSX compilé</li>
          <li>✅ Styles de base appliqués</li>
        </ul>
      </div>

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px' }}>
        <h2>Test de rendu</h2>
        <p>L'application React fonctionne correctement.</p>
        <p>Si vous voyez cette page, le problème vient probablement des composants complexes.</p>
      </div>

      <div style={{ marginTop: '20px' }}>
        <button 
          onClick={() => alert('Test de clic réussi!')}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#14b8a6', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Test JavaScript
        </button>
      </div>
    </div>
  );
}
