package com.elearning.service;

import com.elearning.model.Course;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class CourseService {
    
    private final List<Course> courses = new ArrayList<>();
    private final AtomicLong idCounter = new AtomicLong(1);
    
    public CourseService() {
        // Initialize with some sample courses
        courses.add(new Course(idCounter.getAndIncrement(), 
            "Introduction to Java", 
            "Learn the basics of Java programming", 
            "John Doe", 
            40, 
            "Programming"));
        
        courses.add(new Course(idCounter.getAndIncrement(), 
            "Spring Boot Fundamentals", 
            "Master Spring Boot framework for enterprise applications", 
            "Jane Smith", 
            60, 
            "Framework"));
        
        courses.add(new Course(idCounter.getAndIncrement(), 
            "React for Beginners", 
            "Build modern web applications with React", 
            "Mike Johnson", 
            45, 
            "Frontend"));
        
        courses.add(new Course(idCounter.getAndIncrement(), 
            "Database Design", 
            "Learn to design efficient database schemas", 
            "Sarah Wilson", 
            35, 
            "Database"));
    }
    
    public List<Course> getAllCourses() {
        return new ArrayList<>(courses);
    }
    
    public Course createCourse(Course course) {
        course.setId(idCounter.getAndIncrement());
        courses.add(course);
        return course;
    }
    
    public Course getCourseById(Long id) {
        return courses.stream()
            .filter(course -> course.getId().equals(id))
            .findFirst()
            .orElse(null);
    }
    
    public Course updateCourse(Long id, Course updatedCourse) {
        for (int i = 0; i < courses.size(); i++) {
            if (courses.get(i).getId().equals(id)) {
                updatedCourse.setId(id);
                courses.set(i, updatedCourse);
                return updatedCourse;
            }
        }
        return null;
    }
    
    public boolean deleteCourse(Long id) {
        return courses.removeIf(course -> course.getId().equals(id));
    }
}