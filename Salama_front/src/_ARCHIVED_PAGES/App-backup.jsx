import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';

// Composant simplifié pour le diagnostic
function SimpleLayout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <div style={{ 
        width: '250px', 
        backgroundColor: '#1f2937', 
        color: 'white', 
        padding: '20px',
        borderRight: '1px solid #374151'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '30px', color: '#14b8a6' }}>
          🏥 Salama Médical
        </h2>
        <nav>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '10px' }}>
              <a href="/dashboard" style={{ color: '#d1d5db', textDecoration: 'none', padding: '8px', display: 'block', borderRadius: '4px' }}>
                📊 Tableau de bord
              </a>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <a href="/consultations" style={{ color: '#d1d5db', textDecoration: 'none', padding: '8px', display: 'block', borderRadius: '4px' }}>
                🏥 Consultations
              </a>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <a href="/patients" style={{ color: '#d1d5db', textDecoration: 'none', padding: '8px', display: 'block', borderRadius: '4px' }}>
                👥 Patients
              </a>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <a href="/laboratory" style={{ color: '#d1d5db', textDecoration: 'none', padding: '8px', display: 'block', borderRadius: '4px' }}>
                🧪 Laboratoire
              </a>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <a href="/billing" style={{ color: '#d1d5db', textDecoration: 'none', padding: '8px', display: 'block', borderRadius: '4px' }}>
                💊 Facturation
              </a>
            </li>
          </ul>
        </nav>
      </div>
      
      {/* Main content */}
      <div style={{ flex: 1, backgroundColor: '#f9fafb' }}>
        <header style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937' }}>
            Centre Médical Salama
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: '#6b7280' }}>Dr. Admin</span>
            <button style={{ 
              backgroundColor: '#ef4444', 
              color: 'white', 
              padding: '8px 16px', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}>
              Déconnexion
            </button>
          </div>
        </header>
        
        <main style={{ padding: '20px' }}>
          {children}
        </main>
      </div>
    </div>
  );
}

// Composant Dashboard simplifié
function SimpleDashboard() {
  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>
        Tableau de bord
      </h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <h3 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '8px' }}>Patients</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#14b8a6' }}>156</p>
        </div>
        
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <h3 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '8px' }}>Consultations</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>89</p>
        </div>
        
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <h3 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '8px' }}>Analyses</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#8b5cf6' }}>45</p>
        </div>
        
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <h3 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '8px' }}>Revenus</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>2.4M</p>
        </div>
      </div>
      
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '15px', color: '#1f2937' }}>
          Activité récente
        </h3>
        <p style={{ color: '#6b7280' }}>
          L'application fonctionne correctement. Tous les composants de base sont opérationnels.
        </p>
      </div>
    </div>
  );
}

// Composant Consultations simplifié
function SimpleConsultations() {
  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>
        Consultations
      </h2>
      
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
        <p style={{ color: '#6b7280', marginBottom: '15px' }}>
          Module de consultations - En cours de développement
        </p>
        <button style={{ 
          backgroundColor: '#14b8a6', 
          color: 'white', 
          padding: '10px 20px', 
          border: 'none', 
          borderRadius: '4px',
          cursor: 'pointer'
        }}>
          + Nouvelle consultation
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <div className="App">
        <Toaster position="top-right" />
        
        <Routes>
          {/* Redirect root to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Routes principales */}
          <Route path="/dashboard" element={
            <SimpleLayout>
              <SimpleDashboard />
            </SimpleLayout>
          } />
          
          <Route path="/consultations" element={
            <SimpleLayout>
              <SimpleConsultations />
            </SimpleLayout>
          } />
          
          <Route path="/patients" element={
            <SimpleLayout>
              <div>
                <h2>Patients</h2>
                <p>Module patients - En cours de développement</p>
              </div>
            </SimpleLayout>
          } />
          
          <Route path="/laboratory" element={
            <SimpleLayout>
              <div>
                <h2>Laboratoire</h2>
                <p>Module laboratoire - En cours de développement</p>
              </div>
            </SimpleLayout>
          } />
          
          <Route path="/billing" element={
            <SimpleLayout>
              <div>
                <h2>Facturation</h2>
                <p>Module facturation - En cours de développement</p>
              </div>
            </SimpleLayout>
          } />
          
          {/* Page 404 */}
          <Route path="*" element={
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              minHeight: '100vh',
              backgroundColor: '#f9fafb'
            }}>
              <div style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: '4rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '16px' }}>404</h1>
                <p style={{ color: '#6b7280', marginBottom: '32px' }}>Page non trouvée</p>
                <button 
                  onClick={() => window.history.back()}
                  style={{ 
                    backgroundColor: '#14b8a6', 
                    color: 'white', 
                    padding: '12px 24px', 
                    border: 'none', 
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Retour
                </button>
              </div>
            </div>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
