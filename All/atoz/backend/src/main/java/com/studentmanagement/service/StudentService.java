package com.studentmanagement.service;

import com.studentmanagement.model.Student;
import com.studentmanagement.repository.StudentRepository;

import jakarta.persistence.EntityManager;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository repository;
    private final EntityManager entityManager;

    public StudentService(
            StudentRepository repository,
            EntityManager entityManager) {

        this.repository = repository;
        this.entityManager = entityManager;
    }

    // GET ALL STUDENTS

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    // SEARCH STUDENT

    public Student getStudentById(Long id) {

        return repository.findById(id)
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Student not found"
                )
            );
    }

    // SAVE STUDENT

    @Transactional
    public Student saveStudent(Student student) {

        if (repository.existsById(student.getId())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Student ID already exists"
            );
        }

        entityManager.persist(student);
        entityManager.flush();

        return student;
    }

    // UPDATE STUDENT

    @Transactional
    public Student updateStudent(Long id, Student student) {

        Student existing = getStudentById(id);

        existing.setName(student.getName());
        existing.setAge(student.getAge());
        existing.setDepartment(student.getDepartment());
        existing.setEmail(student.getEmail());

        return repository.save(existing);
    }

    // DELETE STUDENT

    @Transactional
    public void deleteStudent(Long id) {

        Student student = getStudentById(id);

        repository.delete(student);
    }
}
