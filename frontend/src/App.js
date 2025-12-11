import React, { useState, useEffect } from 'react';
import { keycloak, keycloakInitOptions } from './keycloak';
import { userAPI } from './services/api';
import Header from './components/Header';
import CourseList from './components/CourseList';
import CourseManagement from './components/CourseManagement';
import './App.css';

function App() {
  const [keycloakInitialized, setKeycloakInitialized] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('courses');

  useEffect(() => {
    initializeKeycloak();
  }, []);

  const initializeKeycloak = async () => {
    try {
      console.log('Initializing Keycloak...');
      const authenticated = await keycloak.init(keycloakInitOptions);
      console.log('Keycloak initialized, authenticated:', authenticated);
      
      setKeycloakInitialized(true);
      setAuthenticated(authenticated);
      
      if (authenticated) {
        await loadUserInfo();
      }
    } catch (error) {
      console.error('Keycloak initialization error:', error);
      setError('Erreur lors de l\'initialisation de l\'authentification');
    } finally {
      setLoading(false);
    }
  };

  const loadUserInfo = async () => {
    try {
      console.log('Loading user info...');
      const response = await userAPI.getCurrentUser();
      setUser(response.data);
      console.log('User info loaded:', response.data);
    } catch (error) {
      console.error('Error loading user info:', error);
      setError('Erreur lors du chargement des informations utilisateur');
    }
  };

  const handleLogout = () => {
    keycloak.logout({
      redirectUri: window.location.origin
    });
  };

  const isAdmin = user && user.roles && user.roles.includes('ROLE_ADMIN');

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Chargement de l'application...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-error">
        <div className="error-content">
          <h2>❌ Erreur</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Recharger la page
          </button>
        </div>
      </div>
    );
  }

  if (!keycloakInitialized || !authenticated) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Redirection vers la page de connexion...</p>
      </div>
    );
  }

  return (
    <div className="App">
      <Header 
        user={user} 
        onLogout={handleLogout} 
        isAdmin={isAdmin}
      />
      
      <main className="main-content">
        <div className="tab-navigation">
          <button 
            className={`tab-button ${activeTab === 'courses' ? 'active' : ''}`}
            onClick={() => setActiveTab('courses')}
          >
            📚 Cours disponibles
          </button>
          
          {isAdmin && (
            <button 
              className={`tab-button ${activeTab === 'management' ? 'active' : ''}`}
              onClick={() => setActiveTab('management')}
            >
              ⚙️ Gestion des cours
            </button>
          )}
        </div>
        
        <div className="tab-content">
          {activeTab === 'courses' && (
            <CourseList isAdmin={isAdmin} />
          )}
          
          {activeTab === 'management' && isAdmin && (
            <CourseManagement 
              onCourseAdded={() => {
                // Switch back to courses tab to see the new course
                setActiveTab('courses');
              }}
            />
          )}
        </div>
      </main>
      
      <footer className="app-footer">
        <p>&copy; 2024 E-Learning Platform - Sécurisé avec Keycloak</p>
      </footer>
    </div>
  );
}

export default App;