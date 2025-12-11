# E-Learning Platform - Architecture Sécurisée

## Architecture du Système

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│                 │    │                 │    │                 │
│   React Client  │    │   Keycloak      │    │   Spring Boot   │
│   Port: 3000    │    │   Port: 8081    │    │   Port: 8080    │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         │    1. Login Request    │                       │
         ├──────────────────────►│                       │
         │                       │                       │
         │    2. JWT Token        │                       │
         ◄──────────────────────┤                       │
         │                       │                       │
         │    3. API Call + JWT   │                       │
         ├─────────────────────────────────────────────►│
         │                       │                       │
         │                       │ 4. Validate JWT       │
         │                       ◄───────────────────────┤
         │                       │                       │
         │                       │ 5. JWT Valid          │
         │                       ├─────────────────────►│
         │                       │                       │
         │    6. API Response     │                       │
         ◄─────────────────────────────────────────────┤
```

## Flux d'Authentification OAuth2 / OIDC

### 1. Authentification initiale
- L'utilisateur accède à React (http://localhost:3000)
- React redirige vers Keycloak pour l'authentification
- L'utilisateur saisit ses credentials
- Keycloak valide et renvoie un JWT access_token

### 2. Appels API sécurisés
- React inclut le JWT dans l'header Authorization
- Spring Boot valide le JWT avec Keycloak
- Les endpoints sont protégés par des rôles (@PreAuthorize)

### 3. Gestion des rôles
- ROLE_STUDENT: Lecture des cours
- ROLE_ADMIN: Lecture + Création/Gestion des cours

## Composants du Système

### Keycloak (Serveur d'Identité)
- **Port**: 8081
- **Realm**: elearning-realm
- **Client**: react-client (Public)
- **Utilisateurs**: 
  - admin1 (ROLE_ADMIN) - mot de passe: admin123
  - user1 (ROLE_STUDENT) - mot de passe: student123

### Spring Boot (Backend API)
- **Port**: 8080
- **Sécurité**: OAuth2 Resource Server
- **Endpoints**:
  - `GET /api/courses` - Accessible aux étudiants et admins
  - `POST /api/courses` - Réservé aux admins
  - `GET /api/me` - Informations utilisateur connecté

### React (Frontend)
- **Port**: 3000
- **Authentication**: keycloak-js
- **Fonctionnalités**:
  - Authentification automatique
  - Interface différenciée par rôle
  - Gestion des tokens JWT

## Instructions de démarrage

### 1. Démarrer Keycloak
```bash
# Votre container Keycloak est déjà en cours d'exécution sur le port 8081
# Configurer selon KEYCLOAK_SETUP.md
```

### 2. Démarrer le Backend Spring Boot
```bash
cd backend
mvn spring-boot:run
```

### 3. Démarrer le Frontend React
```bash
cd frontend
npm install
npm start
```

### 4. Accéder à l'application
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- Keycloak Admin: http://localhost:8081

## Tests et Validation

### Test avec Postman

#### 1. Obtenir un token Admin:
```http
POST http://localhost:8081/realms/elearning-realm/protocol/openid-connect/token
Content-Type: application/x-www-form-urlencoded

grant_type=password
&client_id=react-client
&username=admin1
&password=admin123
```

#### 2. Tester l'accès aux cours (Admin):
```http
GET http://localhost:8080/api/courses
Authorization: Bearer <ACCESS_TOKEN>
```

#### 3. Créer un cours (Admin seulement):
```http
POST http://localhost:8080/api/courses
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json

{
  "title": "Test Course",
  "description": "Course for testing",
  "instructor": "Test Instructor",
  "duration": 30,
  "category": "Testing"
}
```

#### 4. Test avec token Student:
```http
POST http://localhost:8081/realms/elearning-realm/protocol/openid-connect/token
Content-Type: application/x-www-form-urlencoded

grant_type=password
&client_id=react-client
&username=user1
&password=student123
```

Le POST /courses devrait retourner 403 Forbidden pour un étudiant.

## Sécurité Implémentée

- ✅ **Authentification OIDC**: Login centralisé via Keycloak
- ✅ **Autorisation par rôles**: @PreAuthorize dans Spring Boot
- ✅ **JWT Validation**: Vérification automatique des tokens
- ✅ **CORS Configuration**: Sécurisation des appels cross-origin
- ✅ **Token Refresh**: Gestion automatique du renouvellement
- ✅ **Session Management**: Logout sécurisé

## Troubleshooting

### Problèmes courants:
1. **CORS Error**: Vérifier la configuration dans Spring Boot et Keycloak
2. **Token Invalid**: S'assurer que l'horloge système est synchronisée
3. **Role Not Found**: Vérifier que les rôles commencent par "ROLE_"
4. **Connection Refused**: S'assurer que tous les services sont démarrés