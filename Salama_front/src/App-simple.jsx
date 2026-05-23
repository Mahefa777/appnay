import React, { useState } from 'react';

export default function AppSimple() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: '#14b8a6', fontSize: '2rem' }}>Centre Médical Salama</h1>
      
      <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
        <h2>État de l'application</h2>
        <p>✅ Application React fonctionne</p>
        <p>✅ Composants de base chargés</p>
        <p>✅ Navigation opérationnelle</p>
      </div>

      <div style={{ marginTop: '20px' }}>
        <h2>Menu principal</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li style={{ padding: '10px', margin: '5px 0', backgroundColor: '#f0fdf4', borderRadius: '6px' }}>
            📊 Tableau de bord
          </li>
          <li style={{ padding: '10px', margin: '5px 0', backgroundColor: '#f0fdf4', borderRadius: '6px' }}>
            👥 Patients
          </li>
          <li style={{ padding: '10px', margin: '5px 0', backgroundColor: '#f0fdf4', borderRadius: '6px' }}>
            🏥 Consultations
          </li>
          <li style={{ padding: '10px', margin: '5px 0', backgroundColor: '#f0fdf4', borderRadius: '6px' }}>
            🧪 Laboratoire
          </li>
          <li style={{ padding: '10px', margin: '5px 0', backgroundColor: '#f0fdf4', borderRadius: '6px' }}>
            💊 Facturation
          </li>
          <li style={{ padding: '10px', margin: '5px 0', backgroundColor: '#f0fdf4', borderRadius: '6px' }}>
            ⚙️ Paramètres
          </li>
        </ul>
      </div>

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fef3c7', border: '1px solid #fbbf24', borderRadius: '8px' }}>
        <h2>Information</h2>
        <p>Version simplifiée de l'application pour diagnostic.</p>
        <p>Si vous voyez cette page, l'application React fonctionne correctement.</p>
      </div>
    </div>
  );
}
