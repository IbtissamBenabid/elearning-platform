import Keycloak from 'keycloak-js';

// Configuration Keycloak
const keycloakConfig = {
  url: 'http://localhost:8081/',
  realm: 'elearning-realm',
  clientId: 'react-client'
};

// Instance Keycloak
const keycloak = new Keycloak(keycloakConfig);

// Options d'initialisation
const keycloakInitOptions = {
  onLoad: 'login-required', // Authentification automatique au démarrage
  checkLoginIframe: false,
  pkceMethod: 'S256'
};

export { keycloak, keycloakInitOptions };