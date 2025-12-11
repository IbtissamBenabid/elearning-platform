import React from 'react';
import './Header.css';

const Header = ({ user, onLogout, isAdmin }) => {
  return (
    <header className="header">
      <div className="header-container">
        <div className="header-left">
          <h1 className="header-title">🎓 E-Learning Platform</h1>
        </div>
        
        <div className="header-right">
          {user && (
            <div className="user-info">
              <div className="user-details">
                <span className="user-name">
                  {user.firstName} {user.lastName}
                </span>
                <span className="user-email">{user.email}</span>
                <div className="user-roles">
                  {user.roles && user.roles.map(role => (
                    <span 
                      key={role} 
                      className={`role-badge ${role === 'ROLE_ADMIN' ? 'admin' : 'student'}`}
                    >
                      {role === 'ROLE_ADMIN' ? 'Admin' : 'Student'}
                    </span>
                  ))}
                </div>
              </div>
              
              <button 
                className="logout-button" 
                onClick={onLogout}
                title="Se déconnecter"
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;