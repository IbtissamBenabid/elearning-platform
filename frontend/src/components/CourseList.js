import React, { useState, useEffect } from 'react';
import { courseAPI } from '../services/api';
import './CourseList.css';

const CourseList = ({ isAdmin }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await courseAPI.getAllCourses();
      setCourses(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Erreur lors du chargement des cours');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce cours ?')) {
      try {
        await courseAPI.deleteCourse(courseId);
        setCourses(courses.filter(course => course.id !== courseId));
      } catch (err) {
        console.error('Error deleting course:', err);
        setError('Erreur lors de la suppression du cours');
      }
    }
  };

  if (loading) {
    return <div className="loading">Chargement des cours...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="course-list">
      <div className="course-list-header">
        <h2>📚 Cours disponibles</h2>
        <p className="course-count">{courses.length} cours disponible(s)</p>
      </div>
      
      {courses.length === 0 ? (
        <div className="no-courses">
          <p>Aucun cours disponible pour le moment.</p>
        </div>
      ) : (
        <div className="courses-grid">
          {courses.map(course => (
            <div key={course.id} className="course-card">
              <div className="course-header">
                <h3 className="course-title">{course.title}</h3>
                <span className="course-duration">{course.duration}h</span>
              </div>
              
              <div className="course-content">
                <p className="course-description">{course.description}</p>
                
                <div className="course-meta">
                  <div className="course-instructor">
                    <span className="instructor-label">👨‍🏫 Instructeur:</span>
                    <span className="instructor-name">{course.instructor}</span>
                  </div>
                  
                  {course.category && (
                    <div className="course-category">
                      <span className="category-badge">{course.category}</span>
                    </div>
                  )}
                </div>
              </div>
              
              {isAdmin && (
                <div className="course-actions">
                  <button 
                    className="delete-button"
                    onClick={() => handleDeleteCourse(course.id)}
                    title="Supprimer le cours"
                  >
                    🗑️ Supprimer
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CourseList;