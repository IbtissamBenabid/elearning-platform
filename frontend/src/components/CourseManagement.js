import React, { useState } from 'react';
import { courseAPI } from '../services/api';
import './CourseManagement.css';

const CourseManagement = ({ onCourseAdded }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructor: '',
    duration: '',
    category: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear messages when user types
    if (error) setError(null);
    if (success) setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim() || !formData.description.trim() || 
        !formData.instructor.trim() || !formData.duration) {
      setError('Tous les champs obligatoires doivent être remplis');
      return;
    }
    
    if (parseInt(formData.duration) <= 0) {
      setError('La durée doit être supérieure à 0');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const courseData = {
        ...formData,
        duration: parseInt(formData.duration)
      };
      
      await courseAPI.createCourse(courseData);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        instructor: '',
        duration: '',
        category: ''
      });
      
      setSuccess(true);
      
      // Notify parent component
      if (onCourseAdded) {
        onCourseAdded();
      }
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
      
    } catch (err) {
      console.error('Error creating course:', err);
      if (err.response?.status === 403) {
        setError('Accès refusé. Vous devez être administrateur pour créer un cours.');
      } else if (err.response?.status === 401) {
        setError('Non autorisé. Veuillez vous reconnecter.');
      } else {
        setError('Erreur lors de la création du cours');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="course-management">
      <div className="management-header">
        <h2>⚙️ Gestion des cours</h2>
        <p>Ajouter un nouveau cours à la plateforme</p>
      </div>
      
      <div className="course-form-container">
        <form onSubmit={handleSubmit} className="course-form">
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">Cours créé avec succès !</div>}
          
          <div className="form-group">
            <label htmlFor="title">Titre du cours *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Ex: Introduction à React"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Décrivez le contenu et les objectifs du cours..."
              rows="4"
              required
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="instructor">Instructeur *</label>
              <input
                type="text"
                id="instructor"
                name="instructor"
                value={formData.instructor}
                onChange={handleInputChange}
                placeholder="Nom de l'instructeur"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="duration">Durée (heures) *</label>
              <input
                type="number"
                id="duration"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                placeholder="Ex: 40"
                min="1"
                required
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="category">Catégorie</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
            >
              <option value="">Sélectionner une catégorie</option>
              <option value="Programming">Programmation</option>
              <option value="Framework">Framework</option>
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Database">Base de données</option>
              <option value="DevOps">DevOps</option>
              <option value="Design">Design</option>
              <option value="Other">Autre</option>
            </select>
          </div>
          
          <button 
            type="submit" 
            className="submit-button"
            disabled={loading}
          >
            {loading ? 'Création en cours...' : '➕ Créer le cours'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CourseManagement;