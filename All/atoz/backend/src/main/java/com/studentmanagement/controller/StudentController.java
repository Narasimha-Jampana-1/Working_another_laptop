package com.studentmanagement.controller;

import com.studentmanagement.model.Student;
import com.studentmanagement.service.StudentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    // GET ALL STUDENTS

    @GetMapping
    public List<Student> getAllStudents() {

        return service.getAllStudents();
    }

    // SEARCH STUDENT

    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {

        return service.getStudentById(id);
    }

    // SAVE STUDENT

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student saveStudent(
            @Valid @RequestBody Student student) {

        return service.saveStudent(student);
    }

    // UPDATE STUDENT

    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody Student student) {

        return service.updateStudent(id, student);
    }

    // DELETE STUDENT

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStudent(@PathVariable Long id) {

        service.deleteStudent(id);
    }
}
