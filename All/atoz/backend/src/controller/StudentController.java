package com.studentmanagement.controller;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentController {

    @GetMapping
    public List<Object> getAllStudents() {
        return List.of();
    }
}